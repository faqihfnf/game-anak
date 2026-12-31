import { itemVoice, type ItemVoice } from "./items";
import { PHRASES, type PhraseId } from "./phrases";
import { PICTURES } from "./pictures";
import type { Item } from "./types";

export type SpeakItem = { item: Item } | { phrase: PhraseId } | { picture: string };

export function resolveVoice(part: SpeakItem): ItemVoice {
  if ("item" in part) return itemVoice(part.item);
  if ("phrase" in part) {
    return { clip: `id/phrase-${part.phrase}`, text: PHRASES[part.phrase], allowDeviceVoice: true };
  }
  return { clip: `id/picture-${part.picture}`, text: `${PICTURES[part.picture]?.name ?? ""}!`, allowDeviceVoice: true };
}

/** Joins parts the way they should be read: "Itu lima. Cari angka tiga". */
export function sentence(parts: readonly SpeakItem[]): string {
  return parts.reduce((text, part, index) => {
    const previous = parts[index - 1];
    const word = resolveVoice(part).text;
    if (!previous) return word;
    if (!("item" in previous)) return `${text} ${word}`;
    return `${text}${"item" in part ? "," : "."} ${word}`;
  }, "");
}
