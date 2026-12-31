/** One dot per question; green once answered. */
export function PlayProgress({ total, finished }: { total: number; finished: number }) {
  return (
    <g aria-hidden="true">
      {Array.from({ length: total }, (_, index) => (
        <circle
          key={index}
          cx={200 + (index - (total - 1) / 2) * 22}
          cy="8"
          r="6"
          fill={index < finished ? "var(--game-trace)" : "var(--color-guide)"}
        />
      ))}
    </g>
  );
}
