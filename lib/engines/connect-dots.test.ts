import { describe, expect, it } from "vitest";
import type { ConnectDotsLevel } from "@/content/types";
import { connectDots, dotId, type ConnectDotsState } from "./connect-dots";
import type { Effect, PlayEvent, Point } from "./types";

const level: ConnectDotsLevel = { id: "t", engine: "connect-dots", tag: "5", name: "Rumah", pictureId: "house" };

function play(events: PlayEvent[], from: ConnectDotsState = connectDots.init(level, Math.random)) {
  let state = from;
  const effects: Effect[] = [];
  for (const event of events) {
    const step = connectDots.reduce(state, event);
    state = step.state;
    effects.push(...step.effects);
  }
  return { state, effects };
}

const points = connectDots.init(level, Math.random).points;
const dot = (index: number): Point => points[index]!;
const down = (point: Point): PlayEvent => ({ type: "down", point });
const move = (point: Point): PlayEvent => ({ type: "move", point });
const up = (point: Point): PlayEvent => ({ type: "up", point });
const types = (effects: Effect[]) => effects.map((effect) => effect.type);

describe("connect-dots", () => {
  it("finishes when dots are tapped in order", () => {
    const { state, effects } = play(points.flatMap((point) => [down(point), up(point)]));
    expect(state).toMatchObject({ done: true, step: 5, caption: "Rumah!", pointer: null });
    expect(types(effects).filter((type) => type === "complete")).toHaveLength(1);
  });

  it("finishes in a single drag", () => {
    const { state } = play([down(dot(0)), ...points.slice(1).map(move)]);
    expect(state.done).toBe(true);
  });

  it("answers a wrong tap with a hint and no lost progress", () => {
    const start = play([down(dot(0)), up(dot(0)), down(dot(1)), up(dot(1))]).state;
    const { state, effects } = play([down(dot(4))], start);
    expect(state).toMatchObject({ step: 2, pointer: null, caption: "Itu 5. Cari angka 3" });
    expect(effects[0]).toEqual({ type: "shake", itemIds: [dotId(2)] });
  });

  it("does not treat passing over another dot as a mistake", () => {
    const { state, effects } = play([down(dot(0)), move(dot(3))]);
    expect(state.step).toBe(1);
    expect(types(effects)).not.toContain("shake");
  });

  it("keeps progress when the finger lifts, then continues from anywhere", () => {
    const lifted = play([down(dot(0)), move(dot(1)), up({ x: 10, y: 10 })]).state;
    expect(lifted).toMatchObject({ step: 2, pointer: null });
    expect(play([down({ x: 20, y: 400 }), move(dot(2))], lifted).state.step).toBe(3);
  });

  it("does not start a line before the first dot", () => {
    expect(play([down({ x: 380, y: 20 }), move(dot(0))]).state.step).toBe(0);
  });

  it("uses a wider radius for tapping than for dragging", () => {
    const beside = (index: number): Point => ({ x: dot(index).x + 38, y: dot(index).y });
    expect(play([down(beside(0))]).state.step).toBe(1);
    expect(play([down(dot(0)), move(beside(1))]).state.step).toBe(1);
  });

  it("can be finished with the keyboard", () => {
    const { state } = play(points.map((_, index) => ({ type: "activate", itemId: dotId(index) })));
    expect(state.done).toBe(true);
  });

  it("ignores input after the picture is finished", () => {
    const { state } = play(points.map(down));
    expect(play([down(dot(0))], state)).toEqual({ state, effects: [] });
  });
});
