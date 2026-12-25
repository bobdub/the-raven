/**
 * Two years aboard, for the person bobdub described on 25 December 2026: about
 * twenty small goals a day in a hectic life. Stars mark all of them, the
 * bigger things stay worth having, and nothing runs out.
 */
import { describe, expect, it } from "vitest"
import { AFTER_EPISODES } from "./episodeLines"
import { adventure } from "./careLines"
import { TRIP_MS, caredDays, tripsHeard } from "./care"
import { GRAND, WARES, boatNews, boatsCome, doubloonsFound, grandShown, nextBoat, onShow, owns, purse, stock } from "./doubloons"
import { dayLog, monthLog, yearsAboard, yearsAgo } from "./logbook"
import { DAY_RULE_FROM, clusterInToday, progress } from "./rewards"
import { HAPPENINGS, RETURNS, SETTING_OFF, lines } from "./bobStories"
import { sigils } from "./sigils"
import { starBook, sheets } from "./starBook"
import { boat } from "./supplyBoat"
import { SHELF_PLACES, TREASURES, onShelf, treasureCount, treasures } from "./treasures"
import { addGoal, applyAction, dueOn, finish, isComplete, nextDay, nextGoal, removeGoal, repeatGoal, rollDay, startVoyage, type Voyage } from "./voyage"

const START = "2027-01-01"

/** Every day at one pace: goals, and Bob's trip when she wants one. */
function live(perDay: number, days: number, skip: (d: number) => boolean = () => false, each?: (v: Voyage, d: number) => Voyage): Voyage {
  let v = startVoyage(START)
  v = { ...v, goals: [] }
  v = addGoal(v, Array.from({ length: perDay }, (_, i) => `Goal ${i + 1}`).join("\n"))
  for (let d = 0; d < days; d++) {
    if (d) v = rollDay(v, nextDay(v.day))
    if (skip(d)) continue
    // The log is written straight in, as `finish` would, to keep two years quick. The last goal goes through the real thing.
    for (const g of v.goals.slice(0, -1)) {
      const occurrence = `${v.day}:${g.id}`
      v.completed.push({ occurrence, goal: g.id, day: v.day, gold: false, route: null })
      v.stars.push({ source: occurrence, colour: "green", occurrence })
    }
    v = finish(v, v.goals.at(-1)!.id)
    const now = Date.parse(`${v.day}T12:00:00Z`)
    v = applyAction(v, { type: "care", change: { do: "sendBob", now } })
    v = applyAction(v, { type: "care", change: { do: "hearBob", now: now + TRIP_MS } })
    if (each) v = each(v, d)
  }
  return v
}

const YEARS = 730
const busy = live(20, YEARS)
const gentle = live(3, YEARS)

describe("two years at twenty goals a day", () => {
  it("marks every one with a star", () => {
    expect(busy.stars.filter((s) => s.occurrence)).toHaveLength(20 * YEARS)
  })

  it("brings one star cluster a day at most, and treasures by days, not by jobs", () => {
    expect(progress(busy).milestones).toBeLessThanOrEqual(YEARS)
    expect(clusterInToday(busy)).toBe(true)
    expect(treasures(busy)).toHaveLength(treasures(gentle).length)
    expect(doubloonsFound(busy)).toBe(doubloonsFound(gentle))
    expect(sigils(busy)[0].lights).toBe(sigils(gentle)[0].lights)
  })

  it("isn't hurried by the quests that go with episodes", () => {
    const quests = AFTER_EPISODES.map((e) => e.quest.id)
    const queue = [...quests, ...quests] // each one twice
    const allAtOnce = quests.reduce((v, id) => finish(applyAction(v, { type: "acceptQuest", id }), id), { ...startVoyage(START), goals: [] } as Voyage)
    expect(allAtOnce.stars.filter((s) => s.occurrence)).toHaveLength(quests.length)
    expect(progress(allAtOnce).milestones).toBe(1)
    expect(treasures(allAtOnce)).toHaveLength(0)
    expect(doubloonsFound(allAtOnce)).toBe(0)

    const fan = live(3, YEARS, undefined, (v, d) => (d < queue.length ? finish(applyAction(v, { type: "acceptQuest", id: queue[d] }), queue[d]) : v))
    expect(fan.stars.filter((s) => s.occurrence)).toHaveLength(3 * YEARS + queue.length)
    expect(treasures(fan)).toHaveLength(treasures(gentle).length)
    expect(doubloonsFound(fan)).toBe(doubloonsFound(gentle))
    // A cluster still takes five goals, so 36 more bring seven or eight in two years.
    expect(progress(fan).milestones - progress(gentle).milestones).toBeLessThanOrEqual(8)
  })

  it("spreads the 44 named treasures over about two years", () => {
    expect(treasureCount(1)).toBe(0)
    expect(treasureCount(2)).toBe(1)
    expect(treasureCount(30)).toBe(6)
    expect(treasureCount(119)).toBe(14)
    expect(treasureCount(365)).toBe(26)
    expect(treasures(busy).length).toBe(TREASURES.length - 1)
    expect(treasureCount(YEARS * 5)).toBeGreaterThan(TREASURES.length + 100)
    expect(new Set(TREASURES.map((t) => t.id)).size).toBe(TREASURES.length)
    expect(new Set(TREASURES.map((t) => t.icon)).size).toBe(TREASURES.length)
    expect(onShelf(treasures(busy)).filter(Boolean)).toHaveLength(SHELF_PLACES)
  })

  it("leaves something to save for after two years, and something to buy on the way", () => {
    const found = doubloonsFound(gentle)
    const whole = stock(gentle).reduce((n, w) => n + w.price, 0)
    expect(found).toBeGreaterThan(WARES.reduce((n, w) => n + w.price, 0) + GRAND.reduce((n, w) => n + w.price, 0))
    expect(whole).toBeGreaterThan(found)
  })

  it("stays quick", () => {
    let v = rollDay(busy, nextDay(busy.day))
    const t = performance.now()
    for (const g of v.goals) v = finish(v, g.id)
    expect((performance.now() - t) / v.goals.length).toBeLessThan(150)
    const u = performance.now()
    for (const p of starBook(v)) sheets(p)
    monthLog(v, "2028-06")
    expect(performance.now() - u).toBeLessThan(400)
  })
})

