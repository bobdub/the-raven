/**
 * Browser checks for swarm-page/the-raven.html, run the way Swarm Space runs a
 * site: in a sandboxed frame with no storage and no network.
 * node scripts/swarm-page-check.cjs [folder for screenshots]
 */
const fs = require("node:fs")
const path = require("node:path")
const { chromium } = require("playwright")

const POLICY = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; frame-src 'none'; form-action 'none'; base-uri 'none'"
const html = fs.readFileSync(path.join(__dirname, "..", "swarm-page", "the-raven.html"), "utf8").replace("<head>", `<head><meta http-equiv="Content-Security-Policy" content="${POLICY}">`)
const shots = process.argv[2]
let failed = 0
const check = (name, ok, more = "") => {
  if (!ok) failed++
  console.log(`${ok ? "ok  " : "FAIL"} ${name} ${ok ? "" : more}`)
}

async function visit(browser, name, viewport, options = {}) {
  const page = await browser.newPage({ viewport, reducedMotion: options.calm ? "reduce" : "no-preference" })
  const errors = []
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
  page.on("pageerror", (e) => errors.push(e.message))
  await page.clock.install()
  await page.setContent('<style>*{margin:0;border:0}iframe{width:100vw;height:100vh;display:block}</style><iframe sandbox="allow-scripts"></iframe>')
  await page.locator("iframe").evaluate((f, doc) => (f.srcdoc = doc), options.large ? html.replace("<style>", "<style>html{font-size:200%}") : html)
  const site = page.frameLocator("iframe")
  const press = (label) => site.getByRole("button", { name: label }).click()
  const text = () => site.locator("#stage").innerText()
  const shot = async (n) => {
    await page.clock.runFor(2500)
    const wide = await site.locator("html").evaluate((h) => h.scrollWidth - h.clientWidth)
    check(`${name}: ${n} has no sideways scroll`, wide <= 0, wide)
    if (shots) await page.screenshot({ path: path.join(shots, `${name}-${n}.png`), animations: "disabled" })
  }

  await press("I’m under 18")
  check(`${name}: under 18 stops there`, (await text()).includes("only for adults") && !(await text()).includes("Come aboard"))
  await press("Back")
  await shot("1-arrive")
  await press("Come aboard")
  await shot("2-menu")

  await press("Do one small thing")
  const before = await site.locator(".job").innerText()
  await press("Make it smaller")
  check(`${name}: a job gets smaller`, (await site.locator(".job").innerText()) !== before)
  await press("Done it")
  check(`${name}: a star is lit`, (await site.locator(".star").count()) === 1)
  for (let i = 0; i < 11; i++) {
    await press("Another small thing")
    await press("Done it")
  }
  check(`${name}: a dozen jobs fill the sky`, (await site.locator(".star").count()) === 10 && (await text()).includes("12 over the ship"))
  await shot("3-stars")
  await press("That’ll do")

  await press("Breathe with Bob")
  for (const way of ["Four walls", "The long way out", "The tide"]) await press(way)
  await press("Start")
  check(`${name}: it starts with breathing in`, (await text()).includes("Breathe in"))
  await shot("4-breathe")
  await page.clock.runFor(3500)
  check(`${name}: then out`, (await text()).includes("Breathe out"))
  await page.clock.runFor(56_000)
  check(`${name}: it ends by itself after a minute`, (await text()).includes("Again"))
  await press("That’ll do")

  await press("Say how you are")
  for (const m of ["Great", "Good", "So-so", "Low", "Rough"]) {
    await press(new RegExp(`^${m}$`))
    check(`${name}: ${m} gets a scene`, (await site.locator(".scene li").count()) >= 2)
  }
  await press("Sit with me")
  await shot("5-mood")
  await press("Back")

  await press("Talk to the crew")
  await shot("6-crew")
  const crew = await site.locator(".crew button").allInnerTexts()
  check(`${name}: all ten are there`, crew.length === 10, crew)
  for (const who of crew) {
    await press(new RegExp(`^${who.trim()}$`))
    const topics = site.locator("#stage .row button")
    let answered = 0
    for (let i = 0; i < (await topics.count()); i++) {
      await topics.nth(i).click()
      if ((await site.locator(".scene li").count()) >= 2) answered++
    }
    check(`${name}: ${who.trim()} answers all eight`, answered === 8, answered)
    if (who.includes("Lord")) await shot("7-talk")
    await press("Back")
  }
  await press("Back")

  await press("Take a silly quiz")
  for (let quiz = 0; quiz < 7; quiz++) {
    for (let n = 0; n < 3; n++) {
      const answers = site.locator(".answers button")
      for (let i = 0; i < 3 && !(await site.locator(".fact").count()); i++) await answers.nth(i).click()
      check(`${name}: quiz ${quiz + 1}, question ${n + 1} can be answered`, (await site.locator(".fact").count()) === 1)
      if (!quiz && !n) await shot("8-quiz")
      await press(n < 2 ? "Next question" : "Get your ticket stub")
    }
    if (!quiz) await shot("9-stub")
    if (quiz < 6) await press("Another quiz")
  }
  await press("That’ll do")
  await press("Copy address")
  check(`${name}: the address can be copied`, /^(Copied|The address is selected)/.test(await site.locator("#said").innerText()))
  const broken = await site.locator("img").evaluateAll((all) => all.filter((i) => !i.naturalWidth).length)
  check(`${name}: every picture loads`, broken === 0, broken)
  check(`${name}: nothing goes wrong, and nothing is asked of the internet`, !errors.length, errors.slice(0, 3).join(" | "))
  await page.close()
}

;(async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true })
  const browser = await chromium.launch()
  await Promise.all([visit(browser, "wide", { width: 2546, height: 1240 }), visit(browser, "phone", { width: 390, height: 844 }), visit(browser, "laptop", { width: 1280, height: 660 }), visit(browser, "large-text", { width: 360, height: 740 }, { large: true, calm: true })])
  await browser.close()
  console.log(failed ? `${failed} failed` : "All passed")
  process.exitCode = failed ? 1 : 0
})()
