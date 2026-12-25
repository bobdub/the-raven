/**
 * Browser check for years of use, against `npx vite preview --port 4173`: a voyage of two busy years,
 * twenty goals a day, opened from a saved copy. A long list, looking back, the supply boat and the grand things.
 * Usage: node scripts/years-check.cjs [base] [screenshot folder] [phone|large|ship]
 * `phone` is the pages alone, `large` a narrow phone at 200% text, `ship` draws the 3D cabin with everything bought.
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

const YEARS = 731
const START = Date.UTC(2027, 0, 1, 12)
const day = (n) => new Date(START + n * 86400000).toISOString().slice(0, 10)
const NAMES = ["Take a shower", "Brush your teeth", "Put on clean clothes", "Make the bed", "Eat breakfast", "Drink a glass of water", "Eat a healthy snack", "Pick up clothes off the floor", "Wash the dishes", "Take a walk", "An hour in the gym", "Open the post", "Clear one surface", "Send a message to a friend", "Phone my daughter", "Cook a proper meal", "Read a few pages", "Put the phone down before bed", "Water the plants", "Go to bed on time"]
const PART = (i) => (i < 5 ? "morning" : i < 8 ? "afternoon" : i > 14 ? "evening" : undefined)
function save() {
  const goals = NAMES.map((label, i) => ({ id: `own-${i + 1}`, label, ...(PART(i) && { when: PART(i) }) }))
  const completed = []
  const stars = []
  const trips = []
  for (let d = 0; d < YEARS - 1; d++) {
    for (const g of goals) {
      const occurrence = `${day(d)}:${g.id}`
      completed.push({ occurrence, goal: g.id, day: day(d), gold: false, route: null })
      stars.push({ source: occurrence, colour: ["green", "silver", "gold"][(d + g.id.length) % 3], occurrence })
    }
    trips.push({ day: day(d), back: 0, heard: true })
  }
  const v = { version: 1, day: day(YEARS - 1), goals, mainGoal: "Start my day", completed, steps: [], stars, course: "tavern", setOffDay: day(0), chestOpen: true, care: { met: true, trips } }
  if (SHIP) v.doubloons = { boat: 25, bought: ["flag", "hat", "rug", "stars", "fishbowl", "window", "orrery", "raven", ...Array.from({ length: 9 }, (_, i) => `boat-${i + 17}`)].map((id) => ({ id, paid: 1, day: day(1) })) }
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
  const go = (name) => page.getByRole("navigation", { name: "Pages" }).getByRole("button", { name }).click()
  const shot = async (name, at) => {
    if (!SHOTS) return
    if (at) await at.evaluate((e) => e.scrollIntoView())
    await page.waitForTimeout(SHIP ? 2500 : 300)
    await page.screenshot({ path: `${SHOTS}/${MODE}-${name}.png` })
  }
  const enlarge = () => MODE === "large" && page.addStyleTag({ content: "html { font-size: 200% !important }" })
  const fits = async (where) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    const who = over > 0 ? await page.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 0.05).slice(0, 2).map((e) => `${e.tagName}.${e.className}`).join(", ")) : ""
    check(`${where} fits the width${over > 0 ? ` (${over}px over: ${who})` : ""}`, over <= 0)
  }
  await page.clock.setFixedTime(new Date(2028, 11, 31, 9))
  await page.goto(`${BASE}/`)
  await button("Step aboard").click()
  if (SHIP) await button("Go straight in").click()
  await page.getByText("I’ve been here before").click()
  await page.locator('input[type="file"]').setInputFiles({ name: "my-voyage.json", mimeType: "application/json", buffer: await copy() })
  await page.getByLabel("Its phrase").fill(PHRASE)
  await page.getByLabel("Its phrase").press("Enter")
  await page.locator(".raven-panel__danger").first().click()
  await button("Today").first().waitFor()
  await page.waitForTimeout(2000)
  await page.reload()
  await enlarge()
  const opened = Date.now()
  await button("Today").first().waitFor()
  check("two busy years open again", true)
  console.log(`      opened in ${Date.now() - opened} ms`)

  if (SHIP) {
    await shot("cabin")
    for (const [name, ms] of [["left", 2500], ["right", 5000]]) {
      const turn = page.getByRole("button", { name: `Move ${name}` })
      await turn.hover()
      await page.mouse.down()
      await page.waitForTimeout(ms)
      await page.mouse.up()
      await shot(name)
    }
  } else {
    const boat = page.getByRole("region", { name: "The supply boat is back" })
    await boat.waitFor()
    check("the supply boat has a new thing, and what the last month held", (await boat.getByText(/In the last 30 days you did/).count()) === 1)
    await shot("1-boat", boat)
    await boat.getByRole("button", { name: "Wave it off" }).click()
    check("she goes when she’s waved off", (await boat.count()) === 0)

    await button("Whole list").click()
    check("the list is in parts of the day", (await page.getByRole("list", { name: /^Today’s tasks: / }).count()) === 4)
    await shot("2-list", page.locator("#raven-next"))
    await fits("the long list")
    const long = await page.evaluate(() => document.querySelector(".raven-panel__list").getBoundingClientRect().height / document.querySelectorAll(".raven-panel__list")[0].children.length)
    if (MODE === "phone") check(`a goal takes one line (${Math.round(long)}px)`, long < 75)
    const t = Date.now()
    await button("Take a shower").click()
    await page.getByRole("button", { name: /^✓? ?Take a shower .*Star/ }).waitFor()
    const took = Date.now() - t
    check(`a tick shows straight away (${took} ms)`, took < 1000)
    await button("Change or move Make the bed").click()
    await page.getByLabel("How often").selectOption("days")
    await fits("changing a goal")
    await shot("3-change", button("Change or move Make the bed"))
    await button("Save when it comes round").click() // Monday, Wednesday and Friday, and this is a Sunday
    check("a goal for other days steps aside", (await page.getByText("For other days (1)").count()) === 1)
    await button("Add my own goals").click()
    await page.getByLabel("New goals, one on each line").fill("Wash the car\nWrite a letter to a friend")
    await page.getByLabel("How often").last().selectOption("once")
    await button("Add to the list").click()
    check("two go on at once", (await button("Wash the car").count()) === 1 && (await button("Write a letter to a friend").count()) === 1)
    await page.getByText("Pick from some ideas").click()
    await shot("4-add", page.locator(".raven-add"))
    await fits("adding goals")

    await go("Stars")
    const look = page.getByRole("region", { name: "Look back" })
    check("the years are counted in days", (await look.getByText(/on 731 days since 1 January 2027/).count()) === 1)
    await look.getByRole("button", { name: "See what you did a year ago today" }).click()
    check("a year ago today opens", (await look.getByText("Friday, 31 December 2027").count()) + (await look.getByText("Friday 31 December 2027").count()) === 1)
    await shot("5-look-back", look)
    await fits("looking back")
    await look.getByText("Every month so far").click()
    check("every month is there", (await look.getByRole("button", { name: /day/ }).filter({ hasText: "·" }).count()) === 24)
    await fits("every month")
    await shot("6-shelf", page.locator("#raven-treasures"))
    const chest = page.getByRole("region", { name: "Your sea chest" })
    await chest.locator("summary").first().click()
    check("the grand things are for sale", (await chest.getByText("The golden raven", { exact: true }).count()) === 1)
    await page.getByRole("button", { name: /^Buy a rug with the whole sky on it/ }).click()
    await chest.getByText(/What you’ve got/).click()
    await page.getByRole("button", { name: /^Put away a rug/ }).click()
    check("a thing can be put away", (await chest.getByText("Put away", { exact: true }).count()) === 1)
    await shot("7-shop", chest)
    await fits("the shop")
  }
  check(`no page errors${errors.length ? `: ${errors[0]}` : ""}`, !errors.length)
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
