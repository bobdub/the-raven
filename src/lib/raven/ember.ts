/**
 * The Raven · caring for Ember, and how she grows.
 *
 * bobdub, 25 December 2026: “can you care for Ember and evolve her by caring
 * for her?” She is fed, kept warm, played with and read to, and grows over
 * about two years. Pure rules over `voyage.care.ember`; the words are in
 * emberLines.ts and her pictures in RavenEmber.tsx.
 *
 * Rules it keeps:
 * - She grows by days, never by how much was done. One thing on a day is
 *   enough, all four count the same, and the days don't need to be in a row.
 * - Nothing goes down. She is never hungry, cold, ill, sad or smaller, and
 *   nothing here says how long somebody has been away.
 * - Who she becomes follows how the player looks after themselves. Every
 *   nature is a good one. It is kept as each one is reached, so a change to
 *   the list later never changes who she was.
 * - Caring for her earns no star, treasure or dubbloon.
 */
import type { CareBook } from "./care"
import { IDEAS } from "./goalIdeas"
import { catalogueQuest, type LifeArea } from "./questCatalogue"
import { labelFor, type GoalId, type LocalDay, type Voyage } from "./voyage"

export const EMBER_THINGS = ["feed", "warm", "play", "read"] as const
export type EmberThing = (typeof EMBER_THINGS)[number]

export const NATURES = ["steady", "calm", "lively", "friendly", "curious"] as const
export type Nature = (typeof NATURES)[number]

export interface Growth {
  day: LocalDay
  /** Missing when there was nothing to take after yet. */
  nature?: Nature
}

export interface EmberBook {
  /** Different days somebody did something with her. */
  days: number
  last: LocalDay
  /** What was done on the last of them. */
  did: EmberThing[]
  /** How many days each thing was done on. */
  counts: Partial<Record<EmberThing, number>>
  /** Each time she grew, then each new scale once she is full-grown. Oldest first. */
  grown?: Growth[]
}

/** About two years at five days a week, or a year and a half every day. */
export const STAGES = [
  { days: 0, name: "Hatchling" },
  { days: 21, name: "Fledgling" },
  { days: 75, name: "Youngster" },
  { days: 170, name: "Half-grown" },
  { days: 320, name: "Nearly grown" },
  { days: 520, name: "Full-grown" },
] as const
export const FULL_GROWN = STAGES.length - 1
/** Once she is full-grown, days between new scales. They never stop. */
export const SCALE_DAYS = 100

/** Days with her before the n-th time she changes, from 1. */
export const growsAt = (n: number): number => (n <= FULL_GROWN ? STAGES[n].days : STAGES[FULL_GROWN].days + SCALE_DAYS * (n - FULL_GROWN))

/** Something new she does: the first in her first week, then about one a month until she is grown. */
export const HABIT_FIRST = 4
export const HABIT_GAP = 21
export const habitsBy = (days: number): number => (days < HABIT_FIRST ? 0 : 1 + Math.floor((days - HABIT_FIRST) / HABIT_GAP))

// ── Who she takes after ────────────────────────────────────────────────

const AREA: Record<LifeArea, Nature> = { rest: "calm", care: "steady", food: "steady", movement: "lively", home: "steady", work: "steady", connection: "friendly", creative: "curious" }
const DEFAULTS: Record<string, Nature> = { bed: "steady", wash: "steady", galley: "steady", work: "steady", greeting: "friendly", company: "friendly" }
const IDEA_NATURE: Record<string, Nature> = { Moving: "lively", People: "friendly", Rest: "calm" }
const KNOWN = new Map<string, Nature>(IDEAS.flatMap((g) => g.ideas.map((i) => [i.label.toLowerCase(), i.label === "Read a few pages" ? "curious" : (IDEA_NATURE[g.title] ?? "steady")] as const)))

/** The player's own words, read on the device. The first that fits wins, and anything else is an everyday thing. */
const WORDS: ReadonlyArray<[RegExp, Nature]> = [
  [/\b(clean|tidy|wash|dishes|laundry|hoover|vacuum|bins?|teeth|bills?|pay|make the bed|sheets)\b/i, "steady"],
  [/\b(rest|nap|sleep|go(ing)? to bed|early night|lie down|breathe?|breathing|breaks?|meditat\w*|mindful\w*|relax\w*|unwind|bath|phone (down|away|off)|quiet|sit (down|still|outside))\b/i, "calm"],
  [/\b(walk\w*|run|running|jog\w*|gym|swim\w*|bike|cycl\w*|danc\w*|exercis\w*|work ?out|stretch\w*|yoga|pilates|sports?|football|tennis|hik\w*|stairs|outside|fresh air|garden\w*)\b/i, "lively"],
  [/\b(phone|call|ring|text|message|write to|letter|visit|friends?|family|mum|mom|dad|mother|father|daughter|son|sister|brother|partner|wife|husband|gran\w*|neighbour|neighbor|hug|thank|say (hello|good morning))\b/i, "friendly"],
  [/\b(read\w*|write|writing|journal\w*|draw\w*|paint\w*|sketch\w*|knit\w*|sew\w*|learn\w*|study|practi[sc]e|music|guitar|piano|sing\w*|play|puzzle|crossword|museum|photo\w*|poem|poetry)\b/i, "curious"],
]

