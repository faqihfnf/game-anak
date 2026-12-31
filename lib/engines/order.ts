import { itemCaption } from "@/content/items";
import type { SpeakItem } from "@/content/speech";
import type { Item, OrderLevel } from "@/content/types";
import { distance, insideBox } from "./geometry";
import { shuffleAway } from "./shuffle";
import { type BaseState, type Engine, type Point, type Step, still } from "./types";

export const CARD = { width: 76, height: 84 };
const SLOT_Y = 115;
/** Dropping a card above this line counts as "into the slots". */
const SLOT_AREA_BOTTOM = 180;
/** A finger that moved less than this was tapping. */
const TAP_SLACK = 16;

export type OrderCard = { id: string; value: number; home: Point; slot: number | null };

export type OrderState = BaseState & {
  mode: OrderLevel["mode"];
  direction: OrderLevel["direction"];
  /** Values in the right order, one per slot. */
  answer: readonly number[];
  cards: readonly OrderCard[];
  lifted: { id: string; from: Point; to: Point; moved: boolean } | null;
};

const spread = (count: number, gap: number, y: number): Point[] =>
  Array.from({ length: count }, (_, index) => ({ x: 200 + (index - (count - 1) / 2) * gap, y }));

export const slotSpots = (count: number): Point[] => spread(count, count > 4 ? 76 : 92, SLOT_Y);

/** Five cards need two rows to stay large enough for small fingers. */
const homeSpots = (count: number): Point[] =>
  count > 4 ? [...spread(3, 110, 243), ...spread(count - 3, 110, 347)] : spread(count, count === 4 ? 92 : 110, 300);

export const numberItem = (value: number): Item => ({ kind: "number", value: String(value) });

export const cardPosition = (state: OrderState, card: OrderCard): Point => {
  if (card.slot !== null) return slotSpots(state.answer.length)[card.slot]!;
  if (state.lifted?.id !== card.id) return card.home;
  const { from, to } = state.lifted;
  return { x: card.home.x + to.x - from.x, y: card.home.y + to.y - from.y };
};

const nextSlot = (state: OrderState): number => state.cards.filter((card) => card.slot !== null).length;

function place(state: OrderState, id: string): Step<OrderState> {
  const card = state.cards.find((each) => each.id === id);
  const released = { ...state, lifted: null };
  if (!card || card.slot !== null) return still(released);
  const slot = nextSlot(state);
  const wanted = state.answer[slot]!;
  const byNumber = state.mode === "number";

  if (card.value !== wanted) {
    const hint: SpeakItem[] = byNumber
      ? [{ phrase: "find-number" }, { item: numberItem(wanted) }]
      : [{ phrase: "find-smallest" }];
    return {
      state: { ...released, caption: byNumber ? `Cari angka ${wanted}` : "Cari yang paling kecil" },
      effects: [{ type: "shake", itemIds: [id] }, { type: "speak", items: hint }],
    };
  }

  const cards = state.cards.map((each) => (each.id === id ? { ...each, slot } : each));
  const done = slot === state.answer.length - 1;
  const names: SpeakItem[] = byNumber
    ? (done ? state.answer : [wanted]).map((value) => ({ item: numberItem(value) }))
    : [];
  const spoken: SpeakItem[] = done ? [...names, { phrase: "great" }] : names;
  const caption = done ? "Hebat!" : byNumber ? itemCaption(numberItem(wanted)) : state.caption;
  return {
    state: { ...released, cards, done, caption },
    effects: [
      { type: "tone", step: slot },
      ...(spoken.length > 0 ? [{ type: "speak", items: spoken } as const] : []),
      ...(done ? [{ type: "complete" } as const] : []),
    ],
  };
}

export const order: Engine<OrderLevel, OrderState> = {
  init(level, random) {
    const homes = homeSpots(level.values.length);
    return {
      mode: level.mode,
      direction: level.direction,
      answer: level.values,
      cards: shuffleAway(level.values, random).map((value, index) => ({
        id: `card-${value}`,
        value,
        home: homes[index]!,
        slot: null,
      })),
      lifted: null,
      caption: level.direction === "asc" ? "Urutkan dari yang kecil" : "Urutkan dari yang besar",
      done: false,
    };
  },

  intro: (state) => [{ phrase: state.direction === "asc" ? "sort-up" : "sort-down" }],

  reduce(state, event) {
    if (state.done) return still(state);
    switch (event.type) {
      case "down": {
        const card = state.cards.find((each) => each.slot === null && insideBox(each.home, 50, 51, event.point));
        if (!card) return still(state);
        return still({ ...state, lifted: { id: card.id, from: event.point, to: event.point, moved: false } });
      }
      case "move": {
        const { lifted } = state;
        if (!lifted) return still(state);
        const moved = lifted.moved || distance(lifted.from, event.point) > TAP_SLACK;
        return still({ ...state, lifted: { ...lifted, to: event.point, moved } });
      }
      case "up": {
        const { lifted } = state;
        if (!lifted) return still(state);
        const tapped = !lifted.moved && distance(lifted.from, event.point) <= TAP_SLACK;
        return tapped || event.point.y < SLOT_AREA_BOTTOM ? place(state, lifted.id) : still({ ...state, lifted: null });
      }
      case "cancel":
        return still({ ...state, lifted: null });
      case "activate":
        return place(state, event.itemId);
      case "timer":
        return still(state);
    }
  },
};
