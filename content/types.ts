export type ItemKind = "number" | "count" | "upper" | "lower" | "color" | "shape" | "hijaiyah";

export type Item = { kind: ItemKind; value: string };

/** `id` is permanent: saved progress points to it. `name` is only read by adults and screen readers. */
type LevelBase = { id: string; tag: string; name: string };

export type ConnectDotsLevel = LevelBase & { engine: "connect-dots"; pictureId: string };
export type MatchLevel = LevelBase & {
  engine: "match";
  values: string[];
  rows: 3 | 4;
  left: ItemKind;
  right: ItemKind;
};
export type ListenPickLevel = LevelBase & {
  engine: "listen-pick";
  kind: ItemKind;
  values: string[];
  rounds: number;
};
export type OrderLevel = LevelBase & {
  engine: "order";
  mode: "number" | "size";
  values: number[];
  direction: "asc" | "desc";
};
export type PatternLevel = LevelBase & {
  engine: "pattern";
  unit: string;
  look: "shape" | "number";
  /** Shapes standing for A, B, C. Empty for number patterns. */
  members: string[];
  rounds: number;
};
export type TraceLevel = LevelBase & { engine: "trace"; glyphs: string[] };

export type Level =
  | ConnectDotsLevel
  | MatchLevel
  | ListenPickLevel
  | OrderLevel
  | PatternLevel
  | TraceLevel;

export type GameId =
  | "connect-dots"
  | "match"
  | "trace"
  | "listen-pick"
  | "order"
  | "pattern"
  | "hijaiyah";

export type Game = {
  id: GameId;
  name: string;
  color: string;
  /** Unfinished games are dimmed on the home screen and cannot be opened. */
  ready: boolean;
  levels: Level[];
};
