import { describe, expect, it } from "vitest"
import { emberState } from "./care"
import { EMBER_THINGS, FULL_GROWN, HABIT_FIRST, NATURES, STAGES, emberNow, growsAt, habitsBy, natureOfGoal, takesAfter, type EmberThing } from "./ember"
import { EMBER_CLOSE, HABITS, emberScene, emberToday, growScene, natureLine } from "./emberLines"
import { IDEAS } from "./goalIdeas"
import { doubloonsFound } from "./doubloons"
import { treasures } from "./treasures"
import { addGoal, applyAction, finish, nextDay, removeGoal, rollDay, startVoyage, type Voyage } from "./voyage"

const START = "2027-01-01"
/** Hatched on START, and met. */
const hatched = (): Voyage => {
  const days = ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", START]
  return { ...startVoyage(START), goals: [], care: { days, trips: [{ day: days[0], back: 0, heard: true }, { day: days[0], back: 0, heard: true }], emberMet: true } }
}
const give = (v: Voyage, thing: EmberThing) => applyAction(v, { type: "care", change: { do: "ember", thing } })
const wait = (v: Voyage, days: number) => {
  let day = v.day
  for (let i = 0; i < days; i++) day = nextDay(day)
  return rollDay(v, day)
}
/** So many days with her, one after another. */
const spend = (v: Voyage, days: number, things: readonly EmberThing[] = ["feed"], each?: (v: Voyage) => Voyage) => {
  for (let i = 0; i < days; i++) {
    if (each) v = each(v)
    for (const t of things) v = give(v, t)
    v = wait(v, 1)
  }
  return v
}
const onList = (label: string) => {
  const v = addGoal({ ...hatched(), goals: [] }, label)
  return natureOfGoal(v, v.goals[0].id)
}

describe("caring for Ember", () => {
  it("waits until she has hatched and been met", () => {
    const egg = { ...hatched(), care: { ...hatched().care, days: [START] } }
    expect(emberState(egg).stage).toBe("egg")
    expect(give(egg, "feed")).toBe(egg)
    const unmet = { ...hatched(), care: { ...hatched().care, emberMet: undefined } }
    expect(give(unmet, "feed")).toBe(unmet)
  })

  it("does each thing once a day, and a replayed save changes nothing", () => {
    const v = give(hatched(), "feed")
    expect(emberNow(v)).toMatchObject({ days: 1, did: ["feed"], stage: 0 })
    expect(give(v, "feed")).toBe(v)
    expect(emberNow(give(v, "read"))).toMatchObject({ days: 1, did: ["feed", "read"] })
    expect(emberNow(wait(v, 1)).did).toEqual([])
    expect(give(v, "nonsense" as EmberThing)).toBe(v)
  })

  it("grows by days and not by how much was done", () => {
    const little = spend(hatched(), 100)
    const lots = spend(hatched(), 100, EMBER_THINGS)
    expect(emberNow(little).stage).toBe(2)
    expect(emberNow(lots).stage).toBe(emberNow(little).stage)
  })

  it("never loses anything while somebody is away", () => {
    const v = spend(hatched(), 30)
    const back = wait(v, 400)
    expect(back.care).toEqual(v.care)
    expect(emberNow(back)).toMatchObject({ stage: 1, days: 30 })
    expect(emberNow(give(back, "warm")).days).toBe(31)
  })

  it("takes about two years at five days a week, and carries on afterwards", () => {
    let v = hatched()
    let grownOn = 0
    for (let d = 0; d < 365 * 3; d++) {
      if (d % 7 < 5) v = give(v, EMBER_THINGS[d % 4])
      if (!grownOn && emberNow(v).stage === FULL_GROWN) grownOn = d
      v = wait(v, 1)
    }
    expect(grownOn).toBeGreaterThan(690)
    expect(grownOn).toBeLessThan(760)
    expect(emberNow(v).scales.length).toBe(2)
    expect(growsAt(FULL_GROWN + 1)).toBe(620)
  })

  it("has something new to learn about once a month until she is grown", () => {
    expect(habitsBy(HABIT_FIRST - 1)).toBe(0)
    expect(habitsBy(STAGES[FULL_GROWN].days)).toBeGreaterThanOrEqual(HABITS.length)
    expect(habitsBy(STAGES[FULL_GROWN - 1].days)).toBeLessThan(HABITS.length)
    const v = give(spend(hatched(), HABIT_FIRST - 1), "play")
    expect(emberNow(v).learned).toBe(0)
    expect(emberNow(wait(v, 1)).learned).toBeNull()
  })

  it("earns no star, treasure or dubbloon", () => {
    const v = hatched()
    const after = spend(v, 60, EMBER_THINGS)
    expect(after.stars).toEqual([])
    expect(treasures(after)).toHaveLength(treasures(v).length)
    expect(doubloonsFound(after)).toBe(doubloonsFound(v))
  })
})

