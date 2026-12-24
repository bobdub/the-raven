/*
 * The Raven · offline service worker (production builds only).
 *
 * On install it caches every file in raven-precache.json (the app, the ship
 * log, the dock, the art and the crew clips). Afterwards pages are served
 * network-first with the cache as fallback, and other files cache-first, so a
 * phone in airplane mode can still open the ship log or board the ship.
 * It caches nothing personal: saves live in IndexedDB, never here.
 *
 * The build adds a line to the end of this file that changes with the app
 * (build/raven-precache.js). That is how a browser knows to fetch a new version.
 */
const CACHE = "raven-v2-"
/** Everything the worker has ever stored. The first worker's caches start with raven-v1-. */
const OURS = /^raven-v\d+-/
const LIST = "raven-precache.json"
/** The app can't open without these. Art and clips can be missing. */
const NEEDED = /\.(html|js|css)$/
/** How long a page may keep someone waiting on a poor connection before the stored one opens. */
const PATIENCE = 5000

/** Stored versions that arrived whole, newest first. */
const versions = async () => {
  const keys = (await caches.keys()).filter((k) => OURS.test(k)).sort().reverse()
  const open = await Promise.all(keys.map(async (key) => ({ key, cache: await caches.open(key) })))
  const whole = await Promise.all(open.map(async (v) => !v.key.startsWith(CACHE) || !!(await v.cache.match(LIST))))
  return open.filter((_, i) => whole[i])
}

/** A stored file, from the newest version that has it. */
const stored = async (req) => {
  for (const { cache } of await versions()) {
    const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true })
    if (hit) return hit
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const res = await fetch(LIST, { cache: "no-store" })
      const list = res.clone()
      const { version, files, hashes } = await res.json()
      const [before] = await versions()
      const had = (await (await before?.cache.match(LIST))?.json())?.hashes ?? {}
      const key = CACHE + version
      const cache = await caches.open(key)
      try {
        await Promise.all(
          files.map(async (f) => {
            const old = await before?.cache.match(f)
            // Unchanged files aren't downloaded again.
            if (old && had[f] === hashes[f]) return cache.put(f, old)
            try {
              await cache.add(new Request(f, { cache: "reload" }))
            } catch (e) {
              if (NEEDED.test(f)) throw e
              if (old) await cache.put(f, old)
            }
          }),
        )
        // Last, because a version without its list didn't arrive whole and is never used.
        await cache.put(LIST, list)
      } catch (e) {
        // The version already stored stays, and the browser tries again on a later visit.
        await caches.delete(key)
        throw e
      }
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // The version before stays too: a tab left open still needs its files, which are gone from the server.
      const keep = (await versions()).slice(0, 2).map((v) => v.key)
      const all = (await caches.keys()).filter((k) => OURS.test(k))
      await Promise.all(all.filter((k) => !keep.includes(k)).map((k) => caches.delete(k)))
      await self.clients.claim()
    })(),
  )
})

const storedPage = async (req) => {
  const path = new URL(req.url).pathname
  return (path.endsWith(".html") && (await stored(path))) || stored(new URL("index.html", self.registration.scope).pathname)
}

self.addEventListener("fetch", (event) => {
  const req = event.request
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        const network = fetch(req).then((res) => (res.status >= 500 ? undefined : res)).catch(() => undefined)
        const late = new Promise((done) => setTimeout(done, PATIENCE))
        const res = (await Promise.race([network, late])) ?? (await storedPage(req)) ?? (await network)
        return res ?? Response.error()
      })(),
    )
    return
  }
  event.respondWith(stored(req).then((hit) => hit ?? fetch(req)))
})
