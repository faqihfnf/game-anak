import { GlyphArrow, GlyphDots, GlyphStart, GlyphTrack } from "@/components/comp.glyph-stroke";
import { samplePath } from "@/lib/engines/path";

export function GlyphPreview({ glyph, strokes }: { glyph: string; strokes: readonly string[] }) {
  const samples = strokes.map((stroke) => samplePath(stroke, 6));
  return (
    <figure className="rounded-tile bg-paper p-1 text-center">
      <svg viewBox="60 20 280 360" role="img" aria-label={`Goresan ${glyph}`}>
        {strokes.map((stroke) => (
          <GlyphTrack key={stroke} path={stroke} />
        ))}
        {strokes.map((stroke) => (
          <GlyphDots key={stroke} path={stroke} />
        ))}
        {samples.map((points, index) => (
          <g key={index}>
            <GlyphArrow samples={points} color={`var(--line-${index + 1})`} />
            <circle cx={points.at(-1)!.x} cy={points.at(-1)!.y} r="7" fill={`var(--line-${index + 1})`} />
          </g>
        ))}
        {samples.map((points, index) => {
          // Strokes sharing a start point are fanned out here so that every number can be read.
          const shared = samples.slice(0, index).filter((other) => other[0]!.x === points[0]!.x && other[0]!.y === points[0]!.y);
          const at = { x: points[0]!.x + shared.length * 34, y: points[0]!.y - shared.length * 12 };
          return <GlyphStart key={index} at={at} label={String(index + 1)} color={`var(--line-${index + 1})`} filled />;
        })}
      </svg>
      <figcaption>
        {glyph}: {strokes.length} goresan
      </figcaption>
    </figure>
  );
}
