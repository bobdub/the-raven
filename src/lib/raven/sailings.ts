/**
 * The Raven · harder voyages.
 *
 * bobdub, 25 December 2026: “after each journey is done another more difficult
 * journey version must replace the journey - or voyage - so they are repeatable
 * and each one gives better rewards - bigger and more colourful with more
 * backstory and more difficult to earn - all aimed at strengthening willpower
 * and resilience while receiving encouragement and motivation”.
 *
 * Seven voyages have something for the player to do: the two story chapters
 * and the five places Bob goes. The first time round is as it always was. After
 * that a harder version takes its place, then a harder one, and past the
 * fourth they go on for as long as the player likes.
 *
 * - Harder means more different days, then the usual size or bigger, then some
 *   at the bigger size, with a plan made first for when it gets hard.
 * - Days never need to be in a row and nothing runs out, so coming back after
 *   a gap is always worth as much as never having left.
 * - What has been done is worked out from the log, so it can't be lost or
 *   farmed: a day counts once, and only after setting out.
 * - “Keep it gentle” lets every size count.
 *
 * Journeys with the crew (tripLines.ts) sail by the same rules, from the very
 * first one. The player goes with one person at a time. Another can be left
 * for now, and what was done on it is kept. That also keeps dubbloons worth
 * finding: nine friends pay no faster than one.
 *
 * Journeys into other timelines (timelineLines.ts) are journeys with the crew
 * too, and share all of that. They open after the first ordinary one is home.
 */
import { PLACE_TRIPS } from "./careLines"
import type { Line } from "./crew"
import { questsFor } from "./questCatalogue"
import { STORIES, UNCHARTED, type SailingStory, type VoyageId } from "./sailingLines"
import { ELSEWHERE, TIMELINES, type Timeline, type TimelineId } from "./timelineLines"
import { TRIPS, type Trip, type TripId } from "./tripLines"
import { friendDays } from "./care"
import type { CrewId } from "./talk"
import { acceptQuest, finaleReached, isComplete, type GoalId, type LocalDay, type Route, type Voyage } from "./voyage"

/** One of the seven voyages, or a journey with one of the crew, here or in another timeline. */
export type SailingId = VoyageId | TripId | TimelineId

// ── The plan for when it gets hard ─────────────────────────────────────

/** Picked, never typed, so nothing private is written down. */
export const SNAGS = {
  tired: "I’m worn out",
  mood: "I don’t feel like it",
  busy: "the day gets away from me",
  forget: "I forget",
  stuck: "I get stuck partway",
} as const
export const MOVES = {
  start: "I’ll give it two minutes",
  after: "I’ll do it straight after something I already do",
  first: "I’ll do it before anything else",
  ask: "I’ll ask somebody to keep me company",
  tomorrow: "I’ll leave it there and come back tomorrow",
} as const
export interface Plan {
  snag: keyof typeof SNAGS
  move: keyof typeof MOVES
}
const isPlan = (p: Plan | undefined): p is Plan => !!p && Object.hasOwn(SNAGS, p.snag) && Object.hasOwn(MOVES, p.move)
export const planWords = (p: Plan): string => (isPlan(p) ? `If ${SNAGS[p.snag]}, ${MOVES[p.move]}.` : "")

// ── What is saved ──────────────────────────────────────────────────────

export interface Sailing {
  voyage: SailingId
  /** 2 for the first harder version of a voyage. Journeys with the crew start at 1. */
  level: number
  day: LocalDay
  /** How many jobs were in the log when she set out. Only later ones count. */
  from: number
  plan?: Plan
  /** The day she came home. */
  home?: LocalDay
  /** A journey with the crew, left for now to go with somebody else. */
  resting?: boolean
  /** The days done before it was left. */
  kept?: Leg[]
}

export type SailingChange = { do: "start"; voyage: SailingId; plan?: Plan } | { do: "plan"; voyage: SailingId; plan: Plan } | { do: "home"; voyage: SailingId } | { do: "rest"; voyage: SailingId } | { do: "resume"; voyage: SailingId }

// ── The seven voyages ──────────────────────────────────────────────────

