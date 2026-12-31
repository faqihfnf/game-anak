import { describe, expect, it } from "vitest";
import { findGame } from "@/content/games";
import type { MatchLevel } from "@/content/types";
import { match, type MatchState, type MatchTile } from "./match";
import type { Effect, PlayEvent } from "./types";

const levels = findGame("match")!.levels as MatchLevel[];
const level = levels[0]!;

function play(state: MatchState, events: PlayEvent[]) {
  const effects: Effect[] = [];
  for (const event of events) {
    const step = match.reduce(state, event);
    state = step.state;
    effects.push(...step.effects);
  }
  return { state, effects };
}

const start = () => match.init(level, Math.random);
const side = (state: MatchState, name: MatchTile["side"]) => state.tiles.filter((tile) => tile.side === name);
const partner = (state: MatchState, tile: MatchTile) =>
  state.tiles.find((other) => other.side !== tile.side && other.item.value === tile.item.value)!;
const stranger = (state: MatchState, tile: MatchTile) =>
  state.tiles.find((other) => other.side !== tile.side && other.item.value !== tile.item.value)!;
const tap = (tile: MatchTile): PlayEvent[] => [
  { type: "down", point: tile },
  { type: "up", point: tile },
];
const drag = (from: MatchTile, to: MatchTile): PlayEvent[] => [
  { type: "down", point: from },
  { type: "move", point: { x: 200, y: 200 } },
  { type: "up", point: to },
];

describe("match", () => {
  it("never starts with every answer already level with its pair", () => {
    for (const each of levels) {
      for (const random of [() => 0, () => 0.999, ...Array<() => number>(50).fill(Math.random)]) {
        const state = match.init(each, random);
        const values = (name: MatchTile["side"]) => side(state, name).map((tile) => tile.item.value);
        expect(values("right")).not.toEqual(values("left"));
        expect(values("right").sort()).toEqual(values("left").sort());
        expect(values("left")).toHaveLength(each.rows);
      }
    }
  });

  it("finishes by dragging every pair", () => {
    let state = start();
    const seen: Effect[] = [];
    for (const tile of side(state, "left")) {
      const result = play(state, drag(tile, partner(state, tile)));
      state = result.state;
      seen.push(...result.effects);
    }
    expect(state).toMatchObject({ done: true, caption: "Hebat!" });
    expect(seen.filter((effect) => effect.type === "complete")).toHaveLength(1);
  });

  it("finishes with two taps per pair, starting from the right", () => {
    let state = start();
    for (const tile of side(state, "right")) state = play(state, [...tap(tile), ...tap(partner(state, tile))]).state;
    expect(state.done).toBe(true);
  });

  it("shakes both tiles on a wrong pair and locks nothing", () => {
    const state = start();
    const tile = state.tiles[0]!;
    const other = stranger(state, tile);
    const result = play(state, drag(tile, other));
    expect(result.effects).toContainEqual({ type: "shake", itemIds: [tile.id, other.id] });
    expect(result.state.tiles.every((each) => each.link === null)).toBe(true);
    expect(result.state).toMatchObject({ selectedId: null, pointer: null });
  });

  it("keeps the selection when the finger lifts over empty paper", () => {
    const state = start();
    const tile = state.tiles[0]!;
    const result = play(state, [{ type: "down", point: tile }, { type: "up", point: { x: 200, y: 200 } }]);
    expect(result.state).toMatchObject({ selectedId: tile.id, pointer: null });
  });

  it("does not pair when the touch is cancelled", () => {
    const state = start();
    const result = play(state, [{ type: "down", point: state.tiles[0]! }, { type: "cancel" }]);
    expect(result.state.tiles.every((each) => each.link === null)).toBe(true);
    expect(result.state.pointer).toBeNull();
  });

  it("locks a finished pair", () => {
    const state = start();
    const tile = state.tiles[0]!;
    const paired = play(state, drag(tile, partner(state, tile))).state;
    expect(play(paired, tap(tile)).state.selectedId).toBeNull();
    expect(play(paired, [{ type: "activate", itemId: tile.id }]).effects).toEqual([]);
  });

  it("asks for a count instead of naming it", () => {
    const state = match.init(levels[3]!, Math.random);
    const apples = side(state, "right")[0]!;
    expect(play(state, tap(apples)).state.caption).toBe("Ada berapa?");
  });

  it("can be finished with the keyboard", () => {
    let state = start();
    for (const tile of side(state, "left")) {
      state = play(state, [tile, partner(state, tile)].map((each) => ({ type: "activate", itemId: each.id }))).state;
    }
    expect(state.done).toBe(true);
  });
});
