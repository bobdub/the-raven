/**
 * Browser check for friend codes and likes, against `npx vite preview --port 4173`: two people in two
 * separate browsers connect with eight digits, one shows an achievement and the other likes it.
 * The app itself must contact nobody.
 * Usage: node scripts/friend-codes-check.cjs [base] [screenshot folder] [phone|large|desktop]
 */
const { chromium } = require("playwright")
const { lookRoundMyVoyage, turnPage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173/"
const SHOTS = process.argv[3]
const MODE = process.argv[4] || "phone"
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${MODE}: ${name}`)
  if (!ok) failed++
}
;(async () => {
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const person = async () => {
    const ctx = await browser.newContext({ viewport: MODE === "desktop" ? { width: 1280, height: 800 } : { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, permissions: ["clipboard-read", "clipboard-write"] })
    await ctx.addInitScript((large) => {
      localStorage.setItem("raven.adult", "yes")
      if (large) addEventListener("DOMContentLoaded", () => (document.documentElement.style.fontSize = "200%"))
    }, MODE === "large")
    const page = await ctx.newPage()
    page.setDefaultTimeout(8000)
    const bad = []
    page.on("pageerror", (e) => bad.push(e.message))
    page.on("request", (r) => !r.url().startsWith(new URL(BASE).origin) && !/^(data|blob):/.test(r.url()) && bad.push(r.url()))
    const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
    const at = (day) => page.clock.setFixedTime(new Date(2026, 11, 28 + day, 9))
    const sees = (text) => page.getByText(text).first().waitFor().then(() => true, () => false)
    const saved = () => page.waitForTimeout(500)
    const copied = async (name) => {
      await button(name).click()
      await page.getByText("Copied.").first().waitFor()
      return page.evaluate(() => navigator.clipboard.readText())
    }
    const paste = async (text) => {
      const box = page.getByLabel("Paste the whole message here")
      if (!(await box.isVisible())) await page.getByText("Open something a friend sent").click()
      await box.fill(text)
      await button("Open it").click()
      await saved()
    }
    const fits = async (where) => check(`${where} fits the screen`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    const shot = async (name, near) => {
      if (near) await near.scrollIntoViewIfNeeded()
      if (SHOTS) await page.waitForTimeout(300).then(() => page.screenshot({ path: `${SHOTS}/${MODE}-${name}.png` }))
    }
    await at(0)
    await page.goto(BASE)
    await button("Step aboard").click()
    await button("Go straight in").click({ timeout: 2500 }).catch(() => {})
    await lookRoundMyVoyage(page)
    await button("Straight to my day").click()
    return { page, button, at, sees, saved, copied, paste, fits, shot, bad, go: (name) => turnPage(page, name) }
  }
  const [a, b] = await Promise.all([person(), person()])

  // Anna needs something to show: a treasure turns up after a couple of days.
  for (const day of [0, 1, 2, 3]) {
    await a.at(day)
    await a.page.reload()
    await a.go("Today")
    await a.button("Get out of bed").click()
    await a.saved()
  }
  await b.at(3)

  await b.go("You")
  await b.button("Get my friend code").click()
  await b.fits("the You page")
  await b.shot("1-my-code", b.page.getByRole("heading", { name: "Your friend code" }))
  const code = await b.copied("Copy my code")
  check("the message holds eight digits and no parcel", /\d{4} \d{4}/.test(code) && !/RVN1/.test(code))

  await a.go("Friends")
  await a.paste(code)
  check("a pasted code is filled in", /^\d{4} \d{4}$/.test(await a.page.getByLabel("Your friend’s code").inputValue()))
  await a.page.getByLabel("Who is it?").fill("Ben")
  await a.page.getByLabel("Your name, as they know you").fill("Anna")
  await a.fits("adding by code")
  await a.shot("2-add-by-code", a.page.getByLabel("Your friend’s code"))
  await a.button("Add them").click()
  await a.button("Show an achievement").click()
  await a.page.getByRole("checkbox").first().check()
  await a.fits("choosing what to show")
  await a.shot("3-choose", a.page.getByRole("checkbox").first())
  await a.button("Wrap it up").click()
  const shown = await a.copied("Copy the message")
  await a.saved()

  await b.go("Friends")
  await b.paste(shown)
  await b.button("Add Anna as a buddy").click()
  await b.page.getByRole("button", { name: /^Like / }).first().click()
  await b.fits("something to like")
  await b.shot("4-like", b.page.getByRole("button", { name: /^Like / }).first())
  await b.page.getByLabel("What does Anna call you?").first().fill("Ben")
  await b.button("That’s me").first().click()
  await b.button("Wrap your like for Anna").first().click()
  check("the like waits to be sent", await b.sees("Your like is ready"))
  check("and is marked as liked", await b.sees("You liked this"))
  const like = await b.copied("Copy the message")
  await b.saved()

  await a.paste(like)
  check("the like arrives", (await a.sees(/liked what you showed them/)) && (await a.sees("Your friends liked these")))
  await a.fits("a like")
  await a.shot("5-liked")
  await a.page.reload()
  await a.go("Friends")
  check("and is still there after a reload", await a.sees("Your friends liked these"))
  for (const [who, p] of [["Anna", a], ["Ben", b]]) check(`${who}’s app contacted nobody and had no errors ${p.bad.join(" ")}`, !p.bad.length)
  await browser.close()
  console.log(failed ? `${failed} failed` : "All passed")
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
