import { describe, expect, it } from "vitest"
import {
  applyAction,
  finish,
  labelFor,
  localDay,
  starGoal,
  lookOf,
  nextGoal,
  rollDay,
  startVoyage,
  type Voyage,
} from "./voyage"

describe("morning trail", () => {
  it("remembers one tick and offers the next task", () => {
    const v = startVoyage("2026-12-19")
    const a = finish(v, "bed")
    expect(finish(a, "bed")).toEqual(a)
    expect(nextGoal(a)).toBe("wash")
    expect(rollDay(a, "2027-01-19").completed).toEqual(a.completed)
  })

  it("starts in the default order with the default main goal", () => {
    const v = startVoyage("2026-12-19")
    expect(v.goals.map((g) => g.id)).toEqual(["bed", "wash", "galley", "work", "greeting"])
    expect(v.mainGoal).toBe("Start my day")
    expect(nextGoal(v)).toBe("bed")
  })

  it("returns the same object for a double tap", () => {
    const a = finish(startVoyage("2026-12-19"), "bed")
    expect(finish(a, "bed")).toBe(a)
  })

  it("gives each occurrence a stable id and one green star", () => {
    const a = finish(startVoyage("2026-12-19"), "bed")
    expect(a.completed).toEqual([{ occurrence: "2026-12-19:bed", goal: "bed", day: "2026-12-19", gold: false, route: null }])
    expect(a.stars).toEqual([{ source: "2026-12-19:bed", colour: "green", occurrence: "2026-12-19:bed" }])
  })
})

describe("calendar", () => {
  it("cannot recreate a completed occurrence after a backward clock change", () => {
    const day2 = finish(rollDay(finish(startVoyage("2026-12-19"), "bed"), "2026-12-20"), "bed")
    const back = rollDay(day2, "2026-12-19")
    expect(back).toBe(day2)
    expect(finish(back, "bed")).toBe(back)
    expect(day2.completed.map((c) => c.occurrence)).toEqual(["2026-12-19:bed", "2026-12-20:bed"])
  })

  it("leaves no backlog after a month away", () => {
    const a = finish(startVoyage("2026-12-19"), "bed")
    const later = rollDay(a, "2027-01-19")
    expect(nextGoal(later)).toBe("bed")
    expect(later.completed).toHaveLength(1)
    expect(later.stars).toHaveLength(1)
  })

  it("ignores invalid days", () => {
    const v = startVoyage("2026-12-19")
    expect(rollDay(v, "tomorrow")).toBe(v)
    expect(() => startVoyage("19/12/2026")).toThrow()
  })

  it("uses the local calendar day", () => {
    expect(localDay(new Date(2026, 11, 19, 23, 59))).toBe("2026-12-19")
    expect(localDay(new Date(2027, 0, 1, 0, 1))).toBe("2026-12-31")
    expect(localDay(new Date(2027, 0, 1, 3, 59))).toBe("2026-12-31")
    expect(localDay(new Date(2027, 0, 1, 4, 0))).toBe("2027-01-01")
    expect(localDay(new Date(2027, 2, 1, 1, 0))).toBe("2027-02-28")
  })
})

