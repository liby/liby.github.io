self.addEventListener("install", (event) => {
  // A fresh worker can still receive HTML from the previous release's HTTP cache.
  const requests = paths.map((path) => new Request(path, { cache: "reload" }));
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.addAll(requests))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        const gatsby =
          key.startsWith("gatsby-plugin-offline-") && key.endsWith(self.registration.scope);
        if (gatsby || (key.startsWith("bryan-blog-") && key !== cacheName)) {
          await caches.delete(key);
        }
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (origin !== location.origin || request.method !== "GET") return;
  const page = request.mode === "navigate";
  const key =
    page && !pathname.endsWith(".html")
      ? pathname.replace(/\/?$/, "/")
      : pathname.replace(/\/index\.html$/, "/");
  if (!paths.includes(key) && !pathname.startsWith("/_astro/")) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      const cached = await cache.match(key);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) await cache.put(key, response.clone()).catch(() => {});
      return response;
    })(),
  );
});
