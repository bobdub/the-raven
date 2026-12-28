/**
 * Browser check for the skins: in each of them, every word on every page can be
 * read against what is behind it, at WCAG AA (4.5 to 1, or 3 to 1 for large
 * words and stars). The first skin's pages really are light. Choosing one in
 * Settings changes the page at once, and it is still there after a reload.
 * Mood lights at the top of the ship does the same, by mood, on a phone and with
 * 200% text on a small one.
 * Everything folded away is opened first.
 * Runs without 3D, where the pages are the whole screen.
 * Against `npx vite preview --port 4173`.
 * Usage: node scripts/skins-check.cjs [base]
 */
const { chromium } = require("playwright")
const { lookRoundMyVoyage, turnPage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`)
  if (!ok) failed++
}

/** In the page: the words that are too faint, and how light the page itself is. */
function faint() {
  const parse = (c) => {
    const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number)
    return [r, g, b, a]
  }
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1)
  const lum = (c) => {
    const [r, g, b] = c.slice(0, 3).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05)
  /** Every colour that could be behind an element: a gradient counts as all of its colours. */
  const behind = (el) => {
    if (!el) return [[255, 255, 255, 1]]
    const s = getComputedStyle(el)
    const stops = s.backgroundImage.includes("gradient") ? s.backgroundImage.match(/rgba?\([^)]*\)/g).map(parse) : []
    const fill = parse(s.backgroundColor)
    if (!stops.length && fill[3] === 0) return behind(el.parentElement)
    const under = fill[3] === 1 ? [fill] : behind(el.parentElement).map((u) => over(fill, u))
    return stops.length ? stops.flatMap((c) => (c[3] === 1 ? [c] : under.map((u) => over(c, u)))) : under
  }
  const bad = new Set()
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const el = walk.currentNode.parentElement
    const words = walk.currentNode.textContent.trim()
    if (!words || !/[\p{L}\p{N}★]/u.test(words) || !el.getClientRects().length) continue
    if (el.closest(":disabled, [aria-disabled=true], .raven-visually-hidden, script, style, option")) continue
    const s = getComputedStyle(el)
    if (s.visibility === "hidden") continue
    const colour = parse(s.fill && el.namespaceURI.includes("svg") ? s.fill : s.color)
    const size = parseFloat(s.fontSize)
    const need = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700) || /^★+$/.test(words) ? 3 : 4.5
    const worst = Math.min(...behind(el).map((b) => ratio(over(colour, b), b)))
    if (worst < need) bad.add(`${worst.toFixed(1)}: ${words.slice(0, 40)} <${el.tagName.toLowerCase()} ${el.className.baseVal ?? el.className}>`)
  }
  const pageEl = document.querySelector(".raven-panel") ?? document.body
  return { bad: [...bad], light: Math.min(...behind(pageEl).map(lum)) > 0.8 }
}

async function walk(browser, skin, errors) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, reducedMotion: "reduce" })
  page.setDefaultTimeout(15000)
  page.on("pageerror", (e) => errors.push(e.message))
  await page.addInitScript((id) => localStorage.getItem("raven.prefs") || localStorage.setItem("raven.prefs", JSON.stringify({ skin: id })), skin)
  const press = (name) => page.getByRole("button", { name, exact: typeof name === "string" }).click()
  const look = async (where, ready) => {
    await ready.first().waitFor()
    // Twice, because some folds are only filled once they're open.
    for (let i = 0; i < 2; i++) {
      await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true)))
      await page.waitForTimeout(150)
    }
    const { bad, light } = await page.evaluate(faint)
    check(`${skin}, ${where}: every word stands out${bad.length ? `\n        ${bad.join("\n        ")}` : ""}`, !bad.length)
    if (skin !== "lamplight" && skin !== "rosewood") check(`${skin}, ${where}: the page is light`, light)
  }
  const title = (name) => page.getByRole("heading", { name })
  await page.goto(`${BASE}/`)
  await look("arriving", page.getByRole("button", { name: /18 or over/ }))
  await press(/18 or over/)
  await look("Bob's hello", title("Hello"))
  await press("Hello, Bob")
  await look("Captain Otto takes over", page.getByText("I’d rather look round by myself"))
  await press("Show me everything now")
  for (const path of [/^My voyage/, /^Join the crew/, /^Dude/]) await press(path)
  await look("Bob's question", title("What would you like to do here?"))
  await press("Carry on")
  for (let i = 0; i < 4; i++) await press(i < 3 ? "Next" : "Start my day")
  await press("Whole list")
  const nav = page.getByRole("navigation", { name: "Pages" })
  for (const tab of ["Today", "Care", "Friends", "Join", "Wallet", "Crew", "Stars", "You", "More"]) {
    await turnPage(page, tab)
    await look(tab, nav)
  }
  await press("Mood lights")
  await look("Mood lights", page.getByRole("group", { name: "What mood would you like the ship in?" }))
  await page.goto(`${BASE}/raven`)
  await look("/raven", title("Ship log"))
  await page.close()
}

async function choose(browser) {
  const page = await browser.newPage({ reducedMotion: "reduce" })
  page.setDefaultTimeout(15000)
  const press = (name) => page.getByRole("button", { name }).click()
  const worn = () => page.evaluate(() => document.documentElement.dataset.ravenSkin)
  await page.goto(`${BASE}/`)
  await press(/18 or over/)
  await lookRoundMyVoyage(page)
  for (let i = 0; i < 3; i++) await press("Next")
  await press("Start my day")
  check("everybody starts in Morning", (await worn()) === "morning")
  await turnPage(page, "You")
  const picker = page.getByRole("group", { name: "How the ship looks" }).getByRole("button")
  const backs = new Set()
  for (const choice of await picker.all()) {
    await choice.click()
    backs.add(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--raven-bg")))
  }
  check("every skin has its own colours for the pages", backs.size > 1 && backs.size === (await picker.count()))
  await press(/^Lamplight/)
  check("choosing Lamplight changes the page at once", (await worn()) === "lamplight")
  await page.reload()
  await page.getByRole("navigation", { name: "Pages" }).waitFor()
  check("and it is still there after a reload", (await worn()) === "lamplight")
  await page.close()
}

/** The same choice from the top of any page. */
async function moods(browser, size, viewport, large) {
  const page = await browser.newPage({ viewport, reducedMotion: "reduce" })
  page.setDefaultTimeout(15000)
  await page.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
  const button = (name) => page.getByRole("button", { name })
  const worn = () => page.evaluate(() => document.documentElement.dataset.ravenSkin)
  await page.goto(`${BASE}/`)
  if (large) await page.addStyleTag({ content: "html { font-size: 200% !important }" })
  await button("Step aboard").click()
  await lookRoundMyVoyage(page)
  await button("Straight to my day").click()
  const menu = page.getByRole("group", { name: "What mood would you like the ship in?" })
  for (const tab of ["Care", "Today"]) {
    await turnPage(page, tab)
    await button("Mood lights").click()
    check(`${size}: Mood lights opens on ${tab}`, await menu.isVisible())
    await page.keyboard.press("Escape")
    check(`${size}: Escape closes it, stays aboard and keeps the place`, !(await menu.count()) && (await page.evaluate(() => document.activeElement.textContent)) === "Mood lights")
  }
  await button("Mood lights").click()
  const seen = []
  for (const choice of await menu.locator("button[aria-pressed]").all()) {
    await choice.click()
    seen.push(await worn())
    const cut = await menu.evaluate((m) => m.scrollWidth > m.clientWidth || [...m.querySelectorAll("button")].some((b) => b.scrollWidth > b.clientWidth) || m.getBoundingClientRect().left < 0 || m.getBoundingClientRect().right > innerWidth)
    check(`${size}, ${seen.at(-1)}: the menu fits`, !cut)
  }
  check(`${size}: every mood has its own look, and the menu stays open to try them`, new Set(seen).size === 5 && (await menu.isVisible()))
  await button("Done").click()
  check(`${size}: Done closes it`, !(await menu.count()))
  await button("Mood lights").click()
  await page.mouse.click(5, viewport.height - 5)
  check(`${size}: so does pressing somewhere else`, !(await menu.count()))
  check(`${size}: the page fits the width`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.close()
}

;(async () => {
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const errors = []
  await Promise.all([...["morning", "rosewood", "lamplight", "garden", "sea"].map((s) => walk(browser, s, errors)), choose(browser), moods(browser, "phone", { width: 390, height: 844 }), moods(browser, "small phone, large text", { width: 320, height: 568 }, true)])
  check("no page errors", errors.length === 0)
  console.log(`\n${failed} failed`, errors)
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
