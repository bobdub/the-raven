/**
 * Browser check for the whole app together: a save made by an earlier version with something in every part,
 * coming back to it after weeks, somebody's first day with all three paths, and everything that “Find anything
 * in the app” promises. It serves the builds itself, both at one address, so the save really is the earlier one's.
 * Usage: node scripts/everything-check.cjs [build folder] [an earlier build folder] [screenshot folder]
 * Without an earlier build, the save is made by this one.
 */
const { chromium } = require("playwright")
const { webcrypto: crypto } = require("node:crypto")
const fs = require("node:fs")
const http = require("node:http")
const path = require("node:path")
const { lookRound, turnPage } = require("./pages.cjs")
const NEW = path.resolve(process.argv[2] || "dist")
const OLD = path.resolve(process.argv[3] || NEW)
const SHOTS = process.argv[4]
const PHRASE = "a phrase for checking"
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".mp4": "video/mp4", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" }
let failed = 0
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? ` · ${detail}` : ""}`)
  if (!ok) failed++
}
const day = (n) => new Date(Date.UTC(2027, 0, 1 + n, 12)).toISOString().slice(0, 10)

/** Three weeks aboard with everything on. The last day logged is 21 January. */
function save() {
  const goals = ["bed", "wash", "galley", "work", "greeting"]
  const completed = []
  const stars = []
  const tick = (goal, d) => {
    const occurrence = `${day(d)}:${goal}`
    completed.push({ occurrence, goal, day: day(d), gold: false, route: null })
    stars.push({ source: occurrence, colour: "green", occurrence })
  }
  for (let d = 0; d < 21; d++) {
    goals.forEach((g) => tick(g, d))
    stars.push({ source: `milestone:${d + 1}`, colour: "silver", occurrence: null })
  }
  ;["q-place-pirate-bay", "q-tavern-eat", "q-tavern-move", "q-tavern-letter"].forEach((g) => tick(g, 3))
  return {
    version: 1,
    day: day(20),
    goals: [...goals.map((id) => ({ id })), { id: "own-1", label: "Water the plants", every: "week" }],
    mainGoal: "Start my day",
    completed,
    steps: [],
    stars,
    course: "tavern",
    setOffDay: day(0),
    chestOpen: true,
    care: {
      met: true,
      moods: [{ id: "m1", day: day(19), mood: 4 }],
      reflections: [{ id: "r1", day: day(19), prompt: "Anything", text: "A made-up page." }],
      friends: { dan: { days: 6, last: day(19) }, mike: { days: 3, last: day(18) } },
      trips: Array.from({ length: 12 }, (_, i) => ({ day: day(i), back: 0, heard: true })),
      ember: { days: 9, last: day(20), did: [], counts: { feed: 9 }, grown: [] },
    },
    sickBay: { entries: [], reminders: [{ id: "s1", text: "Made-up reminder", date: day(1), time: "08:00", repeat: "day" }] },
    doubloons: { bought: [{ id: "flag", paid: 1, day: day(10) }] },
    sailings: [{ voyage: "with-dan", level: 1, day: day(8), from: 0, home: day(14) }, { voyage: "pirate-bay", level: 2, day: day(18), from: 40 }],
    friends: { me: "Ash", buddies: [{ id: "buddy-1", name: "Rowan", day: day(5) }] },
    paths: { voyage: true, crew: true, wallet: true, lessons: ["log"], purse: { address: "raven1madeupaddress", done: ["pockets", "name"], token: { name: "Made up", symbol: "MADE" }, things: [] } },
  }
}
async function copy() {
  const [salt, iv] = [crypto.getRandomValues(new Uint8Array(16)), crypto.getRandomValues(new Uint8Array(12))]
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(PHRASE), "PBKDF2", false, ["deriveKey"])
  const key = await crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 1000 }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"])
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(save())))
  const b64 = (x) => Buffer.from(x).toString("base64")
  return Buffer.from(JSON.stringify({ app: "the-raven", format: 1, saved: new Date().toISOString(), locked: { rounds: 1000, salt: b64(salt), iv: b64(iv), data: b64(data) } }))
}

;(async () => {
  let folder = OLD
  const server = http.createServer((q, r) => {
    const name = decodeURIComponent(new URL(q.url, "http://x").pathname)
    const asked = path.join(folder, name)
    const file = asked.startsWith(folder) && fs.existsSync(asked) && fs.statSync(asked).isFile() ? asked : path.join(folder, "index.html")
    r.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" })
    fs.createReadStream(file).pipe(r)
  })
  await new Promise((done) => server.listen(0, done))
  const BASE = `http://localhost:${server.address().port}/`
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const errors = []
  const outside = []
  /** Offline copies have their own check (update-check.cjs), so there's no worker here. */
  async function visit() {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, serviceWorkers: "block" })
    await ctx.addInitScript(() => localStorage.setItem("raven.adult", "yes"))
    const page = await ctx.newPage()
    page.setDefaultTimeout(8000)
    page.on("pageerror", (e) => errors.push(e.message))
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
    page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
    const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
    const come = async (n) => {
      await page.waitForTimeout(600) // the save is written first
      await page.clock.setFixedTime(new Date(2027, 0, 1 + n, 9))
      await page.goto(BASE)
    }
    const shot = async (name, full) => {
      if (!SHOTS) return
      await page.waitForTimeout(400)
      await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: full })
    }
    return { ctx, page, button, come, shot }
  }
  /** Presses every name in “Find anything in the app”, and sees that each one lands on what it names. */
  async function findAll(who, { page }) {
    const list = async () => {
      const bar = page.getByRole("navigation", { name: "Pages" })
      await turnPage(page, (await bar.getByRole("button", { name: "More" }).count()) ? "More" : "You")
      const finds = page.locator(".raven-finds")
      if (!(await finds.evaluate((d) => d.open))) await finds.locator("summary").click()
      return finds
    }
    const names = await (await list()).getByRole("button").allInnerTexts()
    const lost = []
    for (const name of names) {
      await (await list()).getByRole("button", { name, exact: true }).click()
      const landed = await page
        .waitForFunction(() => {
          const h = document.activeElement
          if (!h?.id?.startsWith("raven-") || h.classList.contains("raven-panel__title")) return false
          const { top, height } = h.getBoundingClientRect()
          return height > 0 && top >= -1 && top < innerHeight
        }, null, { timeout: 4000 })
        .then(() => true, () => false)
      if (!landed) lost.push(`${name} (on ${await page.evaluate(() => `${document.activeElement?.tagName}#${document.activeElement?.id} at ${Math.round(document.activeElement?.getBoundingClientRect().top ?? -1)}`)})`)
    }
    check(`${who}: all ${names.length} things to find are where they say`, names.length > 15 && !lost.length, lost.join(", "))
    return { names, later: await (await list()).locator("span.raven-panel__giver").allInnerTexts() }
  }

  // ── An earlier save with everything on ──
  {
    const seat = await visit()
    const { page, button, come, shot } = seat
    await come(20)
    await button("Step aboard").click()
    await page.getByText("I’ve been here before").click()
    await page.locator('input[type="file"]').setInputFiles({ name: "my-voyage.json", mimeType: "application/json", buffer: await copy() })
    await page.getByLabel("Its phrase").fill(PHRASE)
    await page.getByLabel("Its phrase").press("Enter")
    await page.locator(".raven-panel__danger").first().click()
    await page.getByRole("navigation", { name: "Pages" }).waitFor()

    folder = NEW
    await come(21)
    await page.locator("#raven-next").waitFor()
    check("older save: opens in this version", (await page.getByText(/Your \d+ stars are still on the chart/).count()) > 0 || (await page.locator("#raven-scene").count()) > 0)
    check("older save: five buttons in the bar", (await page.getByRole("navigation", { name: "Pages" }).getByRole("button").count()) === 5)
    check("older save: a harder voyage under way is open on Today", await page.locator("#raven-sailings").isVisible())
    await shot("older-save-today", true)
    const { names, later } = await findAll("older save", seat)
    check("older save: friends, Ember, journeys, voyages and everything newer are on the list", ["Buddies, notes and presents", "Ember", "Journeys with the crew", "Harder voyages", "Other timelines", "Episode quests and quizzes", "Read or write a crew story", "Help somebody new, or ask for a helper", "Practice bounties, token rewards and the donation board"].every((n) => names.includes(n)))
    check("older save: nothing reached before is locked away", later.every((l) => /Goals off the list|Constellations your friends/.test(l)), later.join(" / "))
    await turnPage(page, "Friends")
    check("older save: the buddy is still there", (await page.getByText("Rowan").count()) > 0)
    await turnPage(page, "Join")
    check("older save: the lesson's flag is still up", (await page.locator("#raven-lesson-log").innerText()).includes("⚑"))
    await shot("join", true)
    await turnPage(page, "Wallet")
    check("older save: the practice wallet still holds its token", (await page.locator("body").innerText()).includes("MADE"))
    check("older save: the tavern's practice tokens start at week one", /Week 1/.test(await page.getByRole("status", { name: "Your practice SWARM" }).innerText()))
    check("practice tokens are read out by name, not as a bee", (await page.getByRole("img", { name: "practice SWARM" }).count()) > 0)
    await shot("wallet", true)
    await turnPage(page, "Today")
    await button("Get out of bed").click()

    // ── Weeks away ──
    await come(60)
    const back = page.getByRole("region", { name: "How would you like to start?" })
    await back.waitFor()
    check("back after weeks: nothing says late, missed or overdue", !/\b(missed|you’re late|days? ago you|streak)\b/i.test(await page.locator("body").innerText()))
    check("back after weeks: the bigger pace isn't asked about at the same time", (await page.getByRole("region", { name: "Would you like a bigger pace?" }).count()) === 0)
    check("back after weeks: one question at a time", !/A supply boat|The supply boat is back|Keep your stars safe|A constellation of your own/.test(await page.locator("body").innerText()))
    await shot("back-after-weeks", true)
    await back.getByRole("button", { name: /^Just three things/ }).click()
    await back.getByRole("button", { name: "Start with these" }).click()
    check("back after weeks: the harder voyage is still under way", await page.locator("#raven-sailings").isVisible())
    const again = await findAll("back after weeks", seat)
    check("back after weeks: the resting goals can be found", again.names.includes("Goals off the list"))
    await come(61)
    await page.locator("#raven-next").waitFor()
    check("back after weeks: it isn't asked again the next day", (await back.count()) === 0)
    await turnPage(page, "Care")
    await button("Rough").click()
    await page.waitForTimeout(600)
    await turnPage(page, "Today")
    check("a rough day: the list waits until it's asked for", (await page.locator("#raven-next").count()) === 0)
    await shot("rough-day", true)
    await findAll("a rough day", seat)
    await seat.ctx.close()
  }

  // ── Somebody's first day, with all three paths ──
  {
    const seat = await visit()
    const { page, button, come, shot } = seat
    await come(0)
    await button("Step aboard").click()
    await button("Hello, Bob").click()
    await lookRound(page)
    for (const p of [/^My voyage/, /^Join the crew/, /^Dude, Where/]) {
      const b = button(p)
      if ((await b.getAttribute("aria-pressed")) !== "true") await b.click()
    }
    await shot("first-day-paths")
    await button("Carry on").click()
    await page.waitForTimeout(500)
    await shot("first-day-after-bob", true)
    for (let i = 0; i < 6 && !(await page.getByRole("navigation", { name: "Pages" }).count()); i++) await page.locator(".raven-panel__primary").last().click()
    await turnPage(page, "Today")
    const size = await page.evaluate(() => ({ screens: document.documentElement.scrollHeight / innerHeight, press: [...document.querySelectorAll("button, summary, a[href]")].filter((e) => e.checkVisibility()).length }))
    check("first day: Today is under three phone screens, with fewer than 30 things to press", size.screens < 3 && size.press < 30, JSON.stringify(size))
    await shot("first-day-today", true)
    for (const name of ["Care", "Join", "Wallet", "Crew", "Stars", "Friends", "You"]) {
      await turnPage(page, name)
      await page.waitForTimeout(200)
      const long = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)
      check(`first day: ${name} is ${long.toFixed(1)} phone screens long, under five`, long < 5)
      await shot(`first-day-${name.toLowerCase()}`, true)
    }
    await findAll("first day", seat)
    await button("More").click()
    await shot("more", true)
    await seat.ctx.close()
  }
  check("nothing left the device", !outside.length, outside[0])
  check("no page errors", !errors.length, errors[0])
  await browser.close()
  server.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
