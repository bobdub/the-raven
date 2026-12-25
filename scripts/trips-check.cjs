/**
 * Browser check for journeys with the crew, against `npx vite preview --port 4173`: meeting somebody, setting
 * out, a scene on the road, leaving one for another, coming home, and the ledge over the bunk.
 * Usage: node scripts/trips-check.cjs [base] [screenshot folder] [phone|large|ship]
 * `phone` is the pages alone, `large` a narrow phone at 200% text, `ship` draws the 3D cabin with every prize.
 */
const { chromium } = require("playwright")
const { turnPage, unfold } = require("./pages.cjs")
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

const day = (n) => new Date(Date.UTC(2027, 0, 1 + n, 12)).toISOString().slice(0, 10)
const CREW = ["otto", "mike", "roger", "robert", "edworthy", "dan", "storyella", "botty", "death"]
function save() {
  const friends = Object.fromEntries((SHIP ? CREW : ["dan", "edworthy"]).map((id) => [id, { days: 1, last: day(0) }]))
  const v = { version: 1, day: day(1), goals: [{ id: "bed" }], mainGoal: "Start my day", completed: [], steps: [], stars: [], course: null, care: { met: true, friends } }
  if (SHIP) v.sailings = CREW.map((id, i) => ({ voyage: `with-${id}`, level: 1 + (i % 4), day: day(0), from: 0, home: day(0) }))
  return v
}
async function copy() {
  const [salt, iv] = [crypto.getRandomValues(new Uint8Array(16)), crypto.getRandomValues(new Uint8Array(12))]
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(PHRASE), "PBKDF2", false, ["deriveKey"])
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 1000 }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"])
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(save())))
  const b64 = (x) => Buffer.from(x).toString("base64")
  return Buffer.from(JSON.stringify({ app: "the-raven", format: 1, saved: new Date().toISOString(), locked: { rounds: 1000, salt: b64(salt), iv: b64(iv), data: b64(data) } }))
}

