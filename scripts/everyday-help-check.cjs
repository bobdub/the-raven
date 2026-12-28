/**
 * Browser check for the everyday help under “Find a local helpline”: urgent help
 * first, the right country to start with, and room for big text on a small phone.
 * Against `npx vite preview --port 4173`.
 * Usage: node scripts/everyday-help-check.cjs [base] [screenshot folder]
 */
const { chromium } = require("playwright")
const { lookRoundMyVoyage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const SCREENS = [
  { name: "phone", width: 390, height: 844, zone: "Pacific/Auckland", place: "nz", link: "MoneyTalks" },
  { name: "computer", width: 1280, height: 800, zone: "America/Toronto", place: "ca", link: "Families Canada" },
  { name: "large-text", width: 360, height: 740, zone: "Europe/London", place: "uk", link: "MoneyHelper", text: "200%" },
]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`)
  if (!ok) failed++
}

async function walk(browser, s) {
  const page = await browser.newPage({ viewport: s, timezoneId: s.zone, reducedMotion: "reduce", deviceScaleFactor: SHOTS ? 2 : 1 })
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.goto(`${BASE}/`)
  await page.getByRole("button", { name: /18 or over/ }).click()
  await lookRoundMyVoyage(page)
  await page.getByRole("button", { name: "Straight to my day" }).click()
  if (s.text) await page.addStyleTag({ content: `html { font-size: ${s.text} !important }` })
  const box = page.locator(".raven-panel__help")
  await box.locator("summary").click()
  const top = async (l) => (await l.boundingBox()).y
  check(`${s.name}: urgent help comes first`, (await top(box.getByRole("link", { name: "Find a Helpline" }))) < (await top(box.getByText("Everyday help"))))
  check(`${s.name}: starts from the device's country`, (await box.getByLabel("Where are you?").inputValue()) === s.place && (await box.getByRole("link", { name: s.link }).isVisible()))
  check(`${s.name}: nothing sticks out sideways`, await box.evaluate((e) => e.scrollWidth <= e.clientWidth && document.documentElement.scrollWidth <= innerWidth))
  check(`${s.name}: every link is big enough to press`, await box.locator("a").evaluateAll((all) => all.every((a) => a.getBoundingClientRect().height >= 43.5)))
  if (SHOTS) await box.screenshot({ path: `${SHOTS}/${s.name}.png` })
  await box.getByLabel("Where are you?").selectOption("Somewhere else")
  check(`${s.name}: somewhere else has the worldwide list`, (await box.getByRole("link", { name: "Khan Academy" }).isVisible()) && (await box.getByRole("link", { name: s.link }).count()) === 0)
  check(`${s.name}: no errors`, errors.length === 0)
  await page.close()
}

;(async () => {
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  await Promise.all(SCREENS.map((s) => walk(browser, s)))
  await browser.close()
  console.log(failed ? `${failed} failed` : "All passed")
  process.exit(failed ? 1 : 0)
})()
