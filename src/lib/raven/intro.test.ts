import { describe, expect, it } from "vitest"
import { openCopy, makeCopy } from "./backup"
import { INTRO_STEPS, allKnown, introDue, introduced, introducing, knows, pageOpen } from "./intro"
import { FIRST_COMPANY, FIRST_MOODS, HANDOVER, INTROS, OTTO_ASKS, OTTO_DAYS, OTTO_DONES } from "./introLines"
import { barFor, findsFor } from "./pages"
import { applyAction, rollDay, startVoyage, type Voyage } from "./voyage"

const DAY = "2026-12-28"
const after = (n: number) => new Date(Date.parse(`${DAY}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
const fresh = (): Voyage => applyAction({ ...startVoyage(DAY), care: { met: true } }, { type: "intro", change: { do: "start" } })
const pages = (v: Voyage) => barFor(v).bar.map((p) => p.id)
/** Comes aboard on these days and says yes to whatever is offered. */
const live = (v: Voyage, days: number[]) =>
  days.reduce((now, n) => {
    const today = rollDay(now, after(n))
    const due = introDue(today)
    return due ? applyAction(today, { type: "intro", change: { do: "meet", id: due } }) : today
  }, v)
const upTo = (n: number) => Array.from({ length: n + 1 }, (_, i) => i)

describe("meeting the crew a little at a time", () => {
  it("starts with a list, Care and You, and with Bob and Otto", () => {
    const v = fresh()
    expect(pages(v)).toEqual(["today", "care", "you"])
    expect(introDue(v)).toBeNull()
    expect(knows(v, "bob") && knows(v, "otto")).toBe(true)
    expect(knows(v, "mike") || knows(v, "death")).toBe(false)
    expect(findsFor(v).map((f) => f.at)).toContain("raven-backup")
    expect(findsFor(v).length).toBeLessThan(10)
  })

  it("takes between two and four weeks for somebody who comes every day", () => {
    let v = fresh()
    const seen: number[] = []
    for (const n of upTo(40)) {
      const was = v.intro
      v = live(v, [n])
      if (v.intro !== was) seen.push(n)
    }
    expect(seen).toHaveLength(INTRO_STEPS.length)
    expect(introducing(v)).toBe(false)
    expect(seen.at(-1)).toBeGreaterThanOrEqual(14)
    expect(seen.at(-1)).toBeLessThanOrEqual(28)
  })

  it("never piles up after time away: one a day, in order", () => {
    let v = live(fresh(), [60])
    expect(v.intro?.had).toEqual(["stars"])
    expect(introDue(v)).toBeNull()
    v = live(v, [61])
    expect(v.intro?.had).toEqual(["stars", "bob"])
  })

  it("asks again another day after “Not today”", () => {
    let v = rollDay(fresh(), after(1))
    v = applyAction(v, { type: "intro", change: { do: "notToday" } })
    expect(introDue(v)).toBeNull()
    expect(introduced(v, "stars")).toBe(false)
    expect(introDue(rollDay(v, after(2)))).toBe("stars")
  })

  it("can be had all at once, and leaves nothing behind", () => {
    const v = applyAction(fresh(), { type: "intro", change: { do: "everything" } })
    expect("intro" in v).toBe(false)
    expect(v).toEqual({ ...startVoyage(DAY), care: { met: true } })
  })

  it("changes nothing for somebody who was here before", () => {
    const v: Voyage = { ...startVoyage(DAY), care: { met: true } }
    expect(introducing(v)).toBe(false)
    expect(INTRO_STEPS.every((s) => introduced(v, s.id))).toBe(true)
    expect(pages(v)).toEqual(["today", "care", "crew", "stars", "more"])
  })

  it("counts walking up to somebody as meeting them", () => {
    const v = applyAction(fresh(), { type: "care", change: { do: "talk", crew: "dan" } })
    expect(knows(v, "dan") && pageOpen(v, "crew")).toBe(true)
    expect(introduced(v, "dan")).toBe(false)
  })

  it("mentions Death and never brings him", () => {
    const v = live(fresh(), upTo(21))
    expect(v.intro?.had).toContain("death")
    expect(v.care?.friends?.death).toBeUndefined()
    expect(v.care?.friends?.mike?.days).toBe(1)
    expect(Object.values(INTROS).flatMap((i) => i.lines).some((l) => l.speaker === "Death")).toBe(false)
  })

  it("only lets people speak once they’ve been introduced", () => {
    const start = [HANDOVER, ...OTTO_DAYS, ...OTTO_DONES, ...Object.values(OTTO_ASKS), ...Object.values(FIRST_MOODS), ...FIRST_COMPANY]
    expect(start.filter((lines) => !allKnown(fresh(), lines))).toEqual([])
    let v = fresh()
    for (const { id } of INTRO_STEPS) {
      v = { ...v, intro: { ...v.intro!, had: [...v.intro!.had, id] } }
      expect(allKnown(v, INTROS[id].lines), id).toBe(true)
    }
  })

  it("goes into a saved copy", async () => {
    const v = live(fresh(), upTo(5))
    const opened = await openCopy(await makeCopy(v, new Date(), "a long enough phrase"), "a long enough phrase")
    expect(opened.is === "copy" && opened.copy.voyage.intro).toEqual(v.intro)
  }, 20000)

  it("skips what belongs to a path that’s off", () => {
    const v = applyAction(fresh(), { type: "paths", change: { do: "set", path: "voyage", on: false } })
    expect(introDue(rollDay(v, after(30)))).toBe("mike")
  })
})
