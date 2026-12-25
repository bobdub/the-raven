/**
 * Browser check for harder voyages, against `npx vite preview --port 4173`: a finished voyage is
 * replaced by a harder one, which is set out on, worked at, brought home and replaced again.
 * Starts from a saved copy with Pirate Bay and the tavern chapter finished once.
 * Usage: node scripts/sailings-check.cjs [base] [screenshot folder] [phone|large|ship]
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

const day = (n) => new Date(Date.UTC(2026, 11, 1 + n, 12)).toISOString().slice(0, 10)
const TAVERN = ["q-tavern-eat", "q-tavern-move", "q-tavern-letter"]
function save() {
  const goals = ["bed", "q-place-pirate-bay"].map((id) => ({ id }))
  const completed = ["q-place-pirate-bay", ...TAVERN].map((goal) => ({ occurrence: `${day(0)}:${goal}`, goal, day: day(0), gold: false, route: null }))
  const v = { version: 1, day: day(1), goals, mainGoal: "Start my day", completed, steps: [], stars: [], course: "tavern", setOffDay: day(0), care: { met: true, trips: Array.from({ length: 5 }, () => ({ day: day(0), back: 0, heard: true })) } }
  if (SHIP) {
    const places = ["pirate-bay", "five-pools", "trading", "dead-internet", "mythtropica"]
    v.completed = [...places.map((p) => `q-place-${p}`), ...TAVERN, "q-flower-notice", "q-flower-line", "q-flower-rest"].map((goal) => ({ occurrence: `${day(0)}:${goal}`, goal, day: day(0), gold: false, route: null }))
    v.sailings = [["pirate-bay", 4], ["five-pools", 3], ["trading", 2], ["dead-internet", 4], ["mythtropica", 4], ["tavern", 4], ["flower", 6]].map(([voyage, level]) => ({ voyage, level, day: day(0), from: 0, home: day(0) }))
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
  const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
  const go = (name) => turnPage(page, name)
  const card = page.getByRole("region", { name: "Harder voyages" })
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
  const on = (n) => page.clock.setFixedTime(new Date(2026, 11, 1 + n, 9))

  await on(1)
  await page.goto(`${BASE}/`)
  await button("Step aboard").click()
  if (SHIP) await button("Go straight in").click()
  await page.getByText("I’ve been here before").click()
  await page.locator('input[type="file"]').setInputFiles({ name: "my-voyage.json", mimeType: "application/json", buffer: await copy() })
  await page.getByLabel("Its phrase").fill(PHRASE)
  await page.getByLabel("Its phrase").press("Enter")
  await page.locator(".raven-panel__danger").first().click()
  // The copy is in place, and saved, once the pages show.
  await button("Today").first().waitFor()
  await page.waitForTimeout(1000)
  await page.reload()
  await enlarge()

  if (SHIP) {
    await button("Today").first().waitFor()
    await shot("cabin")
    const right = page.getByRole("button", { name: "Move right" })
    await right.hover()
    await page.mouse.down()
    await page.waitForTimeout(+(process.env.TURN || 4000))
    await page.mouse.up()
    await shot("shelf")
    await go("Stars")
    await page.getByRole("region", { name: "Voyage prizes" }).waitFor()
    check("every voyage has a prize", (await page.locator(".raven-prizes li").count()) === 7)
    await shot("prizes", page.locator("#raven-prizes"))
  } else {
    await unfold(page, "Voyages that go further")
    await card.waitFor()
    check("finished voyages are offered again, harder", (await card.getByRole("button", { name: /Pirate Bay\s*Open water/ }).count()) === 1 && (await card.getByRole("button", { name: /Under the floorboard/ }).count()) === 1)
    await card.getByRole("button", { name: /Pirate Bay/ }).click()
    await shot("1-offer", page.locator("#raven-sailings"))
    await fits("the offer")
    const work = async (n, count, bigger = 0) => {
      for (let i = 0; i < count; i++) {
        await on(n + i)
        await page.reload()
        await enlarge()
        await card.waitFor()
        // The size stays as it was set until it's changed on the list.
        if (bigger && i === 0) await card.getByRole("button", { name: /Try the bigger size/ }).click()
        await page.getByRole("button", { name: "Whole list" }).click()
        await page.locator(".raven-panel__primary", { hasText: bigger ? "Stay with it for half an hour" : "Try a stuck job a second way" }).first().click()
        await page.waitForTimeout(800) // the tap guard, and the save
      }
    }
    await card.getByRole("button", { name: "Set out" }).click()
    check("the reader is taken to the voyage", await page.evaluate(() => new Promise((r) => setTimeout(() => r(document.activeElement?.tagName === "H4"), 100))))
    await work(2, 2)
    await shot("2-underway", page.locator("#raven-sailings"))
    check("progress is shown", await card.getByText("(2 of 3)").isVisible())
    await work(12, 1)
    check("coming back is noticed", (await card.getByText("Ready to come home", { exact: true }).count()) === 1)
    await card.getByRole("button", { name: "Bring her home" }).click()
    check("the prize and its story come home", (await card.getByText("The door on the island, seen from the back").isVisible()) && (await card.getByText("and you came back. That’s what resilience is.", { exact: false }).isVisible()))
    await shot("3-home", card.locator(".raven-sailing"))
    await fits("coming home")
    await card.getByRole("button", { name: "See where she could go next" }).click()
    check("a harder one takes its place", (await card.getByText("The tide of keys").isVisible()) && (await card.getByText("on 5 different days").isVisible()))
    await card.getByLabel("If", { exact: true }).selectOption("tired")
    await shot("4-plan", card.locator(".raven-sailing"))
    await fits("the plan")
    await card.getByRole("button", { name: "Set out" }).click()
    check("the plan is kept", await card.getByText("If I’m worn out, I’ll give it two minutes.").isVisible())
    await page.waitForTimeout(800)
    await page.reload()
    await enlarge()
    check("and is there after a reload", await card.getByText("If I’m worn out, I’ll give it two minutes.").waitFor().then(() => true, () => false))
    await work(13, 5)
    await card.getByRole("button", { name: "Bring her home" }).click()
    await card.getByRole("button", { name: "See where she could go next" }).click()
    await card.getByRole("button", { name: "Set out" }).click()
    await page.waitForTimeout(800)
    await work(18, 7, 2)
    await card.getByRole("button", { name: "Bring her home" }).click()
    check("the fourth brings the biggest prize", (await card.locator(".raven-prize--3").count()) === 1)
    await shot("5-fourth", card.locator(".raven-sailing"))
    await card.getByRole("button", { name: "See where she could go next" }).click()
    check("then she is off the chart", await card.getByText("Pirate Bay · Uncharted 1").isVisible())
    await go("Stars")
    await page.getByText("The story so far").click()
    check("the story can be read again", (await page.locator(".raven-sailing__log").count()) === 3)
    await shot("6-prizes", page.locator("#raven-prizes"))
    await fits("the prizes")
    await go("Crew")
    check("a finished chapter is replaced too", await page.getByRole("region", { name: "Voyage 2 · Under the floorboard" }).getByText("The fourth board", { exact: true }).isVisible())
    await shot("7-chapter", page.locator("#raven-chapter-tavern"))
    await fits("the chapter")
  }
  check(`no errors${errors.length ? `: ${errors[0]}` : ""}`, errors.length === 0)
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(String(e).slice(0, 800))
  process.exit(1)
})
