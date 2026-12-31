import { describe, expect, it } from "vitest";
import { findGame } from "@/content/games";
import type { ListenPickLevel } from "@/content/types";
import { CHOICE_SPOTS, choiceId } from "./choices";
import {
  currentQuestion,
  listenPick,
  NEXT_QUESTION_MS,
  SPEAKER,
  SPEAKER_ID,
  type ListenPickState,
} from "./listen-pick";

const levels = findGame("listen-pick")!.levels as ListenPickLevel[];
const start = (index = 1) => listenPick.init(levels[index]!, Math.random);
const indexOf = (state: ListenPickState, right: boolean) => {
  const { target, choices } = currentQuestion(state);
  return choices.findIndex((choice) => (choice.value === target.value) === right);
};
const tap = (state: ListenPickState, right: boolean) =>
  listenPick.reduce(state, { type: "down", point: CHOICE_SPOTS[indexOf(state, right)]! });

describe("listen-pick questions", () => {
  it("has five rounds, three different choices, and the answer among them", () => {
    for (const level of levels) {
      for (let i = 0; i < 50; i++) {
        const { questions } = listenPick.init(level, Math.random);
        expect(questions).toHaveLength(5);
        questions.forEach(({ target, choices }, index) => {
          expect(new Set(choices.map((choice) => choice.value)).size).toBe(3);
          expect(choices.filter((choice) => choice.value === target.value)).toHaveLength(1);
          expect(target.value).not.toBe(questions[index - 1]?.target.value);
        });
      }
    }
  });
});

describe("listen-pick play", () => {
  it("asks out loud when the level opens", () => {
    const state = start();
    expect(listenPick.intro(state)).toEqual([{ item: currentQuestion(state).target }]);
  });

  it("finishes after five right answers, with one pause between questions", () => {
    let state = start();
    for (let round = 1; round <= 5; round++) {
      const step = tap(state, true);
      state = step.state;
      expect(step.effects.at(-1)).toEqual(round === 5 ? { type: "complete" } : { type: "timer", ms: NEXT_QUESTION_MS });
      if (round < 5) state = listenPick.reduce(state, { type: "timer" }).state;
    }
    expect(state).toMatchObject({ done: true, caption: "Hebat!" });
  });

  it("asks the next question when the pause ends", () => {
    const answered = tap(start(), true).state;
    const { state, effects } = listenPick.reduce(answered, { type: "timer" });
    expect(state).toMatchObject({ index: 1, answered: false });
    expect(effects).toEqual([{ type: "speak", items: [{ item: currentQuestion(state).target }] }]);
  });

  it("ignores taps during the pause", () => {
    const answered = tap(start(), true).state;
    expect(tap(answered, true)).toEqual({ state: answered, effects: [] });
    expect(tap(answered, false)).toEqual({ state: answered, effects: [] });
  });

  it("ignores a timer that arrives without an answer", () => {
    const state = start();
    expect(listenPick.reduce(state, { type: "timer" })).toEqual({ state, effects: [] });
  });

  it("names the wrong choice, repeats the target, and stays on the question", () => {
    const state = listenPick.init(levels[4]!, Math.random);
    const wrong = currentQuestion(state).choices[indexOf(state, false)]!;
    const target = currentQuestion(state).target;
    const step = tap(state, false);
    expect(step.state).toMatchObject({ index: 0, answered: false, caption: `Itu ${wrong.value}. Cari ${target.value}` });
    expect(step.effects[0]).toEqual({ type: "shake", itemIds: [choiceId(indexOf(state, false))] });
  });

  it("repeats the question from the speaker as often as asked", () => {
    let state = tap(start(), false).state;
    for (let i = 0; i < 10; i++) {
      const step = listenPick.reduce(state, { type: "down", point: SPEAKER });
      expect(step.effects).toEqual([{ type: "speak", items: [{ item: currentQuestion(state).target }] }]);
      state = step.state;
    }
    expect(state.prompt).toEqual([{ item: currentQuestion(state).target }]);
  });

  it("works from the keyboard", () => {
    const state = start();
    expect(listenPick.reduce(state, { type: "activate", itemId: SPEAKER_ID }).effects[0]?.type).toBe("speak");
    expect(listenPick.reduce(state, { type: "activate", itemId: choiceId(indexOf(state, true)) }).state.answered).toBe(true);
  });
});
