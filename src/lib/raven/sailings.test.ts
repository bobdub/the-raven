import { describe, expect, it } from "vitest"
import { makeCopy, openCopy } from "./backup"
import { purse } from "./doubloons"
import { shelfTop } from "./places"
import { questsFor } from "./questCatalogue"
import { STORIES, UNCHARTED } from "./sailingLines"
import { MOVES, SNAGS, VOYAGES, changeSailings, comebacks, heartening, levelName, needsOf, planWords, prizes, progressOf, sailingState, sailingStates, sizeHint, storyOf, whatItTook, type Plan, type SailingId } from "./sailings"
import { applyAction, finish, nextDay, startVoyage, type Route, type Voyage } from "./voyage"

const DAY = "2026-12-24"
const PLAN: Plan = { snag: "tired", move: "start" }
const BAY = "q-place-pirate-bay"
const heard: Voyage = { ...startVoyage(DAY), care: { met: true, trips: Array.from({ length: 15 }, () => ({ day: DAY, back: 0, heard: true as const })) } }
const next = (v: Voyage, n = 1): Voyage => (n ? next({ ...v, day: nextDay(v.day) }, n - 1) : v)
/** Finish a job today at a size, then sleep. */
const work = (v: Voyage, id: string, route: Route | null = null) => next(finish(applyAction(v, { type: "replace", id, route }), id))
const first = work(applyAction(heard, { type: "acceptQuest", id: BAY }), BAY)
const start = (v: Voyage, voyage: SailingId = "pirate-bay", plan: Plan | undefined = PLAN) => changeSailings(v, { do: "start", voyage, plan })
const home = (v: Voyage, voyage: SailingId = "pirate-bay") => changeSailings(v, { do: "home", voyage })
/** Do a whole level properly. */
const sail = (v: Voyage): Voyage => {
  const { needs } = sailingState(v, "pirate-bay")!
  let w = start(v)
  for (let i = 0; i < needs.days; i++) w = work(w, BAY, i < needs.bigger ? "stretch" : null)
  return home(w)
}

