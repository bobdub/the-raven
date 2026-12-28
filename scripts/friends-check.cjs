/**
 * Browser check for the Friends page, against `npx vite preview --port 4173`: two people in two
 * separate browsers buddy up, send notes and a present, ask for support and finish a voyage together,
 * with only the messages they pass each other. The app itself must contact nobody.
 * Usage: node scripts/friends-check.cjs [base] [screenshot folder] [phone|large|desktop|ship]
 */
const { chromium } = require("playwright")
const { lookRoundMyVoyage, turnPage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173/"
const SHOTS = process.argv[3]
const MODE = process.argv[4] || "phone"
const SHIP = MODE === "ship"
/** Only Ben gets the 3D ship. Drawing two without a graphics card is too slow to press anything. */
const GL = SHIP ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : ["--disable-gpu", "--disable-3d-apis"]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${MODE}: ${name}`)
  if (!ok) failed++
}
;(async () => {
  const plain = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const browser = SHIP ? await chromium.launch({ args: GL }) : plain
  const person = async (hour, browser) => {
    const ctx = await browser.newContext({ viewport: MODE === "phone" || MODE === "large" ? { width: 390, height: 844 } : { width: 1280, height: 800 }, deviceScaleFactor: SHOTS && !SHIP ? 2 : 1, permissions: ["clipboard-read", "clipboard-write"] })
    await ctx.addInitScript((large) => {
      localStorage.setItem("raven.adult", "yes")
      if (large) addEventListener("DOMContentLoaded", () => (document.documentElement.style.fontSize = "200%"))
    }, MODE === "large")
    const page = await ctx.newPage()
    page.setDefaultTimeout(SHIP ? 30000 : 8000)
    const errors = []
    const outside = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("request", (r) => !r.url().startsWith(new URL(BASE).origin) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
    page.on("request", (r) => /RVN1/.test(r.url()) && outside.push(r.url()))
    const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
    const go = (name) => turnPage(page, name)
    const at = (day) => page.clock.setFixedTime(new Date(2026, 11, 28 + day, hour))
    const board = async () => {
      await button("Step aboard").click()
      await button("Go straight in").click({ timeout: 2500 }).catch(() => {})
    }
    const sees = (text) => page.getByText(text).first().waitFor({ timeout: SHIP ? 30000 : 8000 }).then(() => true, () => false)
    const saved = () => page.waitForTimeout(500)
    const message = async () => {
      await button("Copy the message").click()
      await page.getByText("Copied.").waitFor()
      await saved()
      const text = await page.evaluate(() => navigator.clipboard.readText())
      await button("Close").click()
      return text
    }
    const paste = async (text) => {
      const box = page.getByLabel("Paste the whole message here")
      if (!(await box.isVisible())) await page.getByText("Open something a friend sent").click()
      await box.fill(text)
      await button("Open it").click()
      await saved()
    }
    const live = async (day) => {
      await at(day)
      await page.reload()
      await go("Today")
      await button("Get out of bed").click()
      await saved()
    }
    const fits = async (where) => check(`${where} fits the screen`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    return { page, button, go, at, board, sees, saved, message, paste, live, fits, errors, outside }
  }
  const shot = async (p, name) => {
    if (!SHOTS) return
    await p.page.waitForTimeout(SHIP ? 1500 : 300)
    await p.page.screenshot({ path: `${SHOTS}/${MODE}-${name}.png` })
  }

  const [a, b] = await Promise.all([person(9, plain), person(10, browser)])
  await Promise.all([a.at(0), b.at(0)])
  await a.page.goto(BASE)
  await a.board()
  await lookRoundMyVoyage(a.page)
  await a.button("Straight to my day").click()

  await a.go("Friends")
  await a.fits("an empty Friends page")
  await a.page.getByLabel("Your friend’s name").fill("Ben")
  await a.page.getByLabel("What do they call you?").fill("Anna")
  await a.button("Make an invitation").click()
  await shot(a, "1-invitation")
  const hello = await a.message()
  const link = /https?:\S+/.exec(hello)[0]

  // Somebody who has never opened the app presses the link.
  await b.page.goto(link)
  check("the link says something is waiting", await b.sees("Something from a friend is waiting for you aboard."))
  check("and leaves the address bar", !(await b.page.evaluate(() => location.href)).includes("RVN1"))
  await b.board()
  await lookRoundMyVoyage(b.page)
  await b.button("Straight to my day").click()
  check("it opens after Bob’s welcome", await b.sees("Anna would like to be your buddy"))
  await b.button("Add Anna as a buddy").click()
  await b.button("Say hello back").click()
  await b.page.getByLabel("What does Anna call you?").fill("Ben")
  await b.button("That’s me").click()

  await b.button("Thank you").click()
  await b.button(/^Thank you for being there/).click()
  await b.fits("writing a note")
  await b.page.getByRole("heading", { name: "What would you like to send?" }).scrollIntoViewIfNeeded()
  await shot(b, "2-write")
  await b.button("Wrap it up").click()
  const thanks = await b.message()
  check("the message doesn’t give the note away", !/being there/.test(thanks))

  await a.paste(thanks)
  check("the note arrives", (await a.sees("A note from Ben")) && (await a.sees(/Thank you for being there/)))
  await a.fits("a note")
  await shot(a, "3-note")
  await a.button("Close").click()

  await a.button(/^Ben/).click()
  await a.button("Ask for something").click()
  await a.button("Some strength").click()
  await a.button("Wrap it up").click()
  const ask = await a.message()
  check("an ask can be read without the app", ask.startsWith("Anna has something hard to get through"))
  // The same tab, already open.
  await b.page.evaluate((h) => (location.hash = h), /#\S+/.exec(ask)[0])
  check("a link opens in a tab that is already aboard", await b.sees("A message from Anna"))
  await b.button("Send something back").click()
  check("with the right kind of note ready", (await b.button("Strength").getAttribute("aria-pressed")) === "true")
  await shot(b, "4-answer")

  await a.button("Voyage together").click()
  await a.fits("choosing a voyage")
  await shot(a, "5-voyage")
  await a.button("Ask Ben to come").click()
  await b.saved()
  const sail = await a.message()
  await b.paste(sail)
  await b.button("Come along").click()
  await a.paste(await b.message())
  check("both ships are out", await a.sees("Ben is coming"))
  for (const day of [0, 1, 3, 4, 6]) await Promise.all([a.live(day), b.live(day)])
  check("Today shows how it’s going", await a.sees("Your days are done."))
  await shot(a, "6-today")
  await b.go("Friends")
  await b.button(/^Anna/).click()
  await b.button("Voyage together").click()
  await b.button("Tell Anna you’ve done your half").click()
  const home = await b.message()
  await a.go("Friends")
  await a.paste(home)
  await a.button(/^Ben/).click()
  await a.button("Voyage together").click()
  await a.button("Bring it home, and tell them").click()
  check("the second one home has the prize at once", await a.sees("One of two mugs"))
  await shot(a, "7-prize")
  await b.paste(await a.message())
  check("and the first one has the other when the word arrives", await b.sees(/It’s in your cabin now/))

  // A present: two of Bob's journeys pay for it.
  for (const d of [7, 8]) {
    await a.at(d)
    await a.page.reload()
    await a.go("Today")
    for (const g of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen"]) {
      await a.button(g).waitFor()
      for (let i = 0; i < 5 && (await a.button(g).count()); i++) {
        await a.button(g).click()
        await a.page.waitForTimeout(800)
      }
    }
    await a.button("Off you go, Bob").click()
    await a.saved()
    await a.page.clock.setFixedTime(new Date(2026, 11, 28 + d, 12))
    await a.page.reload()
    await a.go("Today")
    await a.button("Tell me").click()
    await a.saved()
  }
  await a.go("Friends")
  await a.button(/^Ben/).click()
  await a.button("Give a present").click()
  await a.page.getByLabel("Something for Ben’s cabin").selectOption("lantern")
  await a.page.getByLabel(/A note to go with it/).fill("For your windowsill.")
  await a.fits("a present")
  await shot(a, "8-present")
  await a.button("Wrap it for 10 dubbloons").click()
  await b.paste(await a.message())
  check("a present arrives with its note", (await b.sees("A red lantern")) && (await b.sees("For your windowsill.")))
  await shot(b, "9-present-arrives")
  await b.go("Stars")
  await b.page.getByText(/^What you’ve got \(2\)/).click()
  check("and says who it’s from", await b.sees("A present from Anna"))
  await b.page.reload()
  await b.go("Friends")
  check("everything is still there after a reload", await b.sees("Your buddies"))
  await b.button(/^Anna/).click()
  await b.page.getByText(/^Between you and Anna/).click()
  await b.fits("what’s been said")
  await shot(b, "10-between-you")
  if (SHIP) {
    await b.go("Today")
    await b.page.evaluate(() => document.activeElement?.blur())
    await shot(b, "11-cabin")
  }
  for (const [who, p] of [["Anna", a], ["Ben", b]]) check(`${who}’s app contacted nobody and had no errors ${[...p.outside, ...p.errors].join(" ")}`, !p.outside.length && !p.errors.length)
  await Promise.all([browser.close(), plain.close()])
  console.log(failed ? `${failed} failed` : "All passed")
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
