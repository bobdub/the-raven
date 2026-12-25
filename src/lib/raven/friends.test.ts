import { describe, expect, it } from "vitest"
import { GRAND, WARES, cabinThings, onShow, owns, purse, stock } from "./doubloons"
import { ASK_KINDS, NOTE_KINDS, PAIR_VOYAGES, POST } from "./friendLines"
import { buddies, heardFrom, lettersWith, newId, notesHad, pairPrizes, parcelIs, parcelLink, parcelMessage, readyParcel, sailDays, sails, skiesHad, unwrapParcel, wrapParcel, type FriendChange, type Parcel } from "./friends"
import { openCopy, makeCopy } from "./backup"
import { constellations } from "./constellations"
import { ALL_LEGENDS, LEGENDS } from "./legends"
import { SHARED_SHAPES, isOttosName } from "./sharedSky"
import { soundsLikeDanger } from "./chat"
import { applyAction, startVoyage, type Voyage } from "./voyage"

const APP = "https://example.test/the-raven/"
const id = (n: number) => `test${String(n).padStart(8, "0")}`
const PAIR = id(900)
const go = (v: Voyage, ...changes: FriendChange[]) => changes.reduce((x, change) => applyAction(x, { type: "friends", change }), v)
/** Treasure to spend, from journeys Bob has come home from. */
const rich = (v: Voyage, trips = 20): Voyage => ({ ...v, care: { ...v.care, trips: Array.from({ length: trips }, () => ({ day: v.day, back: 0, heard: true })) } }) as Voyage
const start = () => startVoyage("2026-12-25")
const anna = () => go(rich(start()), { do: "me", name: "Anna" }, { do: "add", id: PAIR, name: "Ben" })
const ben = () => go(rich(start()), { do: "me", name: "Ben" }, { do: "add", id: PAIR, name: "Anna" })
const from = (n: string, i: number) => ({ i: id(i), p: PAIR, n })
/** One friend wraps, the message travels, and the other opens it. */
const post = (a: Voyage, b: Voyage, parcel: Parcel): [Voyage, Voyage] => {
  const sent = go(a, { do: "send", parcel })
  expect(sent).not.toBe(a)
  const found = unwrapParcel(`Hey!\n${parcelMessage(parcel, APP)} xx`)
  if (found.is !== "parcel") throw new Error(found.is)
  return [sent, go(b, { do: "open", parcel: found.parcel })]
}
const live = (v: Voyage, day: string) => applyAction({ ...v, day }, { type: "finish", id: "bed" })

describe("a parcel", () => {
  const note: Parcel = { ...from("Zoë 👩‍👩‍👧", 1), k: "note", h: "love", x: "Ich hab dich lieb ❤️\n愛してる" }
  it("arrives as it left, whatever the alphabet, and only after the # that browsers keep to themselves", () => {
    expect(unwrapParcel(wrapParcel(note))).toEqual({ is: "parcel", parcel: note })
    const url = new URL(parcelLink(note, `${APP}?member=x#old`))
    expect(url.origin + url.pathname + url.search).toBe(APP)
    expect(unwrapParcel(url.hash)).toEqual({ is: "parcel", parcel: note })
  })
  it("survives every kind of random id", () => {
    for (let n = 0; n < 200; n++) expect(newId()).toMatch(/^[a-z0-9]{12}$/)
  })
  it("says when part is missing, when there is none and when it is too new", () => {
    const whole = wrapParcel(note)
    expect(unwrapParcel(whole.slice(0, -9)).is).toBe("broken")
    expect(unwrapParcel(whole.replace("RVN1", "RVN2")).is).toBe("newer")
    expect(unwrapParcel("see you at six").is).toBe("none")
    expect(unwrapParcel(wrapParcel({ ...note, k: "dance" } as unknown as Parcel)).is).toBe("newer")
  })
  it("takes nothing on trust", () => {
    expect(readyParcel({ ...note, h: "constructor" })).toBeNull()
    expect(readyParcel({ ...note, x: "  " })).toBeNull()
    expect(readyParcel({ ...note, i: "../../x" })).toBeNull()
    expect(readyParcel({ ...from("A", 1), k: "gift", w: "pair-0" })).toBeNull()
    expect(readyParcel({ ...from("A", 1), k: "sail", t: id(2), w: 0, d: 1 })).toBeNull()
    expect(readyParcel({ ...note, n: "A\u202Enna\u0000", x: "y".repeat(9000), goals: ["secret"] })).toEqual({ ...note, n: "A nna", x: "y".repeat(500) })
  })
  it("never puts a note’s words, or anything about the voyage, in the plain part of the message", () => {
    const words = parcelMessage(note, APP).replace(/https:\S+/, "")
    expect(words).not.toMatch(/lieb|love/i)
    expect(parcelMessage({ ...from("Anna", 3), k: "ask", h: "laugh" }, APP)).toMatch(/^Anna needs a laugh\./)
  })
})

