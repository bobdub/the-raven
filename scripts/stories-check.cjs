/**
 * Browser check for stories by fans, against `npx vite preview --port 4173`: read the example, write one,
 * send it as far as GitHub's address without going there, and open it as somebody else would.
 * Usage: node scripts/stories-check.cjs [base] [screenshot folder] [phone|large|desktop]
 */
const { chromium } = require("playwright")
const { turnPage, unfold } = require("./pages.cjs")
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
  const ctx = await browser.newContext({ viewport: MODE === "desktop" ? { width: 1280, height: 800 } : { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, permissions: ["clipboard-read", "clipboard-write"] })
  await ctx.addInitScript((large) => {
    localStorage.setItem("raven.adult", "yes")
    if (large) addEventListener("DOMContentLoaded", () => (document.documentElement.style.fontSize = "200%"))
  }, MODE === "large")
  const page = await ctx.newPage()
  page.setDefaultTimeout(8000)
  const errors = []
  const outside = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("request", (r) => !r.url().startsWith(new URL(BASE).origin) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
  const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
  const sees = (text) => page.getByText(text).first().waitFor().then(() => true, () => false)
  const look = async (name) => {
    check(`${name} fits the screen`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    const small = await page.locator(".raven-stories button:visible, .raven-stories a.raven-stories__desk, .raven-stories select, .raven-stories textarea, .raven-stories label.raven-stories__tick").evaluateAll((all) => all.filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent))
    check(`${name} is easy to press ${small.join(", ")}`, !small.length)
    if (!SHOTS) return
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${SHOTS}/${MODE}-${name.replace(/ /g, "-")}.png` })
  }
  const stories = async () => {
    await turnPage(page, "Crew")
    await unfold(page, "Stories by fans, and yours")
  }

  await page.goto(BASE)
  await button("Step aboard").click()
  await button("Go straight in").click({ timeout: 2500 }).catch(() => {})
  await button("Straight to my day").click()
  await stories()
  await page.locator("#raven-stories").scrollIntoViewIfNeeded()
  await look("the shelf")
  await button(/^The Extra Door/).click()
  await button("Knock on it").click()
  await look("reading")
  await button("Carry on").click()
  await button("Carry on").click()
  check("the example has an end", await sees("The end."))
  await button("Back to the stories").click()

  await button("Start a new story").click()
  await page.getByLabel("Title").fill("The Kettle’s Day Off")
  await page.getByLabel(/^What it’s about/).fill("Tea is delayed.")
  await page.getByLabel("Where are they?").fill("The galley")
  await page.getByLabel("Line 1: who").selectOption("Roger")
  await page.getByLabel("Line 1: what Roger says").fill("The kettle has asked for the afternoon off.")
  await button("Add a line").click()
  await page.getByLabel("Line 2: who").selectOption("Bob")
  await page.getByLabel("Line 2: what Bob says").fill("Who’s going to boil it?")
  await look("writing")
  await button("Give the reader a choice").click()
  await page.getByLabel("First button", { exact: true }).fill("Wave it off")
  await page.getByLabel(/^After the first button: what/).fill("It has a very small suitcase.")
  await page.getByLabel("Second button", { exact: true }).fill("Offer it tea")
  await page.getByLabel(/^After the second button: what/).fill("There is a silence.")
  await look("a choice")
  // Closed straight after typing: the draft must still be there.
  await page.waitForTimeout(1200)
  await page.reload()
  await stories()
  await button(/^The Kettle’s Day Off/).click()
  check("a draft is still there after a reload", (await page.getByLabel("Second button", { exact: true }).inputValue()) === "Offer it tea")
  await button("Send it to bobdub").click()
  await page.getByLabel(/^The name to show with it/).fill("Anna")
  for (const box of await page.getByRole("checkbox").all()) await box.check()
  await look("sending")
  const link = page.getByRole("link", { name: "Open GitHub with my story" })
  const href = new URL(await link.getAttribute("href"))
  check("GitHub's page is the one for stories, with the story in it", href.origin === "https://github.com" && href.searchParams.get("template") === "crew-story.yml" && href.searchParams.get("story").includes("The Kettle’s Day Off"))
  check("the address holds no email", !/@/.test(decodeURIComponent(href.href)))
  const [file] = await Promise.all([page.waitForEvent("download"), button("Save it as a file").click()])
  check("it saves as a file with its own name", file.suggestedFilename() === "raven-story-the-kettle-s-day-off.txt")
  await button("Copy it").click()
  await sees("Copied. Paste it wherever you talk to bobdub.")
  const words = await page.evaluate(() => navigator.clipboard.readText())
  await button("Back to writing").click()
  await button("Leave it for now").click()
  await page.getByText("Read a story somebody sent you").click()
  await page.getByLabel("Paste the whole story here").fill(`Hi bobdub!\n\n${words}\n\nAnna`)
  await button("Read it").click()
  check("bobdub can open what was sent", (await sees(/By Anna/)) && (await sees("Who’s going to boil it?")))
  await look("opened by bobdub")
  await button("Back to the stories").click()
  await page.getByText("Read a story somebody sent you").click()
  await page.getByLabel("Or open the file they sent").setInputFiles(await file.path())
  check("and the file too", await sees(/By Anna/))
  check(`nobody was contacted and nothing went wrong ${[...outside, ...errors].join(" ")}`, !outside.length && !errors.length)
  await browser.close()
  console.log(failed ? `${failed} failed` : "All passed")
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
