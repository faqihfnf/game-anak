import type { SpeakItem } from "@/content/speech";
import type { Item, PatternLevel } from "@/content/types";
import { choiceAt, choiceId, CHOICES } from "./choices";
import { shuffle } from "./shuffle";
import { type BaseState, type Engine, type Point, type Step, still } from "./types";

export const VISIBLE = 5;
const HIGHEST_NUMBER = 10;
const NEXT_QUESTION_MS = 700;
const SHAPES = ["lingkaran", "segitiga", "persegi", "bintang"];

const ROW_Y = 119;
/** Five elements, then the empty box. */
export const ROW_SPOTS: readonly Point[] = Array.from({ length: VISIBLE + 1 }, (_, index) => ({
  x: 45 + index * 62,
  y: ROW_Y,
}));
export const ROW_ID = "row";

export type PatternQuestion = { sequence: readonly Item[]; answer: Item; choices: readonly Item[] };

export type PatternState = BaseState & {
  questions: readonly PatternQuestion[];
  index: number;
  /** Index of the right choice once it is tapped; the next question is on its way. */
  answered: number | null;
};

export const currentPattern = (state: PatternState): PatternQuestion => state.questions[state.index]!;

function shapeQuestion(unit: string, members: readonly string[], random: () => number): PatternQuestion {
  const shapeAt = (index: number) => members[unit.charCodeAt(index % unit.length) - "A".charCodeAt(0)]!;
  const toItem = (value: string): Item => ({ kind: "shape", value });
  const extras = shuffle(SHAPES.filter((shape) => !members.includes(shape)), random).slice(0, CHOICES - members.length);
  return {
    sequence: Array.from({ length: VISIBLE }, (_, index) => toItem(shapeAt(index))),
    answer: toItem(shapeAt(VISIBLE)),
    choices: shuffle([...members, ...extras], random).map(toItem),
  };
}

function numberQuestion(first: number, random: () => number): PatternQuestion {
  const toItem = (value: number): Item => ({ kind: "number", value: String(value) });
  const answer = first + VISIBLE;
  return {
    sequence: Array.from({ length: VISIBLE }, (_, index) => toItem(first + index)),
    answer: toItem(answer),
    choices: shuffle([answer - 1, answer, answer + 1], random).map(toItem),
  };
}

/** Swaps which shape plays A, B and C, so the answer is not the same shape every round. */
function shapeRounds(level: PatternLevel, random: () => number): PatternQuestion[] {
  const rounds: PatternQuestion[] = [];
  let members = shuffle(level.members, random);
  while (rounds.length < level.rounds) {
    rounds.push(shapeQuestion(level.unit, members, random));
    // One step round the circle always changes the last member, and with it the answer.
    members = [...members.slice(1), members[0]!];
  }
  return rounds;
}

function numberRounds(level: PatternLevel, random: () => number): PatternQuestion[] {
  const starts = Array.from({ length: HIGHEST_NUMBER - VISIBLE }, (_, index) => index + 1);
  return shuffle(starts, random)
    .slice(0, level.rounds)
    .map((first) => numberQuestion(first, random));
}

const ask = (state: PatternState): PatternState => ({ ...state, answered: null, caption: "Lalu apa?" });

const question = (state: PatternState): SpeakItem[] => [
  ...currentPattern(state).sequence.map((item) => ({ item })),
  { phrase: "then-what" },
];

function choose(state: PatternState, index: number): Step<PatternState> {
  const { sequence, answer, choices } = currentPattern(state);
  const picked = choices[index];
  if (!picked || state.answered !== null) return still(state);
  if (picked.value !== answer.value) {
    return {
      state: ask(state),
      effects: [
        { type: "shake", itemIds: [choiceId(index)] },
        { type: "speak", items: question(state) },
      ],
    };
  }
  const done = state.index === state.questions.length - 1;
  const whole: SpeakItem[] = [...sequence, answer].map((item) => ({ item }));
  return {
    state: { ...state, answered: index, done, caption: done ? "Hebat!" : answer.value },
    effects: [
      { type: "tone", step: state.index },
      { type: "speak", items: done ? [...whole, { phrase: "great" }] : whole },
      done ? { type: "complete" } : { type: "timer", ms: NEXT_QUESTION_MS, afterSpeech: true },
    ],
  };
}

const repeat = (state: PatternState): Step<PatternState> =>
  state.answered === null ? { state: ask(state), effects: [{ type: "speak", items: question(state) }] } : still(state);

export const pattern: Engine<PatternLevel, PatternState> = {
  init: (level, random) =>
    ask({
      questions: level.look === "number" ? numberRounds(level, random) : shapeRounds(level, random),
      index: 0,
      answered: null,
      caption: "",
      done: false,
    }),

  intro: question,

  reduce(state, event) {
    if (state.done) return still(state);
    switch (event.type) {
      case "down":
        if (Math.abs(event.point.y - ROW_Y) < 45) return repeat(state);
        return choose(state, choiceAt(event.point));
      case "activate":
        if (event.itemId === ROW_ID) return repeat(state);
        return choose(state, currentPattern(state).choices.findIndex((_, index) => choiceId(index) === event.itemId));
      case "timer": {
        if (state.answered === null) return still(state);
        const next = ask({ ...state, index: state.index + 1 });
        return { state: next, effects: [{ type: "speak", items: question(next) }] };
      }
      default:
        return still(state);
    }
  },
};
