import { ACTIVITIES, NAMES, changeWallet, dealCards, gems, type WalletBook } from "./wallet"
import { makeCopy, openCopy } from "./backup"
import { startVoyage } from "./voyage"
import { THINGS, inWallet, type ThingId } from "./walletShelf"
import { ASKS, JAR_TOTAL, JAR_WEEKS, PURSE, STALLS, START, WEEKS, awkward, isToken, move, playWeek, proposalText, runWeek, show, tally, thereAndBack, ticker, tidySymbol, worth, type AskId, type Jars } from "./walletLessons"

const book = (over: Partial<WalletBook> = {}): WalletBook => ({ address: "RAVEN-AAAA-BBBB", done: [], ...over })

describe("the shape of every activity", () => {
  it("has thirteen, each with its own trophy and word", () => {
    expect(ACTIVITIES).toHaveLength(13)
    expect(new Set(ACTIVITIES.map((a) => a.trophy)).size).toBe(13)
    expect(new Set(ACTIVITIES.map((a) => NAMES[a.id].word)).size).toBe(13)
  })

  it("starts within 25 words, and never says the word first", () => {
    for (const a of ACTIVITIES) {
      const said = [a.title, a.about, ...a.lines.map((l) => l.text)].join(" ")
      expect(a.lines.map((l) => l.text).join(" ").split(/\s+/).length, a.id).toBeLessThanOrEqual(25)
      expect(said.toLowerCase(), a.id).not.toMatch(new RegExp(`\\b${NAMES[a.id].word}\\b`))
    }
  })

  it("doesn't teach the numbers Swarm Space hasn't settled, or promise money", () => {
    const words = JSON.stringify([ACTIVITIES, NAMES, ASKS, JAR_WEEKS])
    expect(words).not.toMatch(/credits?\b|launch(ing)? costs|\d+ SWARM|get rich|profit|investment|guarantee/i)
  })
})

describe("your token", () => {
  it("takes a name and three to five letters, and survives new cards", () => {
    expect(tidySymbol("m0-oth coin")).toBe("MOTHC")
    for (const bad of [{ name: " ", symbol: "MOTH" }, { name: "Moth", symbol: "MO" }, { name: "x".repeat(31), symbol: "MOTH" }, null, {}]) expect(isToken(bad)).toBe(false)
    const token = { name: "Moth Money", symbol: "MOTH" }
    let b = changeWallet(book(), { do: "token", token })
    expect(b?.done).toEqual(["name"])
    b = changeWallet(b, { do: "deal", cards: dealCards() })
    expect(b?.token).toEqual(token)
    expect(gems(b)).toBe(10)
    expect(changeWallet(b, { do: "token", token: { name: "", symbol: "MOTH" } })).toBe(b)
  })
})

describe("a picture in a token's name", () => {
  it("takes the place of one letter, never the first, and only one from the list", () => {
    expect(["MOTH", "OAK", "BRR", "SWARM"].map((symbol) => ticker({ symbol, picture: "moon" }))).toEqual(["M🌙TH", "O🌙K", "B🌙R", "SW🌙RM"])
    expect(ticker({ symbol: "MOTH" })).toBe("MOTH")
    expect(isToken({ name: "Moth", symbol: "MOTH", picture: "moon" })).toBe(true)
    expect(isToken({ name: "Moth", symbol: "MOTH", picture: "yacht" })).toBe(false)
  })
})

describe("Botty's shelf", () => {
  const all = book({ done: ACTIVITIES.map((a) => a.id) })
  const take = (b: WalletBook, id: ThingId) => changeWallet(b, { do: "take", id })!

  it("costs more than there are gems, and everything goes back for what it cost", () => {
    expect(THINGS.reduce((n, t) => n + t.price, 0)).toBeGreaterThan(gems(all))
    let b = all
    for (const t of THINGS) b = take(b, t.id)
    expect(gems(b)).toBeGreaterThanOrEqual(0)
    for (const t of inWallet(b)) b = changeWallet(b, { do: "return", id: t.id })!
    expect(gems(b)).toBe(130)
  })

  it("fits one cover, and gives the old one's gems back", () => {
    const b = take(take(all, "moss"), "brass")
    expect(b.things).toEqual(["brass"])
    expect(gems(b)).toBe(80)
  })

  it("gives nothing away, and shrugs at a saved copy with nonsense in it", () => {
    const poor = book({ done: ["fee"] })
    expect(take(poor, "map")).toBe(poor)
    expect(gems(take(poor, "receipt"))).toBe(0)
    expect(changeWallet(poor, { do: "return", id: "map" })).toBe(poor)
    for (const things of ["moss", 4, ["a yacht"], null]) {
      const odd = { ...poor, things } as unknown as WalletBook
      expect([inWallet(odd).length, gems(odd)]).toEqual([0, 10])
      expect(take(odd, "receipt").things).toEqual(["receipt"])
      expect(() => changeWallet(odd, { do: "return", id: "map" })).not.toThrow()
    }
  })
})

