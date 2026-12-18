/* Offline-Betrieb: lädt immer die neueste Version, wenn Netz da ist, sonst die zuletzt gespeicherte */
const CACHE = "aufseher-tool";
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "./index.html", "./icon.png"])).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (!/(\/|index\.html|icon\.png)$/.test(u.pathname)) return;   // links.html und alles andere bleibt unberührt
  const key = u.origin + u.pathname;
  e.respondWith(
    Promise.race([
      fetch(r).then(res => { if (res.ok) { const k = res.clone(); caches.open(CACHE).then(c => c.put(key, k)); } return res; }),
      new Promise((_, no) => setTimeout(no, 4000))
    ]).catch(() => caches.match(key, { ignoreSearch: true }).then(m => m || caches.match("./index.html", { ignoreSearch: true })))
  );
});
