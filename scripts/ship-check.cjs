/**
 * Browser check for the self-care app's 3D ship, against `npx vite preview --port 4173`.
 * Arrives, meets Bob, walks through the doors, earns a treasure and Ember, and leaves and comes back.
 * Usage: node scripts/ship-check.cjs [base] [screenshot folder] [desktop|phone]
 */
const { chromium } = require("playwright")
const { lookRoundMyVoyage, turnPage, unfold } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const PHONE = process.argv[4] === "phone"
const size = PHONE ? { width: 390, height: 844 } : { width: 1280, height: 800 }
const GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${PHONE ? "phone" : "desktop"}: ${name}`)
  if (!ok) failed++
}
;(async () => {
  const browser = await chromium.launch({ args: GL })
  const ctx = await browser.newContext({ viewport: size, hasTouch: PHONE })
  // Already said they are 18 or over; scripts/paths-check.cjs covers the question.
  await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
  const page = await ctx.newPage()
  const errors = []
  const outside = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
  const button = (name) => page.getByRole("button", { name, exact: true })
  const go = (name) => turnPage(page, name)
  const title = (name) => page.getByRole("region", { name: "Aboard The Raven" }).locator("strong", { hasText: name }).first().waitFor({ timeout: 5000 }).then(() => true, () => false)
  const shot = async (name) => {
    if (!SHOTS) return
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `${SHOTS}/${PHONE ? "phone" : "desktop"}-${name}.png` })
  }
  const live = async (n) => {
    await page.clock.setFixedTime(new Date(2026, 11, 24 + n, 9))
    await page.reload()
    await button("Get out of bed").waitFor()
    for (const g of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen"]) {
      // A slow renderer can bunch two presses inside the app's double-tap guard, so press again if one was ignored.
      for (let i = 0; i < 5 && (await button(g).count()); i++) {
        await button(g).click()
        await page.waitForTimeout(900)
      }
    }
  }

  await page.clock.setFixedTime(new Date(2026, 11, 24, 9))
  await page.goto(`${BASE}/`)
  await button("Step aboard").waitFor()
  await shot("1-arrival")
  const canWalk = await page.getByText("Walk up to the beacon on the dock").waitFor({ timeout: 15000 }).then(() => true, () => false)
  check("The Raven hovers over the dock, with the beacon to walk to", canWalk)
  // Hold W: a slow software renderer takes a while to cover the meadow.
  await page.keyboard.down("w")
  const boards = page.getByRole("button", { name: /Board The Raven/ })
  await page.waitForTimeout(3000)
  await page.keyboard.down("a")
  await page.waitForTimeout(700)
  await page.keyboard.up("a")
  await boards.waitFor({ timeout: 40000 })
  await page.keyboard.up("w")
  await shot("1b-beacon")
  await page.keyboard.press("e")
  check("the portal opens", await page.getByText("Stepping through…").isVisible())
  await button("Hello, Bob").waitFor({ timeout: 15000 })
  check("and leads to your own cabin, in 3D", (await title("Your cabin")) && (await page.locator(".raven-ship canvas").count()) === 1)
  const bob = (test) => page.waitForFunction(test, null, { timeout: 40000 }).then(() => true, () => false)
  check("Bob gets up, comes over and sits facing you", await bob(() => window.__ravenBob?.phase === "greet" && window.__ravenBob.toYou > 0.98))
  await shot("2-cabin-bob")
  await lookRoundMyVoyage(page)
  await button("Straight to my day").click()
  check("the first task is ready", await button("Get out of bed").isVisible())
  // Walk the cabin with the pad, then back with the keys.
  const z = () => page.evaluate(() => window.__ravenCameraZ)
  const reaches = (test) => page.waitForFunction(test, null, { timeout: 20000 }).then(() => true, () => false)
  const start = await z()
  const forward = await button("Move up").boundingBox()
  await page.mouse.move(forward.x + 25, forward.y + 25)
  await page.mouse.down()
  check("the pad walks you around the cabin", start > 5 && (await reaches(() => window.__ravenCameraZ < 2.5)))
  await page.mouse.up()
  await shot("2b-cabin-walked")
  await page.evaluate(() => document.activeElement?.blur())
  await page.keyboard.down("s")
  check("so do the keys", await reaches(() => window.__ravenCameraZ > 4))
  await page.keyboard.up("s")

  await button("Go to the control room").click()
  check("the control room door is open on the first visit", await title("The control room"))
  await shot("3-control-room")
  await unfold(page, "Around the ship")
  await button("Look at the chest marked SAFE").click()
  check("Botty says why the chest is locked, and what to do", (await page.getByText("ONE BRASS KEY OPENS IT").count()) > 0 && (await page.getByText("After a few finished goals").count()) > 0)
  await button("Back to cabin").click()
  await button("Go through the hatch to the galley").click()
  check("so is the galley door", await title("The galley"))
  await shot("4-galley")
  await button("Back to cabin").click()

  await go("Crew")
  check("ten crew, each with a picture", (await page.locator(".raven-crew img").count()) === 10)
  await shot("5-crew")
  await go("Care")
  await page.getByLabel("Your page").fill("half a page")
  await page.keyboard.press("Escape")
  check("Escape while writing doesn't leave the ship", await page.getByLabel("Your page").isVisible())
  await button("Leave the ship").click()
  check("leaving goes back outside", await button("Step aboard").isVisible())
  await button("Step aboard").click()
  await button("Go straight in").click()
  check("a half-written page is still there", (await page.getByLabel("Your page").inputValue()) === "half a page")

  // Two of Bob's adventures, then five days with the egg.
  for (const n of [0, 1]) {
    await live(n)
    await button("Off you go, Bob").click()
    await page.waitForTimeout(700)
    await page.clock.setFixedTime(new Date(2026, 11, 24 + n, 10))
    await page.reload()
    await button("Tell me").click()
    await page.waitForTimeout(700) // the save is written before the next reload
  }
  await shot("6-egg")
  for (const n of [2, 3, 4, 5]) await live(n)
  await button("Hello, Ember").click()
  await page.evaluate(() => document.querySelector("[data-raven-log]").scrollTo(0, 0))
  await shot("7-ember-and-treasures")
  await unfold(page, "Around the ship")
  await page.getByRole("button", { name: "Look at your treasure shelf" }).click()
  check("the shelf holds what the crew turned up", (await page.getByText(/Your treasure shelf: [1-9][0-9]* so far/).count()) > 0)
  await page.getByRole("button", { name: "Look at the cushion" }).click()
  check("Ember has a cushion", (await page.getByText("Ember has the good cushion").count()) > 0)

  await go("You")
  await button("3D ship on").click()
  await page.getByRole("heading", { name: "The Raven", level: 1 }).waitFor()
  check("the ship can be switched off", (await page.locator("canvas").count()) === 0)
  check("no sideways scroll", (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
  check("nothing talks to another server", outside.length === 0)
  check("no page errors", errors.length === 0)
  await browser.close()
  console.log(`\n${failed} failed`, errors, outside)
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
