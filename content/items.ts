import type { Item } from "./types";

const NUMBER_WORDS = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh"];

const LETTER_NAMES: Record<string, string> = {
  A: "a", B: "be", C: "ce", D: "de", E: "e", G: "ge", H: "ha", I: "i", L: "el", O: "o", T: "te", U: "u",
};

/** Recording names. */
const HIJAIYAH_CLIPS: Record<string, string> = {
  ا: "alif", ب: "ba", ت: "ta", ث: "tsa",
  ج: "jim", ح: "hha", خ: "kho", د: "dal",
  ذ: "dzal", ر: "ro", ز: "zai", س: "sin",
};

/** The file of ح is `hha` so it is never mixed up with ه; its name on screen is still "ha". */
const HIJAIYAH_NAMES: Record<string, string> = { ...HIJAIYAH_CLIPS, ح: "ha" };

export type ItemVoice = {
  /** Path below public/audio, without extension. */
  clip: string;
  text: string;
  /** Hijaiyah must be a human recording: a synthetic voice may teach the wrong makhraj. */
  allowDeviceVoice: boolean;
};

const known = (table: Record<string, string> | string[], key: string): string => {
  const value = (table as Record<string, string>)[key];
  if (value === undefined) throw new Error(`Unknown item value: ${key}`);
  return value;
};

export function itemVoice({ kind, value }: Item): ItemVoice {
  switch (kind) {
    case "number":
    case "count":
      return { clip: `id/number-${value}`, text: known(NUMBER_WORDS, value), allowDeviceVoice: true };
    case "upper":
    case "lower":
      return { clip: `id/letter-${value.toLowerCase()}`, text: known(LETTER_NAMES, value), allowDeviceVoice: true };
    case "color":
      return { clip: `id/color-${value}`, text: value, allowDeviceVoice: true };
    case "shape":
      return { clip: `id/shape-${value}`, text: value, allowDeviceVoice: true };
    case "hijaiyah":
      return {
        clip: `ar/${known(HIJAIYAH_CLIPS, value)}`,
        text: known(HIJAIYAH_NAMES, value),
        allowDeviceVoice: false,
      };
  }
}

/** Name read by screen readers. */
export function itemLabel(item: Item): string {
  if (item.kind === "count") return `${item.value} apel`;
  if (item.kind === "lower") return `${item.value.toLowerCase()} kecil`;
  if (item.kind === "hijaiyah") return itemVoice(item).text;
  return item.value;
}

/** Text under the board once an item is found, such as "3 · tiga". */
export function itemCaption(item: Item): string {
  if (item.kind === "upper" || item.kind === "lower") return `${item.value} ${item.value.toLowerCase()}`;
  if (item.kind === "color" || item.kind === "shape") return item.value;
  return `${item.value} · ${itemVoice(item).text}`;
}
