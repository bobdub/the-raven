/*
 * The Raven · Voyage 2 ship rooms browser checks (Playwright, Chromium).
 *
 *   npm run build && npx vite preview --port 4173
 *   node scripts/voyage2-rooms-check.cjs [baseUrl] [screenshotDir]
 *
 * From a fresh fictional member: the Voyage 1 morning, the tavern course,
 * three clues and the brass key, then the control room (walking, a job that
 * lights a console lamp, Botty's chest, the star book and its search), the
 * galley (the stove), reload, a flower-only player's locked chest, and the
 * control room on a phone. Exits non-zero if any check fails.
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
  await page.getByRole("region", { name: /^(Aboard The Raven|The Raven · )/ }).first().waitFor()
}

async function tick(page, name) {
  await page.getByRole("button", { name, exact: true }).click()
  await page.waitForTimeout(700) // past the double-tap guard
}

async function openFold(page, title) {
  const summary = page.locator("summary", { hasText: title }).first()
  const open = await summary.evaluate((el) => el.parentElement.open)
  if (!open) await summary.click()
}

async function take(page, label) {
  await page.getByRole("button", { name: `Add “${label}” to my list` }).click()
  await page.waitForTimeout(150)
}

const cameraZ = (page) => page.evaluate(() => window.__ravenCameraZ ?? null)

/** Voyage 1's morning and a course, then Voyage 2 straight away. */
async function start(page, label, course) {
  const errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.goto(`${BASE}/dock.html?member=rooms-${label}-${Date.now()}`)
  await board(page)
  for (const name of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen", "Start work", "Send a greeting"]) await tick(page, name)
  await page.getByRole("button", { name: course === "tavern" ? /Follow the paw prints/ : /Ask Dan to plant the flower/ }).click()
  await openFold(page, course === "tavern" ? "Voyage 2 · Under the floorboard" : "Voyage 2 · Flower-Song")
  await page.getByRole("button", { name: /Set off now/ }).click()
  await page.waitForTimeout(300)
  return errors
}

;(async () => {
  const browser = await chromium.launch({ args: GL })

  // Desktop: key, control room, chest, star book, galley.
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    const errors = await start(page, "desktop", "tavern")
    check("desktop: the cabin offers the control room and the galley", await seen(page.getByRole("button", { name: "Go to the control room" })))
    await page.waitForTimeout(600)
    await shot(page, "rooms-1-cabin-signs")

    await openFold(page, "Voyage 2 · Under the floorboard")
    for (const label of ["Eat something", "Move for five minutes", "Open one letter"]) await take(page, label)
    for (const name of ["Eat something", "Move for five minutes", "Open one letter"]) await tick(page, name)
    check("desktop: the brass key is found", await seen(page.getByRole("region", { name: "The floorboard" })))

    await page.getByRole("button", { name: "Go to the control room" }).click()
    check("desktop: the bar says control room", await seen(page.getByText("The Raven · control room", { exact: true })))
    check("desktop: arriving describes the room", await seen(page.getByRole("region", { name: "Look around the control room" })))
    check("desktop: walking pad shows in the control room", await seen(page.getByRole("button", { name: "Move up" })))
    const room = page.locator("details", { hasText: "The control room" }).first()
    check("desktop: the control room fold opens on arrival", await room.evaluate((el) => el.open))
    check("desktop: the chest can be opened with the key", await seen(page.getByRole("button", { name: /Open the chest with the brass key/ })))
    await page.waitForTimeout(1000)
    await shot(page, "rooms-2-control-room")

    const before = await cameraZ(page)
    await page.mouse.click(300, 400)
    await page.keyboard.down("w")
    await page.waitForTimeout(700)
    await page.keyboard.up("w")
    const after = await cameraZ(page)
    check("desktop: W walks forward in the control room", before !== null && after !== null && after < before - 0.4, `${before} → ${after}`)

    // The doors, clicked in the 3D view where they stand from the way in: cabin to port, tavern to starboard.
    const bar = (title) => seen(page.getByText(title, { exact: true }))
    const enter = async (name) => {
      await page.getByRole("button", { name }).click()
      await page.waitForTimeout(1000)
    }
    await enter("Back to cabin")
    check("desktop: the bar's Back to cabin leaves the control room", await bar("Aboard The Raven"))
    check("desktop: no Back to cabin button in the cabin", (await page.getByRole("button", { name: "Back to cabin" }).count()) === 0)
    await enter("Go to the control room")
    await shot(page, "rooms-7-control-room-doors")
    await page.mouse.click(105, 330)
    check("desktop: the CABIN door leads to the cabin", await bar("Aboard The Raven"))
    await enter("Go to the control room")
    await page.mouse.click(735, 330)
    check("desktop: the TAVERN door leads to the tavern", await bar("The Green Cat & Red Dragon"))
    await page.waitForTimeout(1000)
    await shot(page, "rooms-8-tavern-door")
    await page.mouse.click(150, 330)
    check("desktop: the tavern's door leads back to the control room", await bar("The Raven · control room"))
    await enter("Go through the hatch to the galley")
    await page.mouse.click(130, 330)
    check("desktop: the galley's door leads to the cabin", await bar("Aboard The Raven"))
    await enter("Go to the control room")

    await openFold(page, "The control room")
    await take(page, "Set one reminder")
    await tick(page, "Set one reminder")
    check("desktop: a console lamp comes on", await seen(page.getByText(/second lamp comes on along the console/)))

    await openFold(page, "The control room")
    await page.getByRole("button", { name: /Open the chest with the brass key/ }).click()
    check("desktop: Botty's chest opens", await seen(page.getByRole("region", { name: "Botty’s chest" })))
    check("desktop: Botty's second note", await seen(page.getByText("WALLET MOVED FOR SAFEKEEPING. LOCATION: SAFER.")))
    await page.waitForTimeout(1500)
    await shot(page, "rooms-3-chest-open")
    await openFold(page, "Look around")
    await page.getByRole("button", { name: "Look at the chest marked SAFE" }).click()
    const chestPicture = page.getByRole("img", { name: /Botty’s sea chest standing open/ })
    check("desktop: the open chest shows its own picture", (await seen(chestPicture)) && (await chestPicture.evaluate((el) => el.decode().then(() => el.naturalWidth > 0, () => false))))
    await shot(page, "rooms-3-chest-look")
    await page.getByRole("button", { name: "Close this scene" }).click()

    await openFold(page, "Star book")
    const book = page.getByRole("region", { name: "The star book" })
    check("desktop: the star book is out", await seen(book))
    check("desktop: every star is in the book", await seen(book.getByText(/10 stars on \d charts/)))
    await book.getByRole("searchbox", { name: "Search the star book" }).fill("robert")
    check("desktop: search finds Robert's two jobs", await seen(book.getByText("2 stars found.")))
    await shot(page, "rooms-4-star-book")

    await page.getByRole("button", { name: "Go through the hatch to the galley" }).click()
    check("desktop: the bar says galley", await seen(page.getByText("The Raven · galley", { exact: true })))
    await openFold(page, "The galley")
    await take(page, "Cook something simple")
    await tick(page, "Cook something simple")
    check("desktop: the stove lights", await seen(page.getByText(/galley stove lights with a blue flame/)))
    await page.getByRole("button", { name: "Close this scene" }).click()
    await page.waitForTimeout(1200)
    await shot(page, "rooms-5-galley")

    await page.reload()
    await board(page)
    check("desktop: the star book is still out after reload", (await page.locator("summary", { hasText: "Star book" }).count()) === 1)
    check("desktop: no page errors", errors.length === 0, errors.join(" | "))
    await ctx.close()
  }

  // A flower-only player: the rooms open, the chest stays locked and says where the key is.
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    const errors = await start(page, "flower", "flower")
    await page.getByRole("button", { name: "Go to the control room" }).click()
    await openFold(page, "The control room")
    check("flower: the chest is locked", await seen(page.getByText(/The chest marked SAFE is locked/)))
    check("flower: no open button without the key", (await page.getByRole("button", { name: /Open the chest/ }).count()) === 0)
    check("flower: no star book yet", (await page.locator("summary", { hasText: "Star book" }).count()) === 0)
    await page.waitForTimeout(1000)
    await page.mouse.click(735, 330)
    check("flower: the tavern door says when it opens", await seen(page.getByText(/It opens when Captain Otto sets a heading for the tavern/)))
    check("flower: no page errors", errors.length === 0, errors.join(" | "))
    await ctx.close()
  }

  // Phone: the control room fits and the pad sits above the log.
  {
    const ctx = await browser.newContext({ ...devices["Pixel 7"] })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    const errors = await start(page, "phone", "tavern")
    await page.getByRole("button", { name: "Go to the control room" }).click()
    await page.waitForTimeout(1000)
    const pad = await page.getByRole("group", { name: "Walk" }).last().boundingBox()
    const vh = page.viewportSize().height
    check("phone: Back to cabin is on screen in the control room", await page.getByRole("button", { name: "Back to cabin" }).isVisible())
    check("phone: walking pad sits above the ship log", !!pad && pad.y + pad.height <= vh / 2 + 2, JSON.stringify(pad))
    await shot(page, "rooms-6-phone-control-room")
    const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    check("phone: no sideways scroll", !wide)
    check("phone: no page errors", errors.length === 0, errors.join(" | "))
    await ctx.close()
  }

  // The tavern's DWMW screen: one click fills the window, every time, and never talks to Otto. YouTube is stubbed.
  for (const [label, options, x, y] of [["desktop", { viewport: { width: 1280, height: 800 } }, 330, 280], ["phone", { ...devices["Pixel 7"] }, 165, 183]]) {
    const ctx = await browser.newContext(options)
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    let asked = 0
    await page.route(/youtube/, (r) => (asked++, r.fulfill({ contentType: "text/html", body: "<body style='background:#234'>" })))
    const errors = await start(page, `cinema-${label}`, "tavern")
    await page.getByRole("button", { name: "Follow the paw prints to the tavern" }).click()
    await page.waitForTimeout(800)
    // All the way to the left wall, so the screen is in the same place on a slow machine.
    await page.keyboard.down("a")
    await page.waitForTimeout(5000)
    await page.keyboard.up("a")
    await page.waitForTimeout(500)
    await shot(page, `rooms-9-tavern-screen-${label}`)
    check(`${label}: nothing is asked of YouTube before the click`, asked === 0)
    const cinema = page.getByRole("dialog", { name: /on the tavern screen/ })
    let opened = 0
    for (let i = 0; i < 3; i++) {
      await page.mouse.click(x, y)
      if (await seen(cinema)) opened++
      if (i === 0) {
        const box = await cinema.boundingBox()
        const view = page.viewportSize()
        const player = await cinema.locator("iframe").boundingBox()
        check(`${label}: the episode fills the window`, !!box && box.width >= view.width - 1 && box.height >= view.height - 1 && player.height > view.height * 0.6, JSON.stringify(player))
        await shot(page, `rooms-10-cinema-${label}`)
        await cinema.getByRole("button", { name: "Back to the tavern" }).focus()
        await page.keyboard.press("Escape")
      } else await cinema.getByRole("button", { name: "Back to the tavern" }).click()
      await cinema.waitFor({ state: "detached" })
    }
    check(`${label}: the tavern screen opens on every click`, opened === 3, `${opened} of 3`)
    check(`${label}: closing it, by Escape too, stays in the tavern`, await seen(page.getByText("The Green Cat & Red Dragon", { exact: true })))
    check(`${label}: the screen never talks to Otto`, (await page.getByText("Talking with Captain Otto").count()) === 0)
    check(`${label}: no page errors in the tavern`, errors.length === 0, errors.join(" | "))
    await ctx.close()
  }

  await browser.close()
  const failed = results.filter((r) => !r.ok).length
  console.log(`\n${results.length - failed} passed, ${failed} failed`)
  process.exit(failed ? 1 : 0)
})()
