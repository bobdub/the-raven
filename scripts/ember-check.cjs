/**
 * Browser check for caring for Ember, against `npx vite preview --port 4173`: saved copies with her at each age.
 * Usage: node scripts/ember-check.cjs [base] [screenshot folder] [phone|large|ship]
 * `phone` is the pages alone, `large` a narrow phone at 200% text, `ship` the 3D cabin.
 */
const { chromium } = require("playwright")
const { webcrypto: crypto } = require("node:crypto")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const MODE = process.argv[4] || "phone"
const SHIP = MODE === "ship"
const PHRASE = "a phrase for checking"
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${MODE}: ${name}`)
  if (!ok) failed++
}
const day = (n) => new Date(Date.UTC(2027, 0, 1, 12) + n * 86400000).toISOString().slice(0, 10)
const AT = [0, 21, 75, 170, 320, 520, 620, 720]
const NATURES = ["steady", "calm", "lively", "friendly", "curious", "steady", "calm"]
/** A voyage with this many days with Ember, one after another, up to yesterday. */
function save(days) {
  const goal = { id: "own-1", label: "Go for a walk" }
  const today = days + 10
  const completed = Array.from({ length: today }, (_, d) => ({ occurrence: `${day(d)}:own-1`, goal: "own-1", day: day(d), gold: false, route: null }))
  const heard = { back: 0, heard: true }
  const grown = AT.slice(1).filter((n) => n <= days).map((n, i) => ({ day: day(9 + n), nature: NATURES[i] }))
  const ember = days ? { days, last: day(today - 1), did: ["feed"], counts: { feed: days }, ...(grown.length && { grown }) } : undefined
  return {
    version: 1, day: day(today), goals: [goal], mainGoal: "Start my day", completed, steps: [], course: null,
    stars: completed.map((c) => ({ source: c.occurrence, colour: "green", occurrence: c.occurrence })),
    care: { met: true, emberMet: true, trips: [{ day: day(0), ...heard }, { day: day(1), ...heard }], ...(ember && { ember }) },
  }
}
async function copy(v) {
  const [salt, iv] = [crypto.getRandomValues(new Uint8Array(16)), crypto.getRandomValues(new Uint8Array(12))]
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(PHRASE), "PBKDF2", false, ["deriveKey"])
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 1000 }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"])
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(v)))
  const b64 = (x) => Buffer.from(x).toString("base64")
  return Buffer.from(JSON.stringify({ app: "the-raven", format: 1, saved: new Date().toISOString(), locked: { rounds: 1000, salt: b64(salt), iv: b64(iv), data: b64(data) } }))
}

;(async () => {
  const browser = await chromium.launch({ args: SHIP ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : ["--disable-gpu", "--disable-3d-apis"] })
  const errors = []
  /** Aboard, with a copy of this voyage opened. */
  const open = async (v) => {
    const viewport = SHIP ? { width: 1280, height: 800 } : MODE === "large" ? { width: 320, height: 740 } : { width: 390, height: 844 }
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2 })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    page.setDefaultTimeout(SHIP ? 40000 : 8000)
    page.on("pageerror", (e) => errors.push(e.message))
    await page.clock.setFixedTime(new Date(`${v.day}T09:00:00`))
    await page.goto(`${BASE}/`)
    await page.getByRole("button", { name: "Step aboard", exact: true }).click()
    if (SHIP) await page.getByRole("button", { name: "Go straight in", exact: true }).click()
    await page.getByText("I’ve been here before").click()
    await page.locator('input[type="file"]').setInputFiles({ name: "my-voyage.json", mimeType: "application/json", buffer: await copy(v) })
    await page.getByLabel("Its phrase").fill(PHRASE)
    await page.getByLabel("Its phrase").press("Enter")
    await page.locator(".raven-panel__danger").first().click()
    await page.getByRole("heading", { name: "Ember", exact: true }).waitFor()
    if (MODE === "large") await page.addStyleTag({ content: "html { font-size: 200% !important }" })
    return page
  }
  const shot = async (page, name, at = "#raven-ember") => {
    if (!SHOTS) return
    if (!SHIP) await page.locator(at).evaluate((e) => e.scrollIntoView())
    await page.waitForTimeout(SHIP ? 3500 : 300)
    await page.screenshot({ path: `${SHOTS}/${MODE}-${name}.png` })
  }
  const fits = async (page, name) => check(`${name} fits the width`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)

  if (SHIP) {
    await Promise.all([0, 520].map(async (n) => {
      const page = await open(save(n))
      check(`the cabin draws her at ${n} days`, (await page.locator(".raven-ship canvas").count()) === 1)
      await shot(page, `cabin-${n}`)
      await page.context().close()
    }))
  } else {
    const page = await open(save(0))
    const button = (name) => page.getByRole("button", { name, exact: true })
    for (const [ask, done] of [["Feed her", "Fed today"], ["Keep her warm", "Warm today"], ["Play with her", "Played today"], ["Read to her", "Read to today"]]) {
      await button(ask).click()
      await button(done).waitFor()
      check(`${ask}: done, with a scene`, (await page.locator(".raven-care__ember").getByRole("list", { name: "What the crew say" }).count()) === 1)
    }
    await fits(page, "caring for her")
    await shot(page, "1-hatchling")
    await page.waitForTimeout(800)
    await page.reload()
    await button("Fed today").waitFor()
    check("it is still done after a reload", (await button("Read to today").count()) === 1)
    await page.context().close()

    const grow = await open(save(74))
    await grow.getByRole("button", { name: "Play with her", exact: true }).click()
    check("she grows on the day, and takes after the walks", (await grow.getByText("She’s grown: Youngster").isVisible()) && (await grow.getByText("Youngster, and lively").isVisible()))
    await fits(grow, "growing")
    await shot(grow, "2-grows")
    await grow.context().close()

    const old = await open(save(725))
    check("full-grown, with a scale for each hundred days after", (await old.locator('.raven-ember__picture svg[data-stage="5"]').count()) === 1)
    await shot(old, "3-full-grown")
    await old.getByText("How she’s growing").click()
    check("her whole story is kept", (await old.getByText("Things she’s learned").isVisible()) && (await old.getByText("A lilac scale").count()) === 1)
    await fits(old, "her story")
    await shot(old, "4-story", ".raven-care__ember details[open]")
    await old.context().close()
  }
  check("no page errors", errors.length === 0)
  await browser.close()
  console.log(`\n${failed} failed`, errors)
  process.exit(failed ? 1 : 0)
})()