export interface VoyageRoute {
  id: SailingId
  name: string
  /** Any of these jobs moves it on. */
  quests: readonly GoalId[]
  /** The prize's own colours, plainest first. */
  colours: readonly [string, string, string]
  /** Set on a journey with one of the crew. */
  trip?: Trip | Timeline
  /** Set as well when it's in another timeline. */
  timeline?: Timeline
}

const COLOURS: Record<VoyageId, VoyageRoute["colours"]> = {
  tavern: ["#ffb347", "#ff6b4a", "#ffe08a"],
  flower: ["#7fa8ff", "#ff8fc7", "#8ff0a4"],
  "pirate-bay": ["#4fd1c5", "#ffcf4a", "#ff7a59"],
  "five-pools": ["#8c9eff", "#5ce1e6", "#d9a6ff"],
  trading: ["#5fe08a", "#ff6262", "#ffd166"],
  "dead-internet": ["#b6a4ff", "#6ad7ff", "#ffc56a"],
  mythtropica: ["#ff8a5c", "#c77dff", "#ffe066"],
}

export const VOYAGES: readonly VoyageRoute[] = [
  { id: "tavern", name: "Under the floorboard", quests: questsFor("tavern").map((q) => q.id), colours: COLOURS.tavern },
  { id: "flower", name: "Flower-Song", quests: questsFor("flower").map((q) => q.id), colours: COLOURS.flower },
  ...PLACE_TRIPS.map(({ place }): VoyageRoute => {
    const id = place.quest.replace("q-place-", "") as VoyageId
    return { id, name: place.name, quests: [place.quest], colours: COLOURS[id] }
  }),
]

export const CREW_JOURNEYS: readonly VoyageRoute[] = TRIPS.map((trip) => ({ id: `with-${trip.crew}`, name: trip.place, quests: [`q-journey-${trip.crew}`], colours: trip.colours, trip }))
export const OTHER_TIMELINES: readonly VoyageRoute[] = TIMELINES.map((t) => ({ id: t.id, name: t.place, quests: [`q-${t.id}`], colours: t.colours, trip: t, timeline: t }))
export const ROUTES: readonly VoyageRoute[] = [...VOYAGES, ...CREW_JOURNEYS, ...OTHER_TIMELINES]

export const routeOf = (id: SailingId): VoyageRoute => ROUTES.find((r) => r.id === id)!
/** The voyage a job moves on, if any. */
export const routeFor = (quest: GoalId): VoyageRoute | undefined => ROUTES.find((r) => r.quests.includes(quest))
const isChapter = (id: SailingId): id is "tavern" | "flower" => id === "tavern" || id === "flower"

/** The last level with its own story and prize. After it she is off the chart. */
export const LAST_CHARTED = 4
/** How grand a prize looks, 1 to 3. The first two journeys with the crew are both the plainest. */
export const prizeGrade = (level: number): number => Math.max(1, Math.min(level, LAST_CHARTED) - 1)
const LEVEL_NAMES = ["Open water", "Against the current", "The deep"] as const
export const levelName = (level: number): string => (level > LAST_CHARTED ? `Uncharted ${level - LAST_CHARTED}` : LEVEL_NAMES[level - 2])

export interface Needs {
  /** Different days. */
  days: number
  /** How many of them at the bigger size. */
  bigger: number
  /** Different jobs, for the two chapters. */
  jobs: number
  smallerCounts: boolean
  plan: boolean
  /** Dubbloons in the hold. */
  find: number
}

export function needsOf(id: SailingId, level: number): Needs {
  // There's always another journey with the crew to be on, so what it brings stops growing after the fourth. Its prize doesn't.
  // Other timelines bring less: six more places to begin would otherwise pay faster than staying with one friend.
  if (routeOf(id).timeline) return { ...asked(id, level), find: 10 }
  if (routeOf(id).trip) return { ...asked(id, level), find: Math.min(25, 5 + 5 * level) }
  return asked(id, level)
}