describe("someone who comes and goes", () => {
  it("keeps everything found, and a month away costs nothing", () => {
    const v = live(4, 200, (d) => d > 60 && d < 100)
    const solid = live(4, 161)
    expect(treasures(v)).toEqual(treasures(solid))
    expect(boatsCome(v)).toBe(7)
  })
})

describe("the rule before the change", () => {
  const old = () => {
    let v: Voyage = { ...startVoyage("2026-12-24"), goals: [] }
    v = addGoal(v, Array.from({ length: 20 }, (_, i) => `Goal ${i + 1}`).join("\n"))
    for (const g of v.goals) v = finish(v, g.id)
    return v
  }
  it("keeps the clusters and treasures somebody already had, and carries on from there", () => {
    let v = old()
    expect(progress(v).milestones).toBe(4)
    expect(treasures(v)).toHaveLength(4)
    for (let i = 0; i < 6; i++) {
      v = rollDay(v, i ? nextDay(v.day) : DAY_RULE_FROM)
      for (const g of v.goals) v = finish(v, g.id)
      expect(progress(v).milestones).toBe(5 + i)
      expect(treasures(v)).toHaveLength(i < 5 ? 4 : 5)
    }
  })
})

describe("Bob's adventures", () => {
  it("never run out, and don't come round again for months", () => {
    const seen = new Map<string, number>()
    for (let n = 0; n < 1500; n++) {
      const a = adventure(n)
      expect(a.lines.length).toBeGreaterThan(0)
      const text = JSON.stringify(a.lines)
      if (seen.has(text)) expect(n - seen.get(text)!).toBeGreaterThan(90)
      seen.set(text, n)
    }
    // A whole story, opening and all, is new four times out of five in the first two years. The rest are return visits.
    expect(new Set(Array.from({ length: YEARS }, (_, n) => JSON.stringify(adventure(n)))).size).toBeGreaterThan(YEARS * 0.8)
    expect(tripsHeard(gentle)).toBe(YEARS)
  })
})

describe("the supply boat", () => {
  it("brings something different every month for years", () => {
    const boats = Array.from({ length: 60 }, (_, i) => boat(i + 1))
    expect(new Set(boats.map((b) => b.name)).size).toBe(60)
    for (const b of boats) {
      expect(b.scene.length).toBeGreaterThan(0)
      expect(lines(b.bought)).toHaveLength(1)
    }
  })

  it("comes with the first dubbloons, waits to be met, and leaves everything behind", () => {
    let v = live(3, 45)
    expect(boatNews(v)?.n).toBe(2)
    expect(boatNews(v)?.missed).toBe(1)
    expect(boatNews(v)?.since?.jobs).toBe(90)
    expect(nextBoat(v)).toBe("2027-03-02")
    v = applyAction(v, { type: "doubloons", change: { do: "meetBoat" } })
    expect(boatNews(v)).toBeNull()
    expect(stock(v).filter((w) => w.id.startsWith("boat-"))).toHaveLength(2)
    expect(boatsCome(startVoyage(START))).toBe(0)
  })

  it("sells things that stay bought, can be put away, and never leave a purse below nothing", () => {
    let v = live(3, 200)
    for (const w of stock(v)) v = applyAction(v, { type: "doubloons", change: { do: "buy", id: w.id } })
    expect(purse(v)).toBeGreaterThanOrEqual(0)
    expect(owns(v, "rug")).toBe(true)
    expect(grandShown(v)).toContain("rug")
    v = applyAction(v, { type: "doubloons", change: { do: "putAway", id: "rug", away: true } })
    expect(grandShown(v)).not.toContain("rug")
    expect(owns(v, "rug")).toBe(true)
    v = applyAction(v, { type: "doubloons", change: { do: "putAway", id: "rug", away: false } })
    expect(grandShown(v)).toContain("rug")
    expect(onShow(v).length).toBeLessThanOrEqual(10)
    // A clock put back never hides what's been bought.
    const put = { ...v, doubloons: { ...v.doubloons, bought: [...v.doubloons!.bought!, { id: "boat-9", paid: 1, day: v.day }] } }
    expect(stock(put).some((w) => w.id === "boat-9")).toBe(true)
  })
})

