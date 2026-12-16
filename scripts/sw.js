self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("atena-") && key !== version)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("message", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      const extra =
        event.data === "/"
          ? groups.print
          : event.data === "/csv"
            ? groups.builder
            : [];
      const files = [...groups.common, ...extra];
      const missing = [];
      for (const file of files)
        if (!(await cache.match(file))) missing.push(file);
      await cache.addAll(missing);
      event.source.postMessage("ready");
    })(),
  ),
);
const known = new Set(Object.values(groups).flat());
self.addEventListener("fetch", (event) => {
  const req = event.request,
    url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.search)
    return;
  const file =
    req.mode === "navigate" &&
    ["/", "/csv", "/guide", "/terms", "/privacy"].includes(url.pathname)
      ? "/index.html"
      : url.pathname;
  if (known.has(file))
    event.respondWith(
      caches
        .open(version)
        .then(async (cache) => (await cache.match(file)) || fetch(req)),
    );
});