function asked(id: SailingId, level: number): Needs {
  const jobs = isChapter(id) ? Math.min(level, 4) : 1
  if (level === 2 && routeOf(id).trip) return { days: 4, bigger: 0, jobs, smallerCounts: true, plan: false, find: 15 }
  if (level <= 2) return { days: 3, bigger: 0, jobs, smallerCounts: true, plan: false, find: 15 }
  if (level === 3) return { days: 5, bigger: 0, jobs, smallerCounts: false, plan: true, find: 25 }
  if (level === LAST_CHARTED) return { days: 7, bigger: 2, jobs, smallerCounts: false, plan: true, find: 40 }
  const past = level - LAST_CHARTED
  // The days stop at 12, because harder for ever isn't good for anybody.
  return { days: Math.min(12, 7 + past), bigger: 3, jobs, smallerCounts: false, plan: true, find: 40 + past * 10 }
}

/** The story of a level. Past the chart, the prize is the fourth one with another star round it. */
export function storyOf(id: SailingId, level: number): SailingStory & { /** The unmade script it is retold from. */ from?: string } {
  const { trip, timeline } = routeOf(id)
  if (timeline && level <= LAST_CHARTED) return { ...timeline.stories[level - 1], from: timeline.from }
  if (level <= LAST_CHARTED) return trip ? trip.stories[level - 1] : STORIES[id as VoyageId][level - 2]
  const past = level - LAST_CHARTED
  const { icon, name } = (trip ? trip.stories[3] : STORIES[id as VoyageId][2]).prize
  const starred = { icon, name: `${name}, with ${past === 1 ? "a star" : `${past} stars`} round it` }
  if (timeline) return { ...ELSEWHERE[(past - 1 + TIMELINES.indexOf(timeline) * 3) % ELSEWHERE.length], prize: starred }
  const crewTrip = trip as Trip | undefined
  const after = crewTrip?.after ?? UNCHARTED
  // Each friend joins the uncharted stories at a different one, so two journeys in a row don't tell the same.
  const from = crewTrip && !crewTrip.after ? TRIPS.indexOf(crewTrip) * 5 : 0
  return { ...after[(past - 1 + from) % after.length], prize: starred }
}

// ── Where each one is ──────────────────────────────────────────────────

const book = (v: Voyage): readonly Sailing[] => v.sailings ?? []

/** Every harder voyage that has come home, oldest first. */
export const sailingsHome = (v: Voyage): Sailing[] => book(v).filter((s) => s.home && isSailingId(s.voyage))
export const sailingsFind = (v: Voyage): number => sailingsHome(v).reduce((n, s) => n + needsOf(s.voyage, s.level).find, 0)

/** The best prize from each voyage, for the cabin. */
export const prizes = (v: Voyage): Sailing[] =>
  ROUTES.flatMap(({ id }) => sailingsHome(v).filter((s) => s.voyage === id).sort((a, b) => b.level - a.level).slice(0, 1))

/** An ordinary journey with the crew has come home, so there are other timelines to visit. */
export const timelinesOpen = (v: Voyage): boolean => book(v).some((s) => s.home && CREW_JOURNEYS.some((r) => r.id === s.voyage))

const met = (v: Voyage, crew: CrewId): boolean => crew === "bob" || friendDays(v, crew) > 0

/** The first time round is done, so there's a harder one. A journey with the crew opens once you've met. */
export const harderOpen = (v: Voyage, id: SailingId): boolean =>
  routeOf(id).timeline ? timelinesOpen(v) && met(v, routeOf(id).trip!.crew) : routeOf(id).trip ? friendDays(v, routeOf(id).trip!.crew) > 0 : isChapter(id) ? finaleReached(v, id) : v.completed.some((c) => c.goal === routeOf(id).quests[0])

const gentleDay = (v: Voyage, day: LocalDay) => (v.gentle ?? []).some((g) => day >= g.from && (!g.to || day <= g.to))

export interface Leg {
  day: LocalDay
  bigger: boolean
}

export interface Progress {
  legs: Leg[]
  days: number
  bigger: number
  jobs: number
  /** Everything asked for is done. */
  ready: boolean
}

