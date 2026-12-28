/**
 * Browser check for the pictures of Bob's places, what Dan, Robert and Otto let you
 * hold, the crew in their rooms, and the things to press aboard. Against `npx vite preview --port 4173`.
 * Usage: node scripts/hands-check.cjs [base] [screenshot folder] [phone|ship]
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
  const browser = await chromium.launch({ args: [...GL, "--autoplay-policy=user-gesture-required"] })
  const ctx = await browser.newContext({ viewport: SHIP ? { width: 1280, height: 800 } : { width: 390, height: 844 } })
  await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
  const page = await ctx.newPage()
  const errors = []
  const outside = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
  const button = (name) => page.getByRole("button", { name, exact: true })
  const seen = (l) => l.first().waitFor({ timeout: 5000 }).then(() => true, () => false)
  const go = (name) => turnPage(page, name)
  const noScroll = async (name) => check(`${name}: no sideways scroll`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
  const shot = async (name, l) => {
    if (!SHOTS) return
    if (l) await l.evaluate((e) => e.scrollIntoView({ block: "center" }))
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${SHOTS}/${SHIP ? "ship" : "phone"}-${name}.png` })
  }
  const at = (day, hour) => page.clock.setFixedTime(new Date(2026, 11, 24 + day, hour))
  if (!SHIP) await at(0, 9)
  await page.goto(`${BASE}/`)
  await button("Step aboard").click()

  if (SHIP) {
    await button("Go straight in").click()
    await lookRoundMyVoyage(page)
    await button("Straight to my day").click()
    await page.waitForTimeout(3500)
    await page.mouse.click(472, 389)
    check("the cabin speaker reaches Roger", await seen(page.getByText(/That was also me/)))
    await button("Take the teleporter to the tavern").click()
    await page.waitForTimeout(5000)
    await shot("1-storyella")
    await page.waitForTimeout(2500)
    await shot("2-storyella")
    await page.mouse.click(240, 430)
    check("pressing Otto starts a talk with him", await seen(page.getByRole("heading", { name: /Captain Otto/ })))
    await shot("2-otto")
    await page.mouse.click(612, 455)
    check("pressing Dan starts a talk with him", await seen(page.getByRole("heading", { name: "Talking with Dan" })))
    await page.mouse.click(751, 350)
    check("pressing Roger starts a talk with him", await seen(page.getByRole("heading", { name: "Talking with Roger" })))
    await button("Go to the control room").click()
    await page.waitForTimeout(4000)
    await page.mouse.click(402, 430)
    check("pressing Mike starts a talk with him", await seen(page.getByRole("heading", { name: "Talking with Mike" })))
    await page.mouse.click(530, 440)
    check("pressing Robert starts a talk with him", await seen(page.getByRole("heading", { name: "Talking with Robert the Wizard" })))
    await shot("3-control-room")
    for (const [name, says] of [["dim", /dashboard dims/], ["star", /It is a star/], ["paw", /green paw appears/], ["tea", /cup of tea rises/]]) {
      await page.mouse.click(268, 470)
      check(`the button panel works (${name})`, await seen(page.getByText(says)))
      await page.waitForTimeout(3500)
      await shot(`3-${name}`)
    }
    await button("Go through the hatch to the galley").click()
    await page.waitForTimeout(3500)
    await page.mouse.click(695, 500)
    await page.waitForTimeout(1500)
    check("Death isn't in the galley uninvited", (await page.getByRole("heading", { name: "Tea with Death" }).count()) === 0)
    await page.mouse.click(345, 440)
    check("pressing Edworthy starts a talk with him", await seen(page.getByRole("heading", { name: "Talking with Lord Edworthy" })))
    await page.mouse.click(510, 370)
    check("the kettle answers", await seen(page.getByText(/I AM THE KETTLE NOW/)))
    await shot("4-kettle")
    await go("Crew")
    await button("Death").click()
    await page.getByRole("textbox", { name: "Write to Death" }).fill("Would you like some tea?")
    await button("Send").click()
    await go("Today")
    await page.waitForTimeout(3000)
    await page.mouse.click(695, 500)
    check("once you've talked to him he's there, with tea", await seen(page.getByRole("heading", { name: "Tea with Death" })))
    await shot("4-galley")
  } else {
    await page.waitForTimeout(2500)
    await lookRoundMyVoyage(page)
    await button("Straight to my day").click()
    for (const n of [0, 1, 2]) {
      await page.waitForTimeout(700)
      await at(n, 9)
      await page.reload()
      for (const g of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen"]) {
        await button(g).click()
        await page.waitForTimeout(900)
      }
      await button("Off you go, Bob").click()
      await page.waitForTimeout(700)
      await at(n, 10)
      await page.reload()
      await button("Tell me").click()
    }
    const picture = page.getByRole("img", { name: /Bob sitting on a small island at sunset/ })
    check("Bob's story from Pirate Bay has its picture", (await seen(picture)) && (await picture.first().evaluate((i) => i.decode().then(() => i.naturalWidth === 1280, () => false))))
    await shot("1-pirate-bay", picture.first())
    await noScroll("the story")

    await go("Crew")
    await button("Dan").click()
    await page.getByText("Hand Dan two things").click()
    await button("a moth").click()
    check("Dan waits for a second thing", await seen(page.getByText("You’re holding a moth. Pick one more.")))
    await shot("2-dan", button("a moth"))
    await button("the moon").click()
    check("he asks what they make", await seen(page.getByRole("log").getByText(/moth.*the moon/i).nth(1)))
    await button("Robert the Wizard").click()
    await button("Ask the orb for a puzzle").click()
    check("a puzzle can be given up", await seen(button("Give up")))
    await button("Captain Otto").click()
    await page.getByText("Have a go on his bass").click()
    for (const s of ["Lowest", "Second", "Third", "Highest"]) await button(`${s} string`).click()
    check("his bass plays, and he notices", await seen(page.getByText(/all four of them awake/)))
    await shot("3-bass", button("Second string"))
    await noScroll("the chat")
    await go("Today")
    await unfold(page, "Around the ship")
    await page.getByText("Press something aboard").click()
    await button("The plain button").click()
    check("Roger won't say which button does nothing", await seen(page.getByText(/That may be the one/)))
    await button("Your cabin").click()
    await button("Call the engines").click()
    check("the cabin speaker reaches Roger, twice", await seen(page.getByText(/That was also me/)))
    await shot("4-press", button("Call the engines"))
    await button("Open the creator shelves").click()
    const shelves = page.getByRole("group", { name: "Creators" })
    check("every creator shelf has its own sign", new Set(await shelves.locator("path").evaluateAll((p) => p.map((e) => e.getAttribute("d")))).size === (await shelves.getByRole("button").count()))
    await shot("4-shelves", shelves)
    await page.addStyleTag({ content: "html{font-size:200%}" })
    await noScroll("the chat at 200% text")
  }
  check("no page errors", !errors.length)
  check("nothing sent outside the app", !outside.length)
  if (errors.length) console.log(errors)
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