describe("a saved copy", () => {
  it("brings the token's name back, and an older one still opens", async () => {
    const now = new Date("2026-12-24T10:00:00")
    const token = { name: "Moth Money", symbol: "MOTH" }
    for (const purse of [book({ done: ["name"], token, things: ["receipt"] }), book({ done: ["pockets"] })]) {
      const v = { ...startVoyage("2026-12-24"), paths: { wallet: true, purse } }
      const opened = await openCopy(await makeCopy(v, now, "four teaspoons in a hat"), "four teaspoons in a hat")
      expect(JSON.stringify(opened)).toContain(JSON.stringify(purse))
    }
  }, 30000)
})

describe("trading", () => {
  it("costs half a percent each way", () => {
    expect(show(thereAndBack(100))).toBe("99.0025")
    expect(Math.round(thereAndBack(thereAndBack(100), 10))).toBe(90)
    // A price that went the right way, and still not enough.
    expect(thereAndBack(100, 1, 0.005)).toBeLessThan(100)
    expect(thereAndBack(100, 1, 0.005)).toBeGreaterThan(thereAndBack(100))
  })

  it("has one stall that can sell and one that can't", () => {
    const most = (i: number) => Math.max(...STALLS[i].visitors.map((v) => v ?? 0))
    expect(most(0)).toBeGreaterThanOrEqual(1)
    expect(most(1)).toBe(0)
  })

  it("never makes or loses beans on the day of a trade", () => {
    for (const price of [6, 10, 19]) {
      const all = move(START, "buy", price)
      expect(worth(all, price)).toBeCloseTo(worth(START, price))
      expect(worth(move(all, "sell", price), price)).toBeCloseTo(worth(START, price))
    }
  })

  it("gives the same choices a different end in a different week", () => {
    for (const w of WEEKS) expect(w).toHaveLength(8)
    const hold = Array(7).fill("hold") as "hold"[]
    expect(new Set(WEEKS.map((w) => playWeek(w, hold))).size).toBe(3)
    const out = ["sell", ...Array(6).fill("hold")] as ("sell" | "hold")[]
    expect(WEEKS.map((w) => playWeek(w, out))).toEqual([100, 100, 100])
  })
})

describe("the purse", () => {
  it("pays every cost once, and loses no tokens", () => {
    const splits: Jars[] = [{ spend: 20, keep: 0, share: 0 }, { spend: 0, keep: 20, share: 0 }, { spend: 0, keep: 0, share: 20 }, { spend: 10, keep: 7, share: 3 }]
    for (const jars of splits)
      for (const week of JAR_WEEKS) {
        const { paid, left } = runWeek(jars, week)
        const spent = paid.reduce((n, p) => n + p.amount - p.short, 0)
        expect(spent + left.spend + left.keep + left.share).toBe(JAR_TOTAL)
        expect(Math.min(left.spend, left.keep, left.share)).toBeGreaterThanOrEqual(0)
      }
  })

  it("gives a different winner by head and by tokens, whoever the player votes for", () => {
    for (const a of ASKS) {
      expect(tally(a.id as AskId, "head").winner).toBe("dan")
      expect(tally(a.id as AskId, "tokens").winner).toBe("edworthy")
    }
    expect(ASKS.reduce((n, a) => n + a.amount, 0)).toBeGreaterThan(PURSE)
  })

  it("asks one awkward question, and always has one", () => {
    const p = { what: "A song about the lamp", who: "the galley", good: "it has three verses", amount: "20" }
    expect(awkward({ ...p, amount: "90" }).speaker).toBe("Roger")
    expect(awkward({ ...p, good: "it sounds nice" }).speaker).toBe("Bob")
    expect(awkward({ ...p, who: "everyone" }).speaker).toBe("Mike")
    expect(awkward(p).speaker).toBe("Lord Edworthy")
    expect(proposalText(p).split("\n")).toHaveLength(4)
  })
})
