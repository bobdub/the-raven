/*
 * The Raven · offline service worker (production builds only).
 *
 * On install it caches every file in raven-precache.json (the app, the ship
 * log, the dock, the art and the crew clips). Afterwards pages are served
 * network-first with the cache as fallback, and other files cache-first, so a
 * phone in airplane mode can still open the ship log or board the ship.
 * It caches nothing personal: saves live in IndexedDB, never here.
 */
const CACHE = "raven-v1"

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const res = await fetch("raven-precache.json", { cache: "no-store" })
      const { version, files } = await res.json()
      const cache = await caches.open(`${CACHE}-${version}`)
      // One file failing (a clip, say) must not stop the rest from caching.
      await Promise.all(files.map((f) => cache.add(new Request(f, { cache: "reload" })).catch(() => undefined)))
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      const mine = keys.filter((k) => k.startsWith(CACHE)).sort()
      const keep = mine[mine.length - 1]
      await Promise.all(mine.filter((k) => k !== keep).map((k) => caches.delete(k)))
      await self.clients.claim()
    })(),
  )
})

const latest = async () => {
  const keys = (await caches.keys()).filter((k) => k.startsWith(CACHE)).sort()
  return keys.length ? caches.open(keys[keys.length - 1]) : null
}

self.addEventListener("fetch", (event) => {
  const req = event.request
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await fetch(req)
        } catch {
          const cache = await latest()
          const url = new URL(req.url)
          const hit = cache && ((await cache.match(url.pathname)) || (await cache.match(url.pathname.endsWith(".html") ? url.pathname : new URL("index.html", self.registration.scope).pathname)))
          return hit || Response.error()
        }
      })(),
    )
    return
  }
  event.respondWith(
    (async () => {
      const cache = await latest()
      const hit = cache && (await cache.match(req, { ignoreSearch: true, ignoreVary: true }))
      if (hit) return hit
      return fetch(req)
    })(),
  )
})
