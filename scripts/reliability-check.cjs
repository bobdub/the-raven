/**
 * Browser check for keeping people's voyages safe: a damaged save and the copy
 * that replaces it, the reading position for keyboards and screen readers, the
 * earlier game's addresses, and 3D that stops working.
 * Against `npx vite preview --port 4173`.
 * Usage: node scripts/reliability-check.cjs [base] [screenshot folder] [phone|desktop]
 */
const { chromium } = require("playwright")
const { lookRound, lookRoundMyVoyage, turnPage } = require("./pages.cjs")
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
  await lookRoundMyVoyage(page)
  await button("Straight to my day").click()
  await button("Get out of bed").click()
  await turnPage(page, "You")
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
  check("real help is still there", await page.getByText("Find a local helpline").first().isVisible())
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
  await turnPage(page, "Stars")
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

  // ── Asking the browser to keep it, and suggesting a copy after a week ──
  {
    const { ctx: asking, page, button } = await visit(flat)
    await asking.addInitScript(() => {
      window.asks = 0
      window.agreed = false
      StorageManager.prototype.persisted = async () => window.agreed
      StorageManager.prototype.persist = async () => (window.asks++, window.agreed)
    })
    const card = page.getByRole("heading", { name: "Keep your stars safe" })
    const morning = async (d) => {
      await page.clock.setFixedTime(new Date(2027, 0, d, 9))
      await page.goto(`${BASE}/`)
    }
    await morning(4)
    await button("Step aboard").click()
    await lookRoundMyVoyage(page)
    await button("Straight to my day").click()
    const before = await page.evaluate(() => window.asks)
    await button("Get out of bed").click()
    await page.waitForFunction(() => window.asks > 0).catch(() => undefined)
    check("the first star asks the browser to keep the voyage, once", before === 0 && (await page.evaluate(() => window.asks)) === 1)
    check("no copy is suggested on the first day", (await card.count()) === 0)
    for (const d of [6, 8]) {
      await morning(d)
      await button("Get out of bed").click()
      await page.waitForTimeout(500) // leaving before the star is saved would lose the day
    }
    check("nor before a week is up", (await card.count()) === 0)
    await morning(11)
    check("a copy is suggested after a week", await shown(card))
    check("no sideways scroll with the suggestion", (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
    await card.scrollIntoViewIfNeeded()
    await shot(page, "suggest-copy")
    await button("Not now").click()
    check("“Not now” is a full answer", await shown(page.getByText("That’s fine. It’s on the You page")))
    await morning(12)
    await button("Get out of bed").waitFor()
    check("and it doesn't ask again the next day", (await card.count()) === 0)
    await turnPage(page, "You")
    await button("Ask this browser to keep my voyage").click()
    check("a browser that says no is reported plainly", await shown(page.getByText("This browser said no for now")))
    await page.locator("#raven-backup").scrollIntoViewIfNeeded()
    await shot(page, "browser-said-no")
    await page.evaluate(() => (window.agreed = true))
    await button("Ask this browser to keep my voyage").click()
    check("and one that agrees, too", await shown(page.getByText("This browser has agreed not to clear your voyage")))
    await asking.close()
  }

  // ── Finding your place without seeing the page ──
  const at = () => page.evaluate(() => document.activeElement?.textContent || document.activeElement?.labels?.[0]?.textContent || document.activeElement?.tagName)
  const lands = async (name, text) => {
    const ok = await page.waitForFunction((t) => (document.activeElement !== document.body && (document.activeElement?.labels?.[0]?.textContent || document.activeElement?.textContent) || "").trim().startsWith(t), text, { timeout: 5000 }).then(() => true, () => false)
    check(`reading position: ${name}${ok ? "" : ` (${await at()})`}`, ok)
  }
  await button("Leave the ship").click()
  await lands("leaving starts at the ship's name", "The Raven")
  await button("Step aboard").click()
  await lands("and so does coming aboard", "The Raven")
  await button("Hello, Bob").click()
  await lookRound(page)
  await lands("Bob's question", "What would you like to do here?")
  check("Bob is described once, not beside every line", (await page.getByRole("img", { name: /^Bob the Green Cat/ }).count()) === 1)
  await page.getByRole("button", { name: /^My voyage/ }).click()
  await button("Carry on").click()
  await button("Straight to my day").click()
  await lands("the first page after the welcome", "Today")
  await turnPage(page, "You")
  await page.getByText("Open a copy", { exact: true }).click()
  await open("not the phrase")
  await lands("a wrong phrase goes back to its box", "Its phrase")
  await page.getByLabel("Its phrase").fill(PHRASE)
  await button("Unlock it").click()
  await lands("a copy that opens says what is in it", "It opens.")
  await button("Use this copy").click()
  await lands("and then that it is in place", "That copy is your voyage now")
  await button("Put back what was here before").click()
  await lands("and that it was undone", "Everything is back as it was")
  await turnPage(page, "Today")

  // ── The earlier game's addresses open the same save ──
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

  // ── The adults-only question at those addresses ──
  const asking = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  for (const [address, inside] of [["raven", /Voyage 1 · Dude/], ["dock.html", /ship log/i]]) {
    const c = await asking.newContext({ viewport: size, hasTouch: PHONE, reducedMotion: "reduce" })
    const p = await c.newPage()
    p.on("pageerror", (e) => errors.push(e.message))
    await p.goto(`${BASE}/${address}`)
    const yes = p.getByRole("button", { name: "I’m 18 or over. Carry on" })
    check(`/${address} asks first, with real help beside it`, (await shown(yes)) && (await p.getByText(inside).count()) === 0 && (await p.getByText("Find a local helpline").first().isVisible()))
    await shot(p, `asks-${address}`)
    await p.getByRole("button", { name: "I’m under 18" }).click()
    check(`/${address} stays shut for someone under 18`, (await shown(p.getByText("The Raven is only for adults"))) && (await yes.count()) === 0 && (await p.getByText(inside).count()) === 0)
    await p.getByRole("button", { name: "Back" }).click()
    await yes.click()
    check(`/${address} opens after a yes`, await shown(p.getByText(inside)))
    await p.reload()
    check(`/${address} doesn't ask twice`, (await shown(p.getByText(inside))) && (await yes.count()) === 0)
    await c.close()
  }
  await asking.close()

  // ── 3D that goes away ──
  const deep = await chromium.launch({ args: GL })
  const s = await visit(deep)
  await s.page.goto(`${BASE}/`)
  await s.button("Step aboard").click()
  await s.page.locator(".raven-ship canvas").waitFor()
  await lookRoundMyVoyage(s.page)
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
