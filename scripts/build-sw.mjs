// Runs after `vite build`: writes sw.js with the exact list of files in this build.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { GAMES } from "../content/games.ts";

const ASSETS = ".cloudflare/output/v1/workers/default/assets";
/** Build metadata, licences, and the server's own page cache are of no use to a browser. */
const SKIP = [/^\/\./, /^\/_vinext\//, /^\/_headers$/, /^\/vinext-/, /\/_(build|ssg)Manifest\.js$/, /\.txt$/, /^\/sw\.js$/];

const files = readdirSync(ASSETS, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => `/${relative(ASSETS, join(entry.parentPath, entry.name)).split(sep).join("/")}`)
  .filter((file) => !SKIP.some((pattern) => pattern.test(file)))
  .sort();
const pages = ["/", "/parent", ...GAMES.filter((game) => game.ready).map((game) => `/play/${game.id}`)];
// Served by the Worker instead of the assets folder.
const generated = ["/manifest.webmanifest", "/icon.svg", "/apple-icon.png"];

const hash = createHash("sha256");
for (const file of files) hash.update(file).update(readFileSync(join(ASSETS, file)));
// Page content is prerendered here; a change in any page must also make a new version.
const pageCache = join(ASSETS, "_vinext/static-cache");
for (const name of readdirSync(pageCache).sort()) {
  if (name !== "index.json") hash.update(name).update(readFileSync(join(pageCache, name)));
}

const worker = readFileSync("public/sw.js", "utf8")
  .replace("__VERSION__", hash.digest("hex").slice(0, 12))
  .replace('["__PAGES__"]', JSON.stringify(pages))
  .replace('["__FILES__"]', JSON.stringify([...files, ...generated]));
if (/"__(VERSION|PAGES|FILES)__"/.test(worker)) throw new Error("public/sw.js no longer has the expected placeholders");
writeFileSync(join(ASSETS, "sw.js"), worker);
console.log(`sw.js: ${files.length + generated.length} files, ${pages.length} pages`);
