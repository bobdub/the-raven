import { describe, expect, it } from "vitest"
import { pawsToday } from "./care"
import { responseFor } from "./scenes"
import { appointments, dialled, dueReminders, headings, history, readingValue, summary, type HealthEntry, type Reminder, type SickBayChange } from "./sickBay"
import { sigils } from "./sigils"
import { treasures } from "./treasures"
import { applyAction, finish, startVoyage, type Voyage } from "./voyage"

const DAY = "2026-12-24"
const change = (v: Voyage, c: SickBayChange) => applyAction(v, { type: "sickBay", change: c })
const open = () => change(startVoyage(DAY), { do: "open" })
const reading = (id: string, over: Partial<Extract<HealthEntry, { kind: "reading" }>> = {}): HealthEntry => ({ id, kind: "reading", date: DAY, time: "09:00", what: "Temperature", value: "37.2", unit: "°C", ...over })
const note = (id: string, text: string, over = {}): HealthEntry => ({ id, kind: "note", date: DAY, time: "10:00", text, ...over })
const reminder = (id: string, over: Partial<Reminder> = {}): Reminder => ({ id, text: "Tablets", date: DAY, time: "08:00", repeat: "day", ...over })

describe("the Sick Bay", () => {
  it("is closed until the player opens it", () => {
    const v = startVoyage(DAY)
    expect(change(v, { do: "add", entry: reading("a") })).toBe(v)
    expect(open().sickBay).toEqual({ entries: [], reminders: [] })
  })

  it("keeps readings as written, with a unit and a date, and never judges them", () => {
    let v = change(open(), { do: "add", entry: reading("a", { value: "41,9" }) })
    v = change(v, { do: "add", entry: reading("b", { what: "Blood pressure", value: "120 / 80", unit: "mmHg" }) })
    expect(v.sickBay!.entries).toMatchObject([{ value: "41,9", unit: "°C" }, { value: "120/80", unit: "mmHg" }])
    for (const bad of [reading("c", { value: "high" }), reading("d", { date: "yesterday" }), reading("e", { time: "25:00" }), note("f", "  ")]) {
      expect(change(v, { do: "add", entry: bad })).toBe(v)
    }
    expect(readingValue("120", true)).toBeNull()
    expect(readingValue("-1.5")).toBe("-1.5")
  })

  it("changes nothing else in the voyage, however it is used", () => {
    const before = ["bed", "wash", "galley", "work", "greeting"].reduce(finish, open())
    let v = change(before, { do: "add", entry: reading("a") })
    v = change(v, { do: "add", entry: note("b", "Sore throat") })
    v = change(v, { do: "remind", reminder: reminder("r") })
    v = change(v, { do: "seen", id: "r", date: DAY })
    const { sickBay: _b, ...rest } = before
    const same = (x: Voyage) => {
      const { sickBay: _x, ...others } = x
      expect(others).toEqual(rest)
      expect(pawsToday(x)).toBe(pawsToday(before))
      expect(treasures(x)).toEqual(treasures(before))
      expect(sigils(x)).toEqual(sigils(before))
      expect(responseFor(before, x)).toBeNull()
    }
    same(v)
    v = change(v, { do: "remove", id: "a" })
    expect(v.sickBay!.entries.map((e) => e.id)).toEqual(["b"])
    same(v)
    v = change(v, { do: "empty" })
    expect(v).toEqual(rest)
    expect("sickBay" in v).toBe(false)
  })

  it("lists the newest first by the player's own dates", () => {
    let v = change(open(), { do: "add", entry: reading("late") })
    v = change(v, { do: "add", entry: note("early", "Headache", { date: "2026-12-01" }) })
    expect(history(v.sickBay!).map((e) => e.id)).toEqual(["late", "early"])
    expect(headings(v.sickBay!)).toEqual(["Temperature", "Symptoms and notes"])
  })
})

