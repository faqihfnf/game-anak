import { itemVoice } from "@/content/items";
import type { Item, ListenPickLevel } from "@/content/types";
import { choiceAt, choiceId, CHOICES } from "./choices";
import { shuffle } from "./shuffle";
import { type BaseState, type Engine, type Step, still } from "./types";

export const NEXT_QUESTION_MS = 700;
export const SPEAKER = { x: 200, y: 105, radius: 50 };
export const SPEAKER_ID = "speaker";

export type Question = { target: Item; choices: readonly Item[] };

export type ListenPickState = BaseState & {
  questions: readonly Question[];
  index: number;
  /** The right answer was just tapped; the next question is on its way. */
  answered: boolean;
};

export const currentQuestion = (state: ListenPickState): Question => state.questions[state.index]!;

/** Every value gets its turn, and the same question never comes twice in a row. */
function pickTargets(values: readonly string[], rounds: number, random: () => number): string[] {
  const targets: string[] = [];
  const uses = (value: string) => targets.filter((each) => each === value).length;
  while (targets.length < rounds) {
    const allowed = values.filter((value) => value !== targets.at(-1));
    const fewest = Math.min(...allowed.map(uses));
    targets.push(shuffle(allowed.filter((value) => uses(value) === fewest), random)[0]!);
  }
  return targets;
}

function ask(state: ListenPickState): ListenPickState {
  return { ...state, answered: false, caption: "Dengarkan, lalu pilih", prompt: [{ item: currentQuestion(state).target }] };
}

function choose(state: ListenPickState, index: number): Step<ListenPickState> {
  const { target, choices } = currentQuestion(state);
  const picked = choices[index];
  if (!picked || state.answered) return still(state);
  const name = itemVoice(target).text;
  if (picked.value !== target.value) {
    return {
      state: { ...state, prompt: undefined, caption: `Itu ${itemVoice(picked).text}. Cari ${name}` },
      effects: [
        { type: "shake", itemIds: [choiceId(index)] },
        { type: "speak", items: [{ phrase: "that-is" }, { item: picked }, { phrase: "find" }, { item: target }] },
      ],
    };
  }
  const done = state.index === state.questions.length - 1;
  return {
    state: { ...state, answered: true, done, prompt: undefined, caption: done ? "Hebat!" : name },
    effects: [
      { type: "tone", step: state.index },
      { type: "speak", items: done ? [{ item: target }, { phrase: "great" }] : [{ item: target }] },
      done ? { type: "complete" } : { type: "timer", ms: NEXT_QUESTION_MS },
    ],
  };
}

const repeat = (state: ListenPickState): Step<ListenPickState> => ({
  state: state.answered ? state : ask(state),
  effects: [{ type: "speak", items: [{ item: currentQuestion(state).target }] }],
});

export const listenPick: Engine<ListenPickLevel, ListenPickState> = {
  init(level, random) {
    const questions = pickTargets(level.values, level.rounds, random).map((target) => {
      const others = shuffle(level.values.filter((value) => value !== target), random).slice(0, CHOICES - 1);
      const toItem = (value: string): Item => ({ kind: level.kind, value });
      return { target: toItem(target), choices: shuffle([target, ...others], random).map(toItem) };
    });
    return ask({ questions, index: 0, answered: false, caption: "", done: false });
  },

  intro: (state) => state.prompt ?? [],

  reduce(state, event) {
    if (state.done) return still(state);
    switch (event.type) {
      case "down": {
        const { x, y, radius } = SPEAKER;
        if (Math.hypot(event.point.x - x, event.point.y - y) < radius + 14) return repeat(state);
        return choose(state, choiceAt(event.point));
      }
      case "activate":
        if (event.itemId === SPEAKER_ID) return repeat(state);
        return choose(state, currentQuestion(state).choices.findIndex((_, index) => choiceId(index) === event.itemId));
      case "timer": {
        if (!state.answered) return still(state);
        const next = ask({ ...state, index: state.index + 1 });
        return { state: next, effects: [{ type: "speak", items: next.prompt ?? [] }] };
      }
      default:
        return still(state);
    }
  },
};
