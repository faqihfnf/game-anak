import { itemCaption } from "@/content/items";
import type { SpeakItem } from "@/content/speech";
import type { Item, MatchLevel } from "@/content/types";
import { insideBox } from "./geometry";
import { shuffle, shuffleAway } from "./shuffle";
import { type BaseState, type Engine, type Point, type Step, still } from "./types";

const LEFT_X = 72;
const RIGHT_X = 324;
const CENTER_Y = 198;
/** Half the catch area; the drawn tile is 100 by 82. */
const CATCH_X = 62;
const CATCH_Y = 49;

export type MatchTile = Point & {
  id: string;
  side: "left" | "right";
  /** Position in its column; picks the line color. */
  row: number;
  item: Item;
  /** Row of the left tile it is locked to. */
  link: number | null;
};

export type MatchState = BaseState & {
  tiles: readonly MatchTile[];
  selectedId: string | null;
  /** Finger position while a line is being pulled from the selected tile. */
  pointer: Point | null;
};

const find = (state: MatchState, id: string | null) => state.tiles.find((tile) => tile.id === id);

const tileAt = (state: MatchState, point: Point) =>
  state.tiles.find((tile) => tile.link === null && insideBox(tile, CATCH_X, CATCH_Y, point));

function select(state: MatchState, tile: MatchTile): Step<MatchState> {
  const counting = tile.item.kind === "count";
  const spoken: SpeakItem = counting ? { phrase: "how-many" } : { item: tile.item };
  return {
    state: { ...state, selectedId: tile.id, caption: counting ? "Ada berapa?" : tile.item.value },
    effects: [{ type: "speak", items: [spoken] }],
  };
}

function tryPair(state: MatchState, a: MatchTile, b: MatchTile): Step<MatchState> {
  const released = { ...state, selectedId: null, pointer: null };
  if (a.item.value !== b.item.value) {
    return {
      state: { ...released, caption: "Belum sama. Coba lagi, ya" },
      effects: [
        { type: "shake", itemIds: [a.id, b.id] },
        { type: "speak", items: [{ phrase: "not-same" }] },
      ],
    };
  }
  const left = a.side === "left" ? a : b;
  const matchedBefore = state.tiles.filter((tile) => tile.side === "left" && tile.link !== null).length;
  const tiles = state.tiles.map((tile) => (tile.id === a.id || tile.id === b.id ? { ...tile, link: left.row } : tile));
  const done = tiles.every((tile) => tile.link !== null);
  const name: SpeakItem = { item: left.item };
  return {
    state: { ...released, tiles, done, caption: done ? "Hebat!" : itemCaption(left.item) },
    effects: [
      { type: "tone", step: matchedBefore * 2 },
      { type: "speak", items: done ? [name, { phrase: "great" }] : [name] },
      ...(done ? [{ type: "complete" } as const] : []),
    ],
  };
}

/** Second tap on the other side tries the pair; any other tap changes the selection. */
function pick(state: MatchState, tile: MatchTile): Step<MatchState> {
  const selected = find(state, state.selectedId);
  return selected && selected.side !== tile.side ? tryPair(state, selected, tile) : select(state, tile);
}

export const match: Engine<MatchLevel, MatchState> = {
  init(level, random) {
    const chosen = new Set(shuffle(level.values, random).slice(0, level.rows));
    const left = level.values.filter((value) => chosen.has(value));
    const right = shuffleAway(left, random);
    const gap = level.rows === 3 ? 126 : 100;
    const column = (values: string[], side: MatchTile["side"]): MatchTile[] =>
      values.map((value, row) => ({
        id: `${side}-${row}`,
        side,
        row,
        x: side === "left" ? LEFT_X : RIGHT_X,
        y: CENTER_Y + (row - (level.rows - 1) / 2) * gap,
        item: { kind: side === "left" ? level.left : level.right, value },
        link: null,
      }));
    return {
      tiles: [...column(left, "left"), ...column(right, "right")],
      selectedId: null,
      pointer: null,
      caption: level.right === "count" ? "Hitung, lalu cocokkan" : "Cari pasangannya",
      done: false,
    };
  },

  intro: (state) => [
    { phrase: state.tiles.some((tile) => tile.item.kind === "count") ? "count-and-match" : "find-pair" },
  ],

  reduce(state, event) {
    if (state.done) return still(state);
    switch (event.type) {
      case "down": {
        const tile = tileAt(state, event.point);
        if (!tile) return still(state);
        const result = pick(state, tile);
        return { ...result, state: { ...result.state, pointer: result.state.selectedId ? event.point : null } };
      }
      case "move":
        return still(state.pointer ? { ...state, pointer: event.point } : state);
      case "up": {
        const selected = find(state, state.selectedId);
        const released = { ...state, pointer: null };
        const target = tileAt(state, event.point);
        if (!state.pointer || !selected || !target || target.side === selected.side) return still(released);
        return tryPair(released, selected, target);
      }
      case "cancel":
        return still({ ...state, pointer: null });
      case "activate": {
        const tile = find(state, event.itemId);
        return tile && tile.link === null ? pick(state, tile) : still(state);
      }
      case "timer":
        return still(state);
    }
  },
};
