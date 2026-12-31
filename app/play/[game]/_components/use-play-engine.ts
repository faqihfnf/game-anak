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

/** Some devices never report the end of speech; the game must go on anyway. */
const SPEECH_LIMIT_MS = 9000;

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
  const mounted = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const speech = useRef<Promise<void>>(Promise.resolve());

  // One level per mount: the board is keyed by level, so leaving it drops the pending timer.
  useEffect(() => {
    mounted.current = true;
    if (soundOn()) void speak(engine.intro(live.current));
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
      stopSpeaking();
    };
  }, [engine]);

  function wait(ms: number) {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => dispatch({ type: "timer" }), ms);
  }

  function run(effect: Effect) {
    switch (effect.type) {
      case "speak":
        if (soundOn()) speech.current = speak(effect.items);
        break;
      case "tone":
        if (soundOn()) playTone(effect.step);
        break;
      case "shake":
        setShake((previous) => ({ ids: effect.itemIds, turn: previous.turn + 1 }));
        break;
      case "timer":
        if (!effect.afterSpeech || !soundOn()) {
          wait(effect.ms);
          break;
        }
        wait(SPEECH_LIMIT_MS);
        {
          const limit = timer.current;
          // Leaving the level clears or replaces the limit, and then the end of speech means nothing.
          void speech.current.then(() => {
            if (mounted.current && timer.current === limit) wait(effect.ms);
          });
        }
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
