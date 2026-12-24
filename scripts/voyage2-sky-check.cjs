/*
 * The Raven · constellations browser checks (Playwright, Chromium).
 *
 *   npm run build && npx vite preview --port 4173
 *   node scripts/voyage2-sky-check.cjs [baseUrl] [screenshotDir]
 *
 * Lives seven days as a fictional member by moving the page's own clock, then
 * names the constellation with Captain Otto, opens it, passes a light to Fern
 * (`?member=fern`), finds the sky in the control room window and the fresh
 * chart on the cabin door, and finds the lantern in Fern's cabin on a phone.
 * Exits non-zero if any check fails.
 */
const { chromium, devices } = require("playwright")

const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3] || null
const GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
const GOALS = ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen", "Start work", "Send a greeting"]
const LINE = "You stayed while I got started."
const results = []
const check = (name, ok, detail = "") => {
  results.push({ name, ok })
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` · ${detail}` : ""}`)
}
const seen = (locator) => locator.first().waitFor({ state: "visible", timeout: 5000 }).then(() => true, () => false)
const shot = async (page, name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png` })
const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)

/** Days ago is read from local storage, so the page's Date moves and its timers don't. */
const shiftClock = () => {
  const ago = Number(localStorage.getItem("check.daysAgo") || 0) * 86_400_000
  const Real = Date
  window.Date = class extends Real {
    constructor(...a) {
      super(...(a.length ? a : [Real.now() - ago]))
    }
    static now() {
      return Real.now() - ago
    }
  }
}

async function board(page) {
  await page.getByRole("button", { name: /Walk to The Raven/ }).click()
  await page.getByRole("button", { name: /Board The Raven/ }).click()
  await page.getByRole("region", { name: /^(Aboard The Raven|The Raven · )/ }).first().waitFor()
}

const fold = (page, title) => page.locator("summary", { hasText: title }).first()

