/**
 * The Raven · a reminder for the player's own calendar.
 *
 * The app has no server, so it can't ring a phone that has it closed. It makes
 * an iCalendar file (RFC 5545) on the device and the player's calendar does the
 * reminding. The app never learns whether it was added, can't change it
 * afterwards, and keeps nothing about it. A calendar may be shared or online,
 * so the words are always the player's to choose, the starting ones say
 * nothing about them, and nothing names The Raven.
 */

import type { Repeat } from "./voyage"

/** Every day, on chosen days (Monday 0 to Sunday 6), or once on `date`. */
export type CalendarRepeat = "day" | "once" | readonly number[]

export interface CalendarReminder {
  words: string
  /** The first day it could ring. With chosen days, the next one of them is used. */
  date: string
  time: string
  repeat: CalendarRepeat
}

export const PLAIN_WORDS = "A few minutes for me"
export const MAX_WORDS = 120

const CODES = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"]
const DAY_MS = 86_400_000
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T12:00:00Z`))
const isTime = (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s)
const weekday = (date: string) => (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7
const later = (date: string, n: number) => new Date(Date.parse(`${date}T12:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10)

/** The first day it rings: some calendars show the first date even when it isn't one of the chosen days. */
export function firstDay({ date, repeat }: Pick<CalendarReminder, "date" | "repeat">): string {
  if (typeof repeat === "string") return date
  for (let n = 0; n < 7; n++) if (repeat.includes(weekday(later(date, n)))) return later(date, n)
  return date
}

/** A goal for any day of the week starts on today's, for the player to change. */
export const calendarRepeat = (every: Repeat, today: string): CalendarRepeat => (every === "week" ? [weekday(today)] : every)

const escape = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`)

/** Lines may hold 75 bytes, so longer ones carry on after a space, never in the middle of a letter. */
function fold(line: string): string {
  const size = (s: string) => new TextEncoder().encode(s).length
  const out: string[] = []
  let now = ""
  for (const c of line) {
    if (size(now + c) > (out.length ? 74 : 75)) {
      out.push(now)
      now = ""
    }
    now += c
  }
  return [...out, now].join("\r\n ")
}

/** The file's words, or null when something is missing. The time has no time zone, so it stays put when the player travels. */
export function calendarFile(r: CalendarReminder, id: string, now: Date): string | null {
  const words = r.words.replace(/\s+/g, " ").trim().slice(0, MAX_WORDS)
  if (!words || !isDate(r.date) || !isTime(r.time) || (typeof r.repeat !== "string" && !r.repeat.length)) return null
  const rule = r.repeat === "once" ? [] : r.repeat === "day" || r.repeat.length === 7 ? ["RRULE:FREQ=DAILY"] : [`RRULE:FREQ=WEEKLY;BYDAY=${[...r.repeat].sort().map((n) => CODES[n]).join(",")}`]
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Reminder//EN",
      "BEGIN:VEVENT",
      `UID:${id}`,
      `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, "")}`,
      `DTSTART:${firstDay(r).replace(/-/g, "")}T${r.time.replace(":", "")}00`,
      "DURATION:PT5M",
      ...rule,
      `SUMMARY:${escape(words)}`,
      "CLASS:PRIVATE",
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escape(words)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  )
}
