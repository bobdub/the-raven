/** Journeys with the crew: the rules in sailings.ts, and the words in tripLines.ts. */
import { describe, expect, it } from "vitest"
import { makeCopy, openCopy } from "./backup"
import { TRIP_MS } from "./care"
import { doubloonsFound, purse, stock } from "./doubloons"
import { crewLedge } from "./places"
import { catalogueQuest, questsIn } from "./questCatalogue"
import { STORIES, UNCHARTED } from "./sailingLines"
import { CREW_JOURNEYS, changeSailings, journeyNow, journeyStates, needsOf, progressOf, roadScene, routeFor, sailingState, sailingStates, sailingsFind, storyOf, whatItTook, type Plan, type SailingId } from "./sailings"
import { CREW_ROSTER } from "./talk"
import { TRIPS, type TripCrew } from "./tripLines"
import { applyAction, finish, nextDay, startVoyage, type Route, type Voyage } from "./voyage"

const DAY = "2027-01-01"
const PLAN: Plan = { snag: "tired", move: "start" }
const next = (v: Voyage, n = 1): Voyage => (n ? next({ ...v, day: nextDay(v.day) }, n - 1) : v)
const talk = (v: Voyage, crew: TripCrew) => applyAction(v, { type: "care", change: { do: "talk", crew } })
const met = (["dan", "mike", "death"] as const).reduce(talk, { ...startVoyage(DAY), goals: [] } as Voyage)
const start = (v: Voyage, voyage: SailingId = "with-dan") => changeSailings(v, { do: "start", voyage, plan: PLAN })
const work = (v: Voyage, id = "q-journey-dan", route: Route | null = null) => next(finish(applyAction(v, { type: "replace", id, route }), id))
/** One whole journey, from setting out to home. */
const go = (v: Voyage, id: SailingId): Voyage => {
  const { needs } = sailingState(v, id)!
  let w = start(v, id)
  for (let i = 0; i < needs.days; i++) w = work(w, CREW_JOURNEYS.find((r) => r.id === id)!.quests[0], i < needs.bigger ? "stretch" : null)
  return changeSailings(w, { do: "home", voyage: id })
}

describe("journeys with the crew", () => {
  it("are there for everybody aboard but Bob, who has her own", () => {
    expect(TRIPS.map((t) => t.crew).sort()).toEqual(CREW_ROSTER.map((c) => c.id).filter((id) => id !== "bob").sort())
    expect(CREW_JOURNEYS.flatMap((r) => r.quests).sort()).toEqual(questsIn("journey").map((q) => q.id).sort())
    for (const { id, trip, quests } of CREW_JOURNEYS) {
      expect(catalogueQuest(quests[0])?.giver).toBe(trip!.who)
      expect(routeFor(quests[0])?.id).toBe(id)
    }
  })

  it("open once you've met, and Death's only once he's been invited", () => {
    const v = startVoyage(DAY)
    expect(journeyStates(v)).toEqual([])
    expect(start(v)).toBe(v)
    expect(start(v, "with-death")).toBe(v)
    expect(applyAction(v, { type: "acceptQuest", id: "q-journey-death" })).toBe(v)
    expect(journeyStates(met).map((s) => [s.route.id, s.level])).toEqual([["with-mike", 1], ["with-dan", 1], ["with-death", 1]])
    // They aren't harder versions of anything, so they keep off that card.
    expect(sailingStates(met)).toEqual([])
  })

  it("ask more and give more each time, and never more than 12 days", () => {
    for (const { id } of CREW_JOURNEYS) {
      expect([1, 2, 3, 4, 5].map((l) => needsOf(id, l).days)).toEqual([3, 4, 5, 7, 8])
      expect([1, 2, 3, 4, 7, 40].map((l) => needsOf(id, l).find)).toEqual([10, 15, 20, 25, 25, 25])
      expect(needsOf(id, 40).days).toBe(12)
      for (let l = 2; l < 30; l++) expect(storyOf(id, l).prize.name).not.toBe(storyOf(id, l - 1).prize.name)
    }
  })

  it("come home with a prize for the ledge, and go further the next time", () => {
    const v = go(met, "with-dan")
    expect(purse(v)).toBe(10)
    expect(sailingState(v, "with-dan")).toMatchObject({ level: 2, sailing: null })
    expect(crewLedge(v).filter(Boolean)).toMatchObject([{ icon: "🐝", prize: { grade: 1 } }])
    let w = v
    for (let i = 0; i < 4; i++) w = go(w, "with-dan")
    expect(w.sailings!.map((s) => [s.level, !!s.home])).toEqual([[1, true], [2, true], [3, true], [4, true], [5, true]])
    expect(crewLedge(w).filter(Boolean)).toMatchObject([{ icon: "🌳", prize: { grade: 3 } }])
  })

  it("show a new scene from the road for each day that counts", () => {
    let v = start(met)
    expect(roadScene(sailingState(v, "with-dan")!)).toBeNull()
    const seen = [1, 2, 3].map(() => roadScene(sailingState((v = work(v)), "with-dan")!))
    expect(new Set(seen).size).toBe(3)
    v = work(start(changeSailings(v, { do: "home", voyage: "with-dan" })))
    expect(seen).not.toContain(roadScene(sailingState(v, "with-dan")!))
  })

  it("go with one person at a time, and keep the days when one is left for now", () => {
    let v = work(start(met))
    expect(start(v, "with-mike")).toBe(v)
    v = changeSailings(v, { do: "rest", voyage: "with-dan" })
    expect(journeyNow(v)).toBeNull()
    v = work(v) // done while it's left, so it doesn't count
    v = start(v, "with-mike")
    expect(journeyNow(v)!.route.id).toBe("with-mike")
    expect(changeSailings(v, { do: "resume", voyage: "with-dan" })).toBe(v)
    v = go(changeSailings(v, { do: "rest", voyage: "with-mike" }), "with-death")
    v = changeSailings(v, { do: "resume", voyage: "with-dan" })
    expect(sailingState(v, "with-dan")!.progress).toMatchObject({ days: 1, ready: false })
    v = work(work(v))
    expect(sailingState(v, "with-dan")!.progress).toMatchObject({ days: 3, ready: true })
    expect(whatItTook(v, v.sailings![0])).toContain("3 different days")
    expect(changeSailings(v, { do: "home", voyage: "with-dan" }).sailings![0].home).toBe(v.day)
  })

  it("don't count a day twice when one is left and picked up on the same day", () => {
    let v = finish(start(met), "q-journey-dan")
    v = changeSailings(changeSailings(v, { do: "rest", voyage: "with-dan" }), { do: "resume", voyage: "with-dan" })
    expect(progressOf(v, v.sailings![0]).days).toBe(1)
  })

  it("travel in a copy, left for now and all", async () => {
    const v = changeSailings(work(start(met)), { do: "rest", voyage: "with-dan" })
    const back = await openCopy(await makeCopy(v, new Date(), "a phrase long enough"), "a phrase long enough")
    expect(back.is === "copy" && back.copy.voyage.sailings).toEqual(v.sailings)
  }, 20_000)

  it("leave something to save for after two years of never stopping", () => {
    let v: Voyage = { ...TRIPS.reduce((w, t) => talk(w, t.crew), met) }
    let bobs: Voyage = v
    for (let n = 0; Date.parse(v.day) < Date.parse(DAY) + 730 * 86_400_000; n++) v = go(v, CREW_JOURNEYS[n % CREW_JOURNEYS.length].id)
    for (let d = 0; d < 730; d++) bobs = { ...bobs, care: { ...bobs.care, trips: [...(bobs.care?.trips ?? []), { day: DAY, back: TRIP_MS, heard: true }] } }
    const found = sailingsFind(v)
    expect(found).toBeGreaterThan(1000)
    // Less than Bob brings home, and the shop still holds more than both together.
    expect(found).toBeLessThan(doubloonsFound(bobs))
    const shop = stock({ ...bobs, day: v.day }).reduce((n, w) => n + w.price, 0)
    expect(found + doubloonsFound(bobs)).toBeLessThan(shop)
  })
})

