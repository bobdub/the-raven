/**
 * Acceptance check for all thirteen wallet activities, against `npx vite preview --port 4173`.
 * It plays each one the way a new player would. Every word typed is made up, and every balance is a sample.
 * Usage: node scripts/wallet-check.cjs [base] [screenshot folder] [desktop|phone|large]
 */
const { chromium } = require("playwright")
const BASE = process.argv[2] || "http://localhost:4173"
const SHOTS = process.argv[3]
const kind = process.argv[4] || "phone"
const viewport = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 800 }, large: { width: 360, height: 740 } }[kind]
let failed = 0
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${kind}: ${name}`)
  if (!ok) failed++
}
;(async () => {
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] })
  const page = await (await browser.newContext({ viewport, deviceScaleFactor: 2, hasTouch: kind !== "desktop", reducedMotion: "reduce" })).newPage()
  page.setDefaultTimeout(15000)
  const errors = []
  const outside = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("request", (r) => !r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url()) && outside.push(r.url()))
  const nav = (name) => page.getByRole("navigation", { name: "Pages" }).getByRole("button", { name }).click()
  const start = async () => {
    await page.getByRole("button", { name: "I’m 18 or over. Step aboard" }).click()
    await page.getByRole("button", { name: "Hello, Bob" }).click()
    await page.getByRole("button", { name: /^Dude, Where’s My Wallet\?/ }).click()
    await page.getByRole("button", { name: "Carry on" }).click()
    await page.getByRole("button", { name: "Next" }).click()
    await page.getByRole("button", { name: "Come aboard" }).click()
  }
  await page.goto(`${BASE}/`)
  await start()
  await nav("Wallet")
  if (kind === "large") await page.addStyleTag({ content: "html{font-size:200%}" })
  check("thirteen activities, in four groups", (await page.locator(".raven-lesson").count()) === 13 && (await page.locator(".raven-panel h4").count()) >= 4)

  /** Play one activity: nothing named before it's done, the word after, and no sideways scroll. */
  const play = async (id, word, steps) => {
    const card = page.locator(".raven-lesson", { has: page.locator(`#raven-wallet-${id}`) })
    const press = async (name, times = 1) => {
      for (let i = 0; i < times; i++) await card.getByRole("button", { name, exact: typeof name === "string" }).click()
    }
    const type = (label, text) => card.getByLabel(label).fill(text)
    const sees = async (text) => check(`${id}: “${text}”`, (await card.innerText()).replace(/\s+/g, " ").includes(text))
    await card.locator("summary").first().click()
    check(`${id}: “${word}” isn’t said first`, !new RegExp(`\\b${word}\\b`, "i").test(await card.innerText()))
    await steps({ card, press, type, sees })
    const why = card.locator(".raven-lesson__why strong").first()
    check(`${id}: “${word}” is said after`, (await why.innerText()) === word)
    check(`${id}: its trophy is there`, (await card.getByText(/is yours, and there are 10 Raven Gems/).count()) === 1)
    check(`${id}: no sideways scroll`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
    if (SHOTS) {
      await card.evaluate((e) => e.scrollIntoView())
      await card.screenshot({ path: `${SHOTS}/${kind}-${id}.png` })
    }
    await card.locator("summary").first().click()
  }

  await play("pockets", "address", async ({ press, sees }) => {
    await press("Copy that")
    await press("Paste it")
    await press("Give Botty the slip")
    await sees("Clink.")
  })
  await play("lose", "recovery phrase", async ({ card, press, sees }) => {
    await press("Deal me the cards")
    const cards = (await card.getByRole("list", { name: "Your cards" }).getByRole("listitem").allTextContents()).map((t) => t.match(/[A-Z][a-z]+/)[0])
    await press("Written down. Lose it")
    check("lose: there is no box to type words in", (await card.locator("input, textarea").count()) === 0)
    for (const c of cards) await card.getByRole("group", { name: "The cards" }).getByRole("button", { name: c }).click()
    await sees("There it is.")
  })
  await play("asking", "scam", async ({ press }) => {
    for (let i = 0; i < 4; i++) {
      await press("Don’t answer")
      await press(i < 3 ? "Next message" : "That’s the last one")
    }
  })
  await play("network", "gas", async ({ card, press, sees }) => {
    await press("Swarm Space")
    await press("practice SWARM 20")
    await sees("Mike has it.")
    await press("Next delivery")
    await press("MintMe")
    await press("practice bobdubbloon 25")
    await sees("MintMe took 1 M🌿NTME")
    await press("Next delivery")
    await press("MintMe")
    await press("practice MTCG 10")
    await sees("there’s nothing there")
    await press("Ethereum")
    await press("practice MTCG 10")
    await sees("It won’t go.")
    if (SHOTS) await card.screenshot({ path: `${SHOTS}/${kind}-network-fee.png` })
    await press("Look down the side of the seat")
    await press("practice MTCG 10")
    await sees("Ethereum took 0.002 E🔷H")
    await press("That’s the last one")
  })
  await play("name", "supply", async ({ press, type, sees }) => {
    await type("Its name", "Moth Money")
    await type("Three to five letters for short", "moth")
    await press("Moon")
    await sees("It will look like this: M🌙TH")
    await press("Make it")
    await sees("Moth Money (M🌙TH)")
  })
  await play("effort", "earning", async ({ press, type, sees }) => {
    await type("What turns up?", "a secretwarm lantern")
    await press("Hang it on the wall")
    await sees("M🌙TH: a few more have opened up")
  })
  await play("promise", "backing", async ({ press, type, sees }) => {
    await press("A two-line poem")
    await press("5")
    await type("A two-line poem", "secretpoem")
    await press("Hand it over")
    await sees("4 more people are at the door")
  })
  await play("fee", "fee", async ({ press, sees }) => {
    await press("Swap them for beans")
    await press("Swap them back")
    await sees("Tokens 99.0025")
    await press("Again, ten times")
    await sees("The bell rings twenty times.")
  })
  await play("price", "asking price", async ({ press, sees }) => {
    await press("Open the stall for a day")
    await press("Ask for less", 8)
    await press("Wait another day")
    await sees("hands over 2 beans")
  })
  await play("days", "risk", async ({ press, sees }) => {
    await press("25 of 100 beans")
    await press("Do nothing", 7)
    await press("Same choices, a different week")
    await sees("You did exactly the same things.")
  })
  await play("jars", "budget", async ({ press, sees }) => {
    await press("Put one in Spending", 20)
    await press("Have the week")
    await sees("Left over:")
  })
  await play("vote", "council", async ({ press, sees }) => {
    await press("Robert")
    await sees("Dan gets the 30.")
    await press("Count them again, by tokens held")
    await sees("Lord Edworthy gets the 30.")
  })
  await play("ask", "proposal", async ({ press, type, sees }) => {
    await type("What will you make or do?", "a secretsong about the lamp")
    await type("Who does it help?", "the galley")
    await type("How will people know it’s done well?", "it has three verses")
    await type("How much of the 50 would you need?", "20")
    await press("Read it to the crew")
    await press("That’s my page")
    await sees("Copy my page")
  })

  check("thirteen trophies, and 130 gems", (await page.locator(".raven-wallet__trophies li").count()) === 13 && (await page.getByText("Raven Gems 130").isVisible()))
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${kind}-page.png`, fullPage: true })
  // Botty's shelf: a cover, something for the pocket, and a cover swapped for another.
  const shelf = page.locator("details", { has: page.locator("summary", { hasText: "Botty’s shelf" }) })
  await shelf.locator("summary").click()
  await shelf.getByRole("button", { name: /^Take a night sky cover/ }).click()
  await shelf.getByRole("button", { name: /^Take a map/ }).click()
  check("the shelf takes gems", await page.getByText("Raven Gems 60").isVisible())
  const purse = page.locator("section[aria-labelledby=raven-purse]")
  if (SHOTS) await purse.screenshot({ path: `${SHOTS}/${kind}-shelf.png` })
  await shelf.getByRole("button", { name: /^Take a brass cover/ }).click()
  check("a new cover gives the old one's back", await page.getByText("Raven Gems 50").isVisible())
  if (SHOTS) await purse.screenshot({ path: `${SHOTS}/${kind}-shelf-brass.png` })
  const names = page.locator("details", { has: page.locator("summary", { hasText: "The names you’ll meet" }) })
  await names.locator("summary").click()
  check("real names beside practice ones", (await names.getByRole("listitem").count()) === 14)
  if (SHOTS) await names.screenshot({ path: `${SHOTS}/${kind}-names.png` })
  check("shelf: no sideways scroll", (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
  // The tavern: a reward, a decline, a bounty, a gift, one of their own, a trap and a new week.
  const tavern = page.locator("section[aria-labelledby=raven-tavern-board]")
  const fold = (title) => tavern.locator("details", { has: page.locator("summary", { hasText: title }) })
  const tap = (title, name) => fold(title).getByRole("button", { name, exact: true }).click()
  const snap = async (title, name) => SHOTS && fold(title).screenshot({ path: `${SHOTS}/${kind}-tavern-${name}.png` })
  const reads = async (what, where, text) => check(`tavern: ${what}`, (await where.innerText()).replace(/\s+/g, " ").includes(text))
  for (const t of ["Take a turn", "The bounty board", "Put up a bounty of your own", "The donation board", "Where every token went"]) await fold(t).locator("summary").click()
  await tap("Take a turn", "Move the piano with Otto")
  await reads("a turn pays both", fold("Take a turn"), "5 SW🐝RM for you, and 5 for them.")
  const wall = fold("The bounty board").locator("li", { has: page.locator("h4", { hasText: "Two lines for the wall" }) }).first()
  await wall.locator("textarea").fill("secretline")
  await wall.getByRole("button", { name: "Hand it in" }).click()
  await reads("work that misses is declined", wall, "Declined.")
  await wall.locator("textarea").fill("secretline\nanother")
  await wall.getByRole("button", { name: "Hand it in" }).click()
  await reads("work that fits is paid", wall, "Accepted. 10 SW🐝RM is yours.")
  await snap("The bounty board", "board")
  await tap("The donation board", "Buy a round for 5")
  await reads("a round isn’t a gift", fold("The donation board"), "it isn’t on the board")
  await tap("The donation board", "Give 5")
  await reads("a gift is on the board", fold("The donation board"), "You: 5 so far")
  await tap("The donation board", "Count it by how much they had to give")
  await snap("The donation board", "gifts")
  await tap("Put up a bounty of your own", "A song for the lamp")
  await tap("Put up a bounty of your own", "It has a verse about the lamp, and somebody sings it")
  await fold("Put up a bounty of your own").getByRole("group", { name: "How many people" }).getByRole("button", { name: "2" }).click()
  await snap("Put up a bounty of your own", "yours")
  await tap("Put up a bounty of your own", "Lock it and put it up")
  await tap("Put up a bounty of your own", "Accept and pay 5")
  await tap("Put up a bounty of your own", "Decline")
  await tap("Put up a bounty of your own", "Take it down and get 5 back")
  await reads("what isn’t paid comes back", tavern, "M🌙TH you hold 95")
  await snap("Where every token went", "ledger")
  await tavern.getByRole("button", { name: "Start a new week" }).click()
  await reads("a new week", tavern, "Week 2")
  await fold("The bounty board").locator("summary").click()
  await tap("The bounty board", "Leave it alone")
  await reads("a trap", fold("The bounty board"), "It never needs your recovery phrase.")
  check("tavern: no sideways scroll", (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
  if (SHOTS) await tavern.screenshot({ path: `${SHOTS}/${kind}-tavern.png` })
  await page.waitForTimeout(700)
  await page.reload()
  await nav("Wallet").catch(() => {})
  await page.getByText("Raven Gems 50").waitFor().then(() => check("still there after a reload", true), () => check("still there after a reload", false))
  check("with the token’s name", await page.getByText(/Moth Money/).first().isVisible())
  check("and nothing that was written", !/secret/.test(await page.content()))
  check("nothing talks to another server", outside.length === 0)
  check("no page errors", errors.length === 0)
  await browser.close()
  console.log(`\n${failed} failed`, errors, outside)
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