describe("harder voyages", () => {
  it("take a voyage's place once it's been finished, and not before", () => {
    expect(sailingStates(heard)).toEqual([])
    expect(start(heard)).toBe(heard)
    expect(sailingState(first, "pirate-bay")).toMatchObject({ level: 2, sailing: null })
    const again = sail(first)
    expect(sailingState(again, "pirate-bay")).toMatchObject({ level: 3, sailing: null })
  })

  it("get harder and give more every time, for ever, but never ask more than 12 days", () => {
    for (const { id } of VOYAGES) {
      for (let level = 3; level < 30; level++) {
        const [was, is] = [needsOf(id, level - 1), needsOf(id, level)]
        expect(is.find).toBeGreaterThan(was.find)
        expect(is.days).toBeGreaterThanOrEqual(was.days)
        expect(is.bigger).toBeGreaterThanOrEqual(was.bigger)
        expect(is.days).toBeLessThanOrEqual(12)
        if (level <= 9) expect(is.days).toBeGreaterThan(was.days)
        expect(storyOf(id, level).prize.name).not.toBe(storyOf(id, level - 1).prize.name)
      }
    }
  })

  it("can be repeated all the way past the chart", () => {
    let v = first
    for (let i = 0; i < 5; i++) v = sail(v)
    expect(v.sailings!.map((s) => s.level)).toEqual([2, 3, 4, 5, 6])
    expect(v.sailings!.every((s) => s.home)).toBe(true)
    expect(purse(v) - purse(first)).toBe(15 + 25 + 40 + 50 + 60)
    expect(levelName(6)).toBe("Uncharted 2")
    expect(prizes(v)).toHaveLength(1)
    expect(shelfTop(v)[0]).toMatchObject({ icon: "🏝️", prize: { grade: 3 } })
  })

  it("count different days since setting out, never the same job twice in a day", () => {
    let v = start(finish(first, BAY)) // done today already, before setting out
    expect(progressOf(v, v.sailings![0]).days).toBe(0)
    expect(finish(v, BAY)).toBe(v)
    v = work(next(v), BAY)
    expect(progressOf(v, v.sailings![0]).days).toBe(1)
    expect(home(v)).toBe(v)
  })

  it("take the usual size from the third, and some of the bigger size from the fourth", () => {
    let v = start(sail(first))
    v = work(v, BAY, "smaller")
    expect(progressOf(v, v.sailings![1]).days).toBe(0)
    expect(sizeHint(v, sailingState(v, "pirate-bay")!)).toEqual({ id: BAY, to: null })
    let w = start(sail(sail(first)))
    for (let i = 0; i < 7; i++) w = work(w, BAY)
    expect(progressOf(w, w.sailings![2])).toMatchObject({ days: 7, bigger: 0, ready: false })
    expect(sizeHint(w, sailingState(w, "pirate-bay")!)).toEqual({ id: BAY, to: "stretch" })
    w = work(work(w, BAY, "stretch"), BAY, "stretch")
    expect(progressOf(w, w.sailings![2]).ready).toBe(true)
  })

  it("count every size on days kept gentle, and keep them when the switch goes off", () => {
    let v = applyAction(start(sail(sail(first))), { type: "keepGentle", on: true })
    for (let i = 0; i < 7; i++) v = work(v, BAY, "smaller")
    expect(progressOf(v, v.sailings![2]).ready).toBe(true)
    v = next(applyAction(v, { type: "keepGentle", on: false }))
    expect(progressOf(v, v.sailings![2]).ready).toBe(true)
  })

  it("wait as long as it takes, and count coming back", () => {
    let v = work(start(first), BAY)
    v = next(v, 90)
    expect(heartening(v, v.sailings![0])).toContain("1 day in")
    v = work(work(v, BAY), BAY)
    expect(comebacks(progressOf(v, v.sailings![0]))).toBe(1)
    expect(whatItTook(v, v.sailings![0])).toContain("Once you’d left it for a while, and you came back.")
    expect(sailingState(home(v), "pirate-bay")!.level).toBe(3)
  })

  it("ask for a plan from the third, picked from the lists", () => {
    const v = sail(first)
    expect(changeSailings(v, { do: "start", voyage: "pirate-bay" })).toBe(v)
    expect(changeSailings(v, { do: "start", voyage: "pirate-bay", plan: { snag: "toString", move: "start" } as unknown as Plan })).toBe(v)
    const out = start(v)
    expect(planWords(out.sailings![1].plan!)).toBe("If I’m worn out, I’ll give it two minutes.")
    expect(changeSailings(out, { do: "plan", voyage: "pirate-bay", plan: { snag: "busy", move: "first" } }).sailings![1].plan).toEqual({ snag: "busy", move: "first" })
    expect([Object.keys(SNAGS).length, Object.keys(MOVES).length]).toEqual([5, 5])
  })

  it("ask the chapters for different jobs too", () => {
    const jobs = questsFor("tavern").map((q) => q.id)
    let v: Voyage = { ...startVoyage(DAY), course: "tavern" }
    for (const id of jobs) v = applyAction(v, { type: "acceptQuest", id })
    for (const id of jobs.slice(0, 3)) v = finish(v, id)
    v = start(next(v), "tavern")
    for (let i = 0; i < 3; i++) v = work(v, jobs[0])
    expect(progressOf(v, v.sailings![0])).toMatchObject({ days: 3, jobs: 1, ready: false })
    v = home(work(v, jobs[1]), "tavern")
    expect(sailingState(v, "tavern")!.level).toBe(3)
    expect(shelfTop(v)[5]).toMatchObject({ icon: "🪵", prize: { grade: 1 } })
  })

  it("won't set out with no room on the list, and keeps everything if the job is taken off", () => {
    let full = applyAction(first, { type: "remove", id: BAY })
    for (let i = 0; i < 100; i++) full = applyAction(full, { type: "add", label: `Job ${i}` })
    expect(start(full)).toBe(full)
    const v = applyAction(work(start(first), BAY), { type: "remove", id: BAY })
    expect(sailingState(v, "pirate-bay")).toMatchObject({ offList: true, progress: { days: 1 } })
  })

  it("travel in a copy, with voyages this version doesn't know left alone", async () => {
    const v = sail(first)
    const newer = { ...v, sailings: [...v.sailings!, { voyage: "atlantis" as SailingId, level: 2, day: DAY, from: 0, home: DAY }] }
    const back = await openCopy(await makeCopy(newer, new Date(), "a phrase long enough"), "a phrase long enough")
    expect(back.is === "copy" && back.copy.voyage.sailings).toEqual(newer.sailings)
    expect(purse(newer)).toBe(purse(v))
    expect(prizes(newer)).toHaveLength(1)
  })
})

describe("their stories", () => {
  const all = [...Object.values(STORIES).flat(), ...UNCHARTED]
  const lines = all.flatMap((s) => [...s.out, ...s.home])
  const names = ["Captain Otto", "Mike", "Bob", "Roger", "Robert", "Lord Edworthy", "Dan", "Storyella", "Death", "Botty"]

  it("are all different, and spoken by the crew to each other", () => {
    expect(new Set(all.map((s) => s.title)).size).toBe(33)
    expect(new Set(all.map((s) => s.log)).size).toBe(33)
    expect(lines.filter((l) => !names.includes(l.speaker))).toEqual([])
    expect(all.filter((s) => new Set(s.home.map((l) => l.speaker)).size < 2)).toEqual([])
    expect(lines.filter((l) => l.speaker === "Botty" && l.text !== l.text.toUpperCase())).toEqual([])
  })

  it("say nothing about the wallet, and cheer nobody on", () => {
    const words = all.flatMap((s) => [s.title, s.log, ...[...s.out, ...s.home].map((l) => l.text)])
    expect(words.filter((t) => /wallet|well done|great job|proud of|you[’']ve got this|you are (strong|brave|enough)|storm|rain/i.test(t))).toEqual([])
  })
})
