import { describe, expect, it } from "vitest";
import { findGame } from "@/content/games";
import type { PatternLevel } from "@/content/types";
import { CHOICE_SPOTS, choiceId } from "./choices";
import { currentPattern, pattern, ROW_ID, ROW_SPOTS, VISIBLE, type PatternQuestion, type PatternState } from "./pattern";

const levels = findGame("pattern")!.levels as PatternLevel[];
const samples = (level: PatternLevel) => Array.from({ length: 100 }, () => pattern.init(level, Math.random).questions);
const values = (question: PatternQuestion) => question.sequence.map((item) => item.value);

/** What the row could go on with: every repeat length that fits all visible elements. */
function possibleAnswers(row: string[]): Set<string> {
  const lengths = [1, 2, 3].filter((length) => row.every((value, index) => index < length || value === row[index - length]));
  return new Set(lengths.map((length) => row[VISIBLE - length]!));
}

describe("pattern questions", () => {
  for (const level of levels) {
    it(`${level.id}: exactly one choice is right`, () => {
      for (const question of samples(level).flat()) {
        const choices = question.choices.map((item) => item.value);
        expect(new Set(choices).size).toBe(3);
        const row = values(question);
        const right =
          level.look === "number" ? new Set([String(Number(row.at(-1)) + 1)]) : possibleAnswers(row);
        expect([...right]).toEqual([question.answer.value]);
        expect(choices.filter((value) => right.has(value))).toHaveLength(1);
      }
    });

    it(`${level.id}: has four rounds, never the same one twice in a row`, () => {
      for (const questions of samples(level)) {
        expect(questions).toHaveLength(4);
        questions.slice(1).forEach((question, index) => expect(values(question)).not.toEqual(values(questions[index]!)));
      }
    });
  }

  it("offers every member of the unit", () => {
    for (const level of levels.filter((each) => each.look === "shape")) {
      for (const question of samples(level).flat()) {
        expect(question.choices.map((item) => item.value)).toEqual(expect.arrayContaining(level.members));
      }
    }
  });

  it("repeats the unit written in the level", () => {
    for (const level of levels.filter((each) => each.look === "shape")) {
      for (const question of samples(level).flat()) {
        const names = new Map<string, string>();
        const letters = [...values(question), question.answer.value].map((value) => {
          if (!names.has(value)) names.set(value, "ABC"[names.size]!);
          return names.get(value);
        });
        expect(letters.join("")).toBe(level.unit.repeat(3).slice(0, VISIBLE + 1));
      }
    }
  });

  it("keeps numbers between 1 and 10, with neighbours as the other choices", () => {
    for (const question of samples(levels[5]!).flat()) {
      const answer = Number(question.answer.value);
      expect(Number(values(question)[0])).toBeGreaterThanOrEqual(1);
      expect(answer).toBeLessThanOrEqual(10);
      expect(question.choices.map((item) => Number(item.value)).sort((a, b) => a - b)).toEqual([answer - 1, answer, answer + 1]);
    }
  });
});

describe("pattern play", () => {
  const start = () => pattern.init(levels[0]!, Math.random);
  const pick = (state: PatternState, right: boolean) => {
    const { choices, answer } = currentPattern(state);
    return choices.findIndex((item) => (item.value === answer.value) === right);
  };
  const tap = (state: PatternState, right: boolean) =>
    pattern.reduce(state, { type: "down", point: CHOICE_SPOTS[pick(state, right)]! });

  it("reads the whole row before the next question", () => {
    const state = start();
    const step = tap(state, true);
    const { sequence, answer } = currentPattern(state);
    expect(step.effects[1]).toEqual({ type: "speak", items: [...sequence, answer].map((item) => ({ item })) });
    expect(step.effects[2]).toMatchObject({ type: "timer", afterSpeech: true });
  });

  it("shakes a wrong choice, reads up to the gap, and stays", () => {
    const state = start();
    const step = tap(state, false);
    expect(step.state).toMatchObject({ index: 0, answered: null, caption: "Lalu apa?" });
    expect(step.effects).toEqual([
      { type: "shake", itemIds: [choiceId(pick(state, false))] },
      { type: "speak", items: [...currentPattern(state).sequence.map((item) => ({ item })), { phrase: "then-what" }] },
    ]);
  });

  it("finishes after four rounds", () => {
    let state = start();
    for (let round = 0; round < 4; round++) {
      state = pattern.reduce(state, { type: "activate", itemId: choiceId(pick(state, true)) }).state;
      if (round < 3) state = pattern.reduce(state, { type: "timer" }).state;
    }
    expect(state).toMatchObject({ done: true, caption: "Hebat!" });
  });

  it("ignores taps while the row is being read", () => {
    const answered = tap(start(), true).state;
    expect(tap(answered, false)).toEqual({ state: answered, effects: [] });
    expect(pattern.reduce(answered, { type: "activate", itemId: ROW_ID }).effects).toEqual([]);
  });

  it("repeats the row when it is tapped", () => {
    const state = start();
    expect(pattern.reduce(state, { type: "down", point: ROW_SPOTS[2]! }).effects).toEqual([
      { type: "speak", items: pattern.intro(state) },
    ]);
  });
});
