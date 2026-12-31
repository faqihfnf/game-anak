import type { SpeakItem } from "@/content/speech";

/** Board coordinates: 400 wide, y from -22 to 422. */
export type Point = { x: number; y: number };

export type PlayEvent =
  | { type: "down" | "move" | "up"; point: Point }
  | { type: "cancel" }
  /** Keyboard and screen readers. */
  | { type: "activate"; itemId: string }
  /** Answers a `timer` effect. */
  | { type: "timer" };

export type Effect =
  | { type: "speak"; items: SpeakItem[] }
  | { type: "tone"; step: number }
  | { type: "shake"; itemIds: string[] }
  /**
   * Ask the board for one `timer` event. The board drops it when the level changes.
   * With `afterSpeech`, the wait starts once the sentence in the same step has been heard.
   */
  | { type: "timer"; ms: number; afterSpeech?: boolean }
  | { type: "complete" };

export type BaseState = {
  /** Line under the board, for the adult. */
  caption: string;
  /** Question the child must hear. Without sound the board shows it for the adult to read. */
  prompt?: SpeakItem[];
  done: boolean;
};

export type Step<State> = { state: State; effects: Effect[] };

export type Engine<Level, State extends BaseState> = {
  init: (level: Level, random: () => number) => State;
  /** Spoken when the level opens. */
  intro: (state: State) => SpeakItem[];
  reduce: (state: State, event: PlayEvent) => Step<State>;
};

export const still = <State>(state: State): Step<State> => ({ state, effects: [] });
