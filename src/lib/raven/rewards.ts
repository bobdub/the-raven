/**
 * The Raven · stars, milestones and simulated rewards (Voyage 1, task 2).
 *
 * Counting rules only. Pure, serialisable and framework-free. Simulated
 * rewards are derived from the stars on the chart: nothing here holds, sends
 * or converts a balance, and nothing is ever paid out retrospectively.
 *
 * Only type imports from voyage.ts, so voyage.ts can call into this file
 * without an import cycle.
 */
import type { LocalDay, Star, Voyage } from "./voyage"
import { PACE, paceOn } from "./pace"

/**
 * Distinct completed goal occurrences for one star cluster at the starting
 * pace. The crew's pace (pace.ts) raises it as a genuine trend builds.
 */
export const MILESTONE_SIZE = PACE[1].silverEvery

/**
 * From this day a star cluster comes at most once a day. bobdub, 25 December
 * 2026: “I don't want rewards to become so plentiful that they are not worth
 * getting”. Every goal still earns its star, however many there are, but the
 * bigger things follow the days somebody looked after themselves, so twenty
 * small jobs and three hard ones bring the same. Earlier days keep the rule
 * they were lived under, so nothing already on a chart changes.
 */
export const DAY_RULE_FROM: LocalDay = "2026-12-27"

export interface Progress {
  /** Distinct completed parent occurrences. Steps, ranks and repeats never add to this. */
  goals: number
  /** Star clusters brought. They were called Silver Stars until people chose their own stars, and are still saved that way. */
  milestones: number
  /** Goals logged towards the next milestone. */
  remainder: number
}

interface Walk extends Progress {
  /** Goals the star cluster in progress needs, or null when none is under way. */
  size: number | null
  /** The last day that brought one. */
  lastDay: LocalDay | null
  /** The occurrence that brought each star cluster, in order. */
  reachedBy: string[]
}

/**
 * Count goals into star clusters in the order they were logged. Each
 * cluster needs the pace's `silverEvery` on the day its first goal was logged;
 * if the pace eases before it is reached, the easier count applies at once,
 * and a harder pace waits for the next star cluster. Past star clusters never
 * change, because a day's pace depends only on the days before it.
 */
function walk(v: Pick<Voyage, "completed" | "day" | "gentle">): Walk {
  const seen = new Set<string>()
  let goals = 0
  let milestones = 0
  let remainder = 0
  let size: number | null = null
  let lastDay: LocalDay | null = null
  const reachedBy: string[] = []
  for (const c of v.completed) {
    if (seen.has(c.occurrence)) continue
    seen.add(c.occurrence)
    goals++
    if (c.day === lastDay && c.day >= DAY_RULE_FROM) continue
    remainder++
    const now = PACE[paceOn(v, c.day).tier].silverEvery
    size = size === null ? now : Math.min(size, now)
    if (remainder >= size) {
      milestones++
      reachedBy.push(c.occurrence)
      lastDay = c.day
      remainder = 0
      size = null
    }
  }
  return { goals, milestones, remainder, size, lastDay, reachedBy }
}

export function progress(v: Pick<Voyage, "completed" | "day" | "gentle">): Progress {
  const { goals, milestones, remainder } = walk(v)
  return { goals, milestones, remainder }
}

/** The day each star cluster was reached, in order. */
export const silverDays = (v: Pick<Voyage, "completed" | "day" | "gentle">): LocalDay[] => walk(v).reachedBy.map((o) => o.slice(0, 10))

/** Today’s star cluster is in, so the next one waits for another day. */
export function clusterInToday(v: Pick<Voyage, "completed" | "day" | "gentle">): boolean {
  return v.day >= DAY_RULE_FROM && walk(v).lastDay === v.day
}

/** Goals the next star cluster needs in all, at today's pace. Always more than the goals already logged towards it. */
export function silverTarget(v: Pick<Voyage, "completed" | "day" | "gentle">): number {
  const { remainder, size } = walk(v)
  const today = PACE[paceOn(v).tier].silverEvery
  return Math.max(remainder + 1, size === null ? today : Math.min(size, today))
}

export const milestoneSource = (n: number) => `milestone:${n}`

/**
 * Add one star cluster for each milestone reached that is not on the chart yet.
 * Each milestone has a unique source, so it is offered exactly once, however
 * often this runs. Returns the same object when nothing changes.
 */
export function awardMilestones(v: Voyage): Voyage {
  const { milestones } = progress(v)
  const have = new Set(v.stars.map((s) => s.source))
  const add: Star[] = []
  for (let n = 1; n <= milestones; n++) {
    const source = milestoneSource(n)
    if (!have.has(source)) add.push({ source, colour: "silver", occurrence: null })
  }
  return add.length ? { ...v, stars: [...v.stars, ...add] } : v
}

export const PRACTICE_REWARD_LABEL = "Practice reward · 1 demo token · no value"

/** A simulated award. It has no value, never touches a real balance and is never converted. */
export interface PracticeReward {
  /** The star cluster source that unlocked it, e.g. "milestone:1". */
  source: string
  label: typeof PRACTICE_REWARD_LABEL
  amount: 1
  unit: "demo token"
  simulated: true
}

/** One practice reward per star cluster, derived on read so it cannot be duplicated. */
export function practiceRewards(v: Voyage): PracticeReward[] {
  return v.stars
    .filter((s) => s.colour === "silver" && s.source.startsWith("milestone:"))
    .map((s) => ({ source: s.source, label: PRACTICE_REWARD_LABEL, amount: 1, unit: "demo token", simulated: true }))
}

/** What one logged goal brought: its own stars (one per step if it was split) and any star cluster it completed. */
export interface GoalReward {
  stars: Star[]
  /** True when this goal was the one that brought a star cluster, and so a practice reward. */
  cluster: boolean
}

export function rewardFor(v: Voyage, occurrence: string): GoalReward {
  const n = walk(v).reachedBy.indexOf(occurrence) + 1
  return {
    stars: v.stars.filter((s) => s.occurrence === occurrence),
    cluster: n > 0 && v.stars.some((s) => s.source === milestoneSource(n)),
  }
}
