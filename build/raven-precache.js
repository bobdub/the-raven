// The Raven · Vite plugin for offline play. Plain JS so the app's TypeScript
// config does not need Node types.
import { createHash } from "node:crypto"
import { appendFileSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs"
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
 * clips, each with a hash of what is in it, so public/raven-sw.js can cache the
 * whole game on the first visit and start it later with no network at all.
 *
 * It also stamps the worker with a hash of the whole list. A browser only
 * installs a worker whose bytes have changed, so without the stamp someone
 * would keep the first version they ever visited for playing offline.
 */
export function ravenPrecache() {
  let base = "/"
  return {
    name: "raven-precache",
    apply: "build",
    configResolved(config) {
      base = config.base
    },
    // After everything is on disk, so the hashes are of the files people get.
    writeBundle({ dir }, bundle) {
      const built = Object.keys(bundle).map((f) => "/" + f)
      const files = [...new Set(["/", "/raven", "/index.html", "/dock.html", "/manifest.webmanifest", "/icons/raven-192.png", "/icons/raven-512.png", ...built, ...publicRavenFiles()])]
      const sha = (data) => createHash("sha256").update(data).digest("hex").slice(0, 16)
      const hashes = Object.fromEntries(files.map((f) => [base + f.slice(1), sha(readFileSync(join(dir, f === "/" || f === "/raven" ? "index.html" : f)))]))
      writeFileSync(join(dir, "raven-precache.json"), JSON.stringify({ version: Date.now(), files: Object.keys(hashes), hashes }))
      appendFileSync(join(dir, "raven-sw.js"), `\n// Build ${sha(JSON.stringify(hashes))}\n`)
    },
  }
}