describe("who she takes after", () => {
  it("sorts every ready-made goal, and the ones bobdub named", () => {
    const by = Object.fromEntries(IDEAS.map((g) => [g.title, g.ideas.map((i) => onList(i.label))]))
    expect(new Set(by.Moving)).toEqual(new Set(["lively"]))
    expect(new Set(by.People)).toEqual(new Set(["friendly"]))
    expect(new Set([...by.You, ...by.Home, ...by["Food and drink"]])).toEqual(new Set(["steady"]))
    for (const [label, nature] of [["phone my daughter", "friendly"], ["Wash the dishes", "steady"], ["An hour at the gym", "lively"], ["put my phone away at nine", "calm"], ["read two chapters", "curious"], ["Nap", "calm"], ["feed the fish", "steady"]]) expect([label, onList(label)]).toEqual([label, nature])
  })

  it("leans the way somebody leans, however long the list is", () => {
    const list = (labels: string[]) => {
      let v = addGoal(hatched(), labels.join("\n"))
      for (const g of v.goals) v = finish(v, g.id)
      return takesAfter(v, null)
    }
    expect(list(["Wash the dishes"])).toBe("steady")
    expect(list(["Wash the dishes", "Go for a walk"])).toBe("lively")
    const chores = Array.from({ length: 12 }, (_, i) => `Chore ${i}`)
    expect(list([...chores, "Go for a walk", "Phone Mum"])).toBe("steady")
    expect(list([...chores, "Take a nap", "Rest", "Go to bed on time", "Sit outside", "Breathe", "Phone Mum"])).toBe("calm")
    expect(takesAfter(hatched(), null)).toBeUndefined()
    expect(takesAfter(hatched(), null, "curious")).toBe("curious")
  })

  it("keeps who she was, even when the list changes later", () => {
    const walk = (v: Voyage) => finish(v, v.goals[0].id)
    let v = spend(addGoal(hatched(), "Go for a walk"), STAGES[1].days, ["play"], walk)
    expect(emberNow(v)).toMatchObject({ stage: 1, nature: "lively" })
    v = addGoal(removeGoal(v, v.goals[0].id), "Phone Mum")
    v = spend(v, STAGES[2].days - STAGES[1].days, ["play"], walk)
    expect(emberNow(v)).toMatchObject({ stage: 2, nature: "friendly" })
    expect(emberNow(v).growths.map((g) => g.nature)).toEqual(["lively", "friendly"])
  })
})

describe("her words", () => {
  const scenes = EMBER_THINGS.flatMap((t) => STAGES.flatMap((_, stage) => Array.from({ length: 80 }, (_, i) => emberScene(t, i + 1, stage))))
  const grows = Array.from({ length: 9 }, (_, i) => growScene(i + 1))

  it("doesn't repeat itself for eighty days of the same thing", () => {
    for (const t of EMBER_THINGS) expect(new Set(Array.from({ length: 80 }, (_, i) => JSON.stringify(emberScene(t, i + 1, 3)))).size).toBe(80)
  })

  it("has the crew talk to each other, never Ember, and Botty only in capitals", () => {
    const crew = ["Captain Otto", "Mike", "Bob", "Roger", "Robert", "Lord Edworthy", "Dan", "Botty"]
    for (const l of [...scenes, ...grows].flatMap((s) => s.crew)) {
      expect(crew).toContain(l.speaker)
      expect(l.text).toBeTruthy()
      if (l.speaker === "Botty") expect(l.text.replace(/\([^)]*\)/g, "")).toBe(l.text.replace(/\([^)]*\)/g, "").toUpperCase())
    }
  })

  it("never cheers, blames or mentions being away", () => {
    const all = [...scenes.flatMap((s) => [s.you, s.she, ...s.crew.map((l) => l.text)]), ...grows.flatMap((s) => [s.she, ...s.crew.map((l) => l.text)]), ...HABITS, EMBER_CLOSE, ...NATURES.map((nature) => natureLine({ day: START, nature }))]
    for (const t of all) expect(t).not.toMatch(/great job|well done|amazing|proud of you|keep it up|missed you|hungry|you forgot|where have you been|neglect/i)
  })

  it("always has something for her to be doing", () => {
    for (const days of [0, 5, 80, 400, 900]) {
      const v = spend(hatched(), days)
      expect(emberToday(emberNow(v), v.day)).toBeTruthy()
    }
  })
})
