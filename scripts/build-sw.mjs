// Runs after `opennextjs-cloudflare build`: writes sw.js with the exact list of files in this build.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { GAMES } from "../content/games.ts";

const ASSETS = ".open-next/assets";
const PAGE_CACHE = ".open-next/cache";
/** Build metadata, licences, and the server's own page cache are of no use to a browser. */
const SKIP = [/^\/BUILD_ID$/, /^\/_headers$/, /^\/cdn-cgi\//, /Manifest\.js$/, /\.txt$/, /^\/sw\.js$/];

const files = readdirSync(ASSETS, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => `/${relative(ASSETS, join(entry.parentPath, entry.name)).split(sep).join("/")}`)
  .filter((file) => !SKIP.some((pattern) => pattern.test(file)))
  .sort();
const paths = ["/", "/parent", ...GAMES.filter((game) => game.ready).map((game) => `/play/${game.id}`)];
// Served by the Worker instead of the assets folder.
const generated = ["/manifest.webmanifest", "/icon.svg", "/apple-icon.png"];

const hash = createHash("sha256");
for (const file of files) hash.update(file).update(readFileSync(join(ASSETS, file)));
// Page content is prerendered here; a change in any page must also make a new version.
const pageCache = readdirSync(PAGE_CACHE, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name))
  .sort();
if (pageCache.length === 0) throw new Error(`No prerendered pages in ${PAGE_CACHE}`);
for (const file of pageCache) hash.update(file).update(readFileSync(file));

/** Next.js fetches a page in parts; the build records which parts each page has. */
const pages = paths.map((path) => {
  const name = `/$${path === "/" ? "/index" : path}.cache`;
  const file = pageCache.find((candidate) => candidate.split(sep).join("/").endsWith(name));
  const segments = file && JSON.parse(readFileSync(file, "utf8")).meta?.segmentPaths;
  if (!segments?.length) throw new Error(`No prerendered data for ${path}`);
  return { path, segments };
});

const worker = readFileSync("public/sw.js", "utf8")
  .replace("__VERSION__", hash.digest("hex").slice(0, 12))
  .replace('["__PAGES__"]', JSON.stringify(pages))
  .replace('["__FILES__"]', JSON.stringify([...files, ...generated]));
if (/"__(VERSION|PAGES|FILES)__"/.test(worker)) throw new Error("public/sw.js no longer has the expected placeholders");
writeFileSync(join(ASSETS, "sw.js"), worker);
console.log(`sw.js: ${files.length + generated.length} files, ${pages.length} pages`);
