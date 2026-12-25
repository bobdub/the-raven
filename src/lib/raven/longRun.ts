/**
 * The Raven · keeping goals going for years: a way back after a break, goals
 * that rest, goals that have become second nature, and goals tied to
 * something the player already does.
 *
 * Chosen by bobdub on 25 December 2026 (suggestions 9 and 10 of "How The Raven
 * could improve"). Nothing here is ever late, and no star is given or taken:
 * a goal set aside keeps everything about it and can come back any day.
 *
 * Pure. voyage.ts calls into this file only from inside functions, so the two
 * can import each other.
 */
import { MAX_GOALS, removeGoal, type Goal, type GoalId, type LocalDay, type Voyage } from "./voyage"

export interface SetAside {
  goal: Goal
  day: LocalDay
  /** Resting for now, or second nature: the player does it without the list. */
  why: "rest" | "done"
}

// ── Setting a goal aside, and bringing it back ──────────────────────────

/** How many times a goal has been done before the app offers to retire it. */
export const RETIRE_AFTER = 10

export const timesDone = (v: Voyage, id: GoalId): number => v.completed.filter((c) => c.goal === id).length

/** Something that comes round, and has done so a few times. Setting any goal aside to rest needs nothing. */
export const canRetire = (v: Voyage, goal: Goal): boolean => !goal.once && timesDone(v, goal.id) >= RETIRE_AFTER

export const resting = (v: Voyage): SetAside[] => (v.aside ?? []).filter((a) => a.why === "rest")
export const secondNature = (v: Voyage): SetAside[] => (v.aside ?? []).filter((a) => a.why === "done")

/** Move a goal off the list with everything about it kept. */
export function setAside(v: Voyage, id: GoalId, why: SetAside["why"]): Voyage {
  const goal = v.goals.find((g) => g.id === id)
  if (!goal || (why === "done" && !canRetire(v, goal))) return v
  return { ...removeGoal(v, id), aside: [...(v.aside ?? []).filter((a) => a.goal.id !== id), { goal, day: v.day, why }] }
}

/** Put a goal back at the end of the list, or every resting goal that fits. */
export function bringBack(v: Voyage, id: GoalId | "resting"): Voyage {
  const wanted = (v.aside ?? []).filter((a) => (id === "resting" ? a.why === "rest" : a.goal.id === id))
  const goals = [...v.goals]
  const back = new Set<SetAside>()
  for (const a of wanted) {
    if (goals.some((g) => g.id === a.goal.id)) {
      back.add(a) // a crew job taken on again in the meantime
      continue
    }
    if (goals.length >= MAX_GOALS) break
    goals.push(untangled(a.goal, goals))
    back.add(a)
  }
  if (!back.size) return v
  const { aside, ...rest } = v
  const left = aside!.filter((a) => !back.has(a))
  return { ...rest, goals, ...(left.length && { aside: left }) }
}

/** Small jobs are found by their words, so any now used by another goal are left behind. */
function untangled(goal: Goal, goals: Goal[]): Goal {
  if (!goal.steps) return goal
  const taken = new Set(goals.flatMap((g) => [g.id, ...(g.steps ?? [])]))
  const { steps, ...rest } = goal
  const free = steps.filter((s) => !taken.has(s))
  return free.length ? { ...rest, steps: free } : rest
}

// ── The way back after a break ──────────────────────────────────────────

/** Days with nothing logged before the app offers a way back. The same week as the welcome in scenes.ts. */
export const BREAK_DAYS = 7
export const JUST_A_FEW = 3

/** Carry on with the list as it is, keep up to three things on it, or start again with an empty one. */
export type BackChoice = "carryOn" | "fresh" | readonly GoalId[]

const days = (a: LocalDay, b: LocalDay) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000)

/** Somebody has come back after a week or more and hasn't yet said how they'd like to start. */
export function wayBack(v: Voyage): boolean {
  if (!v.goals.length || !v.completed.length) return false
  const last = v.completed.reduce((d, c) => (c.day > d ? c.day : d), "")
  return days(last, v.day) >= BREAK_DAYS && !(v.back && v.back > last)
}

export function answerBack(v: Voyage, choice: BackChoice): Voyage {
  if (!wayBack(v)) return v
  const answered: Voyage = { ...v, back: v.day }
  if (choice === "carryOn") return answered
  const keep: readonly GoalId[] = choice === "fresh" ? [] : choice.slice(0, JUST_A_FEW)
  if (choice !== "fresh" && !v.goals.some((g) => keep.includes(g.id))) return v
  return v.goals.filter((g) => !keep.includes(g.id)).reduce((next: Voyage, g) => setAside(next, g.id, "rest"), answered)
}

// ── After something you already do ──────────────────────────────────────

export const MAX_AFTER = 60

/** Things most days already have in them, to start from. */
export const ANCHORS: readonly string[] = ["I get out of bed", "I put the kettle on", "I brush my teeth", "I eat breakfast", "I get home", "I eat dinner"]

/** "After I put the kettle on." becomes "I put the kettle on". */
export const tidyAfter = (text: string): string => text.trim().replace(/^after\s+/i, "").replace(/[\s.,]+$/, "").slice(0, MAX_AFTER).trim()

export function tieGoal(v: Voyage, id: GoalId, after: string | null): Voyage {
  const goal = v.goals.find((g) => g.id === id)
  const text = tidyAfter(after ?? "")
  if (!goal || (goal.after ?? "") === text) return v
  const { after: _old, ...rest } = goal
  return { ...v, goals: v.goals.map((g) => (g === goal ? (text ? { ...rest, after: text } : rest) : g)) }
}
