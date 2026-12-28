/**
 * Browser check that wrapping something for a friend shows its link, against `npx vite preview --port 4173`.
 * A computer's share box can close, or never answer, and leave nothing behind. A phone's own share menu is still offered.
 * The share box is simulated: Chromium on Linux has none.
 * Usage: node scripts/invite-link-check.cjs [base] [screenshot folder]
 */
const { chromium, devices } = require("playwright")
const { lookRoundMyVoyage, turnPage } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173/"
const SHOTS = process.argv[3]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}`)
  if (!ok) failed++
}
;(async () => {
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const { defaultBrowserType: _, ...pixel } = devices["Pixel 7"]
  const kinds = [
    { name: "computer, share box closed", share: "closed", size: { viewport: { width: 1280, height: 800 } } },
    { name: "computer, share box never answers", share: "silent", size: { viewport: { width: 1280, height: 800 } } },
    { name: "computer that won’t copy", share: "closed", noCopy: true, size: { viewport: { width: 1280, height: 800 } } },
    { name: "phone, share menu closed", share: "closed", phone: true, size: pixel },
    { name: "phone, large text", share: "closed", phone: true, large: true, size: pixel },
  ]
  for (const kind of kinds) {
    const ctx = await browser.newContext({ ...kind.size, ...(SHOTS && !kind.phone && { deviceScaleFactor: 2 }), permissions: ["clipboard-read", "clipboard-write"] })
    await ctx.addInitScript(({ share, noCopy, large }) => {
      localStorage.setItem("raven.adult", "yes")
      window.shared = []
      navigator.share = (what) => {
        window.shared.push(what)
        return share === "silent" ? new Promise(() => {}) : Promise.reject(new DOMException("closed", "AbortError"))
      }
      if (noCopy) navigator.clipboard.writeText = () => Promise.reject(new DOMException("no", "NotAllowedError"))
      if (large) addEventListener("DOMContentLoaded", () => (document.documentElement.style.fontSize = "200%"))
    }, kind)
    const page = await ctx.newPage()
    page.setDefaultTimeout(8000)
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    const button = (name) => page.getByRole("button", { name, exact: true })
    await page.goto(BASE)
    await button("Step aboard").click()
    await button("Go straight in").click({ timeout: 2500 }).catch(() => {})
    await lookRoundMyVoyage(page)
    await button("Straight to my day").click()
    await turnPage(page, "Friends")
    await page.getByLabel("Your friend’s name").fill("Ben")
    await page.getByLabel("What do they call you?").fill("Anna")
    await button("Make an invitation").click()
    const send = button("Send it to Ben")
    const offered = await send.count()
    check(`${kind.name}: the share menu is ${kind.phone ? "offered" : "left out"}`, !!offered === !!kind.phone)
    if (offered) await send.click()
    await page.waitForTimeout(300)
    const field = page.getByLabel("The link for Ben")
    const link = (await field.count()) ? await field.inputValue() : ""
    check(`${kind.name}: the link can be seen`, link.startsWith(`${BASE}#RVN1.`) && (await field.isVisible()))
    if (link) {
      await button("Copy the link").click()
      if (kind.noCopy) {
        check(`${kind.name}: it says how to copy the link by hand`, await page.getByText("This browser wouldn’t copy it.").isVisible())
        check(`${kind.name}: the whole link is selected`, await field.evaluate((f) => document.activeElement === f && f.selectionStart === 0 && f.selectionEnd === f.value.length))
      } else {
        await page.getByText("Copied.").waitFor()
        check(`${kind.name}: the link is copied`, (await page.evaluate(() => navigator.clipboard.readText())) === link)
      }
      const friend = await browser.newContext()
      await friend.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
      const theirs = await friend.newPage()
      await theirs.goto(link)
      check(`${kind.name}: the link opens the invitation`, await theirs.getByText("Something from a friend is waiting for you aboard.").waitFor({ timeout: 8000 }).then(() => true, () => false))
      await friend.close()
    }
    check(`${kind.name}: it fits the screen`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    check(`${kind.name}: no errors`, !errors.length)
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${kind.name.replace(/\W+/g, "-")}.png` })
    await ctx.close()
  }
  await browser.close()
  console.log(failed ? `${failed} failed` : "All passed")
  process.exit(failed ? 1 : 0)
})()
