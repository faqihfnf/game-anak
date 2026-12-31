import { GlyphArrow, GlyphDots, GlyphStart, GlyphTrack, toPoints } from "@/components/comp.glyph-stroke";
import { GLYPHS } from "@/content/glyphs";
import { glyphFinished, MARKER_ID, markerPoint, type TraceState } from "@/lib/engines/trace";
import type { ViewProps } from "./comp.play-board";
import { PlayCrayon } from "./comp.play-crayon";
import { shakeClass } from "./use-play-engine";

const COLOR = "var(--game-trace)";

export function PlayTrace({ state, shake }: ViewProps<TraceState>) {
  const paths = GLYPHS[state.glyphs[state.index]!]!;
  const marker = markerPoint(state);
  const current = state.strokes[state.stroke];
  return (
    // A new glyph starts with fresh elements, so nothing of the previous one animates into it.
    <g key={state.index} className={glyphFinished(state) ? "pop" : undefined}>
      {paths.map((path) => (
        <GlyphTrack key={path} path={path} />
      ))}
      {paths.map((path) => (
        <GlyphDots key={path} path={path} />
      ))}
      {state.strokes.slice(0, state.stroke + 1).map((points, index) => (
        <polyline
          key={index}
          points={toPoints(index < state.stroke ? points : points.slice(0, state.progress + 1))}
          fill="none"
          stroke={COLOR}
          strokeWidth="34"
          strokeLinecap="round"
          strokeLinejoin="round"
          // A single point would show as a blob before the child has written anything.
          opacity={index === state.stroke && state.progress === 0 ? 0 : 1}
        />
      ))}
      {state.strokes.map(
        (points, index) =>
          index > state.stroke && <GlyphStart key={index} at={points[0]!} label={String(index + 1)} color={COLOR} filled={false} />,
      )}
      {current && marker && (
        <>
          {state.progress === 0 && <GlyphArrow samples={current} color={COLOR} />}
          <g className={shakeClass(shake, MARKER_ID)}>
            {!state.tracing && (
              <circle className="halo" cx={marker.x} cy={marker.y} r="29" fill={COLOR} opacity=".3" />
            )}
            <GlyphStart at={current[0]!} label={String(state.stroke + 1)} color={COLOR} filled />
            {state.progress > 0 && !state.tracing && (
              <circle cx={marker.x} cy={marker.y} r="14" fill="#fff" stroke={COLOR} strokeWidth="6" />
            )}
          </g>
        </>
      )}
      {state.tracing && state.pointer && <PlayCrayon at={state.pointer} color={COLOR} />}
    </g>
  );
}
