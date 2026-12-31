import { describe, expect, it } from "vitest";
import { GLYPHS } from "@/content/glyphs";
import type { TraceLevel } from "@/content/types";
import { distance } from "./geometry";
import { glyphFinished, MARKER_ID, markerPoint, TRACE, trace, type TraceState } from "./trace";
import type { Effect, PlayEvent, Point } from "./types";

const start = (...glyphs: string[]): TraceState =>
  trace.init({ id: "t", engine: "trace", tag: "", name: "", glyphs } satisfies TraceLevel, Math.random);

function play(state: TraceState, events: PlayEvent[]) {
  const effects: Effect[] = [];
  for (const event of events) {
    const step = trace.reduce(state, event);
    state = step.state;
    effects.push(...step.effects);
  }
  return { state, effects };
}

const down = (point: Point): PlayEvent => ({ type: "down", point });
const move = (point: Point): PlayEvent => ({ type: "move", point });
const up = (point: Point): PlayEvent => ({ type: "up", point });
const every = (points: readonly Point[], step: number) =>
  points.filter((_, index) => index % step === 0 || index === points.length - 1);

/** Follows a stroke, reporting one position in `step`, each moved by `wobble`. */
function follow(points: readonly Point[], step = 1, wobble: (index: number) => Point = () => ({ x: 0, y: 0 })): PlayEvent[] {
  const path = every(points, step).map((point, index) => {
    const by = wobble(index);
    return { x: point.x + by.x, y: point.y + by.y };
  });
  return [down(path[0]!), ...path.slice(1).map(move), up(path.at(-1)!)];
}
const followAll = (state: TraceState, ...rest: [number?, ((index: number) => Point)?]) =>
  state.strokes.flatMap((points) => follow(points, ...rest));

describe("trace: following the line", () => {
  for (const glyph of Object.keys(GLYPHS)) {
    it(`finishes ${glyph} with a careful, a fast and a shaky finger`, () => {
      const state = start(glyph);
      const shaky = (index: number) => ({ x: index % 2 ? 14 : -14, y: index % 3 ? 10 : -10 });
      for (const events of [followAll(state), followAll(state, 5), followAll(state, 2, shaky)]) {
        const result = play(state, events);
        expect(result.state).toMatchObject({ done: true, caption: "Hebat!" });
        expect(result.effects.filter((effect) => effect.type === "complete")).toHaveLength(1);
        expect(result.effects.filter((effect) => effect.type === "tone")).toHaveLength(state.strokes.length);
      }
    });
  }

  it("fills in a straight stroke drawn in one fast move", () => {
    const state = start("I");
    const line = state.strokes[0]!;
    expect(play(state, [down(line[0]!), move(line.at(-1)!)]).state.done).toBe(true);
  });
});

describe("trace: shortcuts", () => {
  /** Two moments where the 8 passes the same place, far apart along the stroke. */
  function crossing(points: readonly Point[]) {
    let best = { first: 0, second: 0, gap: Infinity };
    points.forEach((a, first) =>
      points.forEach((b, second) => {
        const gap = distance(a, b);
        if (second - first > 30 && first > 10 && second < points.length - 10 && gap < best.gap) best = { first, second, gap };
      }),
    );
    return best;
  }

  it("does not jump to the other branch where the 8 crosses itself", () => {
    const state = start("8");
    const line = state.strokes[0]!;
    const { first, second, gap } = crossing(line);
    expect(gap).toBeLessThan(8);
    // Up to the crossing, then along the last branch instead of the next one.
    const wrongWay = [...line.slice(0, first + 1), ...line.slice(second)];
    const result = play(state, [down(wrongWay[0]!), ...wrongWay.slice(1).map(move)]);
    expect(result.state.done).toBe(false);
    expect(result.state.progress).toBeLessThan(first + 12);
  });

  it("does not finish a closed shape from its starting point", () => {
    for (const glyph of ["0", "O", "8"]) {
      const state = start(glyph);
      const at = state.strokes[0]![0]!;
      const circling = Array.from({ length: 60 }, (_, i) => move({ x: at.x + 12 * Math.cos(i), y: at.y + 12 * Math.sin(i) }));
      const result = play(state, [down(at), ...circling]);
      expect(result.state.done).toBe(false);
      expect(result.state.progress).toBeLessThan(9);
    }
  });

  it("does not follow a finger that cuts straight across", () => {
    const state = start("C");
    const line = state.strokes[0]!;
    const result = play(state, [down(line[0]!), move(line.at(-1)!)]);
    expect(result.state.done).toBe(false);
  });
});