export function natureOfGoal(v: Voyage, id: GoalId): Nature {
  const q = catalogueQuest(id)
  if (q) return AREA[q.area]
  const goal = v.goals.find((g) => g.id === id)
  const label = goal ? labelFor(goal) : (v.past?.[id] ?? "")
  if (!label || (goal && !goal.label)) return DEFAULTS[id] ?? "steady"
  return KNOWN.get(label.toLowerCase()) ?? WORDS.find(([words]) => words.test(label))?.[1] ?? "steady"
}

/** Most of anybody's list is washing, meals and tidying, so the other four count for more. */
const WEIGHT = 3

/**
 * Who she takes after, from the days after `since`: each day's goals, a
 * breath (calm) and a page (curious), shared out so that a day of three small
 * things counts as much as a day of twenty.
 */
export function takesAfter(v: Voyage, since: LocalDay | null, before?: Nature): Nature | undefined {
  const days = new Map<LocalDay, Nature[]>()
  const add = (day: LocalDay, nature: Nature) => {
    if (since !== null && day <= since) return
    const list = days.get(day)
    if (list) list.push(nature)
    else days.set(day, [nature])
  }
  const known = new Map<GoalId, Nature>()
  for (const c of v.completed) {
    if (since !== null && c.day <= since) continue
    let nature = known.get(c.goal)
    if (!nature) known.set(c.goal, (nature = natureOfGoal(v, c.goal)))
    add(c.day, nature)
  }
  for (const d of v.care?.breathed ?? []) add(d, "calm")
  for (const d of new Set(v.care?.reflections?.map((r) => r.day))) add(d, "curious")
  if (!days.size) return before
  const score: Record<Nature, number> = { steady: 0, calm: 0, lively: 0, friendly: 0, curious: 0 }
  for (const list of days.values()) for (const n of list) score[n] += (n === "steady" ? 1 : WEIGHT) / list.length
  const most = Math.max(...Object.values(score))
  const level = (n: Nature) => score[n] > most - 1e-9
  return before && level(before) ? before : NATURES.find(level)
}

// ── Caring for her ─────────────────────────────────────────────────────

/** One thing with her: each once a day. Gives the same book when there is nothing to change. */
export function careForEmber(v: Voyage, thing: EmberThing, hatched: LocalDay): EmberBook | undefined {
  const b = v.care?.ember
  if (!EMBER_THINGS.includes(thing) || (b && (b.last > v.day || (b.last === v.day && b.did.includes(thing))))) return b
  const today = b?.last === v.day
  const days = (b?.days ?? 0) + (today ? 0 : 1)
  const next: EmberBook = { ...b, days, last: v.day, did: today ? [...b!.did, thing] : [thing], counts: { ...b?.counts, [thing]: (b?.counts[thing] ?? 0) + 1 } }
  const grown = b?.grown ?? []
  if (days < growsAt(grown.length + 1)) return next
  const before = grown.at(-1)
  // Everything since she last changed. The first time, since the day before she hatched.
  const since = before?.day ?? new Date(Date.parse(`${hatched}T12:00:00Z`) - 86_400_000).toISOString().slice(0, 10)
  const nature = takesAfter(v, since, before?.nature)
  return { ...next, grown: [...grown, { day: v.day, ...(nature && { nature }) }] }
}

export interface EmberNow {
  /** 0 hatchling to 5 full-grown. */
  stage: number
  name: string
  nature?: Nature
  /** Different days with her. */
  days: number
  /** What has been done today. */
  did: readonly EmberThing[]
  /** She grew, or a new scale came in, today. */
  grew: boolean
  /** Learned something new today: its number, from 0. */
  learned: number | null
  habits: number
  /** Each time she grew, in order. */
  growths: readonly Growth[]
  /** After full-grown: one for each hundred days, coloured by who you were in them. */
  scales: readonly Growth[]
  /** Days with her when she next changes. */
  next: number
  /** What she has had most of, once there is a clear favourite. */
  favourite?: EmberThing
}

export function emberNow(v: { day: LocalDay; care?: CareBook }): EmberNow {
  const b = v.care?.ember
  // A nature from a newer version of the app is kept in the save and not shown.
  const grown = (b?.grown ?? []).map((g): Growth => (g.nature && !NATURES.includes(g.nature) ? { day: g.day } : g))
  const stage = Math.min(grown.length, FULL_GROWN)
  const today = b?.last === v.day
  const days = b?.days ?? 0
  const habits = habitsBy(days)
  const order = [...EMBER_THINGS].sort((x, y) => (b?.counts[y] ?? 0) - (b?.counts[x] ?? 0))
  const [top, second] = order.map((t) => b?.counts[t] ?? 0)
  return {
    stage,
    name: STAGES[stage].name,
    nature: grown.at(-1)?.nature,
    days,
    did: today ? b!.did : [],
    grew: grown.length > 0 && grown.at(-1)!.day === v.day,
    learned: today && habits > habitsBy(days - 1) ? habits - 1 : null,
    habits,
    growths: grown.slice(0, FULL_GROWN),
    scales: grown.slice(FULL_GROWN),
    next: growsAt(grown.length + 1),
    favourite: top >= 5 && top > second ? order[0] : undefined,
  }
}
