import { audioContext, mayPlay } from "./context";

/** Pentatonic steps above C4, in semitones. */
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

export function playTone(step: number, delay = 0): void {
  if (!mayPlay()) return;
  const context = audioContext();
  if (!context) return;
  const semitones = SCALE[Math.min(Math.max(step, 0), SCALE.length - 1)]!;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + delay;
  oscillator.type = "triangle";
  oscillator.frequency.value = 262 * 2 ** (semitones / 12);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.16, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.4);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + 0.45);
}

export function playFinishTune(): void {
  [0, 2, 4, 5].forEach((step, index) => playTone(step, 0.25 + index * 0.14));
}
