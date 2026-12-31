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

const COLORS: Record<string, string> = {
  merah: "#e8433f",
  biru: "#2566d8",
  kuning: "#ffc21c",
  hijau: "#1b9a59",
};

/** Every shape always keeps the same color. `r` is half its height. */
function Shape({ name, r }: { name: string; r: number }) {
  const round = { strokeWidth: r * 0.18, strokeLinejoin: "round" } as const;
  switch (name) {
    case "lingkaran":
      return <circle r={r} fill={COLORS.merah} />;
    case "segitiga":
      return (
        <path
          d={`M0 ${-r * 0.95} L${r * 1.08} ${r * 0.95} H${-r * 1.08}Z`}
          fill={COLORS.biru}
          stroke={COLORS.biru}
          {...round}
        />
      );
    case "persegi":
      return <rect x={-r * 0.92} y={-r * 0.92} width={r * 1.84} height={r * 1.84} rx={r * 0.14} fill={COLORS.hijau} />;
    case "bintang": {
      const corners = Array.from({ length: 10 }, (_, index) => {
        const reach = index % 2 === 0 ? r * 1.08 : r * 0.5;
        const angle = (index * Math.PI) / 5 - Math.PI / 2;
        return `${(reach * Math.cos(angle)).toFixed(1)},${(reach * Math.sin(angle) + r * 0.08).toFixed(1)}`;
      });
      return <polygon points={corners.join(" ")} fill={COLORS.kuning} stroke={COLORS.kuning} {...round} />;
    }
    default:
      return null;
  }
}

/** One item drawn around (0, 0). `size` is the text size in board units. */
export function ItemFace({ item, size = 46 }: { item: Item; size?: number }) {
  switch (item.kind) {
    case "count":
      return APPLE_SPOTS[item.value]?.map(([x, y]) => <Apple key={`${x},${y}`} x={x} y={y} />);
    case "shape":
      return <Shape name={item.value} r={size * 0.55} />;
    case "color":
      return <circle r={size * 0.6} fill={COLORS[item.value]} />;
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
  lockedWidth?: number;
  selected?: boolean;
  children: ReactNode;
};

export function ItemTile({ width, height, lockedColor, lockedWidth = 7, selected = false, children }: TileProps) {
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
        strokeWidth={lockedColor ? lockedWidth : selected ? 7 : 4}
      />
      {children}
    </>
  );
}
