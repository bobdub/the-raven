/**
 * Browser check for meeting the crew a little at a time: Bob, then Captain
 * Otto, then one person or thing at a time for four weeks. On a phone, a
 * computer, with 200% text, and beside the 3D room, against `npx vite preview --port 4173`.
 * Usage: node scripts/intro-check.cjs [base] [screenshot folder]
 */
const { chromium } = require("playwright")
const { turnPage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
let failed = 0
const check = (name, ok, more = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : ` ${more}`}`)
  if (!ok) failed++
}
const SCREENS = [
  { name: "phone", width: 390, height: 844, weeks: true },
  { name: "large-text", width: 360, height: 740, text: true, weeks: true },
  { name: "phone-3D", width: 390, height: 844, ship: true },
  { name: "computer-3D", width: 1280, height: 800, ship: true },
]
const DAYS = [1, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]

async function walk({ name, text, ship, weeks, ...viewport }) {
  const browser = await chromium.launch({ args: ship ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : ["--disable-gpu", "--disable-3d-apis"] })
  const page = await browser.newPage({ viewport, reducedMotion: "reduce", deviceScaleFactor: SHOTS ? 2 : 1 })
  page.setDefaultTimeout(60000)
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  const say = (what, ok, more) => check(`${name}: ${what}`, ok, more)
  const button = (n) => page.getByRole("button", { name: n, exact: true })
  const tabs = async () => (await page.getByRole("navigation", { name: "Pages" }).getByRole("button").allInnerTexts()).map((t) => t.replace(/^\W+/, "").trim()).join(" ")
  const shot = (what) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}-${what}.png` })
  const fits = async (what) => {
    const over = await page.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll("[data-raven-log]")].map((l) => l.scrollWidth - l.clientWidth)))
    say(`${what} has no sideways scroll`, over <= 0, `${over}px`)
  }
  const helpline = () => page.getByText("Find a local helpline").count()
  const large = () => text && page.addStyleTag({ content: "html { font-size: 200% !important }" })

  if (!ship) await page.clock.setFixedTime(new Date(2026, 11, 28, 9))
  await page.goto(`${BASE}/`)
  await page.getByRole("button", { name: /18 or over/ }).click()
  await button("Hello, Bob").waitFor()
  await large()
  await shot("1-bob")
  await button("Hello, Bob").click()
  await button("Hello, Captain").waitFor()
  await shot("2-otto")
  await fits("Captain Otto's welcome")
  say("the helpline is there from the first minute", (await helpline()) > 0)
  await button("Hello, Captain").click()
  await page.getByRole("navigation", { name: "Pages" }).waitFor()
  say("the first day has three pages", (await tabs()) === "Today Care You", await tabs())
  say("and one task", await button("Get out of bed").isVisible())
  const presses = await page.evaluate(() => [...document.querySelectorAll("section.raven-panel button, section.raven-panel summary")].filter((b) => b.checkVisibility() && !b.closest("nav")).length)
  console.log(`      ${name}: ${presses} things to press on Today, first day`)
  await shot("3-first-day")
  await fits("the first day")

  if (weeks)
    for (const [i, d] of DAYS.entries()) {
      await page.waitForTimeout(400) // the save is written a moment after a change
      await page.clock.setFixedTime(new Date(2026, 11, 28 + d, 9))
      await page.reload()
      await button("Not today").waitFor()
      await large()
      const title = await page.locator("#raven-otto").innerText()
      await fits(`day ${d + 1}, ${title},`)
      if (title === "This is Mike") await shot("4-meet-mike")
      const yes = page.locator("section[aria-labelledby=raven-otto] .raven-panel__primary")
      await yes.click()
      await button("Take me there").click()
      say(`day ${d + 1}: ${title}`, (await helpline()) > 0)
      if (title === "This is Mike") await shot("5-crew-page")
      if (i === DAYS.length - 1) {
        await page.waitForTimeout(400)
        await page.reload()
        await page.getByRole("navigation", { name: "Pages" }).waitFor()
        say("after four weeks everything is open", (await tabs()) === "Today Care Join Wallet More", await tabs())
        await turnPage(page, "Crew")
        say("with all ten of the crew", (await page.getByRole("list", { name: "Crew" }).getByRole("listitem").count()) === 10)
        await turnPage(page, "Today")
        say("and Otto's card has gone", (await page.locator("#raven-otto").count()) === 0)
      }
    }
  say("no page errors", !errors.length, errors.join("; "))
  await browser.close()
}

;(async () => {
  await Promise.all(SCREENS.map((s) => walk(s).catch((e) => check(`${s.name}: finished`, false, e.message))))
  console.log(`\n${failed} failed`)
  process.exit(failed ? 1 : 0)
})()