export function progressOf(v: Voyage, s: Sailing): Progress {
  const needs = needsOf(s.voyage, s.level)
  const { quests } = routeOf(s.voyage)
  const legs: Leg[] = (s.kept ?? []).map((l) => ({ ...l }))
  const jobs = new Set<GoalId>()
  if (legs.length) jobs.add(quests[0]) // only journeys with one job are ever left
  for (const c of s.resting ? [] : v.completed.slice(s.from)) {
    if (!quests.includes(c.goal)) continue
    const gentle = gentleDay(v, c.day)
    if (c.route === "smaller" && !needs.smallerCounts && !gentle) continue
    jobs.add(c.goal)
    const bigger = c.route === "stretch" || gentle
    const same = legs.find((l) => l.day === c.day)
    if (same) same.bigger ||= bigger
    else legs.push({ day: c.day, bigger })
  }
  const bigger = legs.filter((l) => l.bigger).length
  return { legs, days: legs.length, bigger, jobs: jobs.size, ready: legs.length >= needs.days && bigger >= needs.bigger && jobs.size >= needs.jobs }
}

export interface SailingState {
  route: VoyageRoute
  level: number
  needs: Needs
  story: SailingStory
  /** Set while she is out. */
  sailing: Sailing | null
  progress: Progress | null
  /** None of its jobs is on the list. */
  offList: boolean
}

export function sailingState(v: Voyage, id: SailingId): SailingState | null {
  if (!harderOpen(v, id)) return null
  const route = routeOf(id)
  const mine = book(v).filter((s) => s.voyage === id)
  const sailing = mine.find((s) => !s.home) ?? null
  const level = sailing?.level ?? mine.reduce((n, s) => Math.max(n, s.level), route.trip ? 0 : 1) + 1
  return {
    route,
    level,
    needs: needsOf(id, level),
    story: storyOf(id, level),
    sailing,
    progress: sailing && progressOf(v, sailing),
    offList: !v.goals.some((g) => route.quests.includes(g.id)),
  }
}

/** Every voyage with a harder version waiting or under way. Under way first. */
export function sailingStates(v: Voyage): SailingState[] {
  const all = VOYAGES.flatMap((r) => sailingState(v, r.id) ?? [])
  return [...all.filter((s) => s.sailing), ...all.filter((s) => !s.sailing)]
}

/** Everybody the player could travel with, in the order of the crew list. */
export const journeyStates = (v: Voyage): SailingState[] => CREW_JOURNEYS.flatMap((r) => sailingState(v, r.id) ?? [])

/** Every other timeline that can be visited. */
export const timelineStates = (v: Voyage): SailingState[] => OTHER_TIMELINES.flatMap((r) => sailingState(v, r.id) ?? [])

/** The journey with one of the crew that is under way, in this timeline or another. There is only ever one. */
export const journeyNow = (v: Voyage): SailingState | null => [...journeyStates(v), ...timelineStates(v)].find((s) => s.sailing && !s.sailing.resting) ?? null

/** The newest small scene from the road: one for each day that has counted, on this journey and the ones before it with the same person. */
export function roadScene(at: SailingState): readonly Line[] | null {
  const { trip } = at.route
  if (!trip || !at.progress?.days) return null
  const before = Array.from({ length: at.level - 1 }, (_, i) => needsOf(at.route.id, i + 1).days).reduce((a, b) => a + b, 0)
  return trip.road[(before + at.progress.days - 1) % trip.road.length]
}

export function changeSailings(v: Voyage, change: SailingChange): Voyage {
  const at = sailingState(v, change.voyage)
  if (!at) return v
  const { sailing, needs, route } = at
  const elsewhere = !!route.trip && !!journeyNow(v) && journeyNow(v)!.route.id !== route.id
  const patch = (p: Partial<Sailing>): Voyage => ({ ...v, sailings: book(v).map((s) => (s === sailing ? { ...s, ...p } : s)) })
  switch (change.do) {
    case "start": {
      if (sailing || elsewhere || (needs.plan && !isPlan(change.plan))) return v
      // A place has one job, so it goes on the list. A chapter has six, for the player to choose from.
      const ready = isChapter(change.voyage) ? v : acceptQuest(v, route.quests[0])
      if (!isChapter(change.voyage) && !ready.goals.some((g) => g.id === route.quests[0])) return v
      const next: Sailing = { voyage: change.voyage, level: at.level, day: v.day, from: v.completed.length, ...(isPlan(change.plan) && { plan: change.plan }) }
      return { ...ready, sailings: [...book(v), next] }
    }
    case "plan":
      return sailing && isPlan(change.plan) ? patch({ plan: change.plan }) : v
    case "rest":
      return route.trip && sailing && !sailing.resting && !at.progress!.ready ? patch({ resting: true, kept: at.progress!.legs }) : v
    case "resume": {
      if (!sailing?.resting || elsewhere) return v
      const ready = acceptQuest(v, route.quests[0])
      if (!ready.goals.some((g) => g.id === route.quests[0])) return v
      return { ...ready, sailings: book(v).map((s) => (s === sailing ? { ...s, resting: false, from: v.completed.length } : s)) }
    }
    case "home":
      return sailing && !sailing.resting && at.progress!.ready ? patch({ home: v.day }) : v
  }
}

