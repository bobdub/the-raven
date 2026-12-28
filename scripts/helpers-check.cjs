/**
 * Browser check for helping somebody new, on the Join page, against
 * `npx vite preview --port 4173`. Every word typed is made up.
 * Usage: node scripts/helpers-check.cjs [base] [screenshot folder]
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
;(async () => {
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const errors = []
  const outside = []
  for (const [kind, viewport] of [["phone", { width: 390, height: 844 }], ["desktop", { width: 1280, height: 800 }]]) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, hasTouch: kind === "phone", reducedMotion: "reduce" })
    const page = await ctx.newPage()
    page.setDefaultTimeout(15000)
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
    const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
    const shot = async (name, where) => {
      if (!SHOTS) return
      await page.locator(where).first().evaluate((e) => e.scrollIntoView())
      await page.waitForTimeout(200)
      await page.screenshot({ path: `${SHOTS}/helpers-${kind}-${name}.png` })
    }
    const fits = async (name) => check(`${kind}: ${name}: no sideways scroll`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
    /** Three messages, choosing a different answer to each. */
    const practise = async (name) => {
      for (let i = 0; i < 3; i++) {
        await page.locator(".raven-helper__answers button").nth(i).click()
        if (i === 1) await shot(name, ".raven-lesson[open] .raven-practice__screen")
        if (i === 2) await shot(`${name}-end`, ".raven-lesson[open] .raven-practice__screen")
        await button(i < 2 ? "Next message" : "That’s the practice").click()
      }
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
    await shot("1-seats", "#raven-helpers")
    await page.locator("#raven-helper-copilot").click()
    await practise("2-first")
    await practise("3-copilot")
    check(`${kind}: the guide opens after the practice`, await page.getByRole("heading", { name: "Your Co-Pilot guide" }).isVisible())
    await button("Wear the patch").click()
    await page.getByTestId("offer").waitFor()
    await shot("4-guide", "#raven-helper-copilot")
    await fits("Co-Pilot")
    await page.locator("#raven-helper-life").click()
    check(`${kind}: the shared practice is only done once`, (await page.getByText("First, what a helper doesn’t carry").count()) === 0)
    await practise("5-life")
    await fits("Life Support")
    await page.waitForTimeout(700)
    await page.reload()
    await page.locator(".raven-helper__patch--up").waitFor({ state: "attached" })
    check(`${kind}: the patch is still on after a reload`, (await page.locator(".raven-helper__patch--up").count()) === 1)
    await page.locator("#raven-ask-helper").click()
    await button(/^Navigator/).click()
    check(`${kind}: a newcomer can ask for one`, await page.getByTestId("ask").isVisible())
    if (kind === "phone") {
      await page.setViewportSize({ width: 360, height: 740 })
      await page.addStyleTag({ content: "html{font-size:200%}" })
      await page.locator("#raven-helper-copilot").click()
      await fits("360 px with 200% text")
      await shot("6-large-text", "#raven-helper-copilot")
    }
    if (kind === "desktop") await page.locator("#raven-helper-copilot").click()
    await button("Go to Friends").click()
    check(`${kind}: and the way to Friends works`, await page.getByRole("heading", { name: "Friends", exact: true }).waitFor().then(() => true, () => false))
    await ctx.close()
  }
  check("nothing talks to another server", outside.length === 0)
  check("no page errors", errors.length === 0)
  await browser.close()
  console.log(`\n${failed} failed`, errors, outside)
  process.exit(failed ? 1 : 0)
})()
