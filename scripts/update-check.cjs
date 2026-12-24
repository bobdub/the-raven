/**
 * Browser check for moving from one published version to the next: what opens
 * offline afterwards, a tab left open, a download that breaks, and a server
 * that doesn't answer. It serves the builds itself.
 * Usage: node scripts/update-check.cjs [build folder] [an earlier build folder]
 * Without an earlier build, it makes one by renaming the app's own files.
 */
const { chromium } = require("playwright")
const fs = require("node:fs")
const http = require("node:http")
const os = require("node:os")
const path = require("node:path")
const NEW = path.resolve(process.argv[2] || "dist")
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".mp4": "video/mp4", ".webmanifest": "application/manifest+json" }
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`)
  if (!ok) failed++
}

function earlier() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "raven-earlier-"))
  fs.cpSync(NEW, dir, { recursive: true })
  const names = fs.readdirSync(path.join(dir, "assets")).filter((f) => f.endsWith(".js"))
  const renamed = (n) => n.replace(/\.js$/, "-earlier.js")
  const swap = (text) => names.reduce((t, n) => t.replaceAll(n, renamed(n)), text)
  for (const f of fs.readdirSync(dir, { recursive: true }).filter((f) => /\.(js|html|json)$/.test(f))) {
    const full = path.join(dir, f)
    let text = swap(fs.readFileSync(full, "utf8"))
    if (f === "raven-sw.js") text += "// Earlier\n"
    if (f === "raven-precache.json") {
      const list = JSON.parse(text)
      for (const k of Object.keys(list.hashes)) if (/(\.html|\/|\/raven)$/.test(k)) list.hashes[k] += "0"
      text = JSON.stringify({ ...list, version: list.version - 1000 })
    }
    fs.writeFileSync(full, text)
  }
  for (const n of names) fs.renameSync(path.join(dir, "assets", n), path.join(dir, "assets", renamed(n)))
  return dir
}

;(async () => {
  const OLD = process.argv[3] ? path.resolve(process.argv[3]) : earlier()
  let root = OLD
  let broken = null
  let silent = false
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname)
    if (broken?.test(url)) return res.writeHead(503).end()
    let file = path.join(root, url)
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.extname(url) ? null : path.join(root, "index.html")
    if (!file) return res.writeHead(404).end()
    if (silent && file.endsWith(".html")) return // never answers
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" })
    fs.createReadStream(file).pipe(res)
  })
  await new Promise((ok) => server.listen(0, ok))
  const BASE = `http://localhost:${server.address().port}`
  const entry = (dir) => fs.readFileSync(path.join(dir, "index.html"), "utf8").match(/assets\/main-[^"]+\.js/)[0]
  const ship = (dir) => `/assets/${fs.readdirSync(path.join(dir, "assets")).find((f) => /^RavenShip-.*\.js$/.test(f))}`
  const [was, is] = [entry(OLD), entry(NEW)]

  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const errors = []
  const visitor = async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: "reduce" })
    await ctx.addInitScript(() => location.protocol.startsWith("http") && localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    page.on("pageerror", (e) => errors.push(e.message))
    return { ctx, page }
  }
  const running = (page) => page.evaluate(() => document.querySelector("script[src*='assets/main-']")?.getAttribute("src").replace(/^\//, ""))
  /** Waits for the version on the server to be stored whole. False if it isn't. */
  const settled = (page, dir) =>
    page
      .waitForFunction(
        async ([app, list]) => {
          const r = await navigator.serviceWorker.ready
          if (r.installing || r.waiting) return false
          for (const k of await caches.keys()) {
            const c = await caches.open(k)
            if ((await c.match(app)) && (k.startsWith("raven-v1-") || (await c.match(list)))) return true
          }
          return false
        },
        [`/${entry(dir)}`, "/raven-precache.json"],
        { timeout: 15000, polling: 250 },
      )
      .then(() => page.waitForTimeout(500), () => null)
  const opens = (page) => page.getByRole("button", { name: "Step aboard", exact: true }).waitFor({ timeout: 8000 }).then(() => true, () => false)

  // ── Publishing over someone's version ──
  const a = await visitor()
  await a.page.goto(BASE)
  await settled(a.page, OLD)
  await a.page.getByRole("button", { name: "Step aboard", exact: true }).click()
  await a.page.getByRole("button", { name: "Straight to my day", exact: true }).click()
  await a.page.getByRole("button", { name: "Get out of bed", exact: true }).click()
  await a.page.waitForTimeout(1000)
  root = NEW
  const b = await a.ctx.newPage()
  await b.goto(BASE)
  check("the new version opens straight away", (await running(b)) === is)
  await settled(b, NEW)
  check("a tab left open can still fetch its own files", (await running(a.page)) === was && (await a.page.evaluate(async (f) => (await fetch(f)).status, ship(OLD))) === 200)
  await a.ctx.setOffline(true)
  await b.reload()
  check("offline, the new version opens and not the one first visited", (await opens(b)) && (await running(b)) === is)
  await b.getByRole("button", { name: "Step aboard", exact: true }).click()
  await b.getByRole("navigation", { name: "Pages" }).waitFor()
  check("with the same save", (await b.getByRole("button", { name: "Get out of bed", exact: true }).count()) === 0)
  await b.goto(`${BASE}/raven`)
  check("offline, /raven opens", await b.getByText("Voyage 1 · Dude").waitFor({ timeout: 8000 }).then(() => true, () => false))
  await b.goto(`${BASE}/dock.html`)
  check("offline, /dock.html opens", await b.getByText(/ship log/i).first().waitFor({ timeout: 8000 }).then(() => true, () => false))
  await a.ctx.close()

  // ── A download that breaks partway ──
  root = OLD
  const c = await visitor()
  await c.page.goto(BASE)
  await settled(c.page, OLD)
  root = NEW
  broken = /assets\/RavenShip-/
  await c.page.goto(BASE)
  await c.page.waitForTimeout(3000)
  await c.ctx.setOffline(true)
  await c.page.reload()
  check("half a download is never used: offline, the whole earlier version opens", (await opens(c.page)) && (await running(c.page)) === was)
  broken = null
  await c.ctx.setOffline(false)
  await c.page.goto(BASE)
  await settled(c.page, NEW)
  await c.ctx.setOffline(true)
  await c.page.reload()
  check("and the next visit finishes it", (await opens(c.page)) && (await running(c.page)) === is)
  await c.ctx.setOffline(false)

  // ── A server that never answers ──
  silent = true
  await c.page.goto(BASE, { timeout: 12000 }).catch(() => null)
  check("on a connection that hangs, the stored version opens", await opens(c.page))

  check("no page errors", errors.length === 0)
  console.log(`\n${failed} failed`, errors)
  await browser.close()
  server.closeAllConnections()
  server.close()
  if (!process.argv[3]) fs.rmSync(OLD, { recursive: true, force: true })
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
