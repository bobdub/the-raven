import { BOX, DELIVERIES, NETWORKS, TOKENS, deliver, lend, tokensOn } from "./walletNetworks"

const [mike, otto, dan] = DELIVERIES

describe("the tokens people will meet", () => {
  it("never writes a practice one the way the real one is written", () => {
    for (const t of TOKENS) {
      expect(t.name).toMatch(/^[A-Za-z ]+$/)
      expect(t.shown).toMatch(/\p{Extended_Pictographic}/u)
      // The same spelling, with a picture in place of exactly one letter.
      const at = t.shown.search(/\p{Extended_Pictographic}/u)
      const after = t.shown.replace(/^[A-Za-z ]*[^A-Za-z ]+/, "")
      expect([t.name.slice(0, at), t.name.slice(at + 1)]).toEqual([t.shown.slice(0, at), after])
    }
    expect(new Set(TOKENS.map((t) => t.shown.replace(/[A-Za-z ]/g, ""))).size).toBe(TOKENS.length)
  })

  it("only puts tokens in the box on networks they really live on", () => {
    for (const n of NETWORKS) for (const id of Object.keys(BOX[n.id])) expect(tokensOn(n.id).map((t) => t.id)).toContain(id)
  })
})

describe("which network?", () => {
  it("takes the fee in the network’s own coin", () => {
    expect(deliver(BOX, mike, "swarm", "swarm").box.swarm).toEqual({ swarm: 15, credits: 50 })
    expect(deliver(BOX, otto, "mintme", "bobdubbloon").box.mintme).toMatchObject({ bobdubbloon: 15, mintme: 2 })
    expect(deliver(BOX, dan, "ethereum", "mtcg")).toEqual({ was: "nofee", box: BOX })
    const paid = deliver(lend(BOX), dan, "ethereum", "mtcg")
    expect([paid.was, paid.box.ethereum]).toEqual(["sent", { eth: 0.008, mtcg: 8 }])
  })

  it("changes nothing when it’s the wrong token, or the right name on the wrong network", () => {
    expect(deliver(BOX, dan, "mintme", "ottoken")).toEqual({ was: "wrong", box: BOX })
    expect(deliver(BOX, dan, "mintme", "mtcg")).toEqual({ was: "strayed", box: BOX })
  })
})
