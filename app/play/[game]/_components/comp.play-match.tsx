import { ItemFace, ItemTile } from "@/components/comp.item-tile";
import { itemLabel } from "@/content/items";
import type { MatchState, MatchTile } from "@/lib/engines/match";
import type { Point } from "@/lib/engines/types";
import type { ViewProps } from "./comp.play-board";
import { PlayCrayon } from "./comp.play-crayon";
import { shakeClass } from "./use-play-engine";

const lineColor = (row: number) => `var(--line-${row + 1})`;
/** Where a line leaves or reaches a tile. */
const edge = (tile: MatchTile): Point => ({ x: tile.x + (tile.side === "left" ? 58 : -60), y: tile.y });

function arrowPath(from: Point, to: Point): string {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const barb = (turn: number) =>
    `${Math.round(to.x - 24 * Math.cos(angle + turn))} ${Math.round(to.y - 24 * Math.sin(angle + turn))}`;
  return `M${from.x} ${from.y} L${to.x} ${to.y} M${barb(0.55)} L${to.x} ${to.y} L${barb(-0.55)}`;
}

export function PlayMatch({ state, shake, control }: ViewProps<MatchState>) {
  const left = state.tiles.filter((tile) => tile.side === "left");
  const right = state.tiles.filter((tile) => tile.side === "right");
  const selected = state.tiles.find((tile) => tile.id === state.selectedId);
  const pulling = selected && state.pointer ? { from: edge(selected), to: state.pointer, color: lineColor(selected.row) } : null;
  return (
    <>
      <g fill="none" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none">
        {left.map((tile) => {
          const target = right.find((other) => tile.link !== null && other.link === tile.link);
          return target && <path key={tile.id} stroke={lineColor(tile.row)} d={arrowPath(edge(tile), edge(target))} />;
        })}
        {pulling && (
          <path stroke={pulling.color} strokeWidth="11" d={`M${pulling.from.x} ${pulling.from.y} L${pulling.to.x} ${pulling.to.y}`} />
        )}
      </g>
      {state.tiles.map((tile) => (
        <g key={tile.id} transform={`translate(${tile.x} ${tile.y})`}>
          <g
            className={shakeClass(shake, tile.id)}
            {...control(tile.id, `${tile.side === "left" ? "Kiri" : "Kanan"}, ${itemLabel(tile.item)}`)}
          >
            <ItemTile
              width={100}
              height={82}
              selected={tile.id === state.selectedId}
              lockedColor={tile.link === null ? undefined : lineColor(tile.link)}
            >
              <ItemFace item={tile.item} />
            </ItemTile>
          </g>
        </g>
      ))}
      {pulling && <PlayCrayon at={pulling.to} color={pulling.color} />}
    </>
  );
}
