// GymTrack service worker: app shell only. Offline sets live in IndexedDB and sync from the page (lib/offline).
// Bump CACHE_VERSION when the precached files change; old caches are dropped on activate.
const CACHE_VERSION = "v1";
const CACHE = `gymtrack-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline";
const PRECACHE = [
  OFFLINE_URL,
  "/icon/192",
  "/icon/512",
  "/icon/maskable",
  "/apple-icon",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(PRECACHE);
      await cache.addAll(await offlinePageAssets(cache));
      await self.skipWaiting();
    })(),
  );
});

// CSS and JS the /offline page needs, so it is styled and its button works offline.
async function offlinePageAssets(cache) {
  const response = await cache.match(OFFLINE_URL);
  const html = response ? await response.text() : "";
  // Stop at "\" too: the inline RSC payload escapes quotes as \".
  const urls = html.match(/\/_next\/static\/[^"'\s)\\]+/g) || [];
  return [...new Set(urls)];
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
      );
      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Pages carry user data: never cache them, only fall back to /offline.
  if (request.mode === "navigate") {
    event.respondWith(networkOrOffline(event));
    return;
  }

  // Hashed build assets and icons never change for a given URL.
  if (
    url.pathname.startsWith("/_next/static/") ||
    PRECACHE.includes(url.pathname)
  ) {
    event.respondWith(cacheFirst(request));
  }
  // Everything else (RSC payloads, Server Actions, APIs) goes straight to the network.
});

async function networkOrOffline(event) {
  try {
    const preloaded = await event.preloadResponse;
    return preloaded || (await fetch(event.request));
  } catch {
    const cached = await caches.match(OFFLINE_URL);
    return cached || Response.error();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}
