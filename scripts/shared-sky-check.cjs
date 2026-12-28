/**
 * Browser check for showing a friend a constellation, against `npx vite preview --port 4173`: Anna, who has
 * three of them, shows one to Ben, whose app has never been opened. The message must hold a name and a shape
 * and nothing about what the stars were for, and neither app may contact anybody.
 * Usage: node scripts/shared-sky-check.cjs [base] [screenshot folder] [phone|large|desktop]
 */
const { chromium } = require("playwright")
const { webcrypto: crypto } = require("node:crypto")
const { lookRoundMyVoyage, turnPage, unfold } = require("./pages.cjs")
const BASE = process.argv[2] || "http://localhost:4173/"
const SHOTS = process.argv[3]
const MODE = process.argv[4] || "phone"
const PHRASE = "a phrase for checking"
let failed = 0
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${MODE}: ${name}${!ok && detail ? ` · ${detail}` : ""}`)
  if (!ok) failed++
}
const day = (n) => new Date(Date.UTC(2027, 0, 1 + n, 12)).toISOString().slice(0, 10)

/** Three weeks of cooking: one constellation with Captain Otto's name, one with Anna's own, and one with none yet. */
function save() {
  const completed = []
  const stars = []
  for (let d = 0; d < 21; d++) {
    const occurrence = `${day(d)}:galley`
    completed.push({ occurrence, goal: "galley", day: day(d), route: null })
    stars.push({ source: occurrence, colour: "green", occurrence }, { source: `milestone:${d + 1}`, colour: "silver", occurrence: null })
  }
  const sky = [
    { until: "milestone:7", day: day(6), name: "The Kettle", legend: "kettle" },
    { until: "milestone:14", day: day(13), name: "The Long Tuesday", legend: "long-spoon" },
    { until: "milestone:21", day: day(20) },
  ]
  return { version: 1, day: day(20), goals: [{ id: "galley" }], mainGoal: "Cook something", completed, steps: [], stars, sky, course: "tavern", setOffDay: day(0), care: { met: true }, friends: { me: "Anna", buddies: [{ id: "friendship22", name: "Ben", day: day(5) }] } }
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
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const person = async () => {
    const ctx = await browser.newContext({ viewport: MODE === "desktop" ? { width: 1280, height: 800 } : { width: 390, height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1, permissions: ["clipboard-read", "clipboard-write"] })
    await ctx.addInitScript((large) => {
      localStorage.setItem("raven.adult", "yes")
      if (large) addEventListener("DOMContentLoaded", () => (document.documentElement.style.fontSize = "200%"))
    }, MODE === "large")
    const page = await ctx.newPage()
    page.setDefaultTimeout(8000)
    await page.clock.setFixedTime(new Date(2027, 0, 21, 9))
    const wrong = []
    page.on("pageerror", (e) => wrong.push(e.message))
    page.on("request", (r) => ((!r.url().startsWith(new URL(BASE).origin) && !/^(data|blob):/.test(r.url())) || /RVN1/.test(r.url())) && wrong.push(r.url()))
    const button = (name) => page.getByRole("button", { name, exact: typeof name === "string" })
    const sees = (text) => page.getByText(text).first().waitFor().then(() => true, () => false)
    const fits = async (where) => check(`${where} fits the screen`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    const shot = async (name) => {
      if (!SHOTS) return
      await page.waitForTimeout(300)
      await page.screenshot({ path: `${SHOTS}/${MODE}-${name}.png` })
    }
    return { page, button, sees, fits, shot, wrong }
  }
  const [a, b] = [await person(), await person()]

  await a.page.goto(BASE)
  await a.button("Step aboard").click()
  await a.page.getByText("I’ve been here before").click()
  await a.page.locator('input[type="file"]').setInputFiles({ name: "my-voyage.json", mimeType: "application/json", buffer: await copy() })
  await a.page.getByLabel("Its phrase").fill(PHRASE)
  await a.page.getByLabel("Its phrase").press("Enter")
  await a.page.locator(".raven-panel__danger").first().click()

  await turnPage(a.page, "Stars")
  if (!(await a.button("Show one to a friend").isVisible())) await unfold(a.page, "Every star, and your marks")
  await a.button("Show one to a friend").click()
  await a.button(/^Ben/).click()
  await a.button("Show a constellation").click()
  const title = a.page.getByLabel("What shall Ben know it as?")
  check("one with no name yet starts empty", (await title.inputValue()) === "")
  await a.page.getByLabel("Which constellation?").selectOption("milestone:7")
  check("Captain Otto’s name isn’t passed on", (await title.inputValue()) === "")
  await title.fill("Kettle")
  check("or accepted", (await a.sees(/one of Captain Otto’s names/)) && (await a.button("Wrap it up").isDisabled()))
  await a.page.getByLabel("Which constellation?").selectOption("milestone:14")
  check("the player’s own name is offered", (await title.inputValue()) === "The Long Tuesday")
  await a.button("Moth").click()
  await a.fits("choosing a shape")
  await title.scrollIntoViewIfNeeded()
  await a.shot("1-choose")
  await a.button("Wrap it up").click()
  await a.fits("a constellation ready to send")
  await a.button("Copy the message").click()
  await a.sees("Copied.")
  const message = await a.page.evaluate(() => navigator.clipboard.readText())
  const inside = JSON.parse(Buffer.from(/RVN1\.([\w-]+)/.exec(message)[1], "base64url").toString())
  check("the link holds two ids, two names and a shape, and nothing else", Object.keys(inside).sort().join() === "c,i,k,n,p,s" && inside.c === "The Long Tuesday" && inside.s === "moth", JSON.stringify(inside))

  await b.page.goto(/https?:\S+/.exec(message)[0])
  await b.button("Step aboard").click()
  await b.button("Go straight in").click({ timeout: 2500 }).catch(() => {})
  await lookRoundMyVoyage(b.page)
  await b.button("Straight to my day").click()
  check("it opens after Bob’s welcome", await b.sees("Anna has shown you a constellation"))
  await b.button("Add Anna as a buddy").click()
  check("a friend with no constellation isn’t asked for one", (await b.button("Say thank you").count()) === 1 && (await b.button("Show one of yours").count()) === 0)
  await b.fits("a constellation arriving")
  await b.shot("2-arrives")
  await b.page.waitForTimeout(600)
  await b.page.reload()
  await turnPage(b.page, "Friends")
  const theirs = b.page.getByRole("region", { name: "Your friends’ sky" })
  await theirs.waitFor()
  check("it’s still there after a reload, with who it’s from", /The Long Tuesday[\s\S]*moth[\s\S]*From Anna/.test(await theirs.innerText()))
  await theirs.scrollIntoViewIfNeeded()
  await b.fits("a friend’s sky")
  await b.shot("3-their-sky")
  await b.button("Take down The Long Tuesday, from Anna").click()
  check("and can be taken down", (await theirs.count()) === 0)
  for (const [who, p] of [["Anna", a], ["Ben", b]]) check(`${who}’s app contacted nobody and had no errors`, !p.wrong.length, p.wrong.join(" "))
  await browser.close()
  console.log(failed ? `${failed} failed` : "All passed")
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