describe("buddies", () => {
  it("both end up with the same friendship from one invitation", () => {
    const a = anna()
    const hello: Parcel = { ...from("Anna", 1), k: "hello" }
    const stranger = start()
    expect(go(stranger, { do: "open", parcel: hello })).toBe(stranger)
    const b = go(stranger, { do: "open", parcel: hello, add: true }, { do: "me", name: "Ben" })
    expect(buddies(b)).toMatchObject([{ id: PAIR, name: "Anna" }])
    const [, a2] = post(b, a, { ...from("Ben", 2), k: "note", h: "thanks", x: "Thank you for asking me." })
    expect(heardFrom(a2, PAIR)).toBe(true)
    expect(notesHad(a2)).toHaveLength(1)
    expect(a2.stars).toEqual([])
    expect(purse(a2)).toBe(purse(a))
  })
  it("opens a parcel once, and never the player’s own", () => {
    const note: Parcel = { ...from("Anna", 1), k: "note", h: "hope", x: "Soon." }
    const [a, b] = post(anna(), ben(), note)
    expect(parcelIs(a, note)).toBe("mine")
    expect(go(a, { do: "open", parcel: note })).toBe(a)
    expect(parcelIs(b, note)).toBe("opened")
    expect(go(b, { do: "open", parcel: note })).toBe(b)
  })
  it("keeps the order of letters sent on one day", () => {
    let [a, b] = post(anna(), ben(), { ...from("Anna", 1), k: "note", h: "hope", x: "one" })
    ;[b, a] = post(b, a, { ...from("Ben", 2), k: "note", h: "hope", x: "two" })
    ;[a, b] = post(a, b, { ...from("Anna", 3), k: "note", h: "hope", x: "three" })
    for (const v of [a, b]) expect(lettersWith(v, PAIR).map((l) => (l.parcel as { x: string }).x)).toEqual(["three", "two", "one"])
  })
  it("takes a buddy’s words away and leaves the presents and the purse alone", () => {
    let [a, b] = post(anna(), ben(), { ...from("Anna", 1), k: "gift", w: "hat", x: "For you" })
    ;[a, b] = post(a, b, { ...from("Anna", 2), k: "note", h: "hope", x: "one" })
    const purses = [purse(a), purse(b)]
    const drop: FriendChange = { do: "drop", id: PAIR }
    a = go(a, drop)
    b = go(b, drop)
    expect([purse(a), purse(b)]).toEqual(purses)
    expect(owns(b, "hat")).toBe(true)
    expect(JSON.stringify([a.friends, b.friends])).not.toMatch(/For you|"one"/)
  })
})

describe("presents", () => {
  it("are paid for by the sender and stand in the friend’s cabin", () => {
    const [a, b] = post(anna(), ben(), { ...from("Anna", 1), k: "gift", w: "parrot" })
    expect(purse(a)).toBe(purse(anna()) - 20)
    expect(owns(a, "parrot")).toBe(false)
    expect(purse(b)).toBe(purse(ben()))
    expect(onShow(b).map((x) => x.id)).toContain("parrot")
  })
  it("turn into their dubbloons when the friend already has one, so no treasure is made or lost", () => {
    const has = applyAction(ben(), { type: "doubloons", change: { do: "buy", id: "parrot" } })
    const [, b] = post(anna(), has, { ...from("Anna", 1), k: "gift", w: "parrot" })
    expect(purse(b)).toBe(purse(has) + 20)
    expect(cabinThings(b).filter((x) => x.id === "parrot")).toHaveLength(1)
  })
  it("can’t cost more than the player has, or come from a boat they haven’t met", () => {
    const a = anna()
    expect(go(a, { do: "send", parcel: { ...from("Anna", 1), k: "gift", w: "raven" } })).toBe(a)
    expect(go(a, { do: "send", parcel: { ...from("Anna", 1), k: "gift", w: "boat-9" } })).toBe(a)
  })
  it("from a later boat bring only themselves, not the rest of the shop", () => {
    const b = go(ben(), { do: "open", parcel: { ...from("Anna", 1), k: "gift", w: "boat-9" } })
    expect(owns(b, "boat-9")).toBe(true)
    expect(stock(b)).toHaveLength(WARES.length + GRAND.length + 2)
  })
})