describe("trace: straying and lifting", () => {
  const half = (state: TraceState) => state.strokes[0]!.slice(0, 20);

  it("stops the stroke but keeps progress when the finger strays", () => {
    const state = start("I");
    const reached = play(state, [down(half(state)[0]!), ...half(state).slice(1).map(move)]).state;
    const at = markerPoint(reached)!;
    const result = play(reached, [move({ x: at.x + TRACE.stray + 10, y: at.y })]);
    expect(result.state.tracing).toBe(false);
    // On its way out the finger may still touch the points right ahead, never more.
    expect(result.state.progress).toBeGreaterThanOrEqual(reached.progress);
    expect(result.state.progress).toBeLessThanOrEqual(reached.progress + TRACE.lookAhead);
    expect(result.effects).toEqual([
      { type: "shake", itemIds: [MARKER_ID] },
      { type: "speak", items: [{ phrase: "go-on-here" }] },
    ]);
  });

  it("says so only once per stray", () => {
    const state = start("I");
    const away = [100, 110, 120, 130].map((dx) => move({ x: 200 + dx, y: 65 }));
    const { effects } = play(state, [down({ x: 200, y: 65 }), ...away]);
    expect(effects.filter((effect) => effect.type === "shake")).toHaveLength(1);
  });

  it("goes on when a strayed finger comes back to the marker", () => {
    const state = start("I");
    const line = state.strokes[0]!;
    const result = play(state, [
      down(line[0]!),
      ...half(state).slice(1).map(move),
      move({ x: 330, y: 180 }),
      move(line[19]!),
      ...line.slice(20).map(move),
    ]);
    expect(result.state.done).toBe(true);
  });

  it("continues after the finger lifts, at any moment", () => {
    const state = start("8");
    const line = state.strokes[0]!;
    const pieces: PlayEvent[] = [];
    for (let from = 0; from < line.length; from += 9) pieces.push(...follow(line.slice(from, from + 10)));
    expect(play(state, pieces).state.done).toBe(true);
  });

  it("does not start far from the marker, and shows where to start", () => {
    const state = start("I");
    const line = state.strokes[0]!;
    const result = play(state, [down(line.at(-1)!), move({ x: 200, y: 300 }), up({ x: 200, y: 300 })]);
    expect(result.state.progress).toBe(0);
    expect(result.effects).toEqual([
      { type: "shake", itemIds: [MARKER_ID] },
      { type: "speak", items: [{ phrase: "start-here" }] },
    ]);
  });
});

describe("trace: strokes and glyphs", () => {
  it("asks for strokes in order", () => {
    const state = start("T");
    const second = play(state, follow(state.strokes[1]!)).state;
    // The bar of the T passes the start of the first stroke, so a few points there are fine.
    expect(second.stroke).toBe(0);
    expect(second.progress).toBeLessThanOrEqual(TRACE.lookAhead);
    expect(play(state, follow(state.strokes[0]!)).state).toMatchObject({ stroke: 1, progress: 0, done: false });
  });

  it("names a finished glyph, waits, then opens the next one", () => {
    const state = start("1", "2");
    const finished = play(state, followAll(state));
    expect(glyphFinished(finished.state)).toBe(true);
    expect(finished.effects.slice(-2)).toEqual([
      { type: "speak", items: [{ item: { kind: "number", value: "1" } }] },
      { type: "timer", ms: TRACE.nextGlyphMs },
    ]);
    const { state: next } = play(finished.state, [down({ x: 200, y: 200 }), { type: "timer" }]);
    expect(next).toMatchObject({ index: 1, stroke: 0, progress: 0, caption: "2 · dua" });
  });
});
