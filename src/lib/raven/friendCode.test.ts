import { describe, expect, it } from "vitest"
import { achievementOf, myAchievements } from "./achievements"
import { makeCopy, openCopy } from "./backup"
import { codeMessage, findCode, isCode, newFriendCode, pairId, showCode } from "./friendCode"
import { buddies, likedOf, likesHad, myCode, parcelMessage, readyParcel, shownHad, shownTo, unwrapParcel, type FriendChange, type Parcel } from "./friends"
import { STAGES } from "./ember"
import { applyAction, startVoyage, type Voyage } from "./voyage"

const APP = "https://example.test/the-raven/"
const go = (v: Voyage, ...changes: FriendChange[]) => changes.reduce((x, change) => applyAction(x, { type: "friends", change }), v)
const A = newFriendCode(() => new Uint32Array([1234567]))
const B = newFriendCode(() => new Uint32Array([42]))
const PAIR = pairId(A, B)

describe("a friend code", () => {
  it("is always eight digits, zeros at the front included", () => {
    expect(B).toMatch(/^0000042\d$/)
    for (let i = 0; i < 300; i++) expect(isCode(newFriendCode())).toBe(true)
    expect(showCode(A)).toMatch(/^1234 567\d$/)
  })
  it("notices any one wrong digit", () => {
    for (let i = 0; i < 8; i++) for (let d = 0; d < 10; d++) if (String(d) !== A[i]) expect(isCode(A.slice(0, i) + d + A.slice(i + 1))).toBe(false)
  })
  it("is found in a message, and a phone number or a date isn’t one", () => {
    for (const text of [A, showCode(A), `${A.slice(0, 4)}-${A.slice(4)}`, codeMessage(A, "Anna", APP)]) expect(findCode(text), text).toBe(A)
    for (const text of ["", "see you at six", `64${A}`, `${A}1`, "021 555 0199 22"]) expect(findCode(text), text).toBeNull()
  })
  it("makes the same friendship from both sides, and is never swapped for another", () => {
    const anna = go(startVoyage("2026-12-28"), { do: "code", code: A }, { do: "code", code: B }, { do: "addCode", code: B, name: "Ben" })
    const ben = go(startVoyage("2026-12-28"), { do: "code", code: B }, { do: "addCode", code: A, name: "Anna" })
    expect(myCode(anna)).toBe(A)
    expect(buddies(anna)[0].id).toBe(PAIR)
    expect(buddies(ben)[0].id).toBe(PAIR)
  })
  it("won’t add the player to their own list, or a code that isn’t one, or anybody before they have a code", () => {
    const v = go(startVoyage("2026-12-28"), { do: "code", code: A })
    expect(go(v, { do: "addCode", code: A, name: "Me" }, { do: "addCode", code: "12345678", name: "Who" })).toBe(v)
    const none = startVoyage("2026-12-28")
    expect(go(none, { do: "addCode", code: B, name: "Ben" }, { do: "code", code: "12345678" })).toBe(none)
  })
})

describe("achievements", () => {
  const home = { voyage: "with-mike", level: 1, day: "2026-12-01", from: 0, home: "2026-12-05" }
  const full = () => ({ ...startVoyage("2026-12-28"), sailings: [home], paths: { crew: true, wallet: true, lessons: ["log"], purse: { address: "x", done: ["pockets"] } } }) as unknown as Voyage
  const anna = () => go(full(), { do: "me", name: "Anna" }, { do: "code", code: A }, { do: "addCode", code: B, name: "Ben" })
  const ben = () => go(startVoyage("2026-12-28"), { do: "me", name: "Ben" }, { do: "code", code: B })
  const MINE = ["prize.with-mike.1", "flag.log", "trophy.pockets"]
  const shown: Parcel = { i: "parcelnumber1", p: PAIR, n: "Anna", k: "proud", a: MINE, x: "Look!" }
  const like: Parcel = { i: "parcelnumber2", p: PAIR, n: "Ben", k: "like", a: MINE.slice(0, 2) }
  const carried = (p: Parcel) => {
    const found = unwrapParcel(parcelMessage(p, APP))
    if (found.is !== "parcel") throw new Error(found.is)
    return found.parcel
  }

  it("are only the player’s own, and stay in when their path is off", () => {
    expect(myAchievements(full()).map((x) => x.id)).toEqual(MINE)
    expect(myAchievements({ ...full(), paths: { ...full().paths, crew: false, wallet: false, voyage: false } })).toEqual([])
    expect(myAchievements(startVoyage("2026-12-28"))).toEqual([])
  })
  it("look up safely, whatever the id", () => {
    for (const id of ["", "constructor", "prize.constructor.1", "prize.tavern.1", "prize.with-mike", "prize.with-mike.0", "prize.with-mike.01", "treasure.99999", "treasure.-1", "treasure.x", "pair.99", "ember.0", `ember.${STAGES.length}`, "stub.nope", "flag.__proto__", "trophy.toString", "treasure.1.1"]) expect(achievementOf(id), id).toBeNull()
    expect(achievementOf("treasure.9999")?.name).toMatch(/teaspoon$/)
    expect(achievementOf("prize.tavern.9999")).not.toBeNull()
  })
  it("go to a friend, and the like comes back", () => {
    const a = go(anna(), { do: "send", parcel: shown })
    expect([...shownTo(a, PAIR)]).toEqual(MINE)
    // Ben never typed a code: opening what Anna sent makes the same friendship.
    let b = go(ben(), { do: "open", parcel: carried(shown), add: true })
    expect(buddies(b)[0]).toMatchObject({ id: PAIR, name: "Anna" })
    expect(shownHad(b)).toHaveLength(1)
    b = go(b, { do: "send", parcel: like })
    expect([...likedOf(b, PAIR)]).toEqual(like.a)
    const liked = go(a, { do: "open", parcel: carried(like) })
    expect(likesHad(liked)).toEqual(like.a.map((id) => ({ id, by: ["Ben"] })))
    // Kindness earns nothing, and a second opening changes nothing.
    expect(liked.stars).toEqual(a.stars)
    expect(go(liked, { do: "open", parcel: like })).toBe(liked)
  })
  it("can’t be shown without having them, or liked without being shown them", () => {
    const a = anna()
    expect(go(a, { do: "send", parcel: { ...shown, a: ["trophy.fee"] } })).toBe(a)
    expect(go(a, { do: "send", parcel: { ...like, n: "Anna" } })).toBe(a)
  })
  it("hold only ids, whatever is put in, and the plain message says nothing about them", () => {
    expect(readyParcel({ ...shown, a: [...MINE, MINE[0], "goal.wash", 7, null], goals: ["wash"], day: "2026-12-05" })).toEqual(shown)
    expect(readyParcel({ ...shown, a: ["goal.wash"] })).toBeNull()
    expect(readyParcel({ ...shown, a: "flag.log" })).toBeNull()
    expect(parcelMessage(shown, APP).replace(/https:\S+/, "")).not.toMatch(/Look!|log|Pocket/)
  })
  it("are in a saved copy", async () => {
    const v = go(anna(), { do: "send", parcel: shown }, { do: "open", parcel: like })
    const opened = await openCopy(await makeCopy(v, new Date(), "four plain words here"), "four plain words here")
    expect(opened.is === "copy" && opened.copy.voyage.friends).toEqual(v.friends)
  })
})
