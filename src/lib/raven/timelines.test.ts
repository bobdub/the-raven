/** Journeys into other timelines: the rules in sailings.ts, and the words in timelineLines.ts and timelineJobs.ts. */
import { describe, expect, it } from "vitest"
import { makeCopy, openCopy } from "./backup"
import { TRIP_MS } from "./care"
import { doubloonsFound, stock } from "./doubloons"
import { crewLedge, timelineLedge } from "./places"
import { catalogueQuest, questsIn } from "./questCatalogue"
import { UNCHARTED } from "./sailingLines"
import { CREW_JOURNEYS, OTHER_TIMELINES, changeSailings, journeyNow, needsOf, routeFor, sailingState, sailingsFind, storyOf, timelineStates, timelinesOpen, type Plan, type SailingId } from "./sailings"
import { CREW_ROSTER, type CrewId } from "./talk"
import { TIMELINE_JOBS } from "./timelineJobs"
import { ELSEWHERE, TIMELINES } from "./timelineLines"
import { TRIPS } from "./tripLines"
import { applyAction, finish, nextDay, startVoyage, type Voyage } from "./voyage"

const DAY = "2027-01-01"
const PLAN: Plan = { snag: "tired", move: "start" }
const talk = (v: Voyage, crew: CrewId) => applyAction(v, { type: "care", change: { do: "talk", crew } })
const met = (["dan", "mike"] as const).reduce(talk, { ...startVoyage(DAY), goals: [] } as Voyage)
const start = (v: Voyage, voyage: SailingId) => changeSailings(v, { do: "start", voyage, plan: PLAN })
const work = (v: Voyage, id: string, route: "stretch" | null = null) => {
  const done = finish(applyAction(v, { type: "replace", id, route }), id)
  return { ...done, day: nextDay(done.day) }
}
const go = (v: Voyage, id: SailingId): Voyage => {
  const { needs, route } = sailingState(v, id)!
  let w = start(v, id)
  for (let i = 0; i < needs.days; i++) w = work(w, route.quests[0], i < needs.bigger ? "stretch" : null)
  return changeSailings(w, { do: "home", voyage: id })
}
const ready = go(met, "with-dan")

describe("other timelines", () => {
  it("each have one job, from the person you go with", () => {
    expect(questsIn("timeline").map((q) => q.id)).toEqual(OTHER_TIMELINES.map((r) => r.quests[0]))
    for (const { id, trip, quests } of OTHER_TIMELINES) {
      expect(catalogueQuest(quests[0])).toMatchObject({ giver: trip!.who, giverId: trip!.crew })
      expect(routeFor(quests[0])?.id).toBe(id)
    }
    const names = CREW_ROSTER.map((c) => c.id)
    expect(TIMELINES.filter((t) => !names.includes(t.crew))).toEqual([])
  })

  it("open once a journey with the crew is home, for whoever you've met, and Bob", () => {
    expect(timelinesOpen(met)).toBe(false)
    expect(start(met, "other-bees")).toBe(met)
    expect(applyAction(met, { type: "acceptQuest", id: "q-other-bees" })).toBe(met)
    expect(timelineStates(ready).map((s) => s.route.id)).toEqual(["other-bees", "other-prison", "other-certain"])
    expect(start(ready, "other-ship")).toBe(ready)
  })

  it("ask the same as journeys with the crew, pay a little less, and go one person at a time", () => {
    for (const { id } of OTHER_TIMELINES) for (let l = 1; l < 20; l++) expect(needsOf(id, l)).toEqual({ ...needsOf("with-mike", l), find: 10 })
    const out = start(ready, "other-bees")
    expect(journeyNow(out)!.route.id).toBe("other-bees")
    expect(start(out, "with-mike")).toBe(out)
    expect(start(out, "other-prison")).toBe(out)
    const left = start(changeSailings(work(out, "q-other-bees"), { do: "rest", voyage: "other-bees" }), "with-mike")
    expect(journeyNow(left)!.route.id).toBe("with-mike")
    expect(sailingState(left, "other-bees")!.progress!.days).toBe(1)
  })

  it("go four journeys in, and then somewhere else each time", () => {
    let v = ready
    for (let i = 0; i < 5; i++) v = go(v, "other-prison")
    expect(sailingState(v, "other-prison")!.level).toBe(6)
    expect(storyOf("other-prison", 4).from).toBe("Black Iron Prison Break")
    for (const { id } of OTHER_TIMELINES) {
      const past = Array.from({ length: ELSEWHERE.length }, (_, i) => storyOf(id, i + 5))
      expect(new Set(past.map((s) => s.title)).size).toBe(ELSEWHERE.length)
      expect(past.every((s) => !!s.from)).toBe(true)
    }
    // Two of them in a row don't go to the same place.
    expect(new Set(OTHER_TIMELINES.map((r) => storyOf(r.id, 5).title)).size).toBe(OTHER_TIMELINES.length)
  })

  it("have a ledge of their own", () => {
    const v = go(ready, "other-prison")
    expect(timelineLedge(v).filter(Boolean)).toMatchObject([{ icon: "🎁", prize: { grade: 1 } }])
    expect(crewLedge(v)).toEqual(crewLedge(ready))
  })

  it("travel in a copy", async () => {
    const v = work(start(ready, "other-bees"), "q-other-bees")
    const back = await openCopy(await makeCopy(v, new Date(), "a phrase long enough"), "a phrase long enough")
    expect(back.is === "copy" && back.copy.voyage.sailings).toEqual(v.sailings)
  }, 20_000)

  it("still leave something to save for after two years of never stopping", () => {
    const all = [...CREW_JOURNEYS, ...OTHER_TIMELINES]
    let v: Voyage = TRIPS.reduce((w, t) => talk(w, t.crew), met)
    let bobs: Voyage = v
    for (let n = 0; Date.parse(v.day) < Date.parse(DAY) + 730 * 86_400_000; n++) v = go(v, all[n % all.length].id)
    for (let d = 0; d < 730; d++) bobs = { ...bobs, care: { ...bobs.care, trips: [...(bobs.care?.trips ?? []), { day: DAY, back: TRIP_MS, heard: true }] } }
    expect(sailingsFind(v)).toBeLessThan(doubloonsFound(bobs))
    expect(sailingsFind(v) + doubloonsFound(bobs)).toBeLessThan(stock({ ...bobs, day: v.day }).reduce((n, w) => n + w.price, 0))
  })
})

