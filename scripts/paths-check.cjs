/**
 * Browser check for the adults-only question, the two paths, Join the crew and
 * saved copies, against `npx vite preview --port 4173`. Every word typed is made up.
 * Usage: node scripts/paths-check.cjs [base] [screenshot folder] [desktop|phone] [3d]
 */
const { chromium } = require("playwright")
const { lookRound, turnPage } = require("./pages.cjs")
const fs = require("fs")
const os = require("os")
const path = require("path")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const PHONE = process.argv[4] !== "desktop"
const SHIP = process.argv[5] === "3d"
const size = PHONE ? { width: 390, height: 844 } : { width: 1280, height: 800 }
const kind = `${PHONE ? "phone" : "desktop"}${SHIP ? "-3d" : ""}`
const PHRASE = "four teaspoons in a hat"
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${kind}: ${name}`)
  if (!ok) failed++
}
;(async () => {
  const args = SHIP ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : ["--disable-gpu", "--disable-3d-apis"]
  const browser = await chromium.launch({ args })
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "raven-copy-"))
  const errors = []
  const outside = []
  const visit = async (options = {}) => {
    const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: SHIP ? 1 : 2, hasTouch: PHONE, reducedMotion: "reduce", ...options })
    const page = await ctx.newPage()
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
    const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
    const nav = page.getByRole("navigation", { name: "Pages" })
    return {
      ctx,
      page,
      button,
      go: (name) => turnPage(page, name),
      tabs: async () => (await nav.getByRole("button").allTextContents()).map((t) => t.replace(/[^A-Za-z]/g, "")).join(" "),
      lesson: (title) => page.locator("summary", { hasText: title }).click(),
      shot: async (name, where) => {
        // Software 3D is slow to draw, so that run keeps only the pictures with the ship in them.
        if (!SHOTS || (SHIP && where)) return
        if (where) await page.locator(where).first().evaluate((e) => e.scrollIntoView())
        await page.waitForTimeout(SHIP ? 1500 : 200)
        await page.screenshot({ path: `${SHOTS}/${kind}-${name}.png` })
      },
      noScroll: async (name) => check(`${name}: no sideways scroll`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0),
    }
  }
  const heading = (v, name) => v.page.getByRole("heading", { name, exact: true }).waitFor({ timeout: 15000 }).then(() => true, () => false)

  // ── Someone who only wants Swarm Space ──
  const a = await visit()
  await a.page.goto(`${BASE}/`)
  await a.button("I’m 18 or over. Step aboard").waitFor()
  check("adults only, before anything else", (await a.button("Step aboard").count()) === 0)
  await a.shot("1-adults")
  await a.noScroll("arrival")
  await a.button("I’m under 18").click()
  check("someone younger is pointed at real people", await a.page.getByText("only for adults").isVisible())
  await a.button("Back").click()
  await a.button("I’m 18 or over. Step aboard").click()
  await a.button("Hello, Bob").click()
  await lookRound(a.page)
  await a.shot("2-choose")
  await a.noScroll("Bob's question")
  await a.button(/^Join the crew/).click()
  await a.button("Carry on").click()
  await a.button("Next").click()
  await a.button("Come aboard").click()
  check("opens on Join the crew", await heading(a, "Join the crew"))
  check("with no self-care pages", (await a.tabs()) === "Join Crew Friends You")
  check("and no task to do", (await a.button("Get out of bed").count()) === 0)
  await a.shot("3-join")
  await a.noScroll("Join")
  const titles = ["Keep your own log", "Lock the box", "Who can read this?", "Not today", "Hail one friend", "When it doesn’t work", "Look, don’t buy", "A very friendly group"]
  for (const [i, t] of titles.entries()) {
    await a.lesson(t)
    if (t === "Lock the box") {
      await a.page.getByLabel("A few words to put inside").fill("the moth is called Gerald")
      await a.page.getByLabel("A practice phrase").fill("soup ladder tuesday")
      await a.button("Lock the box").click()
      await a.page.getByLabel("Your practice phrase").fill("soup ladder tuesday")
      await a.button("Open the box").click()
      check("Botty's box opens with its phrase", await a.page.getByText("the moth is called Gerald").waitFor({ timeout: 8000 }).then(() => true, () => false))
    }
    if (t === "Who can read this?") await a.page.getByRole("button", { name: "Everyone" }).first().click()
    if (t === "Not today") await a.button("Mute them").click()
    if (t === "Look, don’t buy") await a.button("No").click()
    await a.shot(`4-lesson-${i + 1}`, `#raven-lesson-${["log", "box", "letters", "no", "hail", "trouble", "look", "groups"][i]}`)
    await a.noScroll(t)
    await a.button("Done. Raise my flag").click()
  }
  check("eight flags", (await a.page.locator(".raven-lesson__flag--up").count()) === 8)
  if (SHIP) check("3D: the doors are open from the first day", (await a.button("Go to the control room").count()) === 1 && (await a.button("Go through the hatch to the galley").count()) === 1)
  // ── The practice visit, the host's guide and afterwards ──
  await a.page.locator("summary", { hasText: "Practise it here first" }).click()
  await a.shot("4-practice-1", ".raven-practice")
  await a.button("Open the practice link").click()
  await a.button("Wait for him").click()
  await a.page.getByLabel("Your display name").fill("Zigzag")
  await a.button("Save").click()
  await a.button("Join live chat").click()
  await a.shot("4-practice-2", ".raven-practice")
  await a.noScroll("Practice visit")
  await a.button("Open the menu").click()
  await a.page.locator(".raven-practice").getByRole("button", { name: "Chat", exact: true }).click()
  await a.button("Peers").click()
  await a.page.locator(".raven-practice").getByRole("button", { name: "Captain Otto", exact: true }).click()
  await a.button("Hello! Did this reach you?").click()
  await a.button("Send").click()
  await a.shot("4-practice-3", ".raven-practice")
  await a.button("Close the page").click()
  check("the practice visit ends", await a.page.getByText("That’s the whole visit", { exact: true }).isVisible())
  await a.page.locator("summary", { hasText: "Practise it here first" }).click()
  await a.page.locator("summary", { hasText: "For the friend who hosts" }).click()
  await a.shot("4-host", "summary:has-text('For the friend who hosts')")
  await a.noScroll("Host's guide")
  await a.page.locator("summary", { hasText: "For the friend who hosts" }).click()
  await a.page.locator("summary", { hasText: "I’ve been. What now?" }).click()
  await a.button("It was good").click()
  await a.button("Go again").click()
  check("a next step after the visit", await a.page.getByText("Thanks for having me on Swarm Space.").isVisible())
  await a.shot("4-after", "summary:has-text('I’ve been')")
  await a.noScroll("After the visit")
  await a.go("You")
  await a.shot("5-you")
  await a.noScroll("You")

  // ── Both paths, then a copy, offline ──
  await a.button(/^My voyage/).click()
  check("My voyage can be added later", (await a.tabs()) === "Today Care Join Crew More")
  await a.go("Care")
  await a.page.getByLabel("Your page").fill("A pretend secret about a kettle.")
  await a.button("Keep this page").click()
  await a.go("Today")
  await a.button("Get out of bed").click()
  await a.shot("6-both")
  await a.page.evaluate(() => navigator.serviceWorker?.ready)
  await a.page.waitForTimeout(1000)
  await a.ctx.setOffline(true)
  await a.go("You")
  await a.page.getByText("Save a copy now").click()
  await a.page.getByLabel("Choose a phrase").fill(PHRASE)
  await a.page.getByLabel("The same phrase again").fill(PHRASE)
  await a.shot("7-save", "#raven-backup")
  const [download] = await Promise.all([a.page.waitForEvent("download"), a.button("Save a copy").click()])
  const file = path.join(dir, download.suggestedFilename())
  await download.saveAs(file)
  const text = fs.readFileSync(file, "utf8")
  check("a copy is saved offline", /^my-voyage-\d{4}-\d\d-\d\d\.json$/.test(path.basename(file)))
  check("with nothing readable in it", !/kettle|secret|bed|Gerald|teaspoons/.test(text))
  await a.page.reload()
  check("the app opens offline, where they left off", await a.page.getByRole("navigation", { name: "Pages" }).waitFor({ timeout: 15000 }).then(() => true, () => false))
  await a.ctx.close()

  // ── A new phone ──
  const b = await visit()
  await b.page.goto(`${BASE}/`)
  await b.button("I’m 18 or over. Step aboard").click()
  await b.button("Hello, Bob").waitFor()
  await b.page.getByText("I’ve been here before").click()
  const open = async (f, phrase) => {
    await b.page.getByLabel("Open a saved copy").setInputFiles(f)
    if (!phrase) return
    await b.page.getByLabel("Its phrase").fill(phrase)
    await b.button("Unlock it").click()
  }
  const broken = path.join(dir, "broken.json")
  fs.writeFileSync(broken, text.slice(0, 200))
  await open(broken)
  check("a damaged file is turned away", await b.page.getByText("it’s damaged").waitFor({ timeout: 8000 }).then(() => true, () => false))
  await open(file, "four teaspoons in a cat")
  check("so is a wrong phrase", await b.page.getByText("That phrase doesn’t open this file").waitFor({ timeout: 8000 }).then(() => true, () => false))
  await open(file, PHRASE)
  check("the right one says what is inside", await b.page.getByText("1 star, 1 written page and 8 signal flags").waitFor({ timeout: 8000 }).then(() => true, () => false))
  await b.shot("8-open")
  await b.button("Use this copy").click()
  await b.page.getByRole("navigation", { name: "Pages" }).waitFor()
  check("both paths come back", (await b.tabs()) === "Today Care Join Crew More")
  await b.page.waitForTimeout(500)
  await b.page.reload()
  await b.go("Care")
  await b.page.getByText("Your pages (1)").click()
  check("and the page is still there after a reload", await b.page.getByText("A pretend secret about a kettle.").isVisible())
  // ── The practice wallet, on its own path ──
  await b.go("You")
  await b.button(/^Dude, Where’s My Wallet\?/).click()
  check("the wallet path can be added", (await b.tabs()) === "Today Care Join Wallet More")
  await b.go("Wallet")
  check("a practice wallet is waiting", await b.page.getByText("RAVEN-").first().isVisible())
  await b.shot("10-wallet")
  await b.noScroll("Wallet")
  await b.lesson("Pockets")
  await b.button("Copy that").click()
  await b.button("Paste it").click()
  await b.button("Give Botty the slip").click()
  check("a token arrives at the right address", await b.page.getByText("Clink.").isVisible())
  await b.button("Now get one letter wrong").click()
  await b.button("Give Botty the slip").click()
  check("and nowhere at the wrong one", await b.page.getByText("Nothing arrives.").isVisible())
  await b.shot("11-pockets", "#raven-wallet-pockets")
  await b.noScroll("Pockets")
  await b.lesson("Lose it on purpose")
  await b.button("Deal me the cards").click()
  const paper = (await b.page.getByRole("list", { name: "Your cards" }).getByRole("listitem").allTextContents()).map((t) => t.match(/[A-Z][a-z]+/)[0])
  await b.shot("12-cards", "#raven-wallet-lose")
  await b.button("Written down. Lose it").click()
  await b.page.waitForTimeout(700)
  await b.page.reload()
  check("a lost wallet is still lost after a reload", await b.page.getByText("It isn’t here.").waitFor({ timeout: 15000 }).then(() => true, () => false))
  await b.lesson("Lose it on purpose")
  const cards = b.page.getByRole("group", { name: "The cards" })
  for (const [i, c] of paper.entries()) {
    if (i === 5) await b.shot("13-laying", "#raven-wallet-lose")
    await cards.getByRole("button", { name: c }).click()
  }
  check("the paper brings it back", await b.page.getByText("There it is.").isVisible())
  await b.noScroll("Lose it on purpose")
  await b.lesson("Who’s asking?")
  await b.button("Give them my cards").click()
  await b.shot("14-asking", "#raven-wallet-asking")
  await b.button("Next message").click()
  for (let i = 0; i < 3; i++) {
    await b.button("Don’t answer").click()
    await b.button(i < 2 ? "Next message" : "That’s the last one").click()
  }
  check("three trophies and thirty gems", (await b.page.locator(".raven-wallet__trophies li").count()) === 3 && (await b.page.getByText("Raven Gems 30").isVisible()))
  await b.go("Join")
  await b.page.locator("summary", { hasText: "I’ve been. What now?" }).click()
  check("the copy kept how the visit went", (await b.button("It was good").getAttribute("aria-pressed")) === "true")
  check("with the flags", (await b.page.locator(".raven-lesson__flag--up").count()) === 8)
  if (!SHIP && PHONE) {
    await b.page.setViewportSize({ width: 360, height: 740 })
    await b.page.addStyleTag({ content: "html{font-size:200%}" })
    for (const p of ["Join", "Wallet", "You"]) {
      await b.go(p)
      await b.noScroll(`${p} at 360 px with 200% text`)
    }
    await b.shot("9-large-text")
  }

  check("nothing talks to another server", outside.length === 0)
  check("no page errors", errors.length === 0)
  await browser.close()
  fs.rmSync(dir, { recursive: true })
  console.log(`\n${failed} failed`, errors, outside)
  process.exit(failed ? 1 : 0)
})()
