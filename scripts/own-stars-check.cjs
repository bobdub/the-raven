/**
 * Browser check for choosing your own stars, and for Bob lying down after her hello,
 * against `npx vite preview --port 4173`.
 * Usage: node scripts/own-stars-check.cjs [base] [screenshot folder] [phone|ship]
 */
const { chromium } = require("playwright")
const { lookRoundMyVoyage, turnPage, unfold } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const SHIP = process.argv[4] === "ship"
const GL = SHIP ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : ["--disable-gpu", "--disable-3d-apis"]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${SHIP ? "ship" : "phone"}: ${name}`)
  if (!ok) failed++
}
;(async () => {
  const browser = await chromium.launch({ args: GL })
  const ctx = await browser.newContext({ viewport: SHIP ? { width: 1280, height: 800 } : { width: 390, height: 844 } })
  await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
  const page = await ctx.newPage()
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  const button = (name) => page.getByRole("button", { name, exact: true })
  const seen = (l) => l.first().waitFor({ timeout: 5000 }).then(() => true, () => false)
  const go = (name) => turnPage(page, name)
  const shot = async (name) => SHOTS && page.screenshot({ path: `${SHOTS}/${SHIP ? "ship" : "phone"}-${name}.png` })
  await page.goto(`${BASE}/`)
  await button("Step aboard").click()
  if (SHIP) {
    await button("Go straight in").click()
    await button("Hello, Bob").waitFor()
    const phase = (p) => page.waitForFunction((want) => window.__ravenBob?.phase === want, p, { timeout: 60000 }).then(() => true, () => false)
    check("Bob comes over to greet someone new", await phase("greet"))
    check("then goes and lies down, with the welcome still open", (await phase("asleep")) && (await button("Hello, Bob").isVisible()))
    await page.waitForTimeout(3000)
    await shot("1-bob-lies-down")
  } else await page.waitForTimeout(2500)
  await lookRoundMyVoyage(page)
  await button("Straight to my day").click()

  await button("More choices").click()
  await button("Star: green").first().click()
  const popup = page.getByRole("dialog", { name: "Which star is this one?" })
  check("the choice is private and has no right answer", await seen(popup.getByText(/Nobody sees your reasons/)))
  await shot("2-choose")
  await popup.getByRole("button", { name: "Gold" }).click()
  await button("Get out of bed").click()
  const scene = page.locator("section", { has: page.locator("#raven-scene") })
  check("a finished goal gets the star chosen for it", await seen(scene.getByText(/Gold Star on your chart/)))
  await shot("3-finished")
  await page.waitForTimeout(900) // the log ignores a second tap straight after a tick
  await button("Shower and put on clean clothes").click()
  await scene.getByRole("button", { name: "Silver" }).click()
  check("or the star can be chosen once it’s done", await seen(scene.getByText(/Silver Star on your chart/)))
  for (const g of ["Clean the kitchen", "Start work", "Send a greeting"]) {
    await page.waitForTimeout(900)
    await button(g).click()
  }
  check("five stars draw together into a cluster", await seen(scene.getByText(/Your stars have drawn together/)))
  await go("Stars")
  await unfold(page, "Every star, and your marks")
  check("the chart shows each colour", await seen(page.getByText("5 stars: 1 gold, 1 silver, 3 green. 1 cluster.")))
  await page.getByRole("heading", { name: "Cabin door star chart" }).scrollIntoViewIfNeeded()
  await shot("4-chart")
  await page.waitForTimeout(500)
  await page.reload()
  await go("Stars")
  await unfold(page, "Every star, and your marks")
  check("and they are still there next time", await seen(page.getByText("5 stars: 1 gold, 1 silver, 3 green. 1 cluster.")))
  if (!SHIP) {
    await go("Today")
    await page.evaluate(() => (document.documentElement.style.fontSize = "200%"))
    check("no sideways scroll at 200% text", (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
  }
  check("no page errors", !errors.length)
  if (errors.length) console.log(errors)
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
