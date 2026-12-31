import { GLYPHS } from "@/content/glyphs";
import { itemCaption, itemVoice } from "@/content/items";
import type { SpeakItem } from "@/content/speech";
import type { Item, TraceLevel } from "@/content/types";
import { distance } from "./geometry";
import { fillGap, samplePath } from "./path";
import { type BaseState, type Effect, type Engine, type Point, type Step, still } from "./types";

/** Every tolerance of this game, in board units. Starting values: tune them after a child has tried. */
export const TRACE = {
  /** Distance between points along a stroke, and between filled-in finger positions. */
  spacing: 6,
  /** A stroke starts or goes on when the finger is this close to its last point. */
  grab: 48,
  /** A point counts as reached within this distance. */
  reach: 30,
  /** How many points ahead may be reached at once. This stops jumps where a line crosses itself. */
  lookAhead: 5,
  /** Further from the last point than this, the stroke stops. */
  stray: 75,
  nextGlyphMs: 900,
} as const;

export const MARKER_ID = "marker";

export type TraceState = BaseState & {
  glyphs: readonly string[];
  index: number;
  /** Points along each stroke of the current glyph. */
  strokes: readonly (readonly Point[])[];
  /** Stroke being written; equals strokes.length once the glyph is finished. */
  stroke: number;
  /** Index of the last point reached in that stroke. */
  progress: number;
  /** Finger position, kept while the finger is down. */
  pointer: Point | null;
  /** The finger is on the line. */
  tracing: boolean;
};

const glyphItem = (glyph: string): Item => ({ kind: /\d/.test(glyph) ? "number" : "upper", value: glyph });

const currentGlyph = (state: TraceState): string => state.glyphs[state.index]!;

const glyphCaption = (glyph: string): string =>
  /\d/.test(glyph) ? itemCaption(glyphItem(glyph)) : `${glyph} · ${itemVoice(glyphItem(glyph)).text}`;

export const glyphFinished = (state: TraceState): boolean => state.stroke >= state.strokes.length;

/** Where the finger has to be. Null once the glyph is finished. */
export const markerPoint = (state: TraceState): Point | null => state.strokes[state.stroke]?.[state.progress] ?? null;

function openGlyph(state: TraceState, index: number): TraceState {
  const glyph = state.glyphs[index]!;
  const paths = GLYPHS[glyph];
  if (!paths) throw new Error(`Unknown glyph: ${glyph}`);
  return {
    ...state,
    index,
    strokes: paths.map((path) => samplePath(path, TRACE.spacing)),
    stroke: 0,
    progress: 0,
    tracing: false,
    caption: glyphCaption(glyph),
  };
}

const onlyMarker = (state: TraceState): Effect[] => [
  { type: "shake", itemIds: [MARKER_ID] },
  { type: "speak", items: [{ phrase: state.stroke === 0 && state.progress === 0 ? "start-here" : "go-on-here" }] },
];

/** Moves the finger one small step and carries the line along with it. */
function advance(state: TraceState, finger: Point): Step<TraceState> {
  const points = state.strokes[state.stroke];
  if (!points) return still(state);
  const gap = distance(points[state.progress]!, finger);

  if (!state.tracing) return still(gap <= TRACE.grab ? { ...state, tracing: true } : state);
  if (gap > TRACE.stray) return { state: { ...state, tracing: false }, effects: onlyMarker(state) };

  let progress = state.progress;
  const limit = Math.min(state.progress + TRACE.lookAhead, points.length - 1);
  for (let index = state.progress + 1; index <= limit; index++) {
    if (distance(points[index]!, finger) < TRACE.reach) progress = index;
  }
  if (progress < points.length - 1) return still({ ...state, progress });
  return finishStroke(state);
}

function finishStroke(state: TraceState): Step<TraceState> {
  const next: TraceState = { ...state, stroke: state.stroke + 1, progress: 0, tracing: false };
  const tone: Effect = { type: "tone", step: state.stroke };
  if (!glyphFinished(next)) return { state: next, effects: [tone] };
  const done = state.index === state.glyphs.length - 1;
  const name: SpeakItem = { item: glyphItem(currentGlyph(state)) };
  return {
    state: { ...next, pointer: null, done, caption: done ? "Hebat!" : state.caption },
    effects: [
      tone,
      { type: "speak", items: done ? [name, { phrase: "great" }] : [name] },
      done ? { type: "complete" } : { type: "timer", ms: TRACE.nextGlyphMs },
    ],
  };
}

export const trace: Engine<TraceLevel, TraceState> = {
  init: (level) =>
    openGlyph(
      {
        glyphs: level.glyphs,
        index: 0,
        strokes: [],
        stroke: 0,
        progress: 0,
        pointer: null,
        tracing: false,
        caption: "",
        done: false,
      },
      0,
    ),

  intro: (state) => [{ item: glyphItem(currentGlyph(state)) }, { phrase: "follow-line" }],

  reduce(state, event) {
    if (state.done) return still(state);
    switch (event.type) {
      case "down": {
        const marker = markerPoint(state);
        if (!marker) return still(state);
        const tracing = distance(marker, event.point) <= TRACE.grab;
        const touched = { ...state, pointer: event.point, tracing };
        return tracing ? still(touched) : { state: touched, effects: onlyMarker(state) };
      }
      case "move": {
        if (!state.pointer) return still(state);
        let current = state;
        const effects: Effect[] = [];
        for (const finger of fillGap(state.pointer, event.point, TRACE.spacing)) {
          const step = advance(current, finger);
          current = step.state;
          effects.push(...step.effects);
          if (glyphFinished(current)) return { state: current, effects };
        }
        return { state: { ...current, pointer: event.point }, effects };
      }
      case "up":
      case "cancel":
        return still({ ...state, pointer: null, tracing: false });
      case "timer": {
        if (!glyphFinished(state)) return still(state);
        const next = openGlyph(state, state.index + 1);
        return { state: next, effects: [{ type: "speak", items: [{ item: glyphItem(currentGlyph(next)) }] }] };
      }
      case "activate":
        return still(state);
    }
  },
};