;(async () => {
  const browser = await chromium.launch({ args: SHIP ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : ["--disable-gpu", "--disable-3d-apis"] })
  const viewport = SHIP ? { width: 1280, height: 800 } : MODE === "large" ? { width: 320, height: 740 } : { width: 390, height: 844 }
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2 })
  await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
  const page = await ctx.newPage()
  page.setDefaultTimeout(SHIP ? 30000 : 8000)
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("console", (m) => m.type() === "error" && /key|React/.test(m.text()) && errors.push(m.text()))
  const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
  const go = (name) => turnPage(page, name)
  const today = page.locator("section[aria-labelledby=raven-journey-now]")
  const list = page.getByRole("region", { name: "Journeys with the crew" })
  const shot = async (name, at) => {
    if (!SHOTS) return
    if (at) await at.evaluate((e) => e.scrollIntoView())
    await page.waitForTimeout(SHIP ? 2500 : 300)
    await page.screenshot({ path: `${SHOTS}/${MODE}-${name}.png` })
  }
  const enlarge = () => MODE === "large" && page.addStyleTag({ content: "html { font-size: 200% !important }" })
  const fits = async (where) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    check(`${where} fits the width${over > 0 ? ` (${over}px over)` : ""}`, over <= 0)
  }
  const on = async (n) => {
    await page.clock.setFixedTime(new Date(2027, 0, 1 + n, 9))
    await page.waitForTimeout(700) // let the last save finish
    await page.reload()
    await enlarge()
    await today.waitFor()
  }

  await page.clock.setFixedTime(new Date(2027, 0, 2, 9))
  await page.goto(`${BASE}/`)
  await button("Step aboard").click()
  if (SHIP) await button("Go straight in").click()
  await page.getByText("I’ve been here before").click()
  await page.locator('input[type="file"]').setInputFiles({ name: "my-voyage.json", mimeType: "application/json", buffer: await copy() })
  await page.getByLabel("Its phrase").fill(PHRASE)
  await page.getByLabel("Its phrase").press("Enter")
  await page.locator(".raven-panel__danger").first().click()
  await button("Today").first().waitFor()
  await page.waitForTimeout(1000)
  await page.reload()
  await enlarge()

  if (SHIP) {
    await button("Today").first().waitFor()
    await shot("cabin")
    await go("Stars")
    await page.getByRole("region", { name: "Voyage prizes" }).waitFor()
    check("every journey has a prize", (await page.locator(".raven-prizes li").count()) === 9)
    await shot("prizes", page.locator("#raven-prizes"))
    await go("Crew")
    await unfold(page, "Go somewhere with one of them")
    await shot("crew", page.locator("#raven-journeys"))
  } else {
    const did = async (label) => {
      await page.getByRole("button", { name: "Whole list" }).click()
      await page.locator(".raven-panel__primary", { hasText: label }).first().click()
      await page.waitForTimeout(800) // the tap guard, and the save
    }
    const BEE = "Look after something that grows slowly"
    const DREAD = "Spend ten minutes on something you’ve been dreading"
    await today.waitFor()
    await shot("0-today", today)
    await today.getByRole("button", { name: "See the journeys" }).click()
    check("Today leads to the list, and takes the reader there", await page.waitForFunction(() => document.activeElement?.id === "raven-journeys").then(() => true, () => false))
    check("all nine are listed", (await list.locator(".raven-journeys > li").count()) === 9)
    check("somebody you haven’t met waits for a talk", await list.getByRole("button", { name: /Mike.*Talk to Mike first/ }).isDisabled())
    await shot("1-list", page.locator("#raven-journeys"))
    await fits("the list")
    await list.getByRole("button", { name: /^Dan/ }).click()
    await shot("2-dan", list.getByRole("button", { name: /^Dan/ }))
    await fits("the offer")
    await list.getByRole("button", { name: "Set out with Dan" }).click()
    await go("Today")
    check("it’s on Today", await page.getByRole("heading", { name: "Out with Dan" }).isVisible())
    await did(BEE)
    check("a scene on the way", await today.getByRole("list", { name: "On the way" }).isVisible())
    await shot("3-on-the-way", today)
    await fits("the road")
    await go("Crew")
    await unfold(page, "Go somewhere with one of them")
    await list.getByRole("button", { name: /^Lord Edworthy/ }).click()
    check("one person at a time", await list.getByRole("button", { name: "Set out with Lord Edworthy" }).isDisabled())
    await go("Today")
    await today.getByRole("button", { name: "Leave this one for now" }).click()
    await go("Crew")
    await unfold(page, "Go somewhere with one of them")
    await list.getByRole("button", { name: /^Lord Edworthy/ }).click()
    await list.getByRole("button", { name: "Set out with Lord Edworthy" }).click()
    check("and Dan’s days are kept", await list.getByRole("button", { name: /^Dan.*1 of 3 days, left for now/ }).isVisible())
    for (const n of [2, 3, 5]) {
      await on(n)
      await did(DREAD)
    }
    await today.getByRole("button", { name: "Head home" }).click()
    check("home with a prize", await today.getByText("The key to the east wing").isVisible())
    await shot("4-home", today)
    await fits("coming home")
    await today.getByRole("button", { name: /off my list/ }).click()
    check("its job can leave the list", (await today.getByRole("button", { name: /off my list/ }).count()) === 0)
    await today.getByRole("button", { name: "See where Lord Edworthy would go next" }).click()
    check("a further one is waiting", await today.getByText("The noise in the second room").isVisible())
    await go("Crew")
    await unfold(page, "Go somewhere with one of them")
    await list.getByRole("button", { name: /^Dan/ }).click()
    await list.getByRole("button", { name: "Carry on with Dan" }).click()
    await on(6)
    check("Dan’s carries on from where it was", await today.getByText("(1 of 3)").isVisible())
    await go("Stars")
    check("the prize is on Stars", await page.getByRole("region", { name: "Voyage prizes" }).getByText("The key to the east wing").isVisible())
  }
  check(`no errors${errors.length ? `: ${errors[0]}` : ""}`, errors.length === 0)
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(String(e).slice(0, 800))
  process.exit(1)
})
