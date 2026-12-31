import type { Point } from "@/lib/engines/types";

export const toPoints = (points: readonly Point[]): string => points.map(({ x, y }) => `${x},${y}`).join(" ");

/** The wide pale track a finger follows. */
export const GlyphTrack = ({ path }: { path: string }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={path} stroke="var(--color-guide)" strokeWidth="46" />
  </g>
);

/** Dotted middle line. Drawn after every track, so no track covers it. */
export const GlyphDots = ({ path }: { path: string }) => (
  <path d={path} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeDasharray="0.1 15" />
);

/** Which way to go, a little past the start of the stroke. */
export function GlyphArrow({ samples, color }: { samples: readonly Point[]; color: string }) {
  const at = samples[Math.min(7, samples.length - 2)]!;
  const next = samples[Math.min(8, samples.length - 1)]!;
  const angle = (Math.atan2(next.y - at.y, next.x - at.x) * 180) / Math.PI;
  return (
    <path
      d="M-5-9 6 0-5 9"
      transform={`translate(${at.x} ${at.y}) rotate(${angle})`}
      fill="none"
      stroke={color}
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Numbered start of a stroke: filled while it is being written, outlined while it waits. */
export function GlyphStart({ at, label, color, filled }: { at: Point; label: string; color: string; filled: boolean }) {
  return (
    <g transform={`translate(${at.x} ${at.y})`}>
      <circle r="20" fill={filled ? color : "#fff"} stroke={color} strokeWidth="4" />
      <text className="board-text" fontSize="22" y="2" style={{ fill: filled ? "#fff" : color }}>
        {label}
      </text>
    </g>
  );
}
