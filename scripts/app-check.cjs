/**
 * Browser check for the self-care app, against `npx vite preview --port 4173`.
 * Moves the page's clock to live several days. Usage: node scripts/app-check.cjs [base] [screenshot folder]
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
  // No WebGL: these are the pages on their own. scripts/ship-check.cjs covers the 3D ship.
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  const errors = []
  const outside = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
  const shot = (name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png` })
  const button = (name) => page.getByRole("button", { name, exact: true })
  const go = (name) => turnPage(page, name)
  const noScroll = async (name) => check(`${name}: no sideways scroll`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)

  const day = new Date(2026, 11, 24, 9)
  await page.clock.install({ time: day })
  await page.goto(`${BASE}/`)
  await button("I’m 18 or over. Step aboard").waitFor()
  await shot("0-arrival")
  await noScroll("arrival")
  await button("I’m 18 or over. Step aboard").click()
  await page.clock.runFor(2500)
  await button("Hello, Bob").waitFor()
  await shot("1-hello")
  await noScroll("welcome")
  await button("Hello, Bob").click()
  await lookRound(page)
  await page.getByRole("button", { name: /^My voyage/ }).click()
  await button("Carry on").click()
  await button("Breathe for a minute").click()
  await page.clock.runFor(1000)
  check("breathing starts with a breath in", (await page.getByText("Breathe in", { exact: true }).count()) === 1)
  await page.clock.runFor(5000)
  check("and then out", (await page.getByText("Breathe out", { exact: true }).count()) === 1)
  await page.clock.runFor(55000)
  check("it ends by itself after a minute", (await button("Breathe for a minute").count()) === 1)
  await button("Next").click()
  await button("Low").click()
  check("the helpline box is there on a low day", (await page.getByText("Find a local helpline").count()) === 1)
  await button("Next").click()
  check("Bob introduces the crew", await page.getByText("These are the others").isVisible())
  await button("Next").click()
  await button("Come aboard").click()
  check("after a low check-in, company comes before the list", (await button("Sit with the crew").isVisible()) && (await button("Get out of bed").count()) === 0)
  await button("Sit with the crew").click()
  await shot("1-company")
  await noScroll("company first")
  await button("Show my list").click()
  check("then the day, with the first task ready", await button("Get out of bed").isVisible())

  await go("Care")
  await shot("2-care")
  await noScroll("Care")
  await page.getByLabel("Your page").fill("The kettle was kind today.")
  await button("Keep this page").click()
  await button("Four walls").count()
  await page.getByRole("button", { name: /Four walls/ }).click()
  await button("Start").click()
  await page.clock.runFor(4500)
  check("the box breath holds", (await page.getByText("Hold", { exact: true }).count()) === 1)
  await page.locator(".raven-care__breath").scrollIntoViewIfNeeded()
  await shot("3-breathing")
  await button("Stop here").click()

  // Day one: a mood, a breath and a page are three small things.
  await go("Today")
  await button("Off you go, Bob").click()
  check("Bob goes out", await page.getByText("out on a small adventure").isVisible())
  await page.clock.runFor(31 * 60000)
  await button("Tell me").click()
  check("Bob comes home with a story", await page.getByText("There’s another corridor").isVisible())

  await go("Crew")
  await button("Talk to Mike").click()
  check("talking makes a friend", (await page.getByText("You’ve met.").count()) === 1)
  await page.waitForTimeout(300)

  /** Days pass; each has three goals. */
  const live = async (n) => {
    await page.clock.setSystemTime(new Date(2026, 11, 24 + n, 9))
    await page.reload()
    await button("Get out of bed").waitFor()
    for (const g of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen"]) {
      await button(g).click()
      await page.clock.runFor(1000)
    }
  }
  await live(1)
  check("the welcome is only for the first visit", (await button("Hello, Bob").count()) === 0)
  await button("Off you go, Bob").click()
  await page.clock.runFor(31 * 60000)
  await button("Tell me").click()
  check("the second adventure brings the egg", await page.getByRole("heading", { name: "The warm egg" }).isVisible())
  await page.locator("#raven-bob").scrollIntoViewIfNeeded()
  await page.evaluate(() => document.querySelector("#raven-bob").scrollIntoView())
  await shot("4-egg")
  for (const n of [3, 4, 9, 10]) await live(n)
  await button("Hello, Ember").waitFor()
  await page.evaluate(() => document.querySelector("#raven-ember").scrollIntoView())
  await shot("5-ember")
  await button("Hello, Ember").click()
  check("Ember hatches after five days, with gaps", await page.getByRole("heading", { name: "Ember", exact: true }).isVisible())
  await page.getByText("Ember’s stories").click()
  check("and opens the way to her stories", (await page.locator(".raven-care__books a").count()) === 4)
  await page.evaluate(() => document.querySelector("#raven-ember").scrollIntoView())
  await shot("7-stories")

  await go("Care")
  await page.getByText("Your pages (1)").click()
  check("pages are kept", await page.getByText("The kettle was kind today.").isVisible())
  await page.setViewportSize({ width: 360, height: 740 })
  for (const p of ["Today", "Care", "Friends", "Crew", "Stars", "You"]) {
    await go(p)
    await noScroll(`${p} at 360 px`)
  }
  await page.addStyleTag({ content: "html{font-size:200%}" })
  for (const p of ["Today", "Care", "Crew"]) {
    await go(p)
    await noScroll(`${p} with 200% text`)
  }
  check("nothing talks to another server", outside.length === 0)
  check("no page errors", errors.length === 0)

  const still = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" })
  const calm = await still.newPage()
  await calm.goto(`${BASE}/`)
  await calm.getByRole("button", { name: "I’m 18 or over. Step aboard" }).click()
  await calm.getByRole("button", { name: "Hello, Bob" }).click()
  await lookRound(calm)
  await calm.getByRole("button", { name: /^My voyage/ }).click()
  await calm.getByRole("button", { name: "Carry on" }).click()
  await calm.getByRole("button", { name: "Breathe for a minute" }).click()
  check("reduced motion: the breathing circle keeps still", !(await calm.getByTestId("breath-orb").getAttribute("style")))
  if (SHOTS) await calm.screenshot({ path: `${SHOTS}/6-desktop.png` })
  await browser.close()
  console.log(`\n${failed} failed`, errors, outside)
  process.exit(failed ? 1 : 0)
})()
