/**
 * Browser check for journeys into other timelines, against `npx vite preview --port 4173`: how they open, setting
 * out, a scene on the road, coming home, a visit past the fourth, and the ledge over the desk.
 * Usage: node scripts/timelines-check.cjs [base] [screenshot folder] [phone|large|ship]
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
const OTHERS = ["bees", "prison", "ship", "river", "machine", "certain"]
const CREW = ["otto", "mike", "roger", "robert", "edworthy", "dan", "storyella", "botty", "death"]
function save() {
  const friends = Object.fromEntries((SHIP ? CREW : ["dan", "mike"]).map((id) => [id, { days: 1, last: day(0) }]))
  const v = { version: 1, day: day(1), goals: [{ id: "bed" }], mainGoal: "Start my day", completed: [], steps: [], stars: [], course: null, care: { met: true, friends } }
  // Dan's journey needs one more day. In the ship everything is home already.
  const home = { day: day(0), from: 0, home: day(0) }
  if (SHIP) v.sailings = [...CREW.map((id, i) => ({ voyage: `with-${id}`, level: 1 + (i % 4), ...home })), ...OTHERS.map((id, i) => ({ voyage: `other-${id}`, level: 1 + (i % 4), ...home }))]
  else {
    v.goals.push({ id: "q-journey-dan" })
    v.sailings = [
      { voyage: "with-dan", level: 1, day: day(0), from: 0, kept: [{ day: day(-1), bigger: false }, { day: day(0), bigger: false }] },
      // Four home from the prison, as somebody who has been at it for a while would have.
      ...[1, 2, 3, 4].map((level) => ({ voyage: "other-prison", level, ...home })),
    ]
  }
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
  const list = page.getByRole("region", { name: "Other timelines" })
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
    check("every journey has a prize", (await page.locator(".raven-prizes li").count()) === 15)
    await shot("prizes", page.locator("#raven-prizes"))
    await go("Crew")
    await unfold(page, "Go somewhere with one of them")
    await shot("crew", page.locator("#raven-timelines"))
  } else {
    const did = async (label) => {
      await page.getByRole("button", { name: "Whole list" }).click()
      await page.locator(".raven-panel__primary", { hasText: label }).first().click()
      await page.waitForTimeout(800) // the tap guard, and the save
    }
    const ALONE = "Spend ten minutes in your own company"
    await today.waitFor()
    await go("Crew")
    await unfold(page, "Go somewhere with one of them")
    check("closed until a journey with the crew is home", (await list.count()) === 0)
    await go("Today")
    await did("Look after something that grows slowly")
    await today.getByRole("button", { name: "Head home" }).click()
    check("coming home says there are other timelines", await today.getByText("There are other timelines to visit now").isVisible())
    await go("Crew")
    await unfold(page, "Go somewhere with one of them")
    check("all six are listed", (await list.locator(".raven-journeys > li").count()) === 6)
    check("somebody you haven’t met waits for a talk", await list.getByRole("button", { name: /Roger.*Talk to Roger first/ }).isDisabled())
    await shot("1-list", page.locator("#raven-timelines"))
    await fits("the list")
    await list.getByRole("button", { name: /^Mike/ }).click()
    check("past the fourth it’s somewhere else", await list.getByText("a different one each time").isVisible())
    await list.getByRole("button", { name: /^Bob/ }).click()
    check("it says how this one is different", await list.getByText("In this timeline, everybody else").isVisible())
    await shot("2-bob", list.getByRole("button", { name: /^Bob/ }))
    await fits("the offer")
    await list.getByRole("button", { name: "Set out with Bob" }).click()
    await go("Today")
    check("it’s on Today", await page.getByRole("heading", { name: "In another timeline with Bob" }).isVisible())
    await did(ALONE)
    check("a scene on the way", await today.getByRole("list", { name: "On the way" }).isVisible())
    await shot("3-on-the-way", today)
    await fits("the road")
    for (const n of [2, 5]) {
      await on(n)
      await did(ALONE)
    }
    await today.getByRole("button", { name: "Head home" }).click()
    check("home with a prize", await today.getByText("The good bucket").isVisible())
    check("and it says which script it’s from", await today.getByText("Queen of the Apiary").isVisible())
    await shot("4-home", today)
    await fits("coming home")
    await go("Stars")
    check("its prize is on Stars", await page.getByRole("region", { name: "Voyage prizes" }).getByText("The good bucket").isVisible())
  }
  check(`no errors${errors.length ? `: ${errors[0]}` : ""}`, errors.length === 0)
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(String(e).slice(0, 800))
  process.exit(1)
})
