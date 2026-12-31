import { describe, expect, it } from "vitest";
import type { SpeakItem } from "@/content/speech";
import { isAudible, planSpeech } from "./plan";

const three: SpeakItem = { item: { kind: "number", value: "3" } };
const find: SpeakItem = { phrase: "find-number" };
const ba: SpeakItem = { item: { kind: "hijaiyah", value: "ب" } };
const clips = (...names: string[]) => (clip: string) => names.includes(clip);

describe("planSpeech", () => {
  it("prefers recordings when the whole sentence is recorded", () => {
    const available = { hasClip: clips("id/phrase-find-number", "id/number-3"), hasDeviceVoice: true };
    expect(planSpeech([find, three], available).map((segment) => segment.source)).toEqual(["clip", "clip"]);
  });

  it("reads a partly recorded sentence with one voice", () => {
    const available = { hasClip: clips("id/number-3"), hasDeviceVoice: true };
    expect(planSpeech([find, three], available)).toEqual([{ source: "device", text: "Cari angka tiga" }]);
  });

  it("plays what is recorded when there is no device voice", () => {
    const available = { hasClip: clips("id/number-3"), hasDeviceVoice: false };
    expect(planSpeech([find, three], available)).toEqual([{ source: "clip", clip: "id/number-3", fallback: null }]);
  });

  it("stays silent without recordings and device voice", () => {
    const available = { hasClip: clips(), hasDeviceVoice: false };
    expect(planSpeech([find, three], available)).toEqual([]);
    expect(isAudible([three], available)).toBe(false);
  });

  it("never sends hijaiyah to the device voice", () => {
    expect(planSpeech([ba], { hasClip: clips(), hasDeviceVoice: true })).toEqual([]);
    expect(isAudible([ba], { hasClip: clips(), hasDeviceVoice: true })).toBe(false);
  });

  it("uses the hijaiyah recording inside a sentence read by the device", () => {
    expect(planSpeech([find, ba], { hasClip: clips("ar/ba"), hasDeviceVoice: true })).toEqual([
      { source: "device", text: "Cari angka" },
      { source: "clip", clip: "ar/ba", fallback: null },
    ]);
  });
});
