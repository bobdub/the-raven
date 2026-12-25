/**
 * Browser check for goals that last, against `npx vite preview --port 4173`: Captain Otto asks before the
 * pace rises, a way back after a break, routines, retiring a goal, and a calendar file.
 * It opens a copy from before the crew asked first, so it also shows that an older save still opens.
 * Usage: node scripts/goals-check.cjs [base] [screenshot folder] [phone|large]
 * `large` is a narrow phone at 200% text.
 */
const { chromium } = require("playwright")
const { webcrypto: crypto } = require("node:crypto")
const { readFileSync } = require("node:fs")
const { turnPage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const LARGE = process.argv[4] === "large"
const PHRASE = "a phrase for checking"
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${LARGE ? "large" : "phone"}: ${name}`)
  if (!ok) failed++
}
const day = (n) => new Date(Date.UTC(2027, 0, 1 + n, 12)).toISOString().slice(0, 10)
const GOALS = ["bed", "wash", "galley", "work", "greeting"]
/** Two steady weeks from an older app. The last day logged is 14 January. */
function save() {
  const completed = []
  const stars = []
  for (let d = 0; d < 14; d++) {
    for (const goal of GOALS) {
      const occurrence = `${day(d)}:${goal}`
      completed.push({ occurrence, goal, day: day(d), gold: false, route: null })
      stars.push({ source: occurrence, colour: "green", occurrence })
    }
    stars.push({ source: `milestone:${d + 1}`, colour: "silver", occurrence: null })
  }
  return { version: 1, day: day(13), goals: GOALS.map((id) => ({ id })), mainGoal: "Start my day", completed, steps: [], stars, course: "tavern", setOffDay: day(0), care: { met: true } }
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
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const ctx = await browser.newContext({ viewport: LARGE ? { width: 320, height: 740 } : { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errors = []
  const outside = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
  const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
  const shot = async (name, at) => {
    if (!SHOTS) return
    if (at) await at.evaluate((e) => e.scrollIntoView({ block: "start" }))
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${SHOTS}/${LARGE ? "large" : "phone"}-${name}.png` })
  }
  const fits = async (where) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    check(`${where} fits the width${over > 0 ? ` (${over}px over)` : ""}`, over <= 0)
  }
  const come = async (n) => {
    await page.clock.setFixedTime(new Date(2027, 0, 1 + n, 9))
    await page.reload()
    if (LARGE) await page.addStyleTag({ content: "html { font-size: 200% !important }" })
    await page.locator("#raven-next").waitFor()
  }
  const saved = () => page.waitForTimeout(700) // the save is written before the next reload
  const ask = page.getByRole("region", { name: "Would you like a bigger pace?" })

  await page.clock.setFixedTime(new Date(2027, 0, 14, 9))
  await page.goto(`${BASE}/`)
  await button("Step aboard").click()
  await page.getByText("I’ve been here before").click()
  await page.locator('input[type="file"]').setInputFiles({ name: "my-voyage.json", mimeType: "application/json", buffer: await copy() })
  await page.getByLabel("Its phrase").fill(PHRASE)
  await page.getByLabel("Its phrase").press("Enter")
  await page.locator(".raven-panel__danger").first().click()
  await button("Today").first().waitFor()
  await saved()

  await come(14)
  await ask.waitFor()
  check("an older save opens, and Captain Otto asks after two steady weeks", (await ask.getByText("A star cluster takes 6 goals instead of 5.").count()) === 1)
  await shot("1-ask", ask)
  await fits("the question")
  await ask.getByRole("button", { name: "Yes, from tomorrow" }).click()
  check("he stops asking once he’s answered", (await ask.count()) === 0)
  await button("Get out of bed").click()
  await saved()
  await turnPage(page, "Stars")
  const pace = page.locator("#raven-pace")
  check("today keeps its pace", /Finding your sea legs/.test(await pace.innerText()))
  await come(15)
  await turnPage(page, "Stars")
  check("the new pace starts the next morning", /Steady hand/.test(await pace.innerText()))

  await turnPage(page, "Today")
  await button("More choices").click()
  await button("Do it after something else").click()
  await button("I put the kettle on").click()
  await shot("2-after", button("I put the kettle on"))
  await fits("tying a goal")
  await button("Save").click()
  check("a goal says what it comes after", (await page.getByText("After I put the kettle on", { exact: true }).count()) === 1)
  await button("Remind me with my calendar: Get out of bed").click()
  await shot("3-calendar", page.locator(".raven-calendar"))
  await fits("the calendar form")
  const [file] = await Promise.all([page.waitForEvent("download"), button("Make the reminder").click()])
  const text = readFileSync(await file.path(), "utf8")
  check("the calendar file rings daily, and says nothing private", file.suggestedFilename() === "reminder.ics" && /DTSTART:20270116T090000/.test(text) && /FREQ=DAILY/.test(text) && !/bed|raven/i.test(text))
  await button("It’s second nature now").click()
  await page.getByRole("heading", { name: "Get out of bed · second nature" }).waitFor()
  await shot("4-second-nature", page.locator("#raven-scene"))
  await saved()

  await come(30)
  const back = page.getByRole("region", { name: "How would you like to start?" })
  await back.waitFor()
  await shot("5-way-back", back)
  await fits("the way back")
  await back.getByRole("button", { name: /^Just three things/ }).click()
  await shot("6-three", back)
  await back.getByRole("button", { name: "Start with these" }).click()
  const aside = page.getByText("Off the list (2)")
  await aside.click()
  await shot("7-off-the-list", page.locator("#raven-aside"))
  await fits("goals off the list")
  await button("Bring back Get out of bed").click()
  check("a retired goal can come back", (await page.getByText("Off the list (1)").count()) === 1)
  await saved()
  await turnPage(page, "Stars")
  check("the pace eased by itself while they were away", /Finding your sea legs/.test(await pace.innerText()))
  await come(31)
  check("the choice is remembered", (await back.count()) === 0)
  await turnPage(page, "You")
  check("a reminder can be made from the You page", (await button("Remind me with my calendar").count()) === 1)
  check(`nothing left the device${outside.length ? `: ${outside[0]}` : ""}`, !outside.length)
  check(`no page errors${errors.length ? `: ${errors[0]}` : ""}`, !errors.length)
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