describe("their words", () => {
  const stories = TRIPS.flatMap((t) => [...t.stories, ...(t.after ?? [])].map((s) => ({ t, s })))
  const scenes = TRIPS.flatMap((t) => [...t.road, ...[...t.stories, ...(t.after ?? [])].flatMap((s) => [s.out, s.home])].map((scene) => ({ t, scene })))
  const lines = scenes.flatMap(({ scene }) => scene)
  const names = ["Captain Otto", "Mike", "Bob", "Roger", "Robert", "Lord Edworthy", "Dan", "Storyella", "Death", "Botty"]

  it("are all different, and spoken by the crew to each other", () => {
    const logs = [...stories.map(({ s }) => s.log), ...Object.values(STORIES).flat().map((s) => s.log), ...UNCHARTED.map((s) => s.log)]
    expect(new Set(logs).size).toBe(logs.length)
    expect(new Set(stories.map(({ s }) => s.title)).size).toBe(stories.length)
    expect(lines.filter((l) => !names.includes(l.speaker))).toEqual([])
    expect(scenes.filter(({ scene }) => new Set(scene.map((l) => l.speaker)).size < 2)).toEqual([])
    expect(scenes.filter(({ scene }) => new Set(scene.map((l) => l.text)).size < scene.length && !scene.some((l) => l.speaker === "Storyella"))).toEqual([])
  })

  it("always have the person you're with in them somewhere", () => {
    expect(TRIPS.flatMap((t) => t.stories.filter((s) => ![...s.out, ...s.home].some((l) => l.speaker === t.who)).map((s) => s.title))).toEqual([])
    expect(TRIPS.flatMap((t) => t.road.filter((r) => !r.some((l) => l.speaker === t.who) && t.crew !== "storyella").map((r) => r[0].text))).toEqual([])
  })

  it("keep Botty in capitals, Storyella to one word, and Death to his own errands", () => {
    expect(lines.filter((l) => l.speaker === "Botty" && l.text !== l.text.toUpperCase())).toEqual([])
    expect(lines.filter((l) => l.speaker === "Storyella" && l.text !== "oooooooooo")).toEqual([])
    expect(scenes.filter(({ t, scene }) => t.crew !== "death" && scene.some((l) => l.speaker === "Death"))).toEqual([])
    // His walk never goes off the edge of a chart.
    expect(Array.from({ length: 30 }, (_, i) => storyOf("with-death", i + 5).title).filter((t) => UNCHARTED.some((u) => u.title === t))).toEqual([])
  })

  it("say nothing about the wallet, and cheer nobody on", () => {
    const words = [...lines.map((l) => l.text), ...stories.flatMap(({ s }) => [s.title, s.log]), ...TRIPS.map((t) => t.strength)]
    expect(words.filter((t) => /wallet|well done|great job|proud of|you[’']ve got this|you are (strong|brave|enough)|\bstorm|\brain/i.test(t))).toEqual([])
  })
})
