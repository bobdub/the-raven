/**
 * Browser check for Voyage 2 in the self-care app, against `npx vite preview --port 4173`:
 * the choices, the crew's trails, marks, star editions, the last page and the Sick Bay.
 * Usage: node scripts/voyage2-app-check.cjs [base] [screenshot folder]
 */
const { chromium } = require("playwright")
const { lookRoundMyVoyage, turnPage, unfold } = require("./pages.cjs")
const fs = require("fs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`)
  if (!ok) failed++
}
;(async () => {
  // No WebGL: these are the pages on their own. scripts/ship-check.cjs covers the 3D ship.
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, permissions: ["clipboard-read", "clipboard-write"] })
  // Already said they are 18 or over; scripts/paths-check.cjs covers the question.
  await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
  const page = await ctx.newPage()
  const errors = []
  const outside = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
  const button = (name) => page.getByRole("button", { name, exact: true })
  const go = (name) => turnPage(page, name)
  const shot = async (name, at) => {
    if (!SHOTS) return
    if (at) await page.evaluate((s) => document.querySelector(s).scrollIntoView(), at)
    await page.waitForTimeout(400)
    await page.screenshot({ path: `${SHOTS}/${name}.png` })
  }
  const noScroll = async (name) => check(`${name}: no sideways scroll`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
  /** Ticks jobs from the whole list. */
  const tick = async (...names) => {
    await go("Today")
    await button("Whole list").click()
    for (const n of names) {
      await page.locator(".raven-panel__primary", { hasText: n }).first().click()
      await page.clock.runFor(1000)
    }
  }
  const take = async (names) => {
    await go("Crew")
    for (const n of names) await button(`Add “${n}” to my list`).click()
    await tick(...names)
  }

  await page.clock.install({ time: new Date(2026, 11, 24, 9) })
  await page.goto(`${BASE}/`)
  await button("Step aboard").click()
  await page.clock.runFor(2500)
  await lookRoundMyVoyage(page)
  await button("Straight to my day").click()

  await unfold(page, "Not sure where to start?")
  await button("Some company").click()
  check("company comes two ways", (await page.getByText("The quiet way").count()) === 1 && (await page.getByText("The livelier way").count()) === 1)
  await shot("1-two-ways", "#raven-where")
  await page.getByRole("button", { name: /Just sit with me/ }).click()
  check("the quiet way is just company", await page.getByText("We don’t have to talk.").isVisible())
  await button("That’s enough, thanks").click()
  await button("To make something").click()
  await page.getByRole("button", { name: /Something with my hands/ }).click()
  await button("Add “Make something small” to my list").click()
  check("the livelier way can add a job", await page.getByText("“Make something small” is on your list.").isVisible())

  await button("Whole list").click()
  await page.getByText("Ideas from the crew").click()
  check("a trail for each part of life, without Death's", (await page.getByRole("group", { name: "Parts of life" }).getByRole("button").count()) === 14)
  await page.getByRole("button", { name: /Teeth/ }).click()
  await shot("2-ideas", ".raven-trails")
  await button("Add “Brush your teeth before bed” to my list").click()
  await tick("Make something small", "Brush your teeth before bed", "Get out of bed", "Shower and put on clean clothes", "Clean the kitchen")

  await go("Stars")
  await unfold(page, "Every star, and your marks")
  check("marks begin with one line each", (await page.locator(".raven-sigils li[data-lines='1']").count()) >= 4)
  check("Dan's star is amber pollen", (await page.locator(".raven-star--pollen").count()) === 1)
  await shot("3-marks", "#raven-chart")
  await button("Quieter chart off").click()
  check("a quieter chart keeps the count and hides the rows", (await page.getByLabel("Stars on the chart").count()) === 0 && (await page.getByText(/5 stars: 5 green\. 1 cluster/).count()) === 1)
  await button("Quieter chart on").click()

  // Both chapters, the chest, then the last page.
  await page.getByRole("button", { name: /Follow the paw prints/ }).click()
  await go("Crew")
  await page.getByRole("button", { name: /Set off now/ }).click()
  await take(["Eat something", "Move for five minutes", "Open one letter"])
  await go("Crew")
  check("the last page doesn't show before the chest opens", (await page.getByRole("button", { name: /Turn the last page/ }).count()) === 0)
  await page.getByRole("button", { name: /Open the chest with the brass key/ }).click()
  check("then it is stuck, with a hint", (await page.getByText("petals come from gardens").count()) === 1)
  await page.getByRole("button", { name: /Ask Dan to plant the flower/ }).click()
  await take(["Notice one thing you like", "Drink a glass of water", "Get some fresh air"])
  await go("Crew")
  await page.getByRole("button", { name: /Turn the last page/ }).click()
  check("the last page gives Botty's third note", await page.getByText("CORRECTION TO NOTES ONE AND TWO. WALLET LOCATION: UNKNOWN. BRING A FRIEND.", { exact: true }).waitFor({ timeout: 5000 }).then(() => true, () => false))
  await shot("4-last-page", "#raven-scene")

  // The Sick Bay.
  await go("Care")
  await page.getByText("The Sick Bay", { exact: true }).click()
  await shot("5-sick-bay-closed", ".raven-sick")
  await button("Open the Sick Bay").click()
  await button("Add a person").click()
  await page.getByLabel("Name", { exact: true }).fill("Made-up Sam")
  await page.getByLabel("Who they are to you").fill("Support worker")
  await page.getByLabel("Phone number").fill("021 555 0199")
  await shot("6a-person-form", ".raven-sick")
  await button("Save").click()
  await button("Add an appointment with Made-up Sam").click()
  await page.getByRole("form", { name: "Appointment with Made-up Sam" }).getByLabel("Date").fill("2099-01-05")
  await button("Save appointment").click()
  check("a person has a number to press and their next appointment", (await page.getByRole("link", { name: /Ring Made-up Sam/ }).getAttribute("href")) === "tel:0215550199" && await page.getByText(/^Next: 2099-01-05/).isVisible())
  await shot("6b-people", ".raven-sick")
  await button("Add a reading").click()
  await page.getByLabel("What was measured").selectOption("pressure")
  await page.getByLabel("Upper number").fill("120")
  await button("Write it down").click()
  check("half a blood pressure is asked about, not saved", await page.getByText("Both boxes need a number").isVisible())
  await page.getByLabel("Lower number").fill("80")
  await button("Write it down").click()
  check("a reading is written down as given", await page.getByText("120/80 mmHg").isVisible())
  await button("Add a symptom or note").click()
  await page.getByLabel("What do you want to note?").fill("Made-up sore throat")
  await page.getByLabel("How much it bothers you").selectOption("0")
  await button("Write it down").click()
  await button("Add a reminder").click()
  await page.getByLabel("Remind me about").fill("Made-up tablets")
  await page.getByLabel("How often").selectOption("day")
  await button("Save reminder").click()
  await shot("6-sick-bay", ".raven-sick")
  await noScroll("the Sick Bay")
  await page.getByText("Make a summary to take with you").click()
  check("a summary starts empty", await page.getByText("Nothing ticked yet.").isVisible())
  await page.getByLabel("Blood pressure", { exact: true }).check()
  const summary = await page.getByLabel("Your summary").textContent()
  check("a summary holds only what was ticked", summary.includes("120/80 mmHg") && !summary.includes("throat") && !summary.includes("tablets"))
  await shot("7-summary", ".raven-sick .raven-panel__more")
  const [file] = await Promise.all([page.waitForEvent("download"), button("Save it as a file").click()])
  check("it saves as a plain file", fs.readFileSync(await file.path(), "utf8") === summary)

  for (const p of ["Today", "Crew", "Stars", "Care"]) {
    await go(p)
    check(`the Sick Bay is at the bottom of ${p}, folded shut`, await page.locator("details.raven-sick:not([open]) + details.raven-panel__help").count() === 1)
  }
  await go("Today")
  await page.getByText("You asked to be reminded").waitFor()
  await shot("8-reminder", "#raven-reminders")
  await button("Put away “Made-up tablets”").click()
  check("a reminder shows on Today and can be put away", (await page.getByText("You asked to be reminded").count()) === 0)

  await page.waitForTimeout(500)
  await page.reload()
  await go("Care")
  check("the Sick Bay is folded shut after a reload", !(await page.getByText("120/80 mmHg").isVisible()))
  await page.getByText("The Sick Bay", { exact: true }).click()
  check("and what was written is still there", await page.getByText("120/80 mmHg").isVisible())
  const stored = await page.evaluate(async () => {
    const db = await new Promise((r) => { const q = indexedDB.open("raven-private-saves"); q.onsuccess = () => r(q.result) })
    let text = JSON.stringify({ ...localStorage, ...sessionStorage })
    for (const s of db.objectStoreNames) {
      const rows = await new Promise((r) => { const q = db.transaction(s).objectStore(s).getAll(); q.onsuccess = () => r(q.result) })
      for (const row of rows) if (row.data) text += new TextDecoder("latin1").decode(row.data)
    }
    return text
  })
  check("nothing written there is readable in the browser's storage", !/throat|tablets|0199|120\/80|sickBay/.test(stored))
  const del = page.getByRole("button", { name: /^Delete: Blood pressure/ })
  await del.click()
  check("deleting asks first", await page.getByText("120/80 mmHg").isVisible())
  await page.getByRole("button", { name: /^Yes, delete it: Blood pressure/ }).click()
  check("then deletes for good", (await page.getByText("120/80 mmHg").count()) === 0)

  await page.setViewportSize({ width: 360, height: 740 })
  await page.addStyleTag({ content: "html{font-size:200%}" })
  await noScroll("the Sick Bay with 200% text")
  for (const p of ["Today", "Stars"]) {
    await go(p)
    await noScroll(`${p} with 200% text`)
  }
  await go("Care")
  await button("Empty the Sick Bay").or(page.getByText("The Sick Bay", { exact: true })).first().click()
  await button("Empty the Sick Bay").click()
  await button("Yes, delete every note, reminder and number").click()
  check("emptying it closes it again", await button("Open the Sick Bay").isVisible())
  check("nothing talks to another server", outside.length === 0)
  check("no page errors", errors.length === 0)
  await browser.close()
  console.log(`\n${failed} failed`, errors, outside)
  process.exit(failed ? 1 : 0)
})().catch((e) => { console.error(e); process.exit(1) })
