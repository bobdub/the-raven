/*
 * The Raven · company browser checks (Playwright, Chromium).
 *
 *   npm run build && npx vite preview --port 4173
 *   node scripts/voyage3-company-check.cjs [baseUrl] [screenshotDir]
 *
 * Plays both sides in two tabs of one browser (a nameless player and
 * `?member=fern`): signals, asking, a yes, ten quiet minutes, a star, a no,
 * blocking, a closed tab, and the pretend crewmates. Then the same on a phone
 * and aboard in 3D. Exits non-zero if any check fails.
 */
const { chromium, devices } = require("playwright")

const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3] || null
const GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
const GOALS = ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen", "Start work", "Send a greeting"]
const results = []
const check = (name, ok, detail = "") => {
  results.push({ name, ok })
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` · ${detail}` : ""}`)
}
const seen = (l, timeout = 6000) => l.first().waitFor({ state: "visible", timeout }).then(() => true, () => false)
const shot = async (l, name) => SHOTS && l.screenshot({ path: `${SHOTS}/${name}.png` })
const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
const card = (page) => page.getByRole("region", { name: "Company", exact: true })
const now = (page) => page.getByRole("region", { name: "Company now" })
const person = (page, name) => card(page).getByRole("group", { name, exact: true })

async function morning(page, url) {
  await page.goto(url)
  for (const name of GOALS) {
    await page.getByRole("button", { name, exact: true }).click()
    await page.waitForTimeout(650)
  }
}

;(async () => {
  const browser = await chromium.launch({ args: GL })
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 })
  await ctx.addInitScript(() => location.protocol.startsWith("http") && localStorage.setItem("raven.adult", "yes"))
  const errors = []
  ctx.on("page", (p) => p.on("pageerror", (e) => errors.push(e.message)))

  const me = await ctx.newPage()
  await me.clock.install()
  await me.goto(`${BASE}/raven`)
  check("company waits until the first star cluster", !(await card(me).count()))
  await morning(me, `${BASE}/raven`)
  check("then it is in the ship log", await seen(card(me)))
  check("Fern would like company, without advice", await seen(card(me).getByText("Company welcome · No advice, please")))
  check("Wren’s quiet day has nothing to press but Block", (await person(me, "Wren").getByRole("button").count()) === 1)

  // ── A second real player takes Fern's place ──
  const fern = await ctx.newPage()
  await fern.clock.install()
  await morning(fern, `${BASE}/raven?member=fern`)
  check("Fern sees a crewmate with no signal", await seen(card(fern).getByText("No signal")))
  check("and can’t ask them anything", (await person(fern, "Crewmate").getByRole("button").count()) === 1)
  await card(fern).getByRole("button", { name: "I can help" }).click()
  await card(fern).getByRole("button", { name: "No advice" }).click()
  check("her signal reaches the other tab", await seen(card(me).getByText("I can help · No advice, please")))
  if (SHOTS) await shot(card(me), "company-card")

  await person(me, "Fern").getByRole("button", { name: "Ask for company" }).click()
  check("asking brings today’s Company star", await seen(me.getByRole("heading", { name: "Company · logged" })))
  check("Fern is asked, and told nothing else", await seen(now(fern).getByText("Crewmate would like ten quiet minutes of company.", { exact: false })))
  if (SHOTS) await shot(now(fern), "company-invitation")
  await now(fern).getByRole("button", { name: "Yes, come in" }).click()
  check("yes opens the channel for both", (await seen(now(me).getByRole("heading", { name: "Quiet company with Fern" }))) && (await seen(now(fern).getByRole("heading", { name: "Quiet company with Crewmate" }))))
  if (SHOTS) await shot(now(me), "company-together")
  check("no star form before the time is up", !(await now(me).getByText("Send Fern a star").count()))

  await me.clock.runFor(10 * 60_000 + 3000)
  await fern.clock.runFor(10 * 60_000 + 3000)
  check("Roger asks when ten minutes have passed", await seen(now(me).getByText(/The ten minutes are up/)))
  await now(me).getByText("Send Fern a star").click()
  await now(me).getByRole("button", { name: "You stayed while I got started." }).click()
  if (SHOTS) await shot(now(me), "company-time-up")
  await now(me).getByRole("button", { name: "Send the star" }).click()
  check("the star reaches Fern", await seen(card(fern).getByRole("list", { name: "Stars from friends" }).getByText("You stayed while I got started.")))
  await now(fern).getByRole("button", { name: "Close the channel" }).click()
  check("either can close it", await seen(now(me).getByText("Fern has headed off.", { exact: false })))

  // ── Again, with a no; then a block ──
  await now(me).getByRole("button", { name: "Okay" }).click()
  await person(me, "Fern").getByRole("button", { name: "Ask for company" }).click()
  await now(fern).getByRole("button", { name: "Not today" }).click()
  check("a no is said plainly", await seen(now(me).getByText("Fern says not today.", { exact: false })))
  check("and she can’t be asked again today", !(await person(me, "Fern").getByRole("button", { name: "Ask for company" }).count()))
  await card(fern).getByRole("button", { name: "Block Crewmate" }).click()
  check("blocking just looks like no signal", await seen(card(me).getByText("No signal")))
  check("the blocked person is gone from Fern’s list", !(await person(fern, "Crewmate").count()))

  await me.reload()
  check("a reload keeps the star chart and the company kept", (await seen(card(me).getByText("Company you’ve kept"))) && (await me.getByText("Company, 20", { exact: false }).count()) === 1)
  await fern.close({ runBeforeUnload: false })

  // ── Alone, with the pretend crewmates ──
  const solo = await browser.newContext({ ...(({ defaultBrowserType: _b, ...d }) => d)(devices["Pixel 7"]) })
  await solo.addInitScript(() => location.protocol.startsWith("http") && localStorage.setItem("raven.adult", "yes"))
  const phone = await solo.newPage()
  phone.on("pageerror", (e) => errors.push(e.message))
  await phone.clock.install()
  await morning(phone, `${BASE}/raven`)
  await person(phone, "Juniper").getByRole("button", { name: "Ask for company" }).click()
  await phone.clock.runFor(5000)
  check("Juniper says not today", await seen(now(phone).getByText("Juniper says not today.", { exact: false })))
  await now(phone).getByRole("button", { name: "Okay" }).click()
  await card(phone).getByRole("button", { name: "Company welcome" }).click()
  await phone.clock.runFor(10_000)
  check("Moss offers company once the signal is on", await seen(now(phone).getByText("Moss is offering you", { exact: false })))
  await phone.clock.runFor(5 * 60_000 + 3000)
  check("left alone, it goes away by itself", !(await now(phone).count()))
  check("no sideways scroll on a phone", await noSideways(phone))
  if (SHOTS) await shot(card(phone), "company-phone")

  // ── Aboard in 3D ──
  await phone.goto(`${BASE}/dock.html`)
  await phone.getByRole("button", { name: /Walk to The Raven/ }).click()
  await phone.clock.runFor(3000)
  await phone.getByRole("button", { name: /Board The Raven/ }).click()
  await phone.locator("summary", { hasText: "Company" }).first().click()
  check("the cabin has the same card, with the signal still on", (await card(phone).getByRole("button", { name: "Company welcome" }).getAttribute("aria-pressed")) === "true")

  check("no page errors", !errors.length, errors.join(" | "))
  await browser.close()
  const failed = results.filter((r) => !r.ok)
  console.log(`\n${results.length} checks, ${failed.length} failed`)
  process.exit(failed.length ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
