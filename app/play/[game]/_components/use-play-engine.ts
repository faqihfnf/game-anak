import { useEffect, useRef, useState } from "react";
import type { Level } from "@/content/types";
import { speak, stopSpeaking } from "@/lib/audio/speak";
import { playFinishTune, playTone } from "@/lib/audio/tone";
import type { BaseState, Effect, Engine, PlayEvent } from "@/lib/engines/types";
import { getSaved } from "@/lib/storage/progress";

export type Shake = { ids: readonly string[]; turn: number };

/** Class for an element that may be shaking. */
export const shakeClass = (shake: Shake, id: string): string =>
  shake.ids.includes(id) ? `shake-${shake.turn % 2}` : "";

const soundOn = () => getSaved().settings.sound;

/** Runs one level: keeps its state, and turns the engine's effects into sound, motion and timers. */
export function usePlayEngine<L extends Level, S extends BaseState>(
  engine: Engine<L, S>,
  level: L,
  onComplete: () => void,
) {
  const [state, setState] = useState(() => engine.init(level, Math.random));
  const [shake, setShake] = useState<Shake>({ ids: [], turn: 0 });
  const live = useRef(state);
  const timer = useRef<number | undefined>(undefined);

  // One level per mount: the board is keyed by level, so leaving it drops the pending timer.
  useEffect(() => {
    if (soundOn()) void speak(engine.intro(live.current));
    return () => {
      window.clearTimeout(timer.current);
      stopSpeaking();
    };
  }, [engine]);

  function run(effect: Effect) {
    switch (effect.type) {
      case "speak":
        if (soundOn()) void speak(effect.items);
        break;
      case "tone":
        if (soundOn()) playTone(effect.step);
        break;
      case "shake":
        setShake((previous) => ({ ids: effect.itemIds, turn: previous.turn + 1 }));
        break;
      case "timer":
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => dispatch({ type: "timer" }), effect.ms);
        break;
      case "complete":
        if (soundOn()) playFinishTune();
        onComplete();
        break;
    }
  }

  function dispatch(event: PlayEvent) {
    const step = engine.reduce(live.current, event);
    live.current = step.state;
    setState(step.state);
    step.effects.forEach(run);
  }

  return { state, shake, dispatch };
}
