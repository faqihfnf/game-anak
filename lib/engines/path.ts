import { distance } from "./geometry";
import type { Point } from "./types";

/** Straight pieces per curve before measuring; fine enough for a 400-unit board. */
const CURVE_PIECES = 64;

const between = (a: Point, b: Point, t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

function curvePoint(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const a = between(p0, p1, t);
  const b = between(p1, p2, t);
  const c = between(p2, p3, t);
  return between(between(a, b, t), between(b, c, t), t);
}

/** Turns absolute M, L and C commands into a chain of points. */
function flatten(d: string): Point[] {
  const points: Point[] = [];
  for (const [, command, body] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const numbers = (body!.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    const pairs: Point[] = [];
    for (let i = 0; i + 1 < numbers.length; i += 2) pairs.push({ x: numbers[i]!, y: numbers[i + 1]! });
    if (command === "M" || command === "L") {
      points.push(...pairs);
    } else if (command === "C") {
      for (let i = 0; i + 2 < pairs.length; i += 3) {
        const from = points.at(-1)!;
        for (let piece = 1; piece <= CURVE_PIECES; piece++) {
          points.push(curvePoint(from, pairs[i]!, pairs[i + 1]!, pairs[i + 2]!, piece / CURVE_PIECES));
        }
      }
    } else {
      throw new Error(`Unsupported path command: ${command}`);
    }
  }
  return points;
}

/** Points along the path at even distances of about `spacing`, including both ends. */
export function samplePath(d: string, spacing: number): Point[] {
  const chain = flatten(d);
  const lengths = chain.map((point, index) => (index === 0 ? 0 : distance(chain[index - 1]!, point)));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const count = Math.max(1, Math.round(total / spacing));
  const samples: Point[] = [chain[0]!];
  let index = 1;
  let walked = 0;
  for (let step = 1; step < count; step++) {
    const goal = (total * step) / count;
    while (walked + lengths[index]! < goal) walked += lengths[index++]!;
    samples.push(between(chain[index - 1]!, chain[index]!, (goal - walked) / lengths[index]!));
  }
  samples.push(chain.at(-1)!);
  return samples;
}

/** Points on the straight way from `from` to `to`, at most `spacing` apart, without `from`. */
export function fillGap(from: Point, to: Point, spacing: number): Point[] {
  const count = Math.max(1, Math.ceil(distance(from, to) / spacing));
  return Array.from({ length: count }, (_, index) => between(from, to, (index + 1) / count));
}
