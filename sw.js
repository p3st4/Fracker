// Offline indulás: a saját fájloknál a hálózat az első, a Firebase SDK verziózott, ott a gyorsítótár.
const CACHE = "fracker-1";
const SDK = "https://www.gstatic.com/firebasejs/13.5.1"; // egyezzen a store.js-sel
const FILES = [
  "./", "style.css", "theme.js", "app.js", "store.js", "model.js", "food.js", "glyphs.js", "config.js", "manifest.webmanifest",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png",
  `${SDK}/firebase-app.js`, `${SDK}/firebase-auth.js`, `${SDK}/firebase-firestore.js`,
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith("fracker-") && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET") return;
  if (request.url.startsWith(SDK)) {
    e.respondWith(caches.match(request).then((hit) => hit || fetch(request)));
  } else if (request.url.startsWith(self.registration.scope)) {
    // no-cache: a szervertől kérdezzük meg, változott-e, különben régi és új fájlok keveredhetnének.
    e.respondWith(fetch(request, { cache: "no-cache" }).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)));
      }
      return res;
    }).catch(() => caches.match(request, { ignoreSearch: true }).then((hit) => hit || Response.error())));
  }
});
