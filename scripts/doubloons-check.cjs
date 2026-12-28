/**
 * Browser check for dubbloons, against `npx vite preview --port 4173`: Bob brings some home,
 * a thing is bought, the crew and a friend are given some, and the cabin shows it.
 * Usage: node scripts/doubloons-check.cjs [base] [screenshot folder] [phone|ship]
 * `phone` is the pages alone; `ship` draws the 3D cabin on a desktop.
 */
const { chromium } = require("playwright")
const { lookRoundMyVoyage, turnPage, unfold } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const SHIP = process.argv[4] === "ship"
const GL = SHIP ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : ["--disable-gpu", "--disable-3d-apis"]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${SHIP ? "ship" : "phone"}: ${name}`)
  if (!ok) failed++
}
;(async () => {
  const browser = await chromium.launch({ args: GL })
  const open = async () => {
    const ctx = await browser.newContext({ viewport: SHIP ? { width: 1280, height: 800 } : { width: 390, height: 844 }, permissions: ["clipboard-read", "clipboard-write"] })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    const errors = []
    const outside = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
    const button = (name) => page.getByRole("button", { name, exact: true })
    const go = (name) => turnPage(page, name)
    const chest = page.getByRole("region", { name: "Your sea chest" })
    const holds = (n) => chest.getByText(n, { exact: true }).waitFor({ timeout: 5000 }).then(() => true, () => false)
    const at = (day, hour) => page.clock.setFixedTime(new Date(2026, 11, 24 + day, hour))
    const come = async () => {
      if (SHIP) {
        await button("Step aboard").click()
        await button("Go straight in").click()
        await lookRoundMyVoyage(page)
        await button("Straight to my day").click()
      } else {
        await button("Step aboard").click()
        await page.waitForTimeout(2500)
        await lookRoundMyVoyage(page)
        await button("Straight to my day").click()
      }
      await page.waitForTimeout(700) // the save is written before the next reload
    }
    const journey = async (n) => {
      await at(n, 9)
      await page.reload()
      for (const g of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen"]) {
        for (let i = 0; i < 5 && ((i === 0 && (await button(g).waitFor(), true)) || (await button(g).count())); i++) {
          await button(g).click()
          await page.waitForTimeout(900)
        }
      }
      await button("Off you go, Bob").click()
      await page.waitForTimeout(700)
      await at(n, 10)
      await page.reload()
      await button("Tell me").click()
      await page.waitForTimeout(700) // the save is written before the next reload
    }
    return { page, button, go, chest, holds, at, come, journey, errors, outside }
  }
  const shot = async (page, name, sel) => {
    if (!SHOTS) return
    if (sel) await page.evaluate((s) => document.querySelector(s).scrollIntoView(), sel)
    await page.waitForTimeout(SHIP ? 2500 : 400)
    await page.screenshot({ path: `${SHOTS}/${SHIP ? "ship" : "phone"}-${name}.png` })
  }

  const a = await open()
  await a.at(0, 9)
  await a.page.goto(`${BASE}/`)
  await a.come()
  await a.go("Stars")
  check("no sea chest before the first journey", (await a.chest.count()) === 0)
  for (const n of [0, 1, 2]) {
    await a.go("Today")
    await a.journey(n)
    if (n === 0) check("Bob’s story ends with dubbloons", await a.page.getByText("5 dubbloons fall out").isVisible())
  }
  await a.go("Stars")
  check("three journeys, Pirate Bay among them, bring 20", await a.holds("20 dubbloons"))
  await a.chest.getByText("Things for your cabin").click()
  await a.button("Buy a pirate flag for 10 dubbloons").click()
  check("a flag is bought", (await a.holds("10 dubbloons")) && (await a.chest.getByText("A pirate flag is in your cabin now.").isVisible()))
  check("what costs too much has no button", (await a.button("Buy the captain’s other chair for 40 dubbloons").count()) === 0)
  await shot(a.page, "1-shop", "#raven-doubloons")

  if (SHIP) {
    await a.go("Today")
    await unfold(a.page, "Around the ship")
    await a.page.getByRole("button", { name: "Look in the sea chest" }).click()
    check("the sea chest in the cabin holds the same", (await a.page.getByText(/Your sea chest\. There are 10 dubbloons in it\. Beside it: a pirate flag/).count()) > 0)
    await a.page.evaluate(() => document.activeElement?.blur())
    await shot(a.page, "2-cabin")
  } else {
    await a.chest.getByText("Give some away").click()
    await a.chest.getByRole("button", { name: /^Mike/ }).click()
    await a.button("Give Mike 5").click()
    check("Mike has something to say", (await a.holds("5 dubbloons")) && (await a.chest.getByText(/Dude\. For me\?/).isVisible()))
    await shot(a.page, "2-give-crew", ".raven-doubloons__code, #raven-doubloons ~ details:last-of-type")
    await a.button("Wrap 5 for a friend").click()
    check("wrapping for a friend empties the chest", await a.holds("0 dubbloons"))
    await a.button("Copy a message with it").click()
    await a.chest.getByText("Copied.").waitFor()
    const message = await a.page.evaluate(() => navigator.clipboard.readText())
    await a.chest.getByLabel("A code from a friend").fill(message)
    await a.button("Open it").click()
    check("your own code isn’t yours to open", await a.chest.getByText("That’s one you wrapped.").isVisible())
    await shot(a.page, "3-give-friend", ".raven-doubloons__code")
    check("no sideways scroll", (await a.page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
    await a.page.evaluate(() => (document.documentElement.style.fontSize = "200%"))
    const wide = await a.page.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 5).map((e) => `${e.tagName}.${e.className}`))
    if (wide.length) console.log(wide)
    check("no sideways scroll at 200% text", (await a.page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
    await a.page.reload()
    await a.go("Stars")
    check("it is all still there after a reload", await a.holds("0 dubbloons"))

    const b = await open()
    await b.at(0, 9)
    await b.page.goto(`${BASE}/`)
    await b.come()
    await b.journey(0)
    await b.go("Stars")
    await b.chest.getByText("Give some away").click()
    await b.chest.getByLabel("A code from a friend").fill(message)
    await b.button("Open it").click()
    check("a friend’s app opens it", await b.holds("10 dubbloons"))
    await b.chest.getByLabel("A code from a friend").fill(message)
    await b.button("Open it").click()
    check("once", (await b.holds("10 dubbloons")) && (await b.chest.getByText("already opened").isVisible()))
    check("no errors for the friend", b.errors.length === 0)
  }
  check("no page errors", a.errors.length === 0)
  check("nothing sent outside the app", a.outside.length === 0)
  if (a.errors.length) console.log(a.errors)
  if (a.outside.length) console.log([...new Set(a.outside)])
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
