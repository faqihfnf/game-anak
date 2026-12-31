import type { ReactNode } from "react";
import type { Item } from "@/content/types";

/** Drawn around (0, 0), about 30 wide. */
export const Apple = ({ x = 0, y = 0, scale = 1 }: { x?: number; y?: number; scale?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0-8C-7-14-15-8-14 1-13 10-6 14 0 11 6 14 13 10 14 1 15-8 7-14 0-8Z" fill="#e8433f" />
    <path d="M0-8q0-6 4-9" stroke="#8a4b2a" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>
);

const APPLE_SPOTS: Record<string, [number, number][]> = {
  "1": [[0, 2]],
  "2": [[-20, 2], [20, 2]],
  "3": [[0, -15], [-20, 19], [20, 19]],
  "4": [[-20, -15], [20, -15], [-20, 19], [20, 19]],
  "5": [[-30, -15], [0, -15], [30, -15], [-16, 19], [16, 19]],
};

/** One item drawn around (0, 0). `size` is the text size in board units. */
export function ItemFace({ item, size = 46 }: { item: Item; size?: number }) {
  switch (item.kind) {
    case "count":
      return APPLE_SPOTS[item.value]?.map(([x, y]) => <Apple key={`${x},${y}`} x={x} y={y} />);
    case "hijaiyah":
      return (
        <text className="board-arabic" lang="ar" direction="rtl" fontSize={size} y={size * 0.2}>
          {item.value}
        </text>
      );
    default:
      return (
        <text className="board-text" fontSize={size} y={size * 0.08}>
          {item.kind === "lower" ? item.value.toLowerCase() : item.value}
        </text>
      );
  }
}

type TileProps = {
  width: number;
  height: number;
  /** Outline once the tile is part of the answer. */
  lockedColor?: string;
  selected?: boolean;
  children: ReactNode;
};

export function ItemTile({ width, height, lockedColor, selected = false, children }: TileProps) {
  return (
    <>
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx="20"
        fill={selected ? "var(--color-selected)" : "#fff"}
        stroke={lockedColor ?? (selected ? "var(--color-action)" : "var(--color-ink)")}
        strokeWidth={lockedColor || selected ? 7 : 4}
      />
      {children}
    </>
  );
}
