/**
 * Browser check for keeping people's voyages safe: a damaged save and the copy
 * that replaces it, the earlier game's addresses, and 3D that stops working.
 * Against `npx vite preview --port 4173`.
 * Usage: node scripts/reliability-check.cjs [base] [screenshot folder] [phone|desktop]
 */
const { chromium } = require("playwright")
const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const PHONE = process.argv[4] !== "desktop"
const kind = PHONE ? "phone" : "desktop"
const size = PHONE ? { width: 360, height: 740 } : { width: 1280, height: 800 }
const PHRASE = "nine teaspoons of weather"
const GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${kind}: ${name}`)
  if (!ok) failed++
}

/** Flips a byte in every stored voyage. Resolves to how many records there are. */
const damage = () =>
  new Promise((ok, no) => {
    const open = indexedDB.open("raven-private-saves")
    open.onerror = () => no(open.error)
    open.onsuccess = () => {
      const tx = open.result.transaction("voyages-v1", "readwrite")
      const cursor = tx.objectStore("voyages-v1").openCursor()
      cursor.onsuccess = () => {
        const c = cursor.result
        if (!c) return
        const data = new Uint8Array(c.value.data.slice(0))
        data[3] ^= 0xff
        c.update({ ...c.value, data: data.buffer })
        c.continue()
      }
      tx.oncomplete = () => (open.result.close(), ok())
      tx.onabort = () => no(tx.error)
    }
  })
const records = () =>
  new Promise((ok) => {
    const open = indexedDB.open("raven-private-saves")
    open.onsuccess = () => {
      const keys = open.result.transaction("voyages-v1").objectStore("voyages-v1").getAllKeys()
      keys.onsuccess = () => (open.result.close(), ok(keys.result))
    }
  })

;(async () => {
  const errors = []
  const outside = []
  const visit = async (browser, options = {}) => {
    const ctx = await browser.newContext({ viewport: size, hasTouch: PHONE, reducedMotion: "reduce", ...options })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    page.setDefaultTimeout(15000)
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
    return { ctx, page, button: (name) => page.getByRole("button", { name, exact: true }), nav: page.getByRole("navigation", { name: "Pages" }) }
  }
  const shot = async (page, name) => SHOTS && page.screenshot({ path: `${SHOTS}/${kind}-reliable-${name}.png` })
  const shown = (l) => l.first().waitFor({ timeout: 10000 }).then(() => true, () => false)

  // ── A damaged save, without 3D ──
  const flat = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const { ctx, page, button, nav } = await visit(flat)
  await page.goto(`${BASE}/`)
  await button("Step aboard").click()
  await button("Straight to my day").click()
  await button("Get out of bed").click()
  await nav.getByRole("button", { name: "You" }).click()
  await page.getByText("Save a copy now").click()
  await page.getByLabel("Choose a phrase").fill(PHRASE)
  await page.getByLabel("The same phrase again").fill(PHRASE)
  const [download] = await Promise.all([page.waitForEvent("download"), button("Save a copy").click()])
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "raven-copy-")), download.suggestedFilename())
  await download.saveAs(file)
  await page.evaluate(() => navigator.serviceWorker?.ready)
  await page.waitForTimeout(1000)

  await page.evaluate(damage)
  await ctx.setOffline(true)
  await page.reload()
  check("a damaged save says so, and offers a way back", (await shown(page.getByText("Your saved voyage is damaged"))) && (await shown(page.getByRole("heading", { name: "Get your voyage back" }))))
  check("real help is still there", await page.getByText("Talk to a real person").first().isVisible())
  check("no sideways scroll", (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
  await shot(page, "damaged")
  await button("Try again").click()
  check("trying again changes nothing", (await shown(page.getByText("Your saved voyage is damaged"))) && (await page.evaluate(records)).length === 1)
  const open = async (phrase) => {
    await page.getByLabel("Open a saved copy").setInputFiles(file)
    await page.getByLabel("Its phrase").fill(phrase)
    await button("Unlock it").click()
  }
  await open("not the phrase")
  check("a wrong phrase changes nothing", (await shown(page.getByText("That phrase doesn’t open this file"))) && (await page.evaluate(records)).length === 1)
  await open(PHRASE)
  await button("Use this copy").click()
  check("the copy opens offline", await shown(nav))
  await page.reload()
  await nav.waitFor()
  await nav.getByRole("button", { name: "Stars" }).click()
  check("and is still there after a reload", (await button("Get out of bed").count()) === 0 && (await page.getByText("Your saved voyage is damaged").count()) === 0)
  check("the damaged save is kept aside", (await page.evaluate(records)).filter((k) => /:damaged-1$/.test(k)).length === 1)

  // ── No copy ──
  await page.evaluate(damage)
  await page.reload()
  await page.getByText("I haven’t got a copy").click()
  await button("Start a new voyage").click()
  await button("Yes, start a new voyage").click()
  check("without a copy, a new voyage starts", await shown(button("Hello, Bob")))
  check("and both damaged saves are kept", (await page.evaluate(records)).filter((k) => /:damaged-/.test(k)).length === 2)
  await ctx.setOffline(false)

  // ── The earlier game's addresses open the same save ──
  await button("Straight to my day").click()
  await button("Get out of bed").click()
  await page.waitForTimeout(700)
  await page.goto(`${BASE}/raven`)
  check("/raven opens the same voyage", (await shown(page.getByText("Voyage 1 · Dude"))) && (await button("Get out of bed").count()) === 0)
  await page.goto(`${BASE}/dock.html`)
  check("/dock.html opens without 3D", await shown(page.getByText(/ship log/i)))
  await page.goto(`${BASE}/`)
  await nav.waitFor()
  check("and the app is as it was left", (await nav.getByRole("button").count()) >= 5 && (await button("Get out of bed").count()) === 0)
  await flat.close()

  // ── 3D that goes away ──
  const deep = await chromium.launch({ args: GL })
  const s = await visit(deep)
  await s.page.goto(`${BASE}/`)
  await s.button("Step aboard").click()
  await s.page.locator(".raven-ship canvas").waitFor()
  await s.button("Straight to my day").click()
  await s.button("Get out of bed").click()
  await s.page.waitForTimeout(1500)
  const lose = () =>
    s.page.evaluate(() => {
      const gl = document.querySelector(".raven-ship canvas").getContext("webgl2")
      window.__lost = gl.getExtension("WEBGL_lose_context")
      window.__lost.loseContext()
    })
  await lose()
  await s.page.waitForTimeout(1000)
  await s.page.evaluate(() => window.__lost.restoreContext())
  await s.page.waitForTimeout(4500)
  check("3D that comes back carries on", (await s.page.locator(".raven-ship canvas").count()) === 1)
  await lose()
  check("3D that doesn't come back leaves the pages", await shown(s.page.getByText("The 3D ship stopped working on this device")))
  check("with the same stars", (await shown(s.nav)) && (await s.button("Get out of bed").count()) === 0)
  await shot(s.page, "no-3d")
  await deep.close()

  check("nothing talks to another server", outside.length === 0)
  check("no page errors", errors.length === 0)
  console.log(`\n${failed} failed`, errors, outside)
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
