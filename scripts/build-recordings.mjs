// Runs before every build: lists the recordings found in public/audio in content/recordings.ts.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const TARGET = "content/recordings.ts";
const names = ["ar", "id"].flatMap((language) => {
  const folder = `public/audio/${language}`;
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((file) => file.endsWith(".mp3"))
    .map((file) => `${language}/${file.slice(0, -".mp3".length)}`)
    .sort();
});

const list = names.length === 0 ? "[]" : `[\n${names.map((name) => `  ${JSON.stringify(name)},\n`).join("")}]`;
const content = `/**
 * Written by scripts/build-recordings.mjs from the files in public/audio. Do not edit by hand.
 * Listing them here lets the app skip a request for files that are not there.
 */
export const RECORDINGS: readonly string[] = ${list};
`;
if (!existsSync(TARGET) || readFileSync(TARGET, "utf8") !== content) writeFileSync(TARGET, content);
console.log(`recordings: ${names.length}`);
