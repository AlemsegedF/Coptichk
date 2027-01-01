/* YESU 耶穌 service worker: app shell + visited pages offline. */
const CACHE = "coptic-reader-hk-v2";
const SHELL = ["/", "/books", "/today", "/search", "/church", "/bookmarks",
  "/short-prayers", "/pascha", "/quiz",
  "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Pages & book pages: network first, fall back to the visited copy offline.
  if (request.mode === "navigate" || url.pathname.startsWith("/book/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match("/")))
    );
    return;
  }
  // Search index: stale-while-revalidate so offline search keeps working.
  if (url.pathname === "/api/search-index") {
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        const network = fetch(request)
          .then((response) => { cache.put(request, response.clone()); return response; })
          .catch(() => hit);
        return hit || network;
      })
    );
    return;
  }
  // Static assets (JS/CSS/icons): cache first.
  event.respondWith(
    caches.match(request).then((hit) =>
      hit || fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
    )
  );
});
