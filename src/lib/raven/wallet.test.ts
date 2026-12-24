import { makeCopy, openCopy, contents } from "./backup"
import { pathOn, shipPage } from "./paths"
import { applyAction, startVoyage, type Voyage } from "./voyage"
import { CARDS, ROUNDS, changeWallet, creatorTokens, dealCards, gems, makeAddress, sameAddress, slip, type WalletChange } from "./wallet"

const wallet = (v: Voyage, change: WalletChange) => applyAction(v, { type: "paths", change: { do: "wallet", change } })

describe("the practice wallet", () => {
  it("is off for older saves, and opens first when it is the only path", () => {
    let v = startVoyage("2026-12-24")
    expect(pathOn(v, "wallet")).toBe(false)
    v = applyAction(v, { type: "paths", change: { do: "set", path: "wallet", on: true } })
    v = applyAction(v, { type: "paths", change: { do: "set", path: "voyage", on: false } })
    expect(shipPage(v)).toBe("wallet")
  })

  it("comes back only for the cards in the order they were dealt", () => {
    const cards = dealCards()
    expect([...cards].sort()).toEqual(CARDS.map((c) => c.id).sort())
    let b = changeWallet(undefined, { do: "open", address: "RAVEN-AAAA-BBBB" })
    expect(changeWallet(b, { do: "lose" })).toBe(b) // nothing to get it back with yet
    b = changeWallet(changeWallet(b, { do: "deal", cards }), { do: "lose" })
    expect(changeWallet(b, { do: "find", cards: [cards[1], cards[0], ...cards.slice(2)] })?.lost).toBe(true)
    b = changeWallet(b, { do: "find", cards })
    expect(b?.lost).toBeUndefined()
    expect(b?.done).toEqual(["lose"])
    expect(changeWallet(b, { do: "deal", cards: cards.slice(1) })).toBe(b)
  })

  it("pays each activity once, and never touches the stars", () => {
    const start = startVoyage("2026-12-24")
    let v = wallet(start, { do: "open", address: makeAddress() })
    for (let i = 0; i < 3; i++) v = wallet(v, { do: "done", id: "pockets" })
    expect([gems(v.paths?.purse), creatorTokens(v.paths?.purse)]).toEqual([10, 1])
    expect({ ...v, paths: undefined }).toEqual({ ...start, paths: undefined })
    expect(wallet(v, { do: "clear" }).paths?.purse).toBeUndefined()
  })

  it("knows its own address, and one letter out isn't it", () => {
    for (let i = 0; i < 50; i++) {
      const a = makeAddress()
      expect(sameAddress(` ${a.toLowerCase().replaceAll("-", " ")}`, a)).toBe(true)
      expect(sameAddress(slip(a), a)).toBe(false)
    }
  })

  it("lets every message be left alone at no cost", () => {
    for (const m of ROUNDS.flat()) {
      expect(m.replies.find((r) => r.label === "Don’t answer")?.gone).toBeUndefined()
      expect(m.replies.some((r) => r.gone)).toBe(true)
    }
  })

  it("goes into a saved copy and out again", async () => {
    const v = wallet(wallet(startVoyage("2026-12-24"), { do: "open", address: makeAddress() }), { do: "done", id: "asking" })
    const opened = await openCopy(await makeCopy(v, new Date("2026-12-24T09:00:00Z"), "four teaspoons in a hat"), "four teaspoons in a hat")
    expect(opened.is === "copy" && opened.copy.voyage.paths).toEqual(v.paths)
    expect(contents(v)).toContain("1 wallet trophy")
  })
})