describe("showing a constellation", () => {
  const withSky = (v: Voyage, name?: string): Voyage => ({ ...v, stars: [{ source: "milestone:7", colour: "silver", occurrence: null }], sky: [{ until: "milestone:7", day: "2026-12-24", ...(name && { name, legend: "kettle" }) }] }) as Voyage
  const shown: Parcel = { ...from("Anna", 1), k: "sky", c: "The Night I Rang Mum", s: "whale", x: "For you" }

  it("arrives as a name and a shape, once, and changes nothing else", () => {
    const [a, b] = post(withSky(anna(), "Soup, finally"), ben(), shown)
    expect(skiesHad(b).map((s) => s.parcel)).toEqual([shown])
    expect(go(b, { do: "open", parcel: shown })).toBe(b)
    expect(b.sky).toBeUndefined()
    expect(b.stars).toEqual(ben().stars)
    expect(purse(b)).toBe(purse(ben()))
    expect(a.sky![0].name).toBe("Soup, finally")
    expect(skiesHad(go(b, { do: "forget", i: shown.i }))).toEqual([])
  })
  it("holds only the name, the shape and the note, whatever is put in", () => {
    const extra = { ...shown, until: "milestone:7", day: "2026-12-24", legend: "kettle", area: "galley", stars: 35 }
    expect(readyParcel(extra)).toEqual(shown)
    const [a, b] = post(withSky(anna(), "Soup, finally"), ben(), extra as Parcel)
    expect(JSON.stringify([a.friends, b.friends])).not.toMatch(/kettle|galley|milestone|12-24|Soup/)
    expect(parcelMessage(shown, APP).replace(/https:\S+/, "")).not.toMatch(/Mum|whale|For you/)
  })
  it("never sends a name that goes with a part of life", () => {
    const a = withSky(anna())
    for (const c of constellations(a)[0].ideas.map((i) => i.name)) expect(go(a, { do: "send", parcel: { ...shown, c } })).toBe(a)
    for (const { name } of ALL_LEGENDS) for (const c of [name, name.replace("The ", "The Second "), `${name} 11`, `${name.replace("The ", "").toUpperCase()}!`, ` ${name}  `]) expect(isOttosName(c), c).toBe(true)
    for (const c of ["The Night I Rang Mum", "Kettle and me", "愛してる", "❤️", ""]) expect(isOttosName(c), c).toBe(false)
  })
  it("has shapes that are in nobody’s own sky", () => {
    const drawn = (x: { points: unknown; lines: unknown }) => JSON.stringify(x.points)
    const real = new Set(Object.values(LEGENDS).flat().map(drawn))
    expect(SHARED_SHAPES.filter((s) => real.has(drawn(s)) || ALL_LEGENDS.some((l) => l.id === s.id))).toEqual([])
    expect(new Set(SHARED_SHAPES.map((s) => s.id)).size).toBe(SHARED_SHAPES.length)
    for (const s of SHARED_SHAPES) {
      expect(s.points).toHaveLength(7)
      expect(new Set(s.lines.flat()).size, s.id).toBe(7)
      expect(Math.max(...s.lines.flat())).toBe(6)
    }
    expect(readyParcel({ ...shown, s: "kettle" })).toBeNull()
  })
  it("needs a constellation to show", () => {
    expect(go(anna(), { do: "send", parcel: shown })).toEqual(anna())
  })
})

