/**
 * The Raven · looking back over months and years.
 *
 * What the player did, by month, by day and by goal, read from the save. There
 * is no score, no percentage and no comparison with another month, because a
 * quiet month isn't a worse one. A day with nothing in it is only blank.
 */
import type { Mood } from "./care"
import { caredDays } from "./care"
import { goalLabel } from "./starBook"
import { weekday, type Completion, type GoalId, type LocalDay, type StarColour, type Voyage } from "./voyage"

/** "YYYY-MM" */
export type Month = string

export const monthOf = (day: LocalDay): Month => day.slice(0, 7)
const step = (month: Month, by: number): Month => {
  const [y, m] = month.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7)
}

export interface LogDay {
  day: LocalDay
  /** Goals logged. */
  jobs: number
  /** Anything at all: a goal, a check-in, a breath or a page. */
  cared: boolean
}

export interface GoalCount {
  goal: GoalId
  label: string
  /** Different days this month. */
  days: number
  /** Different days ever. */
  ever: number
  since: LocalDay
}

export interface MonthLog {
  month: Month
  /** Blank squares before the 1st, with weeks starting on Monday. */
  blanks: number
  days: LogDay[]
  /** Days with anything in them. */
  cared: number
  jobs: number
  /** Most often first. */
  goals: GoalCount[]
  earlier: Month | null
  later: Month | null
}

/** Months with something in them, by year, newest year first. */
export function yearsAboard(v: Voyage): Array<{ year: string; months: Array<{ month: Month; days: number }> }> {
  const months = new Map<Month, number>()
  for (const d of caredDays(v)) months.set(monthOf(d), (months.get(monthOf(d)) ?? 0) + 1)
  const years = [...new Set([...months.keys()].map((m) => m.slice(0, 4)))].sort().reverse()
  return years.map((year) => ({ year, months: [...months].filter(([m]) => m.startsWith(year)).map(([month, days]) => ({ month, days })) }))
}

export function monthLog(v: Voyage, month: Month): MonthLog {
  const cared = caredDays(v)
  const all = new Set(cared)
  const first = cared.length ? monthOf(cared[0]) : monthOf(v.day)
  const jobs = new Map<LocalDay, number>()
  const goals = new Map<GoalId, { here: number; ever: number; since: LocalDay }>()
  for (const c of v.completed) {
    const g = goals.get(c.goal) ?? { here: 0, ever: 0, since: c.day }
    g.ever++
    if (c.day < g.since) g.since = c.day
    if (monthOf(c.day) === month) {
      g.here++
      jobs.set(c.day, (jobs.get(c.day) ?? 0) + 1)
    }
    goals.set(c.goal, g)
  }
  const length = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)), 0)).getUTCDate()
  const days = Array.from({ length }, (_, i): LogDay => {
    const day = `${month}-${String(i + 1).padStart(2, "0")}`
    return { day, jobs: jobs.get(day) ?? 0, cared: all.has(day) }
  })
  return {
    month,
    blanks: weekday(`${month}-01`),
    days,
    cared: days.filter((d) => d.cared).length,
    jobs: [...jobs.values()].reduce((a, b) => a + b, 0),
    goals: [...goals]
      .filter(([, g]) => g.here)
      .map(([goal, g]) => ({ goal, label: goalLabel(v, goal), days: g.here, ever: g.ever, since: g.since }))
      .sort((a, b) => b.days - a.days || a.label.localeCompare(b.label)),
    earlier: month > first ? step(month, -1) : null,
    later: month < monthOf(v.day) ? step(month, 1) : null,
  }
}

export interface DayLog {
  day: LocalDay
  jobs: Array<{ occurrence: string; label: string; colour: StarColour }>
  moods: Mood[]
  breathed: boolean
  pages: number
}

export function dayLog(v: Voyage, day: LocalDay): DayLog {
  const colours = new Map(v.stars.filter((s) => s.occurrence?.startsWith(day)).map((s) => [s.occurrence, s.colour]))
  return {
    day,
    jobs: v.completed.filter((c) => c.day === day).map((c: Completion) => ({ occurrence: c.occurrence, label: goalLabel(v, c.goal), colour: colours.get(c.occurrence) ?? "green" })),
    moods: (v.care?.moods ?? []).filter((m) => m.day === day).map((m) => m.mood),
    breathed: !!v.care?.breathed?.includes(day),
    pages: (v.care?.reflections ?? []).filter((r) => r.day === day).length,
  }
}

/** The same date in earlier years, newest first, where there is something to show. */
export function yearsAgo(v: Voyage): Array<{ years: number; day: LocalDay }> {
  const cared = new Set(caredDays(v))
  const first = Number([...cared][0]?.slice(0, 4) ?? v.day.slice(0, 4))
  const now = Number(v.day.slice(0, 4))
  return Array.from({ length: Math.max(0, now - first) }, (_, i) => ({ years: i + 1, day: `${now - i - 1}${v.day.slice(4)}` })).filter((x) => cared.has(x.day))
}
