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
import type { Star, Voyage } from "./voyage"

/** Distinct completed goal occurrences needed for one Silver Star. Tunable. */
export const MILESTONE_SIZE = 5

export interface Progress {
  /** Distinct completed parent occurrences. Steps, Gold and repeats never add to this. */
  goals: number
  /** Silver milestones reached. */
  milestones: number
  /** Goals logged towards the next milestone. */
  remainder: number
}

export function progress(v: Voyage): Progress {
  const goals = new Set(v.completed.map((c) => c.occurrence)).size
  return { goals, milestones: Math.floor(goals / MILESTONE_SIZE), remainder: goals % MILESTONE_SIZE }
}

export const milestoneSource = (n: number) => `milestone:${n}`

/**
 * Add one Silver Star for each milestone reached that is not on the chart yet.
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
  /** The Silver Star source that unlocked it, e.g. "milestone:1". */
  source: string
  label: typeof PRACTICE_REWARD_LABEL
  amount: 1
  unit: "demo token"
  simulated: true
}

/** One practice reward per Silver Star, derived on read so it cannot be duplicated. */
export function practiceRewards(v: Voyage): PracticeReward[] {
  return v.stars
    .filter((s) => s.colour === "silver" && s.source.startsWith("milestone:"))
    .map((s) => ({ source: s.source, label: PRACTICE_REWARD_LABEL, amount: 1, unit: "demo token", simulated: true }))
}
