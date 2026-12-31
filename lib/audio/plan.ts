import { resolveVoice, sentence, type SpeakItem } from "@/content/speech";

export type SpeechSegment = { source: "clip"; clip: string; fallback: string | null } | { source: "device"; text: string };

type Available = { hasClip: (clip: string) => boolean; hasDeviceVoice: boolean };

const allRecorded = (parts: readonly SpeakItem[], { hasClip }: Available) =>
  parts.every((part) => hasClip(resolveVoice(part).clip));

/**
 * Picks a source for each part: recording, then device voice, then nothing.
 * A sentence that is only partly recorded is read by the device, so one sentence keeps one voice.
 * Hijaiyah is the exception: it is a recording or it is silent.
 */
export function planSpeech(parts: readonly SpeakItem[], available: Available): SpeechSegment[] {
  const preferClips = allRecorded(parts, available) || !available.hasDeviceVoice;
  const segments: SpeechSegment[] = [];
  let deviceRun: SpeakItem[] = [];
  const flush = () => {
    if (deviceRun.length > 0) segments.push({ source: "device", text: sentence(deviceRun) });
    deviceRun = [];
  };
  for (const part of parts) {
    const voice = resolveVoice(part);
    const deviceMayRead = voice.allowDeviceVoice && available.hasDeviceVoice;
    if (available.hasClip(voice.clip) && (preferClips || !voice.allowDeviceVoice)) {
      flush();
      segments.push({ source: "clip", clip: voice.clip, fallback: deviceMayRead ? voice.text : null });
    } else if (deviceMayRead) {
      deviceRun.push(part);
    }
  }
  flush();
  return segments;
}

/** True when every part will be heard. Otherwise the adult has to read it aloud. */
export function isAudible(parts: readonly SpeakItem[], available: Available): boolean {
  return parts.every((part) => {
    const voice = resolveVoice(part);
    return available.hasClip(voice.clip) || (voice.allowDeviceVoice && available.hasDeviceVoice);
  });
}
