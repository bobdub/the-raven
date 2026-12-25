import { makeCopy, openCopy } from "./backup"
import { startVoyage } from "./voyage"
import { changeWallet, gems, type WalletBook } from "./wallet"
import {
  JOBS,
  OFFERS,
  OWN_START,
  ROUND,
  PRACTICE_SUPPLY,
  TRAP,
  TURN_PAY,
  changeTavern,
  donors,
  handedIn,
  isTavern,
  ledger,
  locked,
  offersFor,
  openTavern,
  ownOut,
  postOver,
  review,
  total,
  type Offer,
  type Tavern,
  type TavernAct,
} from "./walletTavern"

const go = (t: Tavern, ...acts: TavernAct[]): Tavern => acts.reduce((x, a) => changeTavern(x, a)!, t)
/** Work that meets each bounty, as a player would write it. */
const WORK: Record<string, string> = {
  wall: "A chimney\nA cat on it",
  sign: "Shut it",
  question: "Why?",
  aboard: "Hello, sit anywhere, the kettle is on and nobody is in charge",
  spell: "Towels Away",
  best: "The part where the dog drives the boat away",
  chair: "Three legs. No regrets.",
  colour: "It is like the inside of a peach",
  seat: "The third stair, after lunch",
  tea: "Get up\nGo down\nKettle",
  purse: "Who is it for?",
  next: "It rang the bell\nThen it left",
}
const fair = OFFERS.filter((o) => !o.late)

describe("the crew's bounties", () => {
  it("says what counts as done, pays for it, and declines what doesn't meet it", () => {
    for (const o of fair) expect(review(o, WORK[o.id]), o.id).toBe("paid")
    for (const o of OFFERS) {
      expect(review(o, "  "), o.id).toBe("declined")
      const bad = /or fewer/.test(o.done) ? "word ".repeat(30) : "no"
      expect(review(o, bad), o.id).toBe("declined")
      expect(o.no.length).toBeGreaterThan(0)
      expect(o.taken).toBeLessThan(o.places)
    }
    expect(OFFERS.filter((o) => o.late)).toHaveLength(1)
  })

  it("pays each one once, and nothing for a decline or a lost place", () => {
    const t = openTavern()
    const claim = (id: string, work = WORK[id]): TavernAct => ({ act: "claim", id, work })
    expect(go(t, claim("wall", "one line"))).toBe(t)
    const paid = go(t, claim("wall"), claim("wall"), claim("wall"))
    expect(paid.have).toBe(10)
    expect(go(t, claim("chair")).have).toBe(0) // not up this week
    let late = t
    while (!late.open.includes("chair")) late = go(late, { act: "week" })
    expect(go(late, claim("chair")).have).toBe(late.have)
  })
})

describe("where the tokens are", () => {
  it("never makes or loses one, whatever anybody does for 200 weeks", () => {
    let seed = 7
    const random = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n
    let t = openTavern()
    for (let i = 0; i < 2000; i++) {
      const o = offersFor(t.week)[random(3)]
      const acts: TavernAct[] = [
        { act: "turn" },
        { act: "claim", id: o.id, work: WORK[o.id] },
        { act: "claim", id: o.id, work: "" },
        { act: "give", n: 1 + random(12) },
        { act: "round" },
        { act: "post", job: JOBS[random(3)].id, clear: random(2) === 1, reward: [5, 10, 20][random(3)], places: 1 + random(3) },
        { act: "judge", yes: random(2) === 1 },
        { act: "down" },
        { act: "week" },
        { act: "give", n: t.have },
      ]
      t = go(t, acts[random(acts.length)])
      expect(total(t)).toBe(PRACTICE_SUPPLY)
      expect(Math.min(t.have, t.vault, t.crew, t.own, ownOut(t))).toBeGreaterThanOrEqual(0)
      expect(isTavern(t)).toBe(true)
    }
    expect(t.week).toBeGreaterThan(100)
    expect(t.log.length).toBeLessThanOrEqual(40)
  })

  /** Plays every bounty and turn each week, and gives everything back or nothing. */
  const weeks = (giving: boolean) => {
    let t = openTavern()
    const down: number[] = []
    for (let w = 0; w < 24; w++) {
      t = go(t, { act: "turn" }, ...offersFor(t.week).map((o: Offer): TavernAct => ({ act: "claim", id: o.id, work: WORK[o.id] })))
      if (giving) t = go(t, { act: "give", n: t.have })
      down.push(3 - t.open.length)
      expect(t.open.length, `week ${t.week}`).toBeGreaterThan(0)
      t = go(t, { act: "week" })
    }
    return down.reduce((a, b) => a + b)
  }
  it("covers fewer bounties when nobody gives, and always at least one", () => {
    const [none, all] = [weeks(false), weeks(true)]
    expect(none).toBeGreaterThan(0)
    expect(all).toBeLessThan(none)
  })

  it("refuses what somebody hasn't got", () => {
    const t = openTavern()
    for (const a of [{ act: "give", n: 1 }, { act: "give", n: 0 }, { act: "give", n: -5 }, { act: "give", n: 0.5 }, { act: "round" }, { act: "judge", yes: true }, { act: "down" }] as TavernAct[]) expect(go(t, a)).toBe(t)
    expect(go(t, { act: "turn" }, { act: "turn" }).have).toBe(TURN_PAY)
  })
})

