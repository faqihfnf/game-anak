import { RECORDINGS } from "@/content/recordings";
import type { SpeakItem } from "@/content/speech";
import { audioContext, mayPlay } from "./context";
import { planSpeech } from "./plan";

const recorded = new Set(RECORDINGS);
export const hasClip = (clip: string): boolean => recorded.has(clip);

const synth = (): SpeechSynthesis | null =>
  typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;

const indonesianVoice = () => synth()?.getVoices().find((voice) => /^(id|in)\b/i.test(voice.lang));

export const hasDeviceVoice = (): boolean => indonesianVoice() !== undefined;

/** Some browsers load voices late, and report none until then. */
export function subscribeVoices(onChange: () => void): () => void {
  const speech = synth();
  speech?.addEventListener?.("voiceschanged", onChange);
  return () => speech?.removeEventListener?.("voiceschanged", onChange);
}

/** Raised by every new sentence and by stopSpeaking, so older playback gives up. */
let turn = 0;
let playing: AudioBufferSourceNode | null = null;
let waiting: readonly SpeakItem[] | null = null;
const buffers = new Map<string, Promise<AudioBuffer>>();

function loadClip(context: AudioContext, clip: string): Promise<AudioBuffer> {
  let buffer = buffers.get(clip);
  if (!buffer) {
    buffer = fetch(`/audio/${clip}.mp3`).then(async (response) => {
      if (!response.ok) throw new Error(`Missing recording: ${clip}`);
      return context.decodeAudioData(await response.arrayBuffer());
    });
    buffer.catch(() => buffers.delete(clip));
    buffers.set(clip, buffer);
  }
  return buffer;
}

async function playClip(clip: string, isCurrent: () => boolean): Promise<void> {
  const context = audioContext();
  if (!context) throw new Error("No audio context");
  const buffer = await loadClip(context, clip);
  if (!isCurrent()) return;
  await new Promise<void>((resolve) => {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.onended = () => resolve();
    source.connect(context.destination);
    source.start();
    playing = source;
  });
}

function sayWithDevice(text: string): Promise<void> {
  const speech = synth();
  if (!speech) return Promise.resolve();
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    utterance.voice = indonesianVoice() ?? null;
    utterance.rate = 0.85;
    utterance.pitch = 1.1;
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    speech.speak(utterance);
  });
}

export function stopSpeaking(): void {
  turn++;
  waiting = null;
  try {
    synth()?.cancel();
    playing?.stop();
  } catch {
    // Nothing was playing.
  }
  playing = null;
}

/** Recording, then device voice, then silence. Never throws: the game goes on without sound. */
export async function speak(parts: readonly SpeakItem[]): Promise<void> {
  stopSpeaking();
  if (!mayPlay()) {
    waiting = parts;
    return;
  }
  const mine = turn;
  const isCurrent = () => mine === turn;
  // An empty voice list may only mean "not loaded yet", so the device still gets a try.
  const maySpeak = hasDeviceVoice() || (synth() !== null && synth()?.getVoices().length === 0);
  for (const segment of planSpeech(parts, { hasClip, hasDeviceVoice: maySpeak })) {
    if (!isCurrent()) return;
    if (segment.source === "device") {
      await sayWithDevice(segment.text);
      continue;
    }
    try {
      await playClip(segment.clip, isCurrent);
    } catch {
      if (isCurrent() && segment.fallback) await sayWithDevice(segment.fallback);
    }
  }
}

/** Call on the first touch: it says what the browser blocked while the page was opening. */
export function unlockAudio(): void {
  audioContext();
  const parts = waiting;
  waiting = null;
  if (parts) void speak(parts);
}
