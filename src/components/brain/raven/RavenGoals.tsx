/**
 * The Raven · keeping goals going for years: Captain Otto's question before
 * the pace rises, a way back after a break, goals tied to something the player
 * already does, and goals off the list. Rules in longRun.ts and pace.ts, words
 * in goalLines.ts.
 */
import { useId, useState, type FormEvent } from "react"
import { calendarRepeat } from "../../../lib/raven/calendar"
import { PACE_ASK, TIE_LINES } from "../../../lib/raven/goalLines"
import { ANCHORS, JUST_A_FEW, MAX_AFTER, canRetire, resting, secondNature, wayBack, type SetAside } from "../../../lib/raven/longRun"
import { PACE, paceAgreedToday, paceOffer, paceOn, type PaceTier } from "../../../lib/raven/pace"
import { usePrefs } from "../../../lib/raven/prefs"
import { MAX_GOALS, dueOn, labelFor, repeatOf, type Goal, type GoalId, type RavenPanelProps, type Voyage } from "../../../lib/raven/voyage"
import { CalendarReminder } from "./RavenCalendar"
import { speaksAt } from "../../../lib/raven/talkative"
import { Speaker } from "./CrewLine"

type Send = Pick<RavenPanelProps, "onAction">

// ── Before the pace gets harder ─────────────────────────────────────────

/** What a yes would change, from the rules themselves. */
function changes(from: PaceTier, to: PaceTier): string[] {
  const [a, b] = [PACE[from], PACE[to]]
  return [
    `A star cluster takes ${b.silverEvery} goals instead of ${a.silverEvery}.`,
    `The crew suggest ${b.dailyTarget} jobs a day${b.stretches ? `, ${b.stretches === 1 ? "one" : b.stretches} of them bigger than usual` : ""}. They’re only suggestions.`,
    ...(a.stepStars && !b.stepStars ? ["A goal split into small jobs earns its star when they’re all done, not one for each."] : []),
  ]
}

