import { describe, expect, it } from "vitest"
import { makeCopy, openCopy } from "./backup"
import { calendarFile, firstDay } from "./calendar"
import * as words from "./goalLines"
import type { Line } from "./crew"
import { ANCHORS, RETIRE_AFTER, resting, secondNature, tidyAfter, wayBack } from "./longRun"
import { DAYS_BETWEEN_ASKS, paceAgreedToday, paceOffer, paceOn } from "./pace"
import { progress, silverTarget } from "./rewards"
import { responseFor, welcomeScene } from "./scenes"
import { goalLabel } from "./starBook"
import { MAX_GOALS, addGoal, applyAction, finish, gentleOn, nextDay, rollDay, startVoyage, type Voyage } from "./voyage"

const MORNING = ["bed", "wash", "galley", "work", "greeting"]
const day = (v: Voyage) => rollDay(v, nextDay(v.day))
const morning = (v: Voyage) => MORNING.reduce(finish, v)
const live = (v: Voyage, days: number) => {
  for (let i = 0; i < days; i++) v = day(morning(v))
  return v
}
const later = (v: Voyage, days: number) => {
  for (let i = 0; i < days; i++) v = day(v)
  return v
}
const yes = (v: Voyage) => applyAction(v, { type: "pace", yes: true })
const no = (v: Voyage) => applyAction(v, { type: "pace", yes: false })
const asked = () => live(startVoyage("2027-01-01"), 14)

describe("asking before the pace rises", () => {
  it("never rises by itself, however long and steady the log", () => {
    const v = live(startVoyage("2027-01-01"), 120)
    expect(paceOn(v).tier).toBe(1)
    expect(silverTarget(v)).toBe(5)
    expect(paceOffer(v)?.tier).toBe(2)
  })

  it("asks only after two steady weeks", () => {
    expect(paceOffer(live(startVoyage("2027-01-01"), 13))).toBeNull()
    expect(paceOffer(asked())?.tier).toBe(2)
  })

  it("starts the day after a yes, and today stays as it is", () => {
    const v = yes(asked())
    expect(paceOn(v).tier).toBe(1)
    expect(paceAgreedToday(v)).toBe(true)
    expect(paceOffer(v)).toBeNull()
    expect(yes(v)).toBe(v)
    expect(no(v)).toBe(v)
    const next = day(morning(v))
    expect(paceOn(next)).toMatchObject({ tier: 2, direction: "up", changedOn: next.day })
    expect(welcomeScene(next, next.day)!.title).toBe("New pace: Steady hand")
    expect(paceOn(live(next, 10)).tier).toBe(2)
    // The next pace needs two more weeks, and another yes.
    expect(paceOffer(live(next, 13))).toBeNull()
  })

  it("starts tomorrow even when the player isn't there tomorrow, and still eases by itself", () => {
    const v = later(yes(asked()), 1)
    expect(paceOn(v).tier).toBe(2)
    expect(paceOn(later(v, 12)).tier).toBe(1)
  })

  it("leaves “not now” alone for a month", () => {
    const at = asked()
    let v = no(at)
    expect(paceOffer(v)).toBeNull()
    v = live(v, DAYS_BETWEEN_ASKS - 1)
    expect(paceOffer(v)).toBeNull()
    v = live(v, 1)
    expect(paceOffer(v)?.tier).toBe(2)
    expect(paceOn(day(yes(v))).tier).toBe(2)
  })

  it("can't be answered when nobody asked", () => {
    const v = startVoyage("2027-01-01")
    expect(yes(v)).toBe(v)
    const busy = live(v, 5)
    expect(yes(busy)).toBe(busy)
  })

  it("lets Keep it gentle take back a yes from the same day", () => {
    let v = applyAction(yes(asked()), { type: "keepGentle", on: true })
    expect(gentleOn(v)).toBe(true)
    v = applyAction(v, { type: "keepGentle", on: false })
    expect(paceOn(day(v)).tier).toBe(1)
    expect(paceOffer(v)).toBeNull()
  })

  it("keeps every rise, star and cluster from an older save, and asks from the next day", () => {
    const old = (n: number) => {
      let v: Voyage = startVoyage("2026-12-01")
      for (let i = 0; i < n; i++) {
        v = morning(v)
        const { pace: _none, ...rest } = day(v) // the older app never wrote this
        v = i < n - 1 ? rest : v
      }
      return v
    }
    for (const n of [14, 20, 31, 45]) {
      const v = old(n)
      expect(v.pace).toBeUndefined()
      const next = rollDay(v, nextDay(v.day))
      expect(next.pace).toEqual({ from: next.day })
      expect(progress(next)).toEqual(progress(v))
      expect(next.stars).toBe(v.stars)
      for (let d = "2026-12-01"; d <= v.day; d = nextDay(d)) expect(paceOn(next, d).tier).toBe(paceOn(v, d).tier)
      expect(paceOn(next).tier).toBe(paceOn(v).tier)
      const years = live(next, 60)
      expect(paceOn(years).tier).toBe(paceOn(v).tier)
      expect(years.stars.slice(0, v.stars.length)).toEqual(v.stars)
    }
    expect(paceOn(old(31)).tier).toBeGreaterThan(1)
  })
})

