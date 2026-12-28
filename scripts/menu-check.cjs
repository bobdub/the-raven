/**
 * Browser check for the menu at the top of the app's pages: beside the 3D room,
 * under it on a phone, and without 3D. It stays in view while a page scrolls,
 * comes first with the keyboard, and never covers what Find lands on.
 * Against `npx vite preview --port 4173`.
 * Usage: node scripts/menu-check.cjs [base] [screenshot folder]
 */
const { chromium } = require("playwright")
const { lookRound, turnPage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const SCREENS = [
  { name: "computer, 3D", width: 1280, height: 800, ship: true },
  { name: "phone, 3D", width: 390, height: 844, ship: true },
  { name: "computer, no 3D", width: 1280, height: 800 },
  { name: "phone, no 3D", width: 390, height: 844 },
  { name: "phone, large text", width: 360, height: 740, text: "200%" },
]
let failed = 0
const check = (name, ok, more = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : ` ${more}`}`)
  if (!ok) failed++
}

async function walk(screen, errors) {
  const browser = await chromium.launch({ args: screen.ship ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : ["--disable-gpu", "--disable-3d-apis"] })
  const page = await browser.newPage({ viewport: screen, reducedMotion: "reduce", deviceScaleFactor: SHOTS ? 2 : 1 })
  page.setDefaultTimeout(60000)
  page.on("pageerror", (e) => errors.push(e.message))
  const press = (name) => page.getByRole("button", { name, exact: typeof name === "string" }).click()
  await page.goto(`${BASE}/`)
  await press(/18 or over/)
  await press("Hello, Bob")
  await lookRound(page)
  await press(/^My voyage/)
  await press("Carry on")
  for (let i = 0; i < 3; i++) await press("Next")
  await press("Start my day")
  if (screen.text) await page.addStyleTag({ content: `html { font-size: ${screen.text} !important }` })
  const nav = page.getByRole("navigation", { name: "Pages" })
  await nav.waitFor()
  const log = page.locator("[data-raven-log]")
  check(`${screen.name}: ${screen.ship ? "the ship is there" : "no ship"}`, (await log.count()) === (screen.ship ? 1 : 0))
  const shot = (what) => SHOTS && page.screenshot({ path: `${SHOTS}/${screen.name.replace(/\W+/g, "-")}-${what}.png` })

  const top = () => nav.evaluate((n) => n.getBoundingClientRect().top - (n.closest("[data-raven-log]")?.getBoundingClientRect().top ?? 0))
  const title = page.locator("#raven-log-title")
  const above = await page.evaluate(() => document.querySelector("nav[aria-label=Pages]").getBoundingClientRect().bottom <= document.getElementById("raven-log-title").getBoundingClientRect().top)
  check(`${screen.name}: the menu is above the page`, above)
  if (screen.ship) check(`${screen.name}: against the top of the log`, Math.abs(await top()) <= 2, String(await top()))
  await shot("top")

  const scrolled = await page.evaluate(() => {
    const s = document.querySelector("[data-raven-log]") ?? document.scrollingElement
    s.scrollTop = 500
    return s.scrollTop
  })
  await page.waitForTimeout(100)
  check(`${screen.name}: it stays there when the page scrolls`, scrolled > 100 && Math.abs(await top()) <= 2, `scrolled ${scrolled}, top ${await top()}`)
  await shot("scrolled")

  // Backwards from the page's title, the first thing is the menu's last button.
  await title.evaluate((t) => t.focus())
  await page.keyboard.press("Shift+Tab")
  check(`${screen.name}: the menu comes before the page with the keyboard`, await nav.evaluate((n) => n.contains(document.activeElement)))

  await turnPage(page, "You")
  if (!(await page.getByRole("button", { name: "The Sick Bay: your people’s numbers, appointments and reminders" }).count())) await turnPage(page, "More")
  for (const d of await page.locator("details:not([open]) > summary", { hasText: "Find anything" }).all()) await d.click()
  await press("The Sick Bay: your people’s numbers, appointments and reminders")
  const heading = page.locator("#raven-sick")
  await heading.waitFor()
  await page.waitForTimeout(200)
  const gap = await heading.evaluate((h) => h.getBoundingClientRect().top - document.querySelector("nav[aria-label=Pages]").getBoundingClientRect().bottom)
  check(`${screen.name}: Find lands below the menu, not behind it`, gap >= 0 && gap < screen.height, `gap ${gap}`)
  await shot("found")
  const over = await page.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll("[data-raven-log]")].map((l) => l.scrollWidth - l.clientWidth)))
  check(`${screen.name}: nothing scrolls sideways`, over <= 0, `${over}px`)
  await browser.close()
}

;(async () => {
  const errors = []
  await Promise.all(SCREENS.map((s) => walk(s, errors).catch((e) => check(`${s.name}: finished`, false, e.message))))
  check("no page errors", errors.length === 0, errors.join("; "))
  console.log(`\n${failed} failed`)
  process.exit(failed ? 1 : 0)
})()