describe("the donation board", () => {
  it("counts gifts and not drinks, and can be counted another way", () => {
    let t = go(openTavern(), { act: "turn" }, { act: "claim", id: "wall", work: WORK.wall }, { act: "round" })
    expect(t.have).toBe(15 - ROUND)
    expect(donors(t, "amount").some((d) => d.you)).toBe(false)
    t = go(t, { act: "give", n: 10 })
    expect(donors(t, "amount")[0].who).toBe("Lord Edworthy")
    expect(donors(t, "share")[0]).toMatchObject({ who: "You", gave: 10, share: 67 })
  })
})

describe("a bounty of your own", () => {
  const post: TavernAct = { act: "post", job: "door", clear: true, reward: 20, places: 2 }
  it("locks the pay first, pays once for each place, and gives the rest back", () => {
    let t = go(openTavern(), post)
    expect([t.own, ownOut(t)]).toEqual([60, 0])
    expect(go(t, post)).toBe(t) // one at a time
    t = go(t, { act: "judge", yes: true }, { act: "judge", yes: false })
    expect([t.own, ownOut(t)]).toEqual([60, 20])
    t = go(t, { act: "down" })
    expect([t.own, t.post, ownOut(t)]).toEqual([80, undefined, 20])
  })

  it("can't lock more than they hold, and stops when every place is paid", () => {
    let t = go(openTavern(), { act: "post", job: "song", clear: false, reward: 20, places: 3 }, { act: "judge", yes: true }, { act: "judge", yes: true }, { act: "judge", yes: true })
    expect(postOver(t.post!)).toBe(true)
    t = go(t, { act: "down" })
    expect(t.own).toBe(40)
    expect(go(t, { act: "post", job: "song", clear: false, reward: 20, places: 3 })).toBe(t)
    expect(OWN_START).toBe(100)
  })

  it("brings back work that fits more often when done is spelled out", () => {
    for (const j of JOBS) {
      const fits = (clear: boolean) => handedIn({ job: j.id, clear }).filter((h) => h.fits).length
      expect(fits(true)).toBeGreaterThan(fits(false))
    }
  })
})

describe("what it says and saves", () => {
  it("doesn't state the numbers Swarm Space hasn't settled, or promise money", () => {
    const said = JSON.stringify([OFFERS, JOBS, TRAP.task])
    expect(said).not.toMatch(/credits?\b|get rich|investment|guarantee/i)
  })

  it("never touches gems, and keeps nothing that was written", async () => {
    const book: WalletBook = { address: "RAVEN-AAAA-BBBB", done: ["name"], token: { name: "Moth", symbol: "MOTH" } }
    const next = changeWallet(book, { do: "tavern", act: { act: "claim", id: "sign", work: "secret thing" } })!
    expect(gems(next)).toBe(gems(book))
    expect(next.tavern?.have).toBe(5)
    expect(JSON.stringify(next)).not.toContain("secret")
    expect(ledger(next.tavern!, "MOTH")[0]).toBe("Week 1. You were paid 5 for “A shorter sign”.")
    const v = { ...startVoyage("2026-12-25"), paths: { wallet: true, purse: next } }
    const opened = await openCopy(await makeCopy(v, new Date("2026-12-25T10:00:00"), "four teaspoons in a hat"), "four teaspoons in a hat")
    expect(opened.is === "copy" && opened.copy.voyage.paths?.purse).toEqual(next)
  }, 30000)

  it("starts the tavern again if a save doesn't add up", () => {
    const t = openTavern()
    for (const bad of [null, "x", {}, { ...t, have: 500 }, { ...t, vault: -1 }, { ...t, open: "wall" }, { ...t, log: [null] }, { ...t, post: { job: "moon" } }, { ...t, own: 900 }]) {
      expect(isTavern(bad)).toBe(false)
      expect(changeTavern(bad as Tavern, { act: "open" })).toEqual(t)
    }
    expect(locked(t)).toBeGreaterThan(0)
  })
})
