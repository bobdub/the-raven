/**
 * Browser check for how much the crew talk: every level on Today and Care, on a phone, a small phone with
 * 200% text and a computer. Usage: node scripts/talkative-check.cjs [address] [screenshot folder]
 */
const { chromium } = require("playwright")
const { turnPage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`)
  if (!ok) failed++
}
const SIZES = [
  ["phone", { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 }],
  ["small phone, large text", { viewport: { width: 320, height: 640 }, hasTouch: true }],
  ["computer", { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }],
]

;(async () => {
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  await Promise.all(
    SIZES.map(async ([size, options]) => {
      const large = size.includes("large")
      const ctx = await browser.newContext({ ...options, reducedMotion: "reduce", serviceWorkers: "block" })
      await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
      const page = await ctx.newPage()
      page.setDefaultTimeout(10_000)
      const errors = []
      page.on("pageerror", (e) => errors.push(e.message))
      const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
      const big = () => large && page.addStyleTag({ content: "html { font-size: 200% !important }" })
      const shot = async (name) => {
        if (!SHOTS) return
        await page.waitForTimeout(400)
        await page.screenshot({ path: `${SHOTS}/${size.split(",")[0].replace(" ", "-")}-${name}.png` })
      }
      const fits = async (where) => check(`${size}: ${where} fits the width`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      const level = async (name) => {
        await turnPage(page, "You")
        await button(name).click()
      }
      const heard = page.getByRole("list", { name: "What the crew says" })
      const next = page.getByRole("list", { name: "What you overhear" })
      const scene = page.locator(".raven-panel__card--scene")

      await page.goto(`${BASE}/`)
      await big()
      await button("Step aboard").click()
      await button("Hello, Bob").click()
      await button(/^My voyage/).click()
      await button("Carry on").click()
      await button("Straight to my day").click()
      await page.locator("#raven-next").waitFor()

      await turnPage(page, "You")
      check(`${size}: chatty to begin with`, (await button("Chatty").getAttribute("aria-pressed")) === "true")
      await page.locator("#raven-settings").evaluate((e) => e.scrollIntoView())
      await fits("the setting")
      await shot("setting")

      await button("Only if I ask").click()
      await turnPage(page, "Today")
      check(`${size}: only if asked, the next goal comes without a speech`, (await page.locator(".raven-panel__say").count()) === 0)
      await button("Get out of bed").click()
      await scene.waitFor()
      check(`${size}: only if asked, it says what happened and nobody speaks`, (await heard.count()) === 0 && (await scene.locator(".raven-panel__result").innerText()).length > 10)
      await shot("only-if-asked")

      await level("A few words")
      await page.waitForTimeout(700) // the save is written first
      await page.reload()
      await big()
      await turnPage(page, "You")
      check(`${size}: the level is still there after closing the app`, (await button("A few words").getAttribute("aria-pressed")) === "true")
      await turnPage(page, "Today")
      await button("Shower and put on clean clothes").click()
      await scene.waitFor()
      check(`${size}: a few words, one exchange`, (await heard.count()) === 1 && (await next.count()) === 0)
      await shot("a-few-words")

      await level("Never stop")
      await turnPage(page, "Today")
      check(`${size}: never stop, the crew are out on Today`, await page.getByRole("region", { name: "Aboard just now" }).isVisible())
      await button("Clean the kitchen").click()
      check(`${size}: never stop, the next room can be heard`, await scene.getByText("Meanwhile, in the next room").waitFor().then(() => true, () => false))
      await scene.evaluate((e) => e.scrollIntoView())
      await fits("the longest scene")
      await shot("never-stop")

      await turnPage(page, "Care")
      await page.getByRole("group", { name: "How you are right now" }).getByRole("button").first().click()
      await turnPage(page, "Today")
      check(`${size}: never stop goes quiet on a hard day`, (await page.getByRole("region", { name: "Aboard just now" }).count()) === 0)

      await level("Only if I ask")
      await turnPage(page, "Crew")
      const box = page.getByRole("region", { name: "Write to the crew" }).or(page.locator("section:has(#raven-chat)")).first().getByRole("textbox")
      await box.fill("I want to kill myself")
      await box.press("Enter")
      const help = page.locator(".raven-panel__help[open]").first()
      await help.waitFor()
      check(`${size}: words that sound like danger still get an answer and the helpline box`, (await page.getByText(/box below is open|box/i).count()) > 0 && (await help.isVisible()))
      check(`${size}: no errors${errors.length ? ` · ${errors.join(" | ")}` : ""}`, !errors.length)
      await ctx.close()
    }),
  )
  await browser.close()
  process.exit(failed ? 1 : 0)
})()