/** Shown only while the crew have something to ask. Nothing rises without a yes. */
export function PaceAsk({ voyage, onAction, motion }: RavenPanelProps & { motion: boolean }) {
  const [prefs] = usePrefs()
  const id = useId()
  const next = paceOffer(voyage)
  if (!next) return null
  const to = next.tier as Exclude<PaceTier, 1>
  return (
    <section aria-labelledby={id} className="raven-panel__card">
      <h3 id={id}>Would you like a bigger pace?</h3>
      {speaksAt(prefs, "chatty") && (
        <ul className="raven-panel__lines" aria-label="What the crew say">
          {PACE_ASK[to].map((l) => (
            <Speaker key={l.text} line={l} motion={motion} />
          ))}
        </ul>
      )}
      <p>You’ve had two steady weeks. The next pace is called “{next.name}”. If you say yes, from tomorrow:</p>
      <ul className="raven-panel__clues">
        {changes(paceOn(voyage).tier, to).map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <p className="raven-panel__giver">Every goal still earns a star, and the ones you have never change. If a week gets harder, the pace eases by itself.</p>
      <div className="raven-panel__row">
        <button type="button" onClick={() => onAction({ type: "pace", yes: true })}>
          Yes, from tomorrow
        </button>
        <button type="button" onClick={() => onAction({ type: "pace", yes: false })}>
          Not now
        </button>
      </div>
    </section>
  )
}

/** One line for the pace card, about what happens next. */
export function paceNote(voyage: Voyage): string {
  if (paceAgreedToday(voyage)) return "You’ve said yes to the next pace, and it starts tomorrow. Turning on Keep it gentle in Settings takes that back."
  const { tier } = paceOn(voyage)
  const ease = tier > 1 ? " If a week gets harder, the pace eases by itself." : ""
  return `${tier < 5 ? "After a couple of steady weeks, Captain Otto may ask if you’d like a bigger pace. It only changes if you say yes." : "This is the biggest pace there is."}${ease} If you’d rather not be asked, choose Keep it gentle in Settings.`
}

// ── The way back after a break ──────────────────────────────────────────

/** The first few things due today, as a start for “Just three things”. */
const firstFew = (v: Voyage): GoalId[] => {
  const due = v.goals.filter((g) => dueOn(g, v.day))
  return [...due.filter((g) => g.every !== "week"), ...due.filter((g) => g.every === "week"), ...v.goals.filter((g) => !due.includes(g))].slice(0, JUST_A_FEW).map((g) => g.id)
}

export function WayBack({ voyage, onAction }: RavenPanelProps) {
  const id = useId()
  const [few, setFew] = useState<GoalId[] | null>(null)
  if (!wayBack(voyage)) return null
  const n = voyage.goals.length
  return (
    <section aria-labelledby={id} className="raven-panel__card">
      <h3 id={id}>How would you like to start?</h3>
      {few ? (
        <>
          <p>Pick up to three. The others will rest, and you can bring them back whenever you like.</p>
          <div className="raven-panel__row" role="group" aria-label="Things to keep on the list">
            {voyage.goals.map((g) => {
              const on = few.includes(g.id)
              return (
                <button key={g.id} type="button" aria-pressed={on} disabled={!on && few.length >= JUST_A_FEW} onClick={() => setFew(on ? few.filter((x) => x !== g.id) : [...few, g.id])}>
                  {labelFor(g)}
                </button>
              )
            })}
          </div>
          <div className="raven-panel__row">
            <button type="button" className="raven-panel__primary" disabled={!few.length} onClick={() => onAction({ type: "back", choice: few })}>
              {few.length === 1 ? "Start with this one" : "Start with these"}
            </button>
            <button type="button" onClick={() => setFew(null)}>
              Back
            </button>
          </div>
        </>
      ) : (
        <>
          <p>It’s been a while, and that’s fine. Nothing is late and nothing was lost.</p>
          <div className="raven-panel__row">
            <button type="button" className="raven-panel__choice" onClick={() => onAction({ type: "back", choice: "carryOn" })}>
              Carry on <span className="raven-panel__giver">{n === 1 ? "the same one thing" : `the same ${n} things`}</span>
            </button>
            {n > JUST_A_FEW && (
              <button type="button" className="raven-panel__choice" onClick={() => setFew(firstFew(voyage))}>
                Just three things <span className="raven-panel__giver">the rest wait until you want them</span>
              </button>
            )}
            <button type="button" className="raven-panel__choice" onClick={() => onAction({ type: "back", choice: "fresh" })}>
              Start a fresh list <span className="raven-panel__giver">the old one is kept</span>
            </button>
          </div>
        </>
      )}
    </section>
  )
}

// ── One goal's longer life ──────────────────────────────────────────────

/** “After I put the kettle on”, above a goal that is tied to something. */
export const AfterNote = ({ goal }: { goal: Goal }) => (goal.after ? <p className="raven-panel__giver">After {goal.after}</p> : null)

/** For a goal's own menu: tie it to something, put it in a calendar, let it rest, or retire it. */
export function GoalLongRun({ voyage, goal, onAction }: { goal: Goal } & RavenPanelProps) {
  const [tying, setTying] = useState(false)
  const label = labelFor(goal)
  return (
    <>
      <div className="raven-panel__row" role="group" aria-label={`Keep ${label} going`}>
        <button type="button" aria-expanded={tying} onClick={() => setTying(!tying)}>
          {goal.after ? "Change what it comes after" : "Do it after something else"}
        </button>
        <button type="button" onClick={() => onAction({ type: "aside", id: goal.id, why: "rest" })}>
          Let it rest for now
        </button>
        {canRetire(voyage, goal) && (
          <button type="button" onClick={() => onAction({ type: "aside", id: goal.id, why: "done" })}>
            It’s second nature now
          </button>
        )}
      </div>
      {tying && <TieForm goal={goal} onAction={onAction} onDone={() => setTying(false)} />}
      <CalendarReminder name={label} repeat={calendarRepeat(repeatOf(goal), voyage.day)} time={goal.when === "evening" ? "19:00" : goal.when === "afternoon" ? "14:00" : "09:00"} />
    </>
  )
}

function TieForm({ goal, onAction, onDone }: { goal: Goal; onDone: () => void } & Send) {
  const id = useId()
  const [prefs] = usePrefs()
  const [text, setText] = useState(goal.after ?? "")
  const save = (after: string | null) => {
    onAction({ type: "after", id: goal.id, after })
    onDone()
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    save(text)
  }
  return (
    <form onSubmit={submit}>
      <p>Something you already do can remind you. New habits often take months to settle, so slow is normal.</p>
      <div className="raven-panel__row">
        <label htmlFor={id}>After</label>
        <input id={id} value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX_AFTER} placeholder="I put the kettle on" autoComplete="off" autoFocus />
      </div>
      <div className="raven-panel__row" role="group" aria-label="Some to start from">
        {ANCHORS.map((a) => (
          <button key={a} type="button" aria-pressed={text === a} onClick={() => setText(a)}>
            {a}
          </button>
        ))}
      </div>
      <div className="raven-panel__row">
        <button type="submit" className="raven-panel__primary" disabled={!text.trim()}>
          Save
        </button>
        {goal.after && (
          <button type="button" onClick={() => save(null)}>
            Any time instead
          </button>
        )}
        <button type="button" onClick={onDone}>
          Cancel
        </button>
      </div>
      {speaksAt(prefs, "chatty") && (
        <ul className="raven-panel__lines" aria-label="What the crew say">
          {TIE_LINES.map((l) => (
            <Speaker key={l.text} line={l} motion={prefs.motion} />
          ))}
        </ul>
      )}
    </form>
  )
}

// ── Off the list ────────────────────────────────────────────────────────

export function OffTheList({ voyage, onAction }: RavenPanelProps) {
  const rest = resting(voyage)
  const done = secondNature(voyage)
  if (!rest.length && !done.length) return null
  const full = voyage.goals.length >= MAX_GOALS
  const list = (label: string, items: SetAside[]) => (
    <ul className="raven-panel__list" aria-label={label}>
      {items.map(({ goal }) => (
        <li key={goal.id} className="raven-panel__item raven-panel__row raven-panel__row--split">
          <span>{labelFor(goal)}</span>
          <button type="button" disabled={full} aria-label={`Bring back ${labelFor(goal)}`} onClick={() => onAction({ type: "bringBack", id: goal.id })}>
            Bring back
          </button>
        </li>
      ))}
    </ul>
  )
  return (
    <details className="raven-panel__more">
      <summary id="raven-aside">Off the list ({rest.length + done.length})</summary>
      {full && <p className="raven-panel__giver">Your list is full. Take something off to make room.</p>}
      {rest.length > 0 && (
        <>
          <h4>Resting</h4>
          {list("Resting", rest)}
          {rest.length > 1 && !full && (
            <button type="button" onClick={() => onAction({ type: "bringBack", id: "resting" })}>
              Bring them all back
            </button>
          )}
        </>
      )}
      {done.length > 0 && (
        <>
          <h4>Second nature</h4>
          <p className="raven-panel__giver">Things you do without the list now.</p>
          {list("Second nature", done)}
        </>
      )}
    </details>
  )
}
