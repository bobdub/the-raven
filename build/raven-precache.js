// The Raven · Vite plugin for offline play. Plain JS so the app's TypeScript
// config does not need Node types.
import { readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"

/** Every file under public/raven, as served URLs. */
function publicRavenFiles(root = "public") {
  const out = []
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name)
      if (statSync(full).isDirectory()) walk(full)
      else out.push("/" + relative(root, full).split("\\").join("/"))
    }
  }
  try {
    walk(join(root, "raven"))
  } catch {
    // No public/raven yet.
  }
  return out
}

/**
 * Writes raven-precache.json listing every built file plus the Raven art and
 * clips, so public/raven-sw.js can cache the whole game on the first visit
 * and start it later with no network at all.
 */
export function ravenPrecache() {
  let base = "/"
  return {
    name: "raven-precache",
    apply: "build",
    configResolved(config) {
      base = config.base
    },
    generateBundle(_options, bundle) {
      const built = Object.keys(bundle).map((f) => "/" + f)
      const files = [...new Set(["/", "/raven", "/index.html", "/dock.html", "/manifest.webmanifest", "/icons/raven-192.png", "/icons/raven-512.png", ...built, ...publicRavenFiles()])].map((f) => base + f.slice(1))
      this.emitFile({ type: "asset", fileName: "raven-precache.json", source: JSON.stringify({ version: Date.now(), files }) })
    },
  }
}
