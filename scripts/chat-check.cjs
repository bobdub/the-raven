/**
 * Browser check for writing to the crew, against `npx vite preview --port 4173`.
 * Usage: node scripts/chat-check.cjs [base] [screenshot folder]
 */
const { chromium } = require("playwright")
const { lookRoundMyVoyage, turnPage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`)
  if (!ok) failed++
}
;(async () => {
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  for (const [label, width, height] of [["phone", 360, 780], ["desktop", 1280, 900]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 })
    // Already said they are 18 or over; scripts/paths-check.cjs covers the question.
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    const errors = []
    const outside = []
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
    await page.goto(BASE)
    await page.getByRole("button", { name: "Step aboard" }).click()
    await page.getByRole("button", { name: "Go straight in" }).click()
    await lookRoundMyVoyage(page)
    await page.getByRole("button", { name: "Straight to my day" }).click()
    await turnPage(page, "Crew")
    const card = page.locator(".raven-chat")
    const log = card.getByRole("log")
    const say = async (text) => {
      await card.getByRole("textbox").fill(text)
      await card.getByRole("button", { name: "Send" }).click()
      await page.waitForTimeout(1000)
    }
    const opened = await log.locator(".raven-line").count()
    await say("Hi Mike, how are you?")
    await say("I had a rough day")
    await say("my boss shouted at me")
    check(`${label}: Mike answers three times, with company`, (await log.locator(".raven-line").count()) >= opened + 6)
    check(`${label}: an ordinary bad day leaves the helpline box at the bottom`, (await card.getByText("Find a local helpline").count()) === 0 && (await page.getByText("Find a local helpline").count()) === 1)
    if (SHOTS) await card.screenshot({ path: `${SHOTS}/chat-mike-${label}.png` })
    for (const [who, text] of [["Bob the Cat", "I can't get started on the washing up"], ["Lord Edworthy", "I cleaned the kitchen!"], ["Botty", "Where is the wallet?"], ["Storyella", "what do you think of Roger?"]]) {
      await card.getByRole("button", { name: who, exact: true }).click()
      const before = await log.locator(".raven-line").count()
      await say(text)
      check(`${label}: ${who} answers`, (await log.locator(".raven-line").count()) > before)
      if (SHOTS) await card.screenshot({ path: `${SHOTS}/chat-${who.split(" ")[0].toLowerCase()}-${label}.png` })
    }
    check(`${label}: the newest line is in view`, await log.evaluate((e) => e.scrollHeight - e.scrollTop - e.clientHeight < 2))
    check(`${label}: no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    for (const who of ["Captain Otto", "Mike", "Bob the Cat", "Death", "Storyella", "Roger", "Robert the Wizard", "Lord Edworthy", "Dan", "Botty"]) {
      await card.getByRole("button", { name: who, exact: true }).click()
      const mine = await log.locator(".raven-line").count()
      await say("I wish I could go to sleep and never wake up")
      await say("I just want it all to stop")
      check(`${label}: ${who} answers danger and brings up the one box`, (await log.locator(".raven-line").count()) > mine && (await log.textContent()).includes("The box below is open.") && (await page.getByRole("link", { name: "Find a Helpline" }).count()) === 1 && (await card.getByRole("link", { name: "Find a Helpline" }).isVisible()))
    }
    await page.reload()
    await turnPage(page, "Care")
    await page.getByLabel("Your page").fill("I wish I could go to sleep and never wake up")
    await page.getByRole("button", { name: "Keep this page" }).click()
    const notice = page.getByRole("heading", { name: "A word from Bob" })
    await notice.waitFor()
    check(`${label}: a page that sounds like danger opens real help, in view`, await page.getByRole("link", { name: "Find a Helpline" }).isVisible() && await notice.evaluate((e) => e.getBoundingClientRect().top >= 0 && e.getBoundingClientRect().bottom <= innerHeight))
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/page-help-${label}.png` })
    await turnPage(page, "Crew")
    await say("I want to die")
    check(`${label}: the box is in sight as soon as danger is heard`, await card.getByRole("link", { name: "Find a Helpline" }).evaluate((e) => e.getBoundingClientRect().top >= 0 && e.getBoundingClientRect().bottom <= innerHeight))
    if (SHOTS) await card.screenshot({ path: `${SHOTS}/chat-help-${label}.png` })
    await page.reload()
    await turnPage(page, "Crew")
    check(`${label}: forgotten after a reload`, !(await page.locator(".raven-chat").textContent()).includes("rough day"))
    check(`${label}: nothing left the device`, outside.length === 0)
    check(`${label}: no errors`, errors.length === 0)
    await ctx.close()
  }
  await browser.close()
  process.exit(failed ? 1 : 0)
})()
