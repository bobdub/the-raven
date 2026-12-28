/**
 * Browser check for the guide to the Swarm community, on the Join page, against
 * `npx vite preview --port 4173`. It never opens Swarm Space.
 * Usage: node scripts/community-check.cjs [base] [screenshot folder]
 */
const { chromium } = require("playwright")
const { lookRound, turnPage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`)
  if (!ok) failed++
}
async function look(browser, kind, viewport, text) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, hasTouch: kind !== "desktop", reducedMotion: "reduce" })
  const page = await ctx.newPage()
  page.setDefaultTimeout(15000)
  const errors = []
  const outside = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
  const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
  const fits = async (name) => check(`${kind}: ${name}: no sideways scroll`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
  const shot = async (name, where) => {
    if (!SHOTS) return
    await page.locator(where).evaluate((e) => e.scrollIntoView())
    await page.waitForTimeout(200)
    await page.screenshot({ path: `${SHOTS}/community-${kind}-${name}.png` })
  }
  await page.goto(`${BASE}/`)
  await button("I’m 18 or over. Step aboard").click()
  await button("Hello, Bob").click()
  await lookRound(page)
  await button(/^Join the crew/).click()
  await button("Carry on").click()
  await button("Next").click()
  await button("Come aboard").click()
  await turnPage(page, "Join")
  if (text) await page.addStyleTag({ content: "html { font-size: 200% !important }" })
  await shot("1-guide", "#raven-community")
  await fits("the guide")
  await page.locator("#raven-community-account").click()
  check(`${kind}: the form's link is Swarm Space's own`, (await page.getByRole("link", { name: "Open the Swarm Space sign-up form" }).getAttribute("href")).startsWith("https://swarm-space.lovable.app/auth?"))
  await shot("2-account", "#raven-community-account")
  await button("I’ve done this").click()
  await page.waitForTimeout(700) // the save is written a moment after a change
  await page.reload()
  await turnPage(page, "Join")
  check(`${kind}: the place is kept after a reload`, /Done\./.test(await page.locator("#raven-community-account").textContent()))
  if (text) await page.addStyleTag({ content: "html { font-size: 200% !important }" })
  await page.locator("#raven-community-key").click()
  for (const id of ["key", "look", "hello", "project", "back"]) {
    await page.locator(`#raven-community-${id}`).and(page.locator("details[open] > summary")).waitFor()
    if (id === "hello") await shot("3-hello", "#raven-community-hello")
    await fits(id)
    await button("I’ve done this").click()
  }
  check(`${kind}: it ends by saying so`, await page.getByText("You’re part of it.").isVisible())
  await shot("4-in", "#raven-community-in")
  check(`${kind}: nothing sent, no errors`, !outside.length && !errors.length)
  if (errors.length || outside.length) console.log(errors, outside)
  await ctx.close()
}
;(async () => {
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  await Promise.all([look(browser, "phone", { width: 390, height: 844 }), look(browser, "desktop", { width: 1280, height: 800 }), look(browser, "large-text", { width: 390, height: 844 }, true)])
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
