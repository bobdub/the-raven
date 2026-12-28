/**
 * Browser check for DWMW aboard: Bob's places, the creator shelves and life
 * aboard, with the 3D ship off. Against `npx vite preview --port 4173`.
 * Usage: node scripts/world-check.cjs [base] [screenshot folder]
 */
const { chromium } = require("playwright")
const { lookRoundMyVoyage, turnPage, unfold } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`)
  if (!ok) failed++
}

async function run(browser, size, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: SHOTS ? 2 : 1, reducedMotion: size === "desktop" ? "reduce" : "no-preference" })
  const page = await ctx.newPage()
  const errors = []
  const outside = []
  page.on("pageerror", (e) => errors.push(e.message))
  // YouTube is answered here, so the check doesn't need it and can see when it's asked.
  await page.route(/youtube/, (r) => r.fulfill({ contentType: "text/html", body: "<p>player</p>" }))
  page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
  const button = (name) => page.getByRole("button", { name, exact: true })
  const go = (name) => turnPage(page, name)
  const shot = async (name, at) => {
    if (!SHOTS) return
    await page.evaluate((s) => document.querySelector(s)?.scrollIntoView(), at)
    await page.waitForTimeout(200)
    await page.screenshot({ path: `${SHOTS}/${size}-${name}.png` })
  }
  const say = (name, ok) => check(`${size}: ${name}`, ok)
  const noScroll = async (name) => say(`${name}: no sideways scroll`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
  const seen = (locator) => locator.waitFor({ timeout: 5000 }).then(() => true, () => false)

  // Answers the "18 or over" question when the app asks it.
  await page.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
  await page.clock.install({ time: new Date(2026, 11, 24, 9) })
  await page.goto(`${BASE}/`)
  await button("Step aboard").click()
  await page.clock.runFor(2500)
  await lookRoundMyVoyage(page)
  await button("Straight to my day").click()

  // Free from the first minute.
  await unfold(page, "Around the ship")
  await page.getByRole("region", { name: "Aboard just now" }).waitFor()
  await shot("1-life", "#raven-life")
  await button("Open the creator shelves").click()
  say("the shelves open with nothing done", await seen(page.getByRole("heading", { name: "The creator shelves" })))
  say("nothing is asked of YouTube before a video is chosen", outside.length === 0)
  await button("Sloppy Jo Videos").click()
  await button("Play Bob the Cat and the Silly Lil Bee").click()
  say("a video plays with its creator's name", await seen(page.getByTitle("Bob the Cat and the Silly Lil Bee, by Sloppy Jo Videos, on YouTube")))
  await noScroll("the creator shelves")
  await shot("2-shelves", "#raven-creators")
  await button("Close the screen").click()
  say("only YouTube was asked for anything", outside.length > 0 && outside.every((u) => u.startsWith("https://www.youtube-nocookie.com/embed/")))
  const watched = outside.length
  await go("Stars")
  await unfold(page, "Every star, and your marks")
  say("watching earned nothing", (await page.getByLabel("Stars on the chart").getByRole("listitem").count()) === 0)
  await go("Crew")
  await button("Talk to Botty").click()
  say("Botty can be met", await seen(page.getByText("You’ve met.")))
  await go("Today")

  for (let n = 0; n < 3; n++) {
    if (n) {
      await page.waitForTimeout(400)
      await page.clock.setSystemTime(new Date(2026, 11, 24 + n, 9))
      await page.reload()
    }
    for (const g of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen"]) {
      await button(g).click()
      await page.clock.runFor(1000)
    }
    if (n === 2) say("no places before Bob has been to one", (await page.getByText("Places Bob has been").count()) === 0)
    await button("Off you go, Bob").click()
    await page.clock.runFor(31 * 60000)
    await button("Tell me").click()
  }
  say("Bob comes home from Pirate Bay", await seen(page.getByText("I went to Pirate Bay").first()))
  await page.getByText("Places Bob has been", { exact: true }).click()
  await button("Pirate Bay").click()
  say("the episode is named", await seen(page.getByText(/episode 8: the cube door/)))
  await shot("3-place", ".raven-places")
  await noScroll("the places")
  await button("Add “Try a stuck job a second way” to my list").click()
  await button("Whole list").click()
  await page.locator(".raven-panel__primary", { hasText: "Try a stuck job a second way" }).first().click()
  await page.clock.runFor(1000)
  await page.waitForTimeout(400)
  await page.reload()
  await page.getByText("Places Bob has been", { exact: true }).click()
  say("the keepsake is there after a reload", await seen(page.getByText("The key that didn’t fit")))
  await page.addStyleTag({ content: "html{font-size:200%}" })
  await unfold(page, "Around the ship")
  await noScroll("Today with 200% text")
  await go("Crew")
  await noScroll("Crew with 200% text")

  // Once visited, it all opens with no connection.
  await page.waitForTimeout(1500)
  await ctx.setOffline(true)
  await page.reload()
  await unfold(page, "Around the ship")
  say("life aboard and the places open offline", (await seen(page.getByRole("region", { name: "Aboard just now" }))) && (await seen(page.getByText("Places Bob has been", { exact: true }))))
  say("nothing else was asked for", outside.length === watched)
  say("no page errors", errors.length === 0)
  if (errors.length) console.log(errors)
  await ctx.close()
}

;(async () => {
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  await Promise.all([run(browser, "phone", { width: 360, height: 740 }), run(browser, "desktop", { width: 1280, height: 800 })])
  await browser.close()
  console.log(`\n${failed} failed`)
  process.exit(failed ? 1 : 0)
})()