describe("player choices", () => {
  it("keeps past completions when the order changes", () => {
    let v = finish(startVoyage("2026-12-19"), "bed")
    v = applyAction(v, { type: "reorder", id: "greeting", to: 0 })
    expect(v.goals[0].id).toBe("greeting")
    expect(v.completed.map((c) => c.goal)).toEqual(["bed"])
    expect(nextGoal(v)).toBe("greeting")
  })

  it("defers a task to the end without penalty", () => {
    const v = applyAction(startVoyage("2026-12-19"), { type: "defer", id: "bed" })
    expect(v.goals.map((g) => g.id)).toEqual(["wash", "galley", "work", "greeting", "bed"])
    expect(v.stars).toHaveLength(0)
  })

  it("makes a task smaller or picks another route and still counts it", () => {
    let v = applyAction(startVoyage("2026-12-19"), { type: "replace", id: "greeting", route: "alt" })
    expect(labelFor(v.goals[4])).toBe("Quiet alternative: think of someone kindly")
    v = finish(v, "greeting")
    expect(v.completed[0].route).toBe("alt")
    expect(v.stars).toHaveLength(1)
  })

  it("lets the player rename a task and change the main goal any time", () => {
    let v = applyAction(startVoyage("2026-12-19"), { type: "edit", id: "work", label: "Open the laptop" })
    v = applyAction(v, { type: "setMainGoal", text: "Be gentle with myself" })
    expect(labelFor(v.goals[3])).toBe("Open the laptop")
    expect(v.mainGoal).toBe("Be gentle with myself")
    expect(applyAction(v, { type: "setMainGoal", text: "  " }).mainGoal).toBe("Start my day")
  })

  it("keeps the star a player chose from day to day, and never rewrites earlier days", () => {
    let v = finish(starGoal(startVoyage("2026-12-19"), "bed", "gold"), "bed")
    v = finish(rollDay(v, "2026-12-20"), "bed")
    expect(v.stars.map((s) => s.colour)).toEqual(["gold", "gold"])
    // Changed after it was done: today follows, yesterday keeps its star.
    v = starGoal(v, "bed", "silver")
    expect(v.stars.map((s) => s.colour)).toEqual(["gold", "silver"])
    expect(finish(startVoyage("2026-12-19"), "bed").stars[0].colour).toBe("green")
  })

  it("ignores a star that changes nothing, a goal not on the list or a colour that doesn't exist", () => {
    const v = starGoal(startVoyage("2026-12-19"), "bed", "silver")
    expect(starGoal(v, "bed", "silver")).toBe(v)
    expect(starGoal(v, "nope", "gold")).toBe(v)
    expect(starGoal(v, "bed", "purple" as never)).toBe(v)
  })

  it("gives each step the goal's star, and leaves an earlier day's step alone", () => {
    let v = applyAction(starGoal(startVoyage("2026-12-19"), "galley", "gold"), { type: "split", id: "galley", steps: ["cup", "bench"] })
    expect(finish(finish(v, "cup"), "bench").stars.map((s) => s.colour)).toEqual(["gold", "gold"])
    v = starGoal(rollDay(finish(v, "cup"), "2026-12-20"), "galley", "green")
    expect(v.stars[0].colour).toBe("gold")
  })

  it("changes a weekly goal's star all week, then leaves it alone", () => {
    // 2026-12-14 is a Monday.
    let v = applyAction(startVoyage("2026-12-14"), { type: "repeat", id: "galley", every: "week" })
    v = starGoal(rollDay(finish(v, "galley"), "2026-12-16"), "galley", "gold")
    expect(v.stars[0].colour).toBe("gold")
    v = starGoal(rollDay(v, "2026-12-21"), "galley", "silver")
    expect(v.stars[0].colour).toBe("gold")
  })

  it("leaves an older save's ranks and Silver Stars as they were", () => {
    const old: Voyage = {
      ...startVoyage("2026-12-20"),
      goals: [{ id: "bed", rank: 3 }],
      stars: [
        { source: "2026-12-19:bed", colour: "green", occurrence: "2026-12-19:bed", rank: 3 },
        { source: "milestone:1", colour: "silver", occurrence: null },
      ],
    }
    const v = finish(starGoal(old, "bed", "silver"), "bed")
    expect(v.stars.slice(0, 2)).toEqual(old.stars)
    expect(v.stars.map(lookOf)).toEqual(["green", "cluster", "silver"])
    expect(v.stars[2].rank).toBeUndefined()
  })

  it("finishes a split goal once all its steps are done", () => {
    const base = startVoyage("2026-12-19")
    let v: Voyage = { ...base, goals: base.goals.map((g) => (g.id === "galley" ? { ...g, steps: ["cup", "bench"] } : g)) }
    v = finish(v, "galley")
    expect(v.completed).toHaveLength(0)
    v = finish(finish(finish(v, "cup"), "cup"), "bench")
    expect(v.completed.map((c) => c.goal)).toEqual(["galley"])
    expect(v.stars).toHaveLength(2)
  })

  it("stays JSON-serialisable", () => {
    const v = finish(startVoyage("2026-12-19"), "bed")
    expect(JSON.parse(JSON.stringify(v))).toEqual(v)
  })
})

describe("own goals", () => {
  it("adds, ticks and removes the player's own goal, keeping its star", () => {
    let v = applyAction(startVoyage("2026-12-19"), { type: "add", label: "  Water the plant  " })
    expect(v.goals.at(-1)).toEqual({ id: "own-1", label: "Water the plant" })
    v = finish(v, "own-1")
    expect(v.stars).toHaveLength(1)
    v = applyAction(v, { type: "remove", id: "own-1" })
    expect(v.goals.some((g) => g.id === "own-1")).toBe(false)
    expect(v.stars).toHaveLength(1)
    // A new goal never reuses a removed id, so its old star cannot be claimed twice.
    v = applyAction(v, { type: "add", label: "Feed the fish" })
    expect(v.goals.at(-1)?.id).toBe("own-2")
  })

  it("ignores empty goals", () => {
    const v = startVoyage("2026-12-19")
    expect(applyAction(v, { type: "add", label: "   " })).toBe(v)
    expect(applyAction(v, { type: "remove", id: "nope" })).toBe(v)
  })
})
