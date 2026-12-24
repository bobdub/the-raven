import { describe, expect, it } from "vitest"
import { ADVENTURES, PLACE_TRIPS } from "./careLines"
import { keepsakes, placesKnown } from "./places"
import { QUEST_CATALOGUE } from "./questCatalogue"
import { applyAction, finish, startVoyage, type Voyage } from "./voyage"

const DAY = "2026-12-24"
const heard = (n: number): Voyage => ({ ...startVoyage(DAY), care: { met: true, trips: Array.from({ length: n }, () => ({ day: DAY, back: 0, heard: true as const })) } })

describe("the places Bob goes", () => {
  it("are the five from the show, each with one job", () => {
    expect(PLACE_TRIPS.map((t) => t.place.name)).toEqual(["Pirate Bay", "The Five Pools", "The Trading Dimension", "The Dead Internet Dimension", "Mythtropica"])
    expect(PLACE_TRIPS.map((t) => t.place.quest)).toEqual(QUEST_CATALOGUE.filter((q) => q.room === "place").map((q) => q.id))
  })

  it("opens a place's job when its story has been heard, and not before", () => {
    const at = ADVENTURES.findIndex((a) => a.place?.name === "Pirate Bay")
    const before = heard(at)
    expect(placesKnown(before)).toEqual([])
    expect(applyAction(before, { type: "acceptQuest", id: "q-place-pirate-bay" })).toBe(before)
    const after = heard(at + 1)
    expect(placesKnown(after).map((p) => p.place.name)).toEqual(["Pirate Bay"])
    expect(applyAction(after, { type: "acceptQuest", id: "q-place-pirate-bay" }).goals.at(-1)!.id).toBe("q-place-pirate-bay")
  })

  it("finds the keepsake the first time the job is done, and keeps it", () => {
    let v = applyAction(heard(20), { type: "acceptQuest", id: "q-place-five-pools" })
    expect(keepsakes(v).some((k) => k.found)).toBe(false)
    v = finish(v, "q-place-five-pools")
    v = applyAction(v, { type: "remove", id: "q-place-five-pools" })
    expect(keepsakes(v).filter((k) => k.found).map((k) => k.place.keepsake)).toEqual(["A black pebble that shows the sky"])
  })
})