describe("a voyage together", () => {
  const trip = { t: id(50), w: 3, d: 5 }
  const days = ["2026-12-25", "2026-12-27", "2026-12-28", "2027-01-02", "2027-01-09"]
  it("brings both of them half the prize, whoever finishes first", () => {
    let [a, b] = post(anna(), ben(), { ...from("Anna", 1), k: "sail", ...trip })
    expect(sails(b)[0].day).toBeUndefined()
    ;[b, a] = post(b, a, { ...from("Ben", 2), k: "aboard", ...trip })
    expect(sails(a)[0].theirs).toBe("aboard")
    const early: Parcel = { ...from("Ben", 3), k: "home", ...trip }
    for (const d of days.slice(0, 4)) b = live(b, d)
    expect(sailDays(b, sails(b)[0])).toBe(4)
    expect(go(b, { do: "send", parcel: early })).toBe(b)
    b = live(b, days[4])
    ;[b, a] = post(b, a, early)
    expect(pairPrizes(b)).toEqual([])
    for (const d of days) a = live(a, d)
    ;[a, b] = post(a, b, { ...from("Anna", 4), k: "home", ...trip })
    expect(pairPrizes(a)).toEqual([{ w: 3, with: ["Ben"] }])
    expect(pairPrizes(b)).toEqual([{ w: 3, with: ["Anna"] }])
    expect(onShow(b).at(-1)).toMatchObject({ id: "pair-3", name: PAIR_VOYAGES[3].prize })
    expect(purse(b)).toBe(purse(ben()))
    // And it can be done again.
    expect(sails(go(a, { do: "send", parcel: { ...from("Anna", 5), k: "sail", ...trip, t: id(51) } }))).toHaveLength(2)
  })
  it("counts a day once, however much was done, and nothing from before setting out", () => {
    let a = live(anna(), "2026-12-24")
    a = go({ ...a, day: "2026-12-25" }, { do: "send", parcel: { ...from("Anna", 1), k: "sail", ...trip } })
    expect(sailDays(a, sails(a)[0])).toBe(0)
    a = applyAction(live(a, "2026-12-25"), { type: "finish", id: "wash" })
    expect(sailDays(a, sails(a)[0])).toBe(1)
  })
  it("takes the friend’s word as an invitation when the first message got lost", () => {
    const b = go(ben(), { do: "open", parcel: { ...from("Anna", 9), k: "home", ...trip } })
    expect(sails(b)).toMatchObject([{ theirs: "done" }])
    expect(sails(go(b, { do: "leave", t: trip.t }))).toEqual([])
  })
})

it("is in a saved copy, and an older save opens without it", async () => {
  const [, b] = post(anna(), ben(), { ...from("Anna", 1), k: "gift", w: "hat", x: "Hi" })
  const opened = await openCopy(await makeCopy(b, new Date(), "four plain words here"), "four plain words here")
  expect(opened.is === "copy" && opened.copy.voyage.friends).toEqual(b.friends)
})

describe("the words", () => {
  const words = NOTE_KINDS.flatMap((k) => k.words)
  it("has gratitude first and most of all, and enough of everything", () => {
    expect(NOTE_KINDS[0].id).toBe("thanks")
    expect(NOTE_KINDS.every((k) => k.words.length >= 5 && k.words.length <= NOTE_KINDS[0].words.length)).toBe(true)
    expect(new Set(words).size).toBe(words.length)
    expect(new Set(NOTE_KINDS.map((k) => k.id)).size).toBe(NOTE_KINDS.length)
  })
  it("never sets off the danger check by themselves", () => {
    expect([...words, ...ASK_KINDS.map((a) => a.told)].filter((w) => soundsLikeDanger(w))).toEqual([])
  })
  it("answers every ask with a kind of note there is", () => {
    expect(ASK_KINDS.every((a) => NOTE_KINDS.some((k) => k.id === a.reply))).toBe(true)
  })
  it("keeps Botty in capitals", () => {
    const lines = [...NOTE_KINDS.flatMap((k) => k.post), ...Object.values(POST).flat(), ...PAIR_VOYAGES.map((p) => p.line)]
    expect(lines.filter((l) => l.speaker === "Botty" && l.text !== l.text.toUpperCase())).toEqual([])
  })
})
