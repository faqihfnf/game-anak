import { itemCaption } from "@/content/items";
import { PICTURES } from "@/content/pictures";
import type { SpeakItem } from "@/content/speech";
import type { ConnectDotsLevel, Item } from "@/content/types";
import { distance, nearestIndex } from "./geometry";
import { type BaseState, type Engine, type Point, type Step, still } from "./types";

/** Catch radius while dragging and while tapping. */
export const DRAG_RADIUS = 34;
export const TAP_RADIUS = 42;

export type ConnectDotsState = BaseState & {
  pictureId: string;
  points: readonly Point[];
  /** Dots already connected; also the index of the next dot. */
  step: number;
  /** Finger position while a line is being pulled. */
  pointer: Point | null;
};

export const dotId = (index: number): string => `dot-${index}`;

const number = (value: number): Item => ({ kind: "number", value: String(value) });

function connect(state: ConnectDotsState): Step<ConnectDotsState> {
  const count = state.step + 1;
  const last = count === state.points.length;
  const spoken: SpeakItem[] = [{ item: number(count) }];
  if (last) spoken.push({ picture: state.pictureId });
  return {
    state: {
      ...state,
      step: count,
      done: last,
      pointer: last ? null : state.pointer,
      caption: last ? `${PICTURES[state.pictureId]?.name}!` : itemCaption(number(count)),
    },
    effects: [
      { type: "tone", step: state.step },
      { type: "speak", items: spoken },
      ...(last ? [{ type: "complete" } as const] : []),
    ],
  };
}

function hint(state: ConnectDotsState, picked: number): Step<ConnectDotsState> {
  return {
    state: { ...state, caption: `Itu ${picked + 1}. Cari angka ${state.step + 1}` },
    effects: [
      { type: "shake", itemIds: [dotId(state.step)] },
      {
        type: "speak",
        items: [
          { phrase: "that-is" },
          { item: number(picked + 1) },
          { phrase: "find-number" },
          { item: number(state.step + 1) },
        ],
      },
    ],
  };
}

/** Dots that are already connected are ignored. */
function tap(state: ConnectDotsState, index: number): Step<ConnectDotsState> {
  if (index === state.step) return connect(state);
  if (index > state.step) return hint(state, index);
  return still(state);
}

export const connectDots: Engine<ConnectDotsLevel, ConnectDotsState> = {
  init(level) {
    const picture = PICTURES[level.pictureId];
    if (!picture) throw new Error(`Unknown picture: ${level.pictureId}`);
    return {
      pictureId: level.pictureId,
      points: picture.points,
      step: 0,
      pointer: null,
      caption: "Mulai dari angka 1",
      done: false,
    };
  },

  intro: () => [{ phrase: "start-at-one" }],

  reduce(state, event) {
    if (state.done) return still(state);
    switch (event.type) {
      case "down": {
        const index = nearestIndex(state.points, event.point, TAP_RADIUS);
        const result = tap(state, index);
        const startsLine = index <= state.step && result.state.step > 0 && !result.state.done;
        return startsLine ? { ...result, state: { ...result.state, pointer: event.point } } : result;
      }
      case "move": {
        const next = state.points[state.step];
        if (!state.pointer || !next) return still(state);
        const moved = { ...state, pointer: event.point };
        return distance(next, event.point) < DRAG_RADIUS ? connect(moved) : still(moved);
      }
      case "up":
      case "cancel":
        return still({ ...state, pointer: null });
      case "activate":
        return tap(state, state.points.findIndex((_, index) => dotId(index) === event.itemId));
      case "timer":
        return still(state);
    }
  },
};