describe("reminders", () => {
  const at = (day: number, h: number, m = 0) => new Date(2026, 11, day, h, m)
  const due = (v: Voyage, now: Date) => dueReminders(v, now).map((d) => `${d.reminder.id}:${d.when}`)

  it("shows a daily one from its time until it is put away, then again the next day", () => {
    let v = change(open(), { do: "remind", reminder: reminder("r") })
    expect(due(v, at(24, 7, 59))).toEqual([])
    expect(due(v, at(24, 8))).toEqual(["r:now"])
    v = change(v, { do: "seen", id: "r", date: DAY })
    expect(due(v, at(24, 20))).toEqual([])
    expect(due(v, at(25, 9))).toEqual(["r:now"])
  })

  it("carries nothing over from a day that has ended", () => {
    const v = change(open(), { do: "remind", reminder: reminder("r") })
    expect(due(v, at(27, 7))).toEqual([])
    expect(due(v, at(27, 9))).toEqual(["r:now"])
    const once = change(open(), { do: "remind", reminder: reminder("a", { repeat: "once" }) })
    expect(due(once, at(25, 9))).toEqual([])
  })

  it("mentions a one-off the day before, and earlier the same day", () => {
    const v = change(open(), { do: "remind", reminder: reminder("a", { repeat: "once", date: "2026-12-31", time: "14:30" }) })
    expect(due(v, at(29, 12))).toEqual([])
    expect(due(v, at(30, 12))).toEqual(["a:tomorrow"])
    expect(due(v, at(31, 9))).toEqual(["a:today"])
    expect(due(v, at(31, 15))).toEqual(["a:now"])
  })

  it("keeps a weekly one to its own day", () => {
    const v = change(open(), { do: "remind", reminder: reminder("w", { repeat: "week" }) })
    expect(due(v, at(25, 9))).toEqual([])
    expect(due(v, at(31, 9))).toEqual(["w:now"])
  })
})

describe("the summary", () => {
  it("holds only what was ticked, between the dates chosen", () => {
    let v = change(open(), { do: "add", entry: reading("a") })
    v = change(v, { do: "add", entry: reading("old", { date: "2026-10-01", value: "36.5" }) })
    v = change(v, { do: "add", entry: note("n", "Private thing", { bother: 2 }) })
    v = change(v, { do: "remind", reminder: reminder("r", { text: "Clinic" }) })
    const range = { from: "2026-12-01", to: "2026-12-31" }
    const text = summary(v.sickBay!, { headings: ["Temperature"], reminders: false, ...range })!
    expect(text).toContain("2026-12-24 09:00  37.2 °C")
    expect(text).not.toMatch(/36\.5|Private|Clinic|Raven/)
    expect(summary(v.sickBay!, { headings: ["Symptoms and notes"], reminders: true, ...range })).toMatch(/Private thing \(bothers me: a lot\)[^]*Every day at 08:00 {2}Clinic/)
    expect(summary(v.sickBay!, { headings: [], reminders: false, ...range })).toBeNull()
  })
})

describe("the player's own people", () => {
  const sam = { id: "p", name: " Sam ", role: "Support worker", phone: "021 555 0199", note: "" }

  it("adds, changes and removes somebody, and leaves older books alone", () => {
    expect(open().sickBay!.people).toBeUndefined()
    let v = change(open(), { do: "person", person: sam })
    expect(v.sickBay!.people).toEqual([{ ...sam, name: "Sam" }])
    v = change(v, { do: "person", person: { ...sam, phone: "0800 1" } })
    expect(v.sickBay!.people).toHaveLength(1)
    expect(v.sickBay!.people![0].phone).toBe("0800 1")
    expect(change(v, { do: "person", person: { ...sam, name: "  " } })).toBe(v)
    v = change(v, { do: "remind", reminder: reminder("a", { repeat: "once", who: "p" }) })
    v = change(v, { do: "part", id: "p" })
    expect(v.sickBay!.people).toEqual([])
    expect(v.sickBay!.reminders).toHaveLength(1)
  })

  it("lists what is still to come, soonest first", () => {
    let v = open()
    for (const [id, date] of [["later", "2026-12-31"], ["gone", "2026-12-01"], ["soon", "2026-12-28"]]) v = change(v, { do: "remind", reminder: reminder(id, { repeat: "once", date, who: "p" }) })
    expect(appointments(v.sickBay!, "p", new Date(2026, 11, 24, 12)).map((r) => r.id)).toEqual(["soon", "later"])
  })

  it("dials the number and leaves the words around it", () => {
    expect(dialled("021 555 0199")).toBe("tel:0215550199")
    expect(dialled("(09) 555-0199 ext 4")).toBe("tel:095550199")
    expect(dialled("+44 (0)20 7946 0000")).toBe("tel:+442079460000")
    expect(dialled("111")).toBe("tel:111")
    expect(dialled("ask at the desk")).toBeNull()
    expect(dialled("")).toBeNull()
  })

  it("goes in the summary only when ticked", () => {
    const v = change(open(), { do: "person", person: sam })
    const pick = { headings: [], reminders: false, from: "2026-12-01", to: "2026-12-31" }
    expect(summary(v.sickBay!, pick)).toBeNull()
    expect(summary(v.sickBay!, { ...pick, people: true })).toContain("My people\nSam, Support worker, 021 555 0199")
  })
})
