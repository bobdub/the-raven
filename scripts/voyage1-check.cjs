/*
 * The Raven · Voyage 1 browser checks (Playwright, Chromium).
 *
 *   npm run build && npx vite preview --port 4173
 *   node scripts/voyage1-check.cjs [baseUrl] [screenshotDir]
 *
 * Needs the `playwright` package where Node can find it. Prints one line per
 * check and exits non-zero if any fails. Uses fictional test members only.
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
/** Waits up to 5 s for the locator to be visible. */
const seen = (locator) => locator.first().waitFor({ state: "visible", timeout: 5000 }).then(() => true, () => false)
const shot = async (page, name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png` })

async function board(page) {
  await page.getByRole("button", { name: /Walk to The Raven/ }).click()
  await page.getByRole("button", { name: /Board The Raven/ }).click()
  await page.getByRole("region", { name: "Aboard The Raven", exact: true }).waitFor()
}

;(async () => {
  const browser = await chromium.launch({ args: GL })

  // 1. Board from the village, tick at once, see the crew and the star, leave and come back.
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    await page.goto(`${BASE}/dock.html?member=crew-a`)
    await board(page)
    await page.getByRole("button", { name: "Get out of bed" }).click()
    const scene = page.getByRole("region", { name: "Get out of bed · logged" })
    check("first tick shows Roger's line", await seen(scene.getByText("As far as the floor.")))
    check("first slipper is discovered", await seen(scene.getByText("There’s a slipper under the bunk.")))
    await shot(page, "1-first-star")
    // A real double tap on the big button ticks one goal, not the next one that appears under it.
    await page.waitForTimeout(700)
    await page.getByRole("button", { name: "Shower and put on clean clothes" }).dblclick()
    await page.waitForTimeout(300)
    await page.getByText("Star chart", { exact: true }).click()
    check("double tap earns one star", await seen(page.getByText(/2 stars: 2 green/)))
    await page.getByRole("button", { name: "Leave the ship" }).click()
    await page.reload()
    await board(page)
    await page.getByText("Star chart", { exact: true }).click()
    check("progress survives leaving and reloading", await seen(page.getByText(/2 stars: 2 green/)))
    check("returning player is welcomed back", await seen(page.getByRole("region", { name: "Back aboard" })))
    // Finish the morning and choose a course.
    for (const name of ["Clean the kitchen", "Start work", "Send a greeting"]) {
      await page.getByRole("button", { name, exact: true }).click()
      await page.waitForTimeout(200)
    }
    await page.getByText("Slippers and clues", { exact: true }).click()
    check("other slipper found", await seen(page.getByText(/Slippers found: 2 of 2/)))
    check("practice reward shown once", (await page.getByText("Practice reward · 1 demo token · no value", { exact: true }).count()) === 1)
    await page.getByRole("button", { name: /Ask Dan to plant the flower/ }).click()
    check("course chosen", await seen(page.getByRole("region", { name: "Ask Dan to plant the flower" })))
    await shot(page, "2-course-flower")
    await page.reload()
    await board(page)
    await page.getByText("Star chart", { exact: true }).click()
    check("course persists after reload", await seen(page.getByText(/Course set: ask dan to plant the flower/)))
    // Each extra opens on its own, and opening one closes the others.
    await page.getByText("Settings", { exact: true }).click()
    check("cabin extras open one at a time",
      (await seen(page.getByRole("button", { name: /Crew dialogue/ }))) && (await page.getByText(/Course set:/).count()) === 0)
    check("no page errors", errors.length === 0, errors.join(" | "))
    // The ship log shares the same save.
    await page.goto(`${BASE}/raven?member=crew-a`)
    check("ship log shows the same stars", await seen(page.getByText(/5 stars: 5 green\. 1 cluster/)))
    // Reset my voyage.
    await page.getByRole("button", { name: "Reset my voyage" }).click()
    await page.getByRole("button", { name: "Yes, reset my voyage" }).click()
    await page.waitForTimeout(300)
    check("reset starts a fresh voyage", await seen(page.getByText(/0 stars/)))
    await page.reload()
    check("reset sticks after reload", await seen(page.getByText(/0 stars/)))
    // Another member on the same browser sees nothing of crew-a.
    await page.goto(`${BASE}/raven?member=crew-b`)
    check("second member starts clean", await seen(page.getByText(/0 stars/)))
    await ctx.close()
  }

  // 2. Offline: cold launch after one online visit.
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    await page.goto(`${BASE}/raven?member=offline`)
    await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller !== null, null, { timeout: 20000 }).catch(() => {})
    await page.reload()
    await page.waitForTimeout(1500)
    await page.getByRole("button", { name: "Get out of bed" }).click()
    await seen(page.getByText(/1 star: 1 green/))
    await page.waitForTimeout(500) // let the encrypted save land before the tab closes
    await ctx.setOffline(true)
    const cold = await ctx.newPage()
    await page.close()
    await cold.goto(`${BASE}/raven?member=offline`).catch(() => {})
    check("ship log opens with no network", await seen(cold.getByText(/1 star: 1 green/)))
    await cold.getByRole("button", { name: "Shower and put on clean clothes" }).click().catch(() => {})
    check("ticks work offline", await seen(cold.getByText(/2 stars: 2 green/)))
    await cold.goto(`${BASE}/dock.html?member=offline`).catch(() => {})
    await cold.waitForTimeout(2000)
    const boardable = await seen(cold.getByRole("button", { name: /Walk to The Raven/ }))
    check("3D dock opens with no network", boardable)
    if (boardable) {
      await board(cold)
      await cold.waitForTimeout(1500)
      await shot(cold, "3-offline-cabin")
    }
    await ctx.close()
  }

  // 3. No WebGL: the whole voyage stays playable in HTML.
  {
    const nogl = await chromium.launch({ args: ["--disable-webgl", "--disable-3d-apis"] })
    const page = await nogl.newPage({ viewport: { width: 1280, height: 800 } })
    await page.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    await page.goto(`${BASE}/dock.html?member=nogl`)
    check("no-WebGL fallback explains itself", await seen(page.getByText(/can’t start on this device/)))
    await page.getByRole("button", { name: "Get out of bed" }).click()
    check("no-WebGL voyage playable", await seen(page.getByText(/1 star: 1 green/)))
    check("no canvas without WebGL", (await page.locator("canvas").count()) === 0)
    await shot(page, "4-no-webgl")
    await nogl.close()
  }

  // 4. Phone at 360 px, reduced motion, 200% text, keyboard.
  {
    const ctx = await browser.newContext({ ...devices["Pixel 7"], viewport: { width: 360, height: 780 }, reducedMotion: "reduce" })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    await page.goto(`${BASE}/raven?member=phone`)
    const noScroll = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
    check("360 px: no sideways scroll", noScroll)
    check("reduced motion: motion starts off", await seen(page.getByRole("button", { name: "Motion off" })))
    await page.evaluate(() => (document.documentElement.style.fontSize = "200%"))
    const noScroll200 = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
    check("200% text: no sideways scroll", noScroll200)
    await page.evaluate(() => (document.documentElement.style.fontSize = ""))
    await page.keyboard.press("Tab")
    await page.keyboard.press("Tab")
    await page.keyboard.press("Tab")
    const focused = await page.evaluate(() => document.activeElement && document.activeElement.textContent)
    await page.goto(`${BASE}/dock.html?member=phone`)
    await board(page)
    await page.waitForTimeout(1500)
    await shot(page, "5-phone-cabin")
    await page.getByRole("button", { name: "Get out of bed" }).click()
    await page.waitForTimeout(1200)
    await shot(page, "6-phone-first-star")
    check("phone: first tick from the cabin", await seen(page.getByRole("region", { name: "Get out of bed · logged" })))
    console.log(`      keyboard: third Tab lands on "${focused}"`)
    await ctx.close()
  }

  await browser.close()
  const failed = results.filter((r) => !r.ok).length
  console.log(`\n${results.length - failed} passed, ${failed} failed`)
  process.exit(failed ? 1 : 0)
})()
