import { describe, expect, it } from "vitest";
import { findGame } from "@/content/games";
import type { OrderLevel } from "@/content/types";
import { cardPosition, order, slotSpots, type OrderState } from "./order";
import type { Effect, PlayEvent, Point } from "./types";

const levels = findGame("order")!.levels as OrderLevel[];
const level = (id: string) => levels.find((each) => each.id === id)!;
const start = (id = "order-5") => order.init(level(id), Math.random);
const home = (state: OrderState, value: number) => state.cards.find((card) => card.value === value)!.home;

function play(state: OrderState, events: PlayEvent[]) {
  const effects: Effect[] = [];
  for (const event of events) {
    const step = order.reduce(state, event);
    state = step.state;
    effects.push(...step.effects);
  }
  return { state, effects };
}
const tap = (point: Point): PlayEvent[] => [{ type: "down", point }, { type: "up", point }];
const drag = (from: Point, to: Point): PlayEvent[] => [
  { type: "down", point: from },
  { type: "move", point: to },
  { type: "up", point: to },
];

describe("order", () => {
  it("never deals the cards already in order", () => {
    for (const each of levels) {
      for (const random of [() => 0.999, ...Array<() => number>(50).fill(Math.random)]) {
        const dealt = order.init(each, random).cards.map((card) => card.value);
        expect(dealt).not.toEqual(each.values);
        expect([...dealt].sort()).toEqual([...each.values].sort());
      }
    }
  });

  it("finishes every level by tapping in order", () => {
    for (const each of levels) {
      let state = order.init(each, Math.random);
      for (const value of each.values) state = play(state, tap(home(state, value))).state;
      expect(state, each.id).toMatchObject({ done: true, caption: "Hebat!" });
      expect(state.cards.map((card) => each.values[card.slot!])).toEqual(state.cards.map((card) => card.value));
    }
  });

  it("covers descending levels", () => {
    const state = start("order-desc-5");
    expect(order.intro(state)).toEqual([{ phrase: "sort-down" }]);
    expect(play(state, tap(home(state, 1))).state.caption).toBe("Cari angka 5");
    expect(play(state, tap(home(state, 5))).state.cards.find((card) => card.value === 5)?.slot).toBe(0);
  });

  it("puts a dropped card in the first empty slot, wherever it lands in the row", () => {
    const state = start();
    const last = slotSpots(5)[4]!;
    const { state: after } = play(state, drag(home(state, 1), last));
    expect(after.cards.find((card) => card.value === 1)?.slot).toBe(0);
  });

  it("sends a wrong card home with a hint", () => {
    const state = start();
    const { state: after, effects } = play(state, drag(home(state, 4), slotSpots(5)[0]!));
    expect(after).toMatchObject({ caption: "Cari angka 1", lifted: null });
    expect(after.cards.every((card) => card.slot === null)).toBe(true);
    expect(effects[0]).toEqual({ type: "shake", itemIds: ["card-4"] });
  });

  it("asks for the smallest apple in the size level", () => {
    const state = start("order-size");
    expect(play(state, tap(home(state, 3))).state.caption).toBe("Cari yang paling kecil");
  });

  it("returns a card dropped outside the slots without a hint", () => {
    const state = start();
    const from = home(state, 4);
    const { state: after, effects } = play(state, drag(from, { x: from.x, y: 400 }));
    expect(effects).toEqual([]);
    expect(after.lifted).toBeNull();
  });

  it("does not read a long drag back to the start as a tap", () => {
    const state = start();
    const from = home(state, 1);
    const events: PlayEvent[] = [{ type: "down", point: from }, { type: "move", point: { x: 200, y: 400 } }, { type: "up", point: from }];
    expect(play(state, events).state.cards.every((card) => card.slot === null)).toBe(true);
  });

  it("moves the lifted card with the finger and drops it on cancel", () => {
    const state = start();
    const from = home(state, 2);
    const lifted = play(state, [{ type: "down", point: from }, { type: "move", point: { x: from.x + 30, y: from.y - 40 } }]).state;
    const card = lifted.cards.find((each) => each.value === 2)!;
    expect(cardPosition(lifted, card)).toEqual({ x: from.x + 30, y: from.y - 40 });
    expect(play(lifted, [{ type: "cancel" }]).state.lifted).toBeNull();
  });

  it("reads the whole row when finished", () => {
    let state = start("order-3");
    let effects: Effect[] = [];
    for (const value of [1, 2, 3]) ({ state, effects } = play(state, [{ type: "activate", itemId: `card-${value}` }]));
    expect(effects.find((effect) => effect.type === "speak")).toEqual({
      type: "speak",
      items: [...["1", "2", "3"].map((value) => ({ item: { kind: "number", value } })), { phrase: "great" }],
    });
  });
});
