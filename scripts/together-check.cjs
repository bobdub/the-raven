/**
 * Browser check for the paths and the DWMW additions together, against
 * `npx vite preview --port 4173`: a copy that holds friendships, trips, a
 * keepsake and Ember, opened on a new device, and someone who only joins the
 * crew. Usage: node scripts/together-check.cjs [base] [screenshot folder] [desktop|phone]
 */
const { chromium } = require("playwright")
const { lookRound, lookRoundMyVoyage, turnPage, unfold } = require("./pages.cjs")
const fs = require("fs")
const os = require("os")
const path = require("path")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const PHONE = process.argv[4] !== "desktop"
const viewport = PHONE ? { width: 390, height: 844 } : { width: 1280, height: 800 }
const PHRASE = "seven lamps under a boat"
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${PHONE ? "phone" : "desktop"}: ${name}`)
  if (!ok) failed++
}
const seen = (locator, timeout = 10000) => locator.first().waitFor({ timeout }).then(() => true, () => false)

;(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "raven-together-"))
  const errors = []
  const visit = async (browser, day) => {
    const ctx = await browser.newContext({ viewport, hasTouch: PHONE, reducedMotion: "reduce" })
    const page = await ctx.newPage()
    page.on("pageerror", (e) => errors.push(e.message))
    await page.route(/youtube/, (r) => r.fulfill({ contentType: "text/html", body: "<p>player</p>" }))
    await page.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    if (day) await page.clock.install({ time: day })
    await page.goto(`${BASE}/`)
    const nav = page.getByRole("navigation", { name: "Pages" })
    return {
      page,
      nav,
      button: (name) => page.getByRole("button", { name, exact: typeof name === "string" }),
      go: (name) => turnPage(page, name),
      tabs: async () => (await nav.getByRole("button").allTextContents()).map((t) => t.replace(/[^A-Za-z]/g, "")).join(" "),
      shot: async (name, at) => {
        if (!SHOTS) return
        if (at) await page.locator(at).first().evaluate((e) => e.scrollIntoView())
        await page.waitForTimeout(300)
        await page.screenshot({ path: `${SHOTS}/${PHONE ? "phone" : "desktop"}-${name}.png` })
      },
    }
  }

  /** Everything a week aboard can hold, saved as a copy and opened somewhere new. */
  const copies = async (browser) => {
    const at = (n, h = 9) => new Date(2026, 11, 24 + n, h)
    const a = await visit(browser, at(0))
    await a.button("Step aboard").click()
    await a.page.clock.runFor(2500)
    await lookRoundMyVoyage(a.page)
    await a.button("Straight to my day").click()
    for (let n = 0; n < 7; n++) {
      if (n) {
        await a.page.waitForTimeout(600)
        await a.page.clock.setSystemTime(at(n))
        await a.page.reload()
      }
      for (const g of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen"]) {
        await a.button(g).click()
        await a.page.clock.runFor(1000)
      }
      if (n < 3) {
        await a.button("Off you go, Bob").click()
        await a.page.clock.runFor(31 * 60000)
        await a.button("Tell me").click()
        await a.go("Crew")
        await a.button("Talk to Botty").click()
        await a.go("Today")
      }
      if (n === 3) {
        await a.page.getByText("Places Bob has been", { exact: true }).click()
        await a.button("Pirate Bay").click()
        await a.button("Add “Try a stuck job a second way” to my list").click()
        await a.button("Whole list").click()
        await a.page.locator(".raven-panel__primary", { hasText: "Try a stuck job a second way" }).first().click()
        await a.page.clock.runFor(1000)
      }
      if (await a.button("Hello, Ember").count()) await a.button("Hello, Ember").click()
    }
    await a.go("Crew")
    const friend = await a.page.locator(".raven-crew li", { hasText: "Botty" }).innerText()
    await a.go("Stars")
    await unfold(a.page, "Every star, and your marks")
    const stars = await a.page.getByLabel("Stars on the chart").getByRole("listitem").count()
    await a.go("You")
    await a.page.getByText("Save a copy now").click()
    await a.page.getByLabel("Choose a phrase").fill(PHRASE)
    await a.page.getByLabel("The same phrase again").fill(PHRASE)
    const [download] = await Promise.all([a.page.waitForEvent("download"), a.button("Save a copy").click()])
    const file = path.join(dir, "copy.json")
    await download.saveAs(file)

    const b = await visit(browser, at(7))
    await b.button("Step aboard").click()
    await b.page.clock.runFor(2500)
    await b.page.getByText("I’ve been here before").click()
    await b.page.getByLabel("Open a saved copy").setInputFiles(file)
    await b.page.getByLabel("Its phrase").fill(PHRASE)
    await b.button("Unlock it").click()
    await b.button("Use this copy").click()
    await b.nav.waitFor()
    await b.page.waitForTimeout(600)
    await b.page.reload()
    await b.nav.waitFor()
    check("copy: Ember is there, already met", (await seen(b.page.getByRole("heading", { name: "Ember", exact: true }))) && (await b.button("Hello, Ember").count()) === 0)
    await b.page.getByText("Places Bob has been", { exact: true }).click()
    check("copy: so is the keepsake from Pirate Bay", await seen(b.page.getByText("The key that didn’t fit")))
    await b.shot("1-restored", "#raven-ember")
    await b.go("Crew")
    check("copy: Botty is the same friend", /friend/i.test(friend) && (await b.page.locator(".raven-crew li", { hasText: "Botty" }).innerText()) === friend)
    await b.go("Stars")
    await unfold(b.page, "Every star, and your marks")
    check(`copy: every star (${stars})`, stars > 20 && (await b.page.getByLabel("Stars on the chart").getByRole("listitem").count()) === stars)
    await b.go("Today")
    for (const g of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen"]) {
      await b.button(g).click()
      await b.page.clock.runFor(1000)
    }
    await b.button("Off you go, Bob").click()
    await b.page.clock.runFor(31 * 60000)
    await b.button("Tell me").click()
    check("copy: Bob carries on with her next story", await seen(b.page.getByRole("heading", { name: "The moon that hummed" })))
  }

  /** No mood, task, star or story is asked for, in the ship or without it. */
  const joinOnly = async (browser, ship) => {
    const say = (name, ok) => check(`join only${ship ? ", 3D" : ""}: ${name}`, ok)
    const c = await visit(browser)
    await c.button("Step aboard").click()
    if (ship) await c.button("Go straight in").click({ timeout: 8000 }).catch(() => {})
    await c.button("Hello, Bob").click({ timeout: 40000 })
    await lookRound(c.page)
    await c.button(/^Join the crew/).click()
    await c.button("Carry on").click()
    await c.button("Next").click()
    await c.button("Come aboard").click()
    say("opens on Join the crew", await seen(c.page.getByRole("heading", { name: "Join the crew", exact: true })))
    say("with only its own pages", (await c.tabs()) === "Join Crew Friends You")
    if (ship) {
      await c.button("Take the teleporter to the tavern").click()
      say("the teleporter opens", await seen(c.page.getByRole("region", { name: "Aboard The Raven" }).locator("strong", { hasText: "The Green Cat & Red Dragon" })))
      await c.page.waitForTimeout(2500)
      await c.shot("2-join-tavern")
      await c.button("Go to the control room").click()
      await c.page.waitForTimeout(2500)
      await c.shot("3-join-control-room")
    }
    await c.go("Crew")
    await c.button("Talk to Botty").click()
    say("Botty can be met", await seen(c.page.getByText("You’ve met.")))
    await unfold(c.page, "Something to watch")
    await c.button("DWMW Underground").click()
    await c.button("Play Dungeon Island").click()
    say("the creator shelves play", await seen(c.page.getByTitle("Dungeon Island, by DWMW Underground, on YouTube")))
    say("no jobs, tasks, moods or places are put in the way", (await c.page.getByText(/The crew’s jobs|Places Bob has been|How are you\?|Get out of bed/).count()) === 0)
    await c.shot("4-join-crew", "#raven-creators")
    await c.page.waitForTimeout(600)
    await c.page.reload()
    say("and it is the same after a reload", (await seen(c.nav, 40000)) && (await c.tabs()) === "Join Crew Friends You")
  }

  const flat = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  await Promise.all([copies(flat), joinOnly(flat, false)])
  await flat.close()
  const deep = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] })
  await joinOnly(deep, true)
  await deep.close()
  check("no page errors", errors.length === 0)
  fs.rmSync(dir, { recursive: true })
  console.log(`\n${failed} failed`, errors)
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.log("FAIL ", e.message)
  process.exit(1)
})
