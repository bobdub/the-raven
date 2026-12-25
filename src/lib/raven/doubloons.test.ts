import { describe, expect, it } from "vitest"
import { ADVENTURES } from "./careLines"
import { DEFAULT_PREFS } from "./crew"
import { CREW_THANKS, WARES, cabinThings, codeIs, crewThanks, doubloonsFound, doubloonsShown, giftMessage, givenTo, newCode, purse, readCode, type DoubloonChange } from "./doubloons"
import { responseFor } from "./scenes"
import { CREW_ROSTER } from "./talk"
import { applyAction, finish, startVoyage, type Voyage } from "./voyage"

const DAY = "2026-12-24"
const heard = (n: number): Voyage => ({ ...startVoyage(DAY), care: { met: true, trips: Array.from({ length: n }, () => ({ day: DAY, back: 0, heard: true as const })) } })
const change = (v: Voyage, c: DoubloonChange) => applyAction(v, { type: "doubloons", change: c })

describe("finding dubbloons", () => {
  it("brings the same from each journey, more from the show's places, and counts journeys made before", () => {
    expect(doubloonsShown(heard(0))).toBe(false)
    expect(purse(heard(1))).toBe(5)
    expect(purse(heard(3))).toBe(20) // the third is Pirate Bay
    expect(doubloonsFound(heard(ADVENTURES.length))).toBe((ADVENTURES.length - 5) * 5 + 5 * 10)
  })
  it("brings nothing until the story is heard, and nothing for goals or check-ins", () => {
    let v = heard(1)
    v = { ...v, care: { ...v.care, trips: [...v.care!.trips!, { day: DAY, back: 0 }] } }
    for (const g of ["bed", "wash", "galley", "work", "greeting"]) v = finish(v, g)
    v = applyAction(v, { type: "care", change: { do: "mood", id: "m", mood: 1 } })
    expect(purse(v)).toBe(5)
  })
  it("finds some under a place's keepsake, once, and only the self-care app says so", () => {
    const v = applyAction(heard(3), { type: "acceptQuest", id: "q-place-pirate-bay" })
    const done = finish(v, "q-place-pirate-bay")
    expect(purse(done) - purse(v)).toBe(10)
    expect(responseFor(v, done, DEFAULT_PREFS, true)!.result).toContain("10 dubbloons under it")
    expect(responseFor(v, done)!.result).not.toContain("dubbloon")
    const again = finish({ ...done, day: "2026-12-25" }, "q-place-pirate-bay")
    expect(purse(again)).toBe(purse(done))
  })
})

describe("spending and giving dubbloons", () => {
  it("buys a thing once, and only with enough", () => {
    const v = heard(3)
    expect(change(v, { do: "buy", id: "throne" })).toBe(v)
    const hat = change(v, { do: "buy", id: "hat" })
    expect(purse(hat)).toBe(5)
    expect(cabinThings(hat).map((x) => x.id)).toEqual(["hat"])
    expect(change(hat, { do: "buy", id: "hat" })).toBe(hat)
  })
  it("gives to the crew, who thank you differently the second time, and never changes a friendship", () => {
    const v = heard(3)
    const once = change(v, { do: "giveCrew", crew: "mike", amount: 5 })
    expect([purse(once), givenTo(once, "mike")]).toEqual([15, 5])
    expect(crewThanks(once, "mike")).not.toBe(crewThanks(v, "mike"))
    expect(once.care).toBe(v.care)
    for (const amount of [0, -5, 2, 500]) expect(change(v, { do: "giveCrew", crew: "mike", amount })).toBe(v)
    expect(change(v, { do: "giveCrew", crew: "death", amount: 1 })).toBe(v)
  })
  it("wraps some for a friend, whose app opens the code once", () => {
    const code = newCode(10)
    const mine = change(heard(3), { do: "wrap", code })
    expect(purse(mine)).toBe(10)
    expect(change(mine, { do: "open", code })).toBe(mine)
    const theirs = change(startVoyage(DAY), { do: "open", code: giftMessage(code).toLowerCase() })
    expect([purse(theirs), codeIs(theirs, code)]).toEqual([10, "opened"])
    expect(change(theirs, { do: "open", code })).toBe(theirs)
    expect(change(heard(1), { do: "wrap", code })).toEqual(heard(1))
  })
  it("reads a code out of a message and refuses a mistyped or made-up amount", () => {
    const code = newCode(5, () => new Uint8Array([1, 2, 3, 4, 5, 6]))
    expect(readCode(`here! ${code}.`)).toEqual({ code, amount: 5 })
    expect(readCode(code.replace("RAVEN-5", "RAVEN-20"))).toBeNull()
    expect(readCode(code.replace("RAVEN-5", "RAVEN-99"))).toBeNull()
    expect(readCode(code.slice(0, -1))).toBeNull()
    const swapped = code.slice(0, 8) + code[9] + code[8] + code.slice(10)
    expect(readCode(swapped)).toBeNull()
  })
  it("has different wares, and something to say for everybody", () => {
    expect(new Set(WARES.map((x) => x.id)).size).toBe(WARES.length)
    expect(new Set(WARES.map((x) => x.icon)).size).toBe(WARES.length)
    expect(CREW_ROSTER.every((c) => CREW_THANKS[c.id].every(Boolean))).toBe(true)
  })
})
