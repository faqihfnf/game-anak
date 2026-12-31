/* Service worker. This is the template: scripts/build-sw.mjs fills in the three lists inside the build output. */
const VERSION = "__VERSION__";
const PAGES = ["__PAGES__"];
const FILES = ["__FILES__"];

const PREFIX = "belajar-";
const CACHE = PREFIX + VERSION;
/** Next.js fetches page data separately when moving between pages: whole, or one segment at a time. */
const dataKey = (path, segment) => `${path}?page-data=${encodeURIComponent(segment ?? "")}`;
const segmentHeaders = (segment) => ({ RSC: "1", "Next-Router-Prefetch": "1", "Next-Router-Segment-Prefetch": segment });

async function store(cache, key, url, init) {
  const response = await fetch(url, { ...init, cache: "no-cache" });
  if (!response.ok) throw new Error(`Cannot store ${url}: ${response.status}`);
  await cache.put(key, response);
}

/** All or nothing: a version is used offline only when every part of it is here. */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all([
        ...FILES.map((file) => store(cache, file, file)),
        ...PAGES.flatMap(({ path, segments }) => [
          store(cache, path, path),
          store(cache, dataKey(path), `${path}?_rsc`, { headers: { RSC: "1" } }),
          ...segments.map((segment) =>
            store(cache, dataKey(path, segment), `${path}?_rsc`, { headers: segmentHeaders(segment) }),
          ),
        ]),
      ]),
    ),
  );
});

/** Only caches are removed. Progress lives in localStorage, which a service worker cannot touch. */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((name) => name.startsWith(PREFIX) && name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

/** A new version waits until the page says no game is running. */
self.addEventListener("message", (event) => {
  if (event.data === "activate-new-version") void self.skipWaiting();
});

async function fromCache(key) {
  const cache = await caches.open(CACHE);
  return cache.match(key, { ignoreVary: true });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const path = url.pathname;

  if (request.mode === "navigate") {
    event.respondWith(
      fromCache(path).then((page) => page ?? fetch(request).catch(async () => (await fromCache("/")) ?? Response.error())),
    );
    return;
  }
  const key = request.headers.has("RSC") ? dataKey(path, request.headers.get("Next-Router-Segment-Prefetch")) : path;
  event.respondWith(fromCache(key).then((hit) => hit ?? fetch(request)));
});
