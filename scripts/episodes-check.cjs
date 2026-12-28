/**
 * Browser check for episode quests and quizzes, against `npx vite preview --port 4173`.
 * Usage: node scripts/episodes-check.cjs [base] [screenshot folder]
 * Every size runs at once: phone, desktop, and a small phone with 200% text.
 */
const { chromium } = require("playwright")
const { lookRoundMyVoyage, turnPage, unfold } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
let failed = 0
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? ` · ${detail}` : ""}`)
  if (!ok) failed++
}
async function run(browser, [label, width, height, text]) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1 })
  await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errors = []
  const outside = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
  const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
  const shot = async (name) => SHOTS && (await page.waitForTimeout(500), await page.screenshot({ path: `${SHOTS}/${label}-${name}.png` }))
  const larger = () => text && page.addStyleTag({ content: `html{font-size:${text}%}` })
  await page.goto(BASE)
  await button("Step aboard").click()
  await button("Go straight in").click()
  await lookRoundMyVoyage(page)
  await button("Straight to my day").click()
  await larger()
  await turnPage(page, "Crew")
  await unfold(page, "Something to watch")
  await button("Quest and quiz: Sucked into the Feed").evaluate((e) => e.scrollIntoView({ block: "center" }))
  await shot("shelves")
  await button("Quest and quiz: Nothing To Trade With").click()
  check(`${label}: the shelf leads to the episode's quest and quiz`, await page.getByRole("heading", { name: "Nothing To Trade With" }).evaluate((h) => h === document.activeElement))
  await page.waitForTimeout(700)
  await shot("quest")
  await button("Add “Offer somebody a swap” to my list").click()
  await page.getByText("It’s on your list, on Today.").waitFor()
  await button("A week, once Bob’s found it").count().then((n) => check(`${label}: one question at a time`, n === 0))
  await button("You need a bigger fish").click()
  await page.getByText("Not that one. Have another go.").waitFor()
  await button("Nobody wants what the other one’s got").click()
  await page.getByText("The real bit.").waitFor()
  await page.locator(".raven-quiz__ask").evaluate((e) => e.scrollIntoView({ block: "start" }))
  await shot("quiz")
  await button("Next question").click()
  await button("Years and years").click()
  await button("Next question").click()
  await button("Queue up in order of size, and all swap").click()
  await button("Take my ticket stub").click()
  await page.getByText(/Your ticket stubs \(1 of/).click()
  await page.locator(".raven-stubs").evaluate((e) => e.scrollIntoView({ block: "end" }))
  await shot("stub")
  check(`${label}: no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const small = await page.locator(".raven-after button, .raven-after select, .raven-after summary, .raven-creators__after").evaluateAll((b) => b.filter((x) => x.getBoundingClientRect().height < 43.5).map((x) => x.textContent))
  check(`${label}: everything to press is big enough`, !small.length, small.join(", "))
  await page.waitForTimeout(700)
  await page.reload()
  if (await button("Step aboard").count()) await button("Step aboard").click()
  await turnPage(page, "Crew")
  await unfold(page, "Something to watch")
  check(`${label}: the stub is still there after closing the app`, (await page.getByText(/Your ticket stubs \(1 of/).count()) === 1)
  await turnPage(page, "Today")
  await button("Whole list").click()
  check(`${label}: the quest is on Today's list`, (await page.getByText("Offer somebody a swap").count()) > 0)
  check(`${label}: nothing left the device`, !outside.length, outside[0])
  check(`${label}: no page errors`, !errors.length, errors[0])
  await ctx.close()
}
;(async () => {
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  await Promise.all([["phone", 390, 844], ["desktop", 1280, 900], ["large-text", 360, 740, 200]].map((s) => run(browser, s).catch((e) => check(`${s[0]}: finished`, false, e.message.split("\n").slice(0, 3).join(" ")))))
  await browser.close()
  process.exit(failed ? 1 : 0)
})()
