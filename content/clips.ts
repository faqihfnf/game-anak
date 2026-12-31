import { GAMES } from "./games";
import { PHRASES, type PhraseId } from "./phrases";
import { PICTURES } from "./pictures";
import { resolveVoice, type SpeakItem } from "./speech";
import type { Item, Level } from "./types";
import type { ItemVoice } from "./items";

const items = (kind: Item["kind"], values: readonly string[]): SpeakItem[] =>
  values.map((value) => ({ item: { kind, value } }));

/** Items a level can say. */
function levelItems(level: Level): SpeakItem[] {
  switch (level.engine) {
    case "connect-dots":
      return [
        ...items("number", (PICTURES[level.pictureId]?.points ?? []).map((_, index) => String(index + 1))),
        { picture: level.pictureId },
      ];
    case "match":
      return [...items(level.left, level.values), ...items(level.right, level.values)];
    case "listen-pick":
      return items(level.kind, level.values);
    case "order":
      return level.mode === "number" ? items("number", level.values.map(String)) : [];
    case "pattern":
      return items("shape", level.members);
    case "trace":
      return level.glyphs.flatMap((glyph) => items(/\d/.test(glyph) ? "number" : "upper", [glyph]));
  }
}

const unique = (parts: SpeakItem[]): ItemVoice[] => [
  ...new Map(parts.map(resolveVoice).map((voice) => [voice.clip, voice])).values(),
];

export const levelClips = (level: Level): ItemVoice[] => unique(levelItems(level));

/** Every recording the app can use. */
export const allClips = (): ItemVoice[] =>
  unique([
    ...GAMES.flatMap((game) => game.levels.flatMap(levelItems)),
    ...(Object.keys(PHRASES) as PhraseId[]).map((phrase) => ({ phrase })),
  ]);

/**
 * Hijaiyah cannot be read by a device voice, so a hijaiyah listening level stays hidden
 * until every one of its recordings exists.
 */
export function playableLevels(levels: readonly Level[], hasClip: (clip: string) => boolean): Level[] {
  return levels.filter(
    (level) =>
      level.engine !== "listen-pick" || levelClips(level).every((voice) => voice.allowDeviceVoice || hasClip(voice.clip)),
  );
}