;(async () => {
  const browser = await chromium.launch({ args: GL })
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: SHOTS ? 2 : 1 })
  await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
  await ctx.addInitScript(shiftClock)
  const page = await ctx.newPage()
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  const me = `sky-${Date.now()}`

  // ── Seven days in the ship log ──
  for (let ago = 6; ago >= 0; ago--) {
    if (ago === 6) await page.goto(`${BASE}/raven?member=${me}`)
    await page.evaluate((n) => localStorage.setItem("check.daysAgo", String(n)), ago)
    await page.goto(`${BASE}/raven?member=${me}`)
    for (const name of GOALS) {
      await page.getByRole("button", { name, exact: true }).click()
      await page.waitForTimeout(650) // past the double-tap guard
    }
    if (ago === 6) await page.getByRole("button", { name: /Follow the paw prints/ }).click()
    if (ago === 1) check("six days make no constellation yet", !(await page.getByRole("heading", { name: "A constellation of your own" }).count()))
    await page.waitForTimeout(250) // let the save finish
  }
  const naming = page.getByRole("region", { name: "A constellation of your own" })
  check("the seventh day’s star cluster forms one", await seen(naming))
  check("Captain Otto offers three names", (await naming.getByRole("group", { name: "Captain Otto’s ideas" }).getByRole("button").count()) === 3)
  check("the chart starts afresh", await seen(page.getByText("0 stars.")))
  await naming.scrollIntoViewIfNeeded()
  await shot(page, "sky-naming")

  // ── Named with Otto ──
  const idea = naming.getByRole("group", { name: "Captain Otto’s ideas" }).getByRole("button").first()
  const name = (await idea.innerText()).trim()
  await idea.click()
  check("naming it brings its legend", await seen(page.getByRole("heading", { name, exact: true })), name)
  check("and closes the naming card", !(await naming.count()))
  await shot(page, "sky-legend")

  await page.reload()
  const sky = page.getByRole("region", { name: "Your sky" })
  await fold(sky, name).click()
  check("it is still there after a reload, with its story", await seen(sky.getByRole("list", { name: `The story of ${name}` })))
  await fold(sky, "The stars in it").click()
  check("it lists the seven days its stars came from", (await sky.locator(".raven-book__entries li").count()) === 7)
  await fold(sky, "The stars in it").click()
  await sky.getByLabel("Change its name").fill("Grandad’s Shed")
  await sky.getByRole("button", { name: "Rename" }).click()
  check("it can be renamed", await seen(sky.locator("summary", { hasText: "Grandad’s Shed" })))

  // ── A light to Fern ──
  await fold(sky, "Pass on a light").click()
  await sky.getByRole("button", { name: "Fern", exact: true }).click()
  await sky.getByRole("button", { name: LINE }).click()
  await sky.scrollIntoViewIfNeeded()
  await shot(page, "sky-light")
  await sky.getByRole("button", { name: "Pass it on" }).click()
  check("one light goes to Fern", await seen(sky.getByText(/Its light went to Fern/)))
  check("and there is no second one", !(await sky.getByRole("button", { name: "Pass it on" }).count()))
  const posted = await page.evaluate(() => localStorage.getItem("raven.sim.lights.fern"))
  check("the light carries only a line, a name and a day", Object.keys(JSON.parse(posted)[0]).sort().join() === "day,from,id,line")

  // ── The control room window ──
  await page.goto(`${BASE}/dock.html?member=${me}`)
  await board(page)
  await page.waitForTimeout(1500)
  await shot(page, "sky-fresh-chart")
  await page.getByRole("button", { name: "Go to the control room" }).or(page.getByRole("group", { name: "Walk" }).getByRole("button", { name: /control room/i })).first().click()
  await page.waitForTimeout(2500)
  await shot(page, "sky-window")
  await fold(page, "Look around").click()
  await page.getByRole("button", { name: "Look at your sky" }).click()
  check("the control room window shows it by name", await seen(page.getByText(/Your own sky, through the control room window: Grandad’s Shed/)))
  check("no page errors", !errors.length, errors.join(" | "))

  // ── Fern's cabin, on a phone, in the same browser's storage ──
  const { defaultBrowserType: _b, ...pixel } = devices["Pixel 7"]
  const state = await ctx.storageState()
  const phone = await browser.newContext({ ...pixel, storageState: state })
  await phone.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
  const fern = await phone.newPage()
  await fern.goto(`${BASE}/dock.html?member=fern`)
  await board(fern)
  check("Fern finds the lantern", await seen(fern.getByText(/someone left a lantern in your cabin/)))
  await fern.waitForTimeout(1500)
  await shot(fern, "sky-lantern-phone")
  await fold(fern, "Look around").click()
  await fern.getByRole("button", { name: "Look at the lantern" }).click()
  check("with the line on it", await seen(fern.getByText(LINE, { exact: false })))
  await fold(fern, "Your sky").click()
  check("no sideways scroll on a phone", await noSideways(fern))
  await fern.waitForTimeout(400)
  await fern.reload()
  await board(fern)
  await fold(fern, "Your sky").click()
  const away = fern.getByRole("button", { name: /Put away the lantern/ })
  check("it is still hanging after a reload, once", (await seen(away)) && (await away.count()) === 1)
  await away.click()
  await fern.waitForTimeout(200)
  check("and can be put away", !(await away.count()))

  // ── The same sky on a phone's ship log ──
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${BASE}/raven?member=${me}`)
  await fold(page.getByRole("region", { name: "Your sky" }), "Grandad’s Shed").click()
  await page.getByRole("region", { name: "Your sky" }).scrollIntoViewIfNeeded()
  check("no sideways scroll in the ship log at 390 px", await noSideways(page))
  await shot(page, "sky-phone-log")

  await browser.close()
  const failed = results.filter((r) => !r.ok)
  console.log(`\n${results.length} checks, ${failed.length} failed`)
  process.exit(failed.length ? 1 : 0)
})()
