import type { Point } from "./types";

export const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Index of the closest point within `radius`, or -1. */
export function nearestIndex(points: readonly Point[], target: Point, radius: number): number {
  let best = -1;
  let limit = radius;
  points.forEach((point, index) => {
    const gap = distance(point, target);
    if (gap < limit) {
      limit = gap;
      best = index;
    }
  });
  return best;
}

export const insideBox = (center: Point, halfWidth: number, halfHeight: number, target: Point): boolean =>
  Math.abs(center.x - target.x) < halfWidth && Math.abs(center.y - target.y) < halfHeight;