describe("the way back", () => {
  const away = (n: number) => later(morning(startVoyage("2027-01-01")), n)

  it("is offered after a week with nothing logged, once for each break", () => {
    expect(wayBack(later(startVoyage("2027-01-01"), 30))).toBe(false)
    expect(wayBack(away(6))).toBe(false)
    const v = away(7)
    expect(wayBack(v)).toBe(true)
    const on = applyAction(v, { type: "back", choice: "carryOn" })
    expect(on.goals).toBe(v.goals)
    expect(wayBack(later(on, 3))).toBe(false)
    expect(applyAction(on, { type: "back", choice: "fresh" })).toBe(on)
    expect(wayBack(finish(v, "bed"))).toBe(false)
    expect(wayBack(later(finish(on, "bed"), 8))).toBe(true)
  })

  it("keeps three things and rests the others, which come back as they were", () => {
    let v = applyAction(away(10), { type: "after", id: "galley", after: "I eat dinner" })
    const goals = v.goals
    v = applyAction(v, { type: "back", choice: ["work", "bed", "wash", "galley"] })
    expect(v.goals.map((g) => g.id)).toEqual(["bed", "wash", "work"])
    expect(resting(v)).toHaveLength(2)
    expect(responseFor(away(10), v, undefined, true)!.result).toMatch(/3 things on the list/)
    v = applyAction(v, { type: "bringBack", id: "resting" })
    expect(v.aside).toBeUndefined()
    expect(new Set(v.goals)).toEqual(new Set(goals))
  })

  it("starts a fresh list with nothing lost, and new goals never take an old one's number", () => {
    const start = finish(addGoal(startVoyage("2027-01-01"), "Phone my daughter\nWater the plant"), "own-1")
    const v = later(start, 20)
    let w = applyAction(v, { type: "back", choice: "fresh" })
    expect(w.goals).toEqual([])
    expect(w.stars).toBe(v.stars)
    expect(goalLabel(w, "own-1")).toBe("Phone my daughter")
    w = addGoal(w, "Something new")
    expect(w.goals[0].id).toBe("own-3")
    w = applyAction(w, { type: "bringBack", id: "own-2" })
    expect(w.goals.map((g) => g.label)).toEqual(["Something new", "Water the plant"])
  })

  it("ignores an empty choice", () => {
    const v = away(10)
    expect(applyAction(v, { type: "back", choice: [] })).toBe(v)
  })
})

describe("goals off the list", () => {
  it("retires a goal once it has been done a few times, and says goodbye", () => {
    const v = live(startVoyage("2027-01-01"), RETIRE_AFTER)
    const new1 = addGoal(v, "New")
    expect(applyAction(new1, { type: "aside", id: "own-1", why: "done" })).toBe(new1)
    const w = applyAction(v, { type: "aside", id: "bed", why: "done" })
    expect(secondNature(w).map((a) => a.goal.id)).toEqual(["bed"])
    expect(w.stars).toBe(v.stars)
    const scene = responseFor(v, w)!
    expect(scene.title).toBe("Get out of bed · second nature")
    expect(scene.result).toContain("10 times")
    expect(applyAction(w, { type: "bringBack", id: "bed" }).goals.at(-1)!.id).toBe("bed")
  })

  it("brings back only what fits, and small jobs only once", () => {
    let v = applyAction(startVoyage("2027-01-01"), { type: "split", id: "galley", steps: ["cup", "bench"] })
    v = applyAction(v, { type: "aside", id: "galley", why: "rest" })
    v = applyAction(v, { type: "split", id: "bed", steps: ["cup"] })
    expect(applyAction(v, { type: "bringBack", id: "galley" }).goals.at(-1)!.steps).toEqual(["bench"])
    const full = addGoal(v, Array.from({ length: MAX_GOALS }, (_, i) => `G${i}`).join("\n"))
    expect(full.goals).toHaveLength(MAX_GOALS)
    expect(applyAction(full, { type: "bringBack", id: "galley" })).toBe(full)
  })
})

