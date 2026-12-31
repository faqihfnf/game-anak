import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allClips, levelClips, playableLevels } from "./clips";
import { findGame, GAMES } from "./games";

const hijaiyah = findGame("hijaiyah")!.levels;
const ids = (levels: { id: string }[]) => levels.map((level) => level.id);

describe("hijaiyah listening levels", () => {
  it("stay hidden without recordings", () => {
    expect(ids(playableLevels(hijaiyah, () => false))).toEqual(["hijaiyah-match-1", "hijaiyah-match-2", "hijaiyah-match-3"]);
  });

  it("stay hidden while one recording is missing", () => {
    expect(ids(playableLevels(hijaiyah, (clip) => clip !== "ar/tsa"))).not.toContain("hijaiyah-listen-1");
  });

  it("appear once their own recordings are complete", () => {
    const group = new Set(["ar/alif", "ar/ba", "ar/ta", "ar/tsa"]);
    expect(ids(playableLevels(hijaiyah, (clip) => group.has(clip)))).toEqual([
      "hijaiyah-match-1",
      "hijaiyah-match-2",
      "hijaiyah-match-3",
      "hijaiyah-listen-1",
    ]);
  });

  it("use the agreed file names", () => {
    const names = hijaiyah.flatMap(levelClips).map((voice) => voice.clip);
    expect([...new Set(names)]).toEqual(
      ["alif", "ba", "ta", "tsa", "jim", "hha", "kho", "dal", "dzal", "ro", "zai", "sin"].map((name) => `ar/${name}`),
    );
  });
});

describe("other games", () => {
  it("never hide a level", () => {
    for (const game of GAMES.filter((each) => each.id !== "hijaiyah")) {
      expect(playableLevels(game.levels, () => false)).toHaveLength(6);
    }
  });
});

describe("docs/recording-list.md", () => {
  it("lists every recording the app can play", () => {
    const list = readFileSync("docs/recording-list.md", "utf8");
    for (const { clip } of allClips()) expect(list).toContain(`\`${clip}.mp3\``);
  });
});
