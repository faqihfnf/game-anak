import { insideBox } from "./geometry";
import type { Point } from "./types";

export const CHOICES = 3;

/** Centers of the three answer tiles, shared by listen-pick and pattern. */
export const CHOICE_SPOTS: readonly Point[] = [74, 200, 326].map((x) => ({ x, y: 284 }));

export const choiceId = (index: number): string => `choice-${index}`;

/** Index of the answer tile under the finger, or -1. */
export const choiceAt = (point: Point): number => CHOICE_SPOTS.findIndex((spot) => insideBox(spot, 62, 70, point));