describe("after something you already do", () => {
  it("tidies the words, and can be undone", () => {
    expect(tidyAfter("  After I put the kettle on. ")).toBe("I put the kettle on")
    for (const a of ANCHORS) expect(tidyAfter(a)).toBe(a)
    const v = startVoyage("2027-01-01")
    const tied = applyAction(v, { type: "after", id: "bed", after: "after breakfast" })
    expect(tied.goals[0].after).toBe("breakfast")
    expect(applyAction(tied, { type: "edit", id: "bed", label: "Up" }).goals[0].after).toBe("breakfast")
    expect(applyAction(tied, { type: "after", id: "bed", after: null }).goals).toEqual(v.goals)
    expect(applyAction(v, { type: "after", id: "bed", after: "  " })).toBe(v)
  })
})

describe("a copy", () => {
  it("holds all of it", async () => {
    let v = applyAction(yes(asked()), { type: "after", id: "wash", after: "I get home" })
    v = applyAction(v, { type: "aside", id: "bed", why: "done" })
    const opened = await openCopy(await makeCopy(v, new Date(), "four quite ordinary words"), "four quite ordinary words")
    expect(opened).toMatchObject({ is: "copy", copy: { voyage: { aside: v.aside, pace: v.pace, goals: v.goals } } })
  })
})

describe("the calendar file", () => {
  const now = new Date("2027-01-01T10:00:00.123Z")
  const make = (r: Partial<Parameters<typeof calendarFile>[0]>) => calendarFile({ words: "Take a walk", date: "2027-01-01", time: "09:05", repeat: "day", ...r }, "id-1", now)

  it("rings at the chosen time, wherever the player is", () => {
    const text = make({})!
    expect(text).toContain("DTSTART:20270101T090500\r\n")
    expect(text).toContain("RRULE:FREQ=DAILY\r\n")
    expect(text).toContain("DTSTAMP:20270101T100000Z\r\n")
    expect(text).toContain("TRIGGER:PT0M")
    expect(text).not.toMatch(/raven/i)
    expect(text.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/)
  })

  it("starts on the first of the chosen days", () => {
    // 1 January 2027 is a Friday.
    expect(firstDay({ date: "2027-01-01", repeat: [0, 2] })).toBe("2027-01-04")
    expect(firstDay({ date: "2027-01-01", repeat: [4] })).toBe("2027-01-01")
    expect(make({ repeat: [2, 0] })).toContain("DTSTART:20270104T090500\r\nDURATION:PT5M\r\nRRULE:FREQ=WEEKLY;BYDAY=MO,WE")
    expect(make({ repeat: "once" })).not.toContain("RRULE")
  })

  it("can't be broken by what somebody types", () => {
    const text = make({ words: "Milk, eggs; bread\\ \r\nEND:VEVENT" })!
    expect(text).toContain("SUMMARY:Milk\\, eggs\\; bread\\\\ END:VEVENT\r\n")
    expect(text.match(/^END:VEVENT/gm)).toHaveLength(1)
    const long = make({ words: "é🐉".repeat(40) })!
    for (const line of long.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    expect(long.replace(/\r\n /g, "")).toContain(`SUMMARY:${"é🐉".repeat(40)}`)
    expect(make({ words: "  " })).toBeNull()
    expect(make({ time: "" })).toBeNull()
    expect(make({ repeat: [] })).toBeNull()
  })
})

describe("the words", () => {
  it("are scenes between the crew, with no pep and nothing about the wallet", () => {
    const scenes = Object.values(words).flatMap((x) => (Array.isArray(x) ? (Array.isArray(x[0]) ? x : [x]) : Object.values(x))) as Line[][]
    expect(scenes).toHaveLength(4 + 1 + 1 + 1 + 3 + 1)
    for (const s of scenes) expect(new Set(s.map((l) => l.speaker)).size).toBeGreaterThan(1)
    const said = scenes.flat()
    expect(said.filter((l) => /wallet|well done|great job|proud of you|keep it up|you[’']ve got this/i.test(l.text))).toEqual([])
    expect(said.filter((l) => l.speaker === "Botty" && l.text !== l.text.toUpperCase())).toEqual([])
    expect(said.filter((l) => l.speaker === "Death")).toEqual([])
  })
})