describe("the words", () => {
  const boats = Array.from({ length: 40 }, (_, i) => boat(i + 1))
  const said = [
    ...SETTING_OFF.flatMap(lines),
    ...HAPPENINGS.flatMap((h) => lines(h.scene)),
    ...Object.values(RETURNS).flatMap((r) => r.flatMap((x) => lines(x.scene))),
    ...boats.flatMap((b) => [...b.scene, ...lines(b.bought)]),
    ...TREASURES.map((t) => t.found),
  ]
  it("sound like the crew", () => {
    expect(said.filter((l) => l.speaker === "Botty" && l.text.replace(/\([^)]*\)/g, "") !== l.text.replace(/\([^)]*\)/g, "").toUpperCase())).toEqual([])
    expect(said.filter((l) => l.speaker === "Storyella" && !/^oooooooooo/.test(l.text))).toEqual([])
    expect(said.filter((l) => /wallet|well done|great job|proud of you/i.test(l.text))).toEqual([])
    expect(said.filter((l) => /(?<!Lord )Edworthy/.test(l.text))).toEqual([])
  })
})

describe("a long list", () => {
  const add = (label: string, extra = {}) => applyAction({ ...startVoyage("2027-01-04"), goals: [] }, { type: "add", label, ...extra })

  it("goes on in one go, a line at a time", () => {
    const v = add(" Eat a healthy snack \n\nWash the dishes\n Phone my daughter", { when: "evening" })
    expect(v.goals.map((g) => [g.id, g.label, g.when])).toEqual([["own-1", "Eat a healthy snack", "evening"], ["own-2", "Wash the dishes", "evening"], ["own-3", "Phone my daughter", "evening"]])
    expect(addGoal(v, Array(100).fill("More").join("\n")).goals).toHaveLength(60)
  })

  it("keeps some goals for some days", () => {
    let v = add("An hour in the gym", { every: [2, 0] }) // Monday 4 January
    expect(v.goals[0].on).toEqual([0, 2])
    expect(nextGoal(v)).toBe("own-1")
    v = rollDay(v, "2027-01-05")
    expect(dueOn(v.goals[0], v.day)).toBe(false)
    expect(nextGoal(v)).toBeNull()
    v = repeatGoal(v, "own-1", "day")
    expect(v.goals[0]).toEqual({ id: "own-1", label: "An hour in the gym" })
  })

  it("lets a one-off go the next morning, and remembers what it was", () => {
    let v = finish(add("Write a letter to a friend", { every: "once" }), "own-1")
    expect(isComplete(v, "own-1")).toBe(true)
    expect(v.goals).toHaveLength(1)
    v = rollDay(v, "2027-01-05")
    expect(v.goals).toHaveLength(0)
    expect(v.stars).toHaveLength(1)
    expect(dayLog(v, "2027-01-04").jobs[0].label).toBe("Write a letter to a friend")
    expect(addGoal(v, "Another").goals[0].id).toBe("own-2")
  })

  it("leaves one that isn't done where it is", () => {
    const v = rollDay(add("Pay a bill", { every: "once" }), "2027-02-05")
    expect(v.goals).toHaveLength(1)
  })
})

describe("looking back", () => {
  it("shows months, days, goals and this day in earlier years", () => {
    const m = monthLog(busy, "2028-02")
    expect(m.days).toHaveLength(29)
    expect(m.blanks).toBe(1) // 1 February 2028 is a Tuesday
    expect(m.cared).toBe(29)
    expect(m.jobs).toBe(580)
    expect(m.goals[0]).toMatchObject({ days: 29, ever: YEARS, since: START })
    expect([m.earlier, m.later]).toEqual(["2028-01", "2028-03"])
    expect(monthLog(busy, "2027-01").earlier).toBeNull()
    expect(monthLog(busy, "2028-12").later).toBeNull()
    expect(yearsAboard(busy).map((y) => [y.year, y.months.length])).toEqual([["2028", 12], ["2027", 12]])
    expect(yearsAgo(busy)).toEqual([{ years: 1, day: "2027-12-30" }])
    expect(caredDays(busy)).toHaveLength(YEARS)
  })

  it("still names a goal that has been taken off", () => {
    let v = finish(addGoal({ ...startVoyage(START), goals: [] }, "Feed next door’s cat"), "own-1")
    v = removeGoal(v, "own-1")
    expect(monthLog(v, "2027-01").goals[0].label).toBe("Feed next door’s cat")
  })
})
