import type { Point } from "@/lib/engines/types";

/** The tip sits on `at`. */
export function PlayCrayon({ at, color }: { at: Point; color: string }) {
  return (
    <g transform={`translate(${at.x} ${at.y})`} fill={color} pointerEvents="none">
      <path d="M0 0 9-20 27-11Z" />
      <path d="M5-22 31-9 69-85 43-98Z" />
      <path d="M12-36 38-23 44-35 18-48ZM36-83 62-70 65-76 39-89Z" fill="#fff" opacity=".45" />
    </g>
  );
}
