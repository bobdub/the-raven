/*
 * The Raven · Voyage 2 browser checks (Playwright, Chromium).
 *
 *   npm run build && npx vite preview --port 4173
 *   node scripts/voyage2-check.cjs [baseUrl] [screenshotDir]
 *
 * Plays the tavern chapter from a fresh fictional member: the Voyage 1
 * morning, the course, Set off now, three crew jobs, walking in the tavern,
 * the floorboard, then the flower chapter. Exits non-zero if any check fails.
 */
const { chromium, devices } = require("playwright")

const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3] || null
const GL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
const results = []
const check = (name, ok, detail = "") => {
  results.push({ name, ok })
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` · ${detail}` : ""}`)
}
const seen = (locator) => locator.first().waitFor({ state: "visible", timeout: 5000 }).then(() => true, () => false)
const shot = async (page, name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png` })

async function board(page) {
  await page.getByRole("button", { name: /Walk to The Raven/ }).click()
  await page.getByRole("button", { name: /Board The Raven/ }).click()
  await page.getByRole("region", { name: "Aboard The Raven", exact: true }).waitFor()
}

async function tick(page, name) {
  await page.getByRole("button", { name, exact: true }).click()
  await page.waitForTimeout(700) // past the double-tap guard
}

/** Opens a cabin fold unless it is already open. */
async function openFold(page, title) {
  const summary = page.locator("summary", { hasText: title }).first()
  const open = await summary.evaluate((el) => el.parentElement.open)
  if (!open) await summary.click()
}

/** The camera position of the 3D view, read from the R3F canvas. */
const cameraZ = (page) => page.evaluate(() => window.__ravenCameraZ ?? null)

async function play(page, label) {
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.goto(`${BASE}/dock.html?member=voyage2-${label}-${Date.now()}`)
  await board(page)
  for (const name of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen", "Start work", "Send a greeting"]) await tick(page, name)
  await page.getByRole("button", { name: /Follow the paw prints/ }).click()
  await openFold(page, "Voyage 2 · Under the floorboard")
  check(`${label}: chapter waits for the morning`, await seen(page.getByText(/sets off in the morning/)))
  await page.getByRole("button", { name: /Set off now/ }).click()
  check(`${label}: chapter opens with Bob leading`, await seen(page.getByText("Arriving at The Green Cat & Red Dragon. Distance travelled: one cat.")))
  return errors
}

;(async () => {
  const browser = await chromium.launch({ args: GL })

  // Desktop: the whole tavern chapter, walking, the finale and the flower.
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    const errors = await play(page, "desktop")
    await openFold(page, "Voyage 2 · Under the floorboard")
    for (const label of ["Eat something", "Move for five minutes", "Open one letter"]) {
      await page.getByRole("button", { name: `Add “${label}” to my list` }).click()
      await page.waitForTimeout(150)
    }
    check("desktop: three jobs on the list", await seen(page.getByRole("button", { name: "Eat something", exact: true })))
    await page.getByRole("button", { name: "Follow the paw prints to the tavern" }).click()
    check("desktop: the bar says where you are", await seen(page.getByText("The Green Cat & Red Dragon", { exact: true })))
    check("desktop: walking pad shows in the tavern", await seen(page.getByRole("button", { name: "Move up" })))
    await page.waitForTimeout(800)
    await shot(page, "v2-1-tavern")
    const before = await cameraZ(page)
    await page.mouse.click(300, 400) // focus the canvas, not the log
    await page.keyboard.down("w")
    await page.waitForTimeout(900)
    await page.keyboard.up("w")
    const after = await cameraZ(page)
    check("desktop: W walks forward in the tavern", before !== null && after !== null && after < before - 0.5, `${before} → ${after}`)
    await shot(page, "v2-2-walked")
    await tick(page, "Eat something")
    check("desktop: first clue found", await seen(page.getByText(/Clue 1 of 3 before the floorboard comes up/)))
    await tick(page, "Move for five minutes")
    await tick(page, "Open one letter")
    check("desktop: the floorboard comes up", await seen(page.getByRole("region", { name: "The floorboard" })))
    check("desktop: Botty's note", await seen(page.getByText("WALLET MOVED FOR SAFEKEEPING. LOCATION: SAFE.")))
    await page.waitForTimeout(1500)
    await shot(page, "v2-3-floorboard")
    await page.getByRole("button", { name: "Back to your cabin" }).click()
    check("desktop: back in the cabin", await seen(page.getByText("Aboard The Raven", { exact: true })))
    check("desktop: walking pad hidden in the cabin", (await page.getByRole("button", { name: "Move up" }).count()) === 0)
    await openFold(page, "Voyage 2 · Under the floorboard")
    await page.getByRole("button", { name: /Ask Dan to plant the flower/ }).click()
    check("desktop: flower chapter opens", await seen(page.getByRole("region", { name: "Voyage 2 · Flower-Song" })))
    await openFold(page, "Voyage 2 · Flower-Song")
    for (const label of ["Notice one thing you like", "Rest by a window for five minutes", "Note one thing that went right"]) {
      await page.getByRole("button", { name: `Add “${label}” to my list` }).click()
      await page.waitForTimeout(150)
    }
    for (const name of ["Notice one thing you like", "Rest by a window for five minutes", "Note one thing that went right"]) await tick(page, name)
    check("desktop: the porthole becomes a garden", await seen(page.getByRole("region", { name: "The porthole garden" })))
    await page.getByRole("button", { name: "Close this scene" }).click()
    await page.waitForTimeout(800)
    await shot(page, "v2-4-garden")
    await page.reload()
    await board(page)
    await openFold(page, "Voyage 2 · Under the floorboard")
    check("desktop: the finale persists after reload", await seen(page.getByText("The floorboard is up.")))
    check("desktop: no page errors", errors.length === 0, errors.join(" | "))
    await ctx.close()
  }

  // Phone: the chapter and the tavern fit, and the pad sits above the log.
  {
    const ctx = await browser.newContext({ ...devices["Pixel 7"] })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    const errors = await play(page, "phone")
    await page.getByRole("button", { name: "Follow the paw prints to the tavern" }).click()
    const pad = await page.getByRole("group", { name: "Walk" }).last().boundingBox()
    const vh = page.viewportSize().height
    check("phone: walking pad sits above the ship log", !!pad && pad.y + pad.height <= vh / 2 + 2, JSON.stringify(pad))
    await page.waitForTimeout(800)
    await shot(page, "v2-5-phone-tavern")
    const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    check("phone: no sideways scroll", !wide)
    check("phone: no page errors", errors.length === 0, errors.join(" | "))
    await ctx.close()
  }

  await browser.close()
  const failed = results.filter((r) => !r.ok).length
  console.log(`\n${results.length - failed} passed, ${failed} failed`)
  process.exit(failed ? 1 : 0)
})()