describe("their words", () => {
  const stories = [...TIMELINES.flatMap((t) => t.stories), ...ELSEWHERE]
  const scenes = [...TIMELINES.flatMap((t) => t.road), ...stories.flatMap((s) => [s.out, s.home])]
  const lines = [...scenes.flat(), ...TIMELINE_JOBS.flatMap((q) => [...q.ask, ...q.accept, ...q.done, ...q.doneMore.flat(), q.step])]
  const crew = ["Captain Otto", "Mike", "Bob", "Roger", "Robert", "Lord Edworthy", "Dan", "Storyella", "Botty"]

  it("are new, and spoken by the crew to each other", () => {
    const others = [...TRIPS.flatMap((t) => [...t.stories, ...(t.after ?? [])]), ...UNCHARTED]
    for (const what of ["title", "log"] as const) {
      const all = [...stories, ...others].map((s) => s[what])
      expect(new Set(all).size).toBe(all.length)
    }
    const said = lines.map((l) => l.text).filter((t) => t !== "oooooooooo" && t.length > 12)
    expect(said.filter((t, i) => said.indexOf(t) !== i && !/^(For how long|What did it say)\?$/.test(t))).toEqual([])
    expect(scenes.filter((s) => new Set(s.map((l) => l.speaker)).size < 2)).toEqual([])
  })

  it("always have the person you're with in them", () => {
    expect(TIMELINES.flatMap((t) => t.stories.filter((s) => ![...s.out, ...s.home].some((l) => l.speaker === t.who)).map((s) => s.title))).toEqual([])
    expect(TIMELINES.flatMap((t) => t.road.filter((r) => !r.some((l) => l.speaker === t.who)).map((r) => r[0].text))).toEqual([])
  })

  it("keep bobdub's rulings: Botty in capitals, Storyella to one word, and Death only where he's invited", () => {
    // Everybody but Death.
    expect(lines.filter((l) => !crew.includes(l.speaker))).toEqual([])
    expect(lines.filter((l) => l.speaker === "Botty" && l.text !== l.text.toUpperCase())).toEqual([])
    expect(lines.filter((l) => l.speaker === "Storyella" && l.text !== "oooooooooo")).toEqual([])
  })

  it("lose the wallet again by the end of the one where it's found", () => {
    const { home } = TIMELINES.find((t) => t.id === "other-prison")!.stories[3]
    expect(home.at(-2)!.text).toBe("Where did you put the wallet down?")
  })

  it("cheer nobody on", () => {
    const words = [...lines.map((l) => l.text), ...stories.flatMap((s) => [s.title, s.log]), ...TIMELINES.flatMap((t) => [t.strength, t.twist])]
    expect(words.filter((t) => /well done|great job|proud of|you[’']ve got this|you are (strong|brave|enough)|just remember/i.test(t))).toEqual([])
  })
})
