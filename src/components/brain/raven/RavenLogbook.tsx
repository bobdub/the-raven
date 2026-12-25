/**
 * The Raven · looking back: a calendar of days, what was in them, and how
 * often each goal has been done. The rules are in logbook.ts.
 */
import { useState } from "react"
import { caredDays } from "../../../lib/raven/care"
import { MOODS } from "../../../lib/raven/careLines"
import { dayLog, monthLog, monthOf, yearsAboard, yearsAgo, type Month } from "../../../lib/raven/logbook"
import type { LocalDay, Voyage } from "../../../lib/raven/voyage"
import { StarMark } from "./RavenTrails"

const date = (day: LocalDay, how: Intl.DateTimeFormatOptions) => new Date(`${day}T12:00:00`).toLocaleDateString("en-GB", how)
const longDay = (day: LocalDay) => date(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
const monthName = (month: Month, how: "long" | "short" = "long") => date(`${month}-01`, how === "long" ? { month: "long", year: "numeric" } : { month: "short" })
const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const MOST = 8

export function Logbook({ voyage }: { voyage: Voyage }) {
  const [month, setMonth] = useState<Month>(() => monthOf(voyage.day))
  const [picked, setPicked] = useState<LocalDay | null>(null)
  const id = "raven-lookback"
  const days = caredDays(voyage)
  if (!days.length) return null
  const log = monthLog(voyage, month)
  const years = yearsAboard(voyage)
  const ago = yearsAgo(voyage)[0]
  const go = (to: Month) => {
    setMonth(to)
    setPicked(null)
  }
  return (
    <section aria-labelledby={id} className="raven-panel__card">
      <h3 id={id}>Look back</h3>
      <p>
        You’ve looked after yourself on {count(days.length, "day")} since {date(days[0], { day: "numeric", month: "long", year: "numeric" })}.
      </p>
      {ago && (
        <button
          type="button"
          onClick={() => {
            setMonth(monthOf(ago.day))
            setPicked(ago.day)
          }}
        >
          See what you did {ago.years === 1 ? "a year" : `${ago.years} years`} ago today
        </button>
      )}
      <div className="raven-panel__row raven-panel__row--split">
        <button type="button" disabled={!log.earlier} aria-label="Earlier month" onClick={() => log.earlier && go(log.earlier)}>
          ‹
        </button>
        <h4 aria-live="polite">{monthName(month)}</h4>
        <button type="button" disabled={!log.later} aria-label="Later month" onClick={() => log.later && go(log.later)}>
          ›
        </button>
      </div>
      <div className="raven-log__month" role="group" aria-label={monthName(month)}>
        {WEEK.map((d) => (
          <span key={d} className="raven-log__week" aria-hidden="true">
            {d[0]}
          </span>
        ))}
        {log.days.map((d, i) => {
          const n = i + 1
          const at = i === 0 ? { gridColumnStart: log.blanks + 1 } : undefined
          return d.cared ? (
            <button key={d.day} type="button" style={at} className="raven-log__day" aria-pressed={picked === d.day} aria-label={`${date(d.day, { day: "numeric", month: "long" })}, ${d.jobs ? count(d.jobs, "thing") : "a check-in"}`} onClick={() => setPicked(picked === d.day ? null : d.day)}>
              {n}
              <span aria-hidden="true">★</span>
            </button>
          ) : (
            <span key={d.day} style={at} className="raven-log__blank">
              {n}
            </span>
          )
        })}
      </div>
      {picked && <Day voyage={voyage} day={picked} />}
      {log.cared > 0 ? (
        <p>
          {count(log.cared, "day")} and {count(log.jobs, "thing")} done this month.
        </p>
      ) : (
        <p>Nothing written down this month.</p>
      )}
      {log.goals.length > 0 && (
        <>
          <GoalCounts goals={log.goals.slice(0, MOST)} />
          {log.goals.length > MOST && (
            <details className="raven-panel__more">
              <summary>The rest ({log.goals.length - MOST})</summary>
              <GoalCounts goals={log.goals.slice(MOST)} />
            </details>
          )}
        </>
      )}
      <details className="raven-panel__more">
        <summary>Every month so far</summary>
        {years.map((y) => (
          <div key={y.year}>
            <h4>{y.year}</h4>
            <div className="raven-panel__row">
              {y.months.map((m) => (
                <button key={m.month} type="button" aria-pressed={m.month === month} aria-label={`${monthName(m.month)}, ${count(m.days, "day")}`} onClick={() => go(m.month)}>
                  {monthName(m.month, "short")} · {count(m.days, "day")}
                </button>
              ))}
            </div>
          </div>
        ))}
      </details>
    </section>
  )
}

const GoalCounts = ({ goals }: { goals: ReturnType<typeof monthLog>["goals"] }) => (
  <ul className="raven-log__goals" aria-label="How often">
    {goals.map((g) => (
      <li key={g.goal}>
        <span>{g.label}</span>
        <span className="raven-panel__giver">
          {count(g.days, "day")} this month{g.ever > g.days && ` · ${count(g.ever, "day")} in all since ${date(g.since, { month: "long", year: "numeric" })}`}
        </span>
      </li>
    ))}
  </ul>
)

function Day({ voyage, day }: { voyage: Voyage; day: LocalDay }) {
  const log = dayLog(voyage, day)
  return (
    <div className="raven-log__picked" role="status">
      <h4>{longDay(day)}</h4>
      <ul className="raven-book__entries">
        {log.jobs.map((j) => (
          <li key={j.occurrence}>
            <StarMark look={j.colour} /> {j.label}
          </li>
        ))}
        {log.moods.length > 0 && <li>You felt: {log.moods.map((m) => MOODS.find((x) => x.mood === m)?.label ?? "").join(", then ").toLowerCase()}</li>}
        {log.breathed && <li>You stopped to breathe</li>}
        {log.pages > 0 && <li>You wrote {log.pages === 1 ? "a page" : `${log.pages} pages`}</li>}
      </ul>
    </div>
  )
}
