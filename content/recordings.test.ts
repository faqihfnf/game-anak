import { existsSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { allClips } from "./clips";
import { RECORDINGS } from "./recordings";

const onDisk = ["ar", "id"].flatMap((language) => {
  const folder = `public/audio/${language}`;
  return existsSync(folder) ? readdirSync(folder).map((file) => `${language}/${file}`) : [];
});

it("matches the files in public/audio (run `pnpm recordings` after adding some)", () => {
  expect([...RECORDINGS].sort().map((name) => `${name}.mp3`)).toEqual(onDisk.sort());
});

it("has no recording with a name the app does not know", () => {
  const known = new Set(allClips().map((voice) => voice.clip));
  expect(RECORDINGS.filter((name) => !known.has(name))).toEqual([]);
});
