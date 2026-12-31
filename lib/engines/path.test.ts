import { describe, expect, it } from "vitest";
import { GAMES } from "@/content/games";
import { GLYPHS } from "@/content/glyphs";
import { distance } from "./geometry";
import { fillGap, samplePath } from "./path";

describe("samplePath", () => {
  it("spaces points evenly on a line and keeps both ends", () => {
    const points = samplePath("M0 0 L60 0", 6);
    expect(points).toHaveLength(11);
    expect(points[0]).toEqual({ x: 0, y: 0 });
    expect(points.at(-1)).toEqual({ x: 60, y: 0 });
    expect(points[5]!.x).toBeCloseTo(30);
  });

  it("follows every glyph with even steps inside the board", () => {
    for (const [glyph, strokes] of Object.entries(GLYPHS)) {
      for (const points of strokes.map((stroke) => samplePath(stroke, 6))) {
        points.slice(1).forEach((point, index) => {
          // Shorter than the step only where the path turns sharply, but never standing still.
          expect(distance(points[index]!, point), glyph).toBeGreaterThan(0);
          expect(distance(points[index]!, point), glyph).toBeLessThan(6.5);
        });
        // Half of the 46-wide track has to fit on the paper too.
        for (const { x, y } of points) {
          expect(x).toBeGreaterThan(6 + 23);
          expect(x).toBeLessThan(394 - 23);
          expect(y).toBeGreaterThan(-16 + 23);
          expect(y).toBeLessThan(412 - 23);
        }
      }
    }
  });

  it("rejects commands it cannot read", () => {
    expect(() => samplePath("M0 0 Q1 1 2 2", 6)).toThrow("Unsupported");
  });
});

describe("fillGap", () => {
  it("bridges a fast move with small steps", () => {
    const steps = fillGap({ x: 0, y: 0 }, { x: 60, y: 0 }, 6);
    expect(steps).toHaveLength(10);
    expect(steps.at(-1)).toEqual({ x: 60, y: 0 });
  });

  it("returns the target when the finger did not move", () => {
    expect(fillGap({ x: 5, y: 5 }, { x: 5, y: 5 }, 6)).toEqual([{ x: 5, y: 5 }]);
  });
});

it("has strokes for every glyph used in a level", () => {
  for (const level of GAMES.flatMap((game) => game.levels)) {
    if (level.engine === "trace") for (const glyph of level.glyphs) expect(GLYPHS[glyph], glyph).toBeDefined();
  }
});