// ── Encouragement ──────────────────────────────────────────────────────

const DAY_MS = 86_400_000
const apart = (a: LocalDay, b: LocalDay) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / DAY_MS)
/** Days without it before going back counts as coming back. */
const GAP = 3
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`

/** How many times the player left it for a while and went back. */
export const comebacks = (p: Progress): number => p.legs.filter((l, i) => i > 0 && apart(p.legs[i - 1].day, l.day) > GAP).length

/** What the app says about how it's going. True things about this player, not praise anybody could have. */
export function heartening(v: Voyage, s: Sailing): string {
  const p = progressOf(v, s)
  const needs = needsOf(s.voyage, s.level)
  const last = p.legs.at(-1)
  const before = p.legs.at(-2)
  const away = last ? apart(last.day, v.day) : 0
  if (p.ready) return routeOf(s.voyage).trip ? "That’s all of it. You can both head home whenever you like." : "That’s all of it. She’s ready to come home whenever you are."
  if (!last) return "The first day is the one with the most to push against. It can be any day you like."
  if (away > GAP) return `You’ve got ${days(p.days)} in, and ${p.days === 1 ? "it’s" : "they’re all"} still here. Going back after a break is the part that builds something, and it takes one go.`
  if (before && apart(before.day, last.day) > GAP) return `You left it for ${days(apart(before.day, last.day))} and went back. That’s harder than carrying on, and you’ve done it.`
  if (p.days >= needs.days) return "The days are all in. What’s left is on the list above."
  if (p.days === needs.days - 1) return "One more day. You’ve already done this more times than you have left."
  if (p.days === 1) return "One day in. It was only an idea before that."
  if (p.days * 2 >= needs.days) return `More than halfway: ${days(p.days)} you decided on, one at a time.`
  return `${p.days} days in. Each one was a choice, and you made it.`
}

/** What the player did, said back to them when she comes home. */
export function whatItTook(v: Voyage, s: Sailing): string {
  const p = progressOf(v, s)
  const back = comebacks(p)
  const parts = [`You went back to it on ${p.days} different days`]
  if (needsOf(s.voyage, s.level).bigger) parts.push(`${p.bigger === p.days ? "all" : p.bigger} of them at the bigger size`)
  const end = back ? ` ${back === 1 ? "Once" : back === 2 ? "Twice" : `${back} times`} you’d left it for a while, and you came back. That’s what resilience is.` : " Nobody made you do any of them."
  return `${parts.join(", ")}.${end}`
}

/** A copy from a newer version may hold a voyage this one has never heard of. It is kept, and left alone. */
export const isSailingId = (x: unknown): x is SailingId => ROUTES.some((r) => r.id === x)

/** What to change on the list so today's job counts. Null when it would count as it is. */
export function sizeHint(v: Voyage, at: SailingState): { id: GoalId; to: Route | null } | null {
  if (!at.progress || at.sailing?.resting || gentleDay(v, v.day)) return null
  const open = v.goals.filter((g) => at.route.quests.includes(g.id) && !isComplete(v, g.id))
  const small = !at.needs.smallerCounts && open.find((g) => g.route === "smaller")
  if (small) return { id: small.id, to: null }
  if (at.progress.bigger >= at.needs.bigger) return null
  const usual = open.find((g) => g.route !== "stretch")
  return usual ? { id: usual.id, to: "stretch" } : null
}
