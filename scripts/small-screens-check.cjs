/**
 * Browser check for every page on awkward screens: a very small phone, a phone
 * held sideways, and text at 200%. Everything folded away is opened first.
 * Nothing may scroll sideways, and nothing to press may be under 24 pixels.
 * Against `npx vite preview --port 4173`.
 * Usage: node scripts/small-screens-check.cjs [base] [screenshot folder]
 */
const { chromium } = require("playwright")
const { lookRound, turnPage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const SCREENS = [
  { name: "small phone", width: 320, height: 568 },
  { name: "sideways", width: 740, height: 360 },
  { name: "large text", width: 360, height: 740, text: "200%" },
]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`)
  if (!ok) failed++
}

async function walk(browser, screen, errors) {
  const ctx = await browser.newContext({ viewport: screen, reducedMotion: "reduce", hasTouch: true })
  const page = await ctx.newPage()
  page.setDefaultTimeout(10000)
  page.on("pageerror", (e) => errors.push(e.message))
  const press = (name) => page.getByRole("button", { name, exact: typeof name === "string" }).click()
  const look = async (where, ready) => {
    await ready.first().waitFor()
    if (screen.text) await page.addStyleTag({ content: `html { font-size: ${screen.text} !important }` })
    // Twice, because some folds are only filled once they're open.
    for (let i = 0; i < 2; i++) {
      await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)))
      await page.waitForTimeout(200)
    }
    const found = await page.evaluate(() => ({
      over: document.documentElement.scrollWidth - innerWidth,
      tiny: [...document.querySelectorAll("button, a[href], summary, select, input:not([type=checkbox]):not([type=radio])")]
        .filter((e) => {
          const r = e.getBoundingClientRect()
          return r.width && (r.height < 24 || r.width < 24)
        })
        .map((e) => (e.textContent || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 30)),
    }))
    const wrong = [found.over > 0 && `${found.over}px too wide`, found.tiny.length && `too small: ${found.tiny.join(", ")}`].filter(Boolean).join("; ")
    check(`${screen.name}: ${where}${wrong ? ` (${wrong})` : ""}`, !wrong)
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${screen.name.replace(" ", "-")}-${where.replace(/\W+/g, "")}.png` })
  }
  const title = (name) => page.getByRole("heading", { name })

  await page.goto(`${BASE}/`)
  await look("arriving", page.getByRole("button", { name: /18 or over/ }))
  await press(/18 or over/)
  await look("Bob's hello", title("Hello"))
  await press("Hello, Bob")
  await lookRound(page)
  await look("Bob's question", title("What would you like to do here?"))
  for (const path of [/^My voyage/, /^Join the crew/, /^Dude/]) await press(path)
  await press("Carry on")
  for (const step of ["Settling in", "How are you?", "The crew"]) {
    await look(step, title(step))
    await press("Next")
  }
  await look("What’s here", title("What’s here"))
  await press("Start my day")
  await press("Whole list")
  const nav = page.getByRole("navigation", { name: "Pages" })
  for (const tab of ["Today", "Care", "Friends", "Join", "Wallet", "Crew", "Stars", "You", "More"]) {
    await turnPage(page, tab)
    await look(tab, nav)
  }
  await page.goto(`${BASE}/raven`)
  await look("/raven", title("Ship log"))
  await page.goto(`${BASE}/dock.html`)
  await look("/dock.html", title("Ship log"))
  await ctx.close()
}

;(async () => {
  const errors = []
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  await Promise.all(SCREENS.map((s) => walk(browser, s, errors)))

  // The line shown while the app itself is still arriving.
  const page = await browser.newPage({ serviceWorkers: "block" })
  await page.route(/assets\/RavenApp-.*\.js/, () => {}) // never answers
  await page.goto(`${BASE}/`)
  const line = page.getByText("Opening The Raven…")
  await line.waitFor()
  const apart = await line.evaluate((e) => {
    const sum = (c) => c.match(/\d+/g).slice(0, 3).reduce((n, v) => n + Number(v), 0)
    const s = getComputedStyle(e)
    return Math.abs(sum(s.color) - sum(s.backgroundColor))
  })
  check("the loading line can be read on the page behind it", apart > 450)

  check("no page errors", errors.length === 0)
  console.log(`\n${failed} failed`, errors)
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
