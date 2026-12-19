/**
 * The Raven · ship log (Voyage 1, task 5).
 *
 * The accessible HTML panel for the whole morning voyage. It is drawn on its
 * own (the /raven log route, or when WebGL cannot start) and above the 3D
 * cabin (task 4) with the same props, so both views stay in step.
 *
 * Rules: no canvas, no three.js, no peers, no network. Every change goes out
 * through `onAction` as a `VoyageAction`; the parent owns the voyage.
 */
import { useId, useState, type FormEvent } from "react"
import {
  labelFor,
  occurrenceId,
  type Course,
  type Goal,
  type GoalId,
  type RavenPanelProps,
  type Route,
  type Star,
  type Voyage,
} from "../../../lib/raven/voyage"
import { askLines } from "../../../lib/raven/crew"
import { CrewPortrait } from "./CrewPortrait"
import "./RavenPanel.css"

/**
 * What changes aboard when each goal is done today.
 * TODO(task 2): read these from crew.ts once it lands, so the cabin and the log share one script.
 */
const CLUES: Record<string, { giver: string; result: string }> = {
  bed: { giver: "Roger and Mike", result: "The bunk light comes on. Under the bunk is one slipper." },
  wash: { giver: "Bob the Green Cat", result: "Bob relocates to the second towel. There is a trail of damp paw prints." },
  galley: { giver: "Robert the Wizard", result: "The galley hatch unjams. Robert briefly brings back yesterday’s washing-up." },
  work: { giver: "Lord Edworthy", result: "Edworthy’s interminable list rolls up. The other slipper was on the desk." },
  greeting: { giver: "DAn", result: "A flower appears in the slipper." },
}

const COURSES: ReadonlyArray<{ course: Course; label: string; result: string }> = [
  { course: "tavern", label: "Follow the paw prints to the tavern", result: "A paw-print trail now leads from the cabin door towards the tavern." },
  { course: "flower", label: "Ask DAn to plant the flower", result: "The porthole is flowering." },
]

const OPENING = "Bob the Green Cat is asleep on the only clean towel. The bunk is very comfortable."

const ROUTES: ReadonlyArray<{ route: Route; label: string }> = [
  { route: "smaller", label: "Make it smaller" },
  { route: "alt", label: "Another route" },
  { route: "stretch", label: "Give me a stretch" },
]

const STAR_NAME: Record<Star["colour"], string> = { green: "Green", silver: "Silver", gold: "Gold" }

const doneToday = (v: Voyage, id: GoalId) => v.completed.find((c) => c.occurrence === occurrenceId(v.day, id))

const stepDone = (v: Voyage, id: GoalId, step: string) => v.steps.includes(`${occurrenceId(v.day, id)}:${step}`)

export function RavenPanel({ voyage, onAction }: RavenPanelProps) {
  const [view, setView] = useState<"next" | "all">("next")
  const [said, setSaid] = useState<string>("")

  const open = voyage.goals.filter((g) => !doneToday(voyage, g.id))
  const next = open[0]
  const silver = voyage.stars.filter((s) => s.colour === "silver").length
  const clues = voyage.goals.filter((g) => doneToday(voyage, g.id) && CLUES[g.id]).map((g) => CLUES[g.id].result)
  const courseResult = COURSES.find((c) => c.course === voyage.course)?.result

  const finish = (goal: Goal, id: string = goal.id) => {
    onAction({ type: "finish", id })
    const clue = CLUES[goal.id]
    setSaid(clue && id === goal.id ? clue.result : `Logged: ${id === goal.id ? labelFor(goal) : id}.`)
  }

  return (
    <section className="raven-panel" aria-labelledby="raven-log-title">
      <header className="raven-panel__head">
        <h2 id="raven-log-title">Ship log</h2>
        <DayGoal voyage={voyage} onAction={onAction} />
      </header>

      <p role="status" aria-live="polite" className="raven-panel__said">
        {said}
      </p>

      <StarChart stars={voyage.stars} />

      <section aria-labelledby="raven-aboard" className="raven-panel__card">
        <h3 id="raven-aboard">Aboard The Raven</h3>
        <ul className="raven-panel__clues">
          {clues.length === 0 && !courseResult && <li>{OPENING}</li>}
          {clues.map((c) => (
            <li key={c}>{c}</li>
          ))}
          {courseResult && <li>{courseResult}</li>}
        </ul>
      </section>

      {silver > 0 && (
        <section aria-labelledby="raven-milestone" className="raven-panel__card raven-panel__card--milestone">
          <h3 id="raven-milestone">A Silver Star joins the chart</h3>
          <p>Practice reward · 1 demo token · no value</p>
          {voyage.course ? (
            <p>Course set. Your choice steers The Raven’s next voyage. The wallet remains missing.</p>
          ) : (
            <>
              <div className="raven-panel__crew">
                <CrewPortrait who="Captain Otto" clipKey="course" />
                <p>Captain Otto offers a choice.</p>
              </div>
              <div className="raven-panel__row">
                {COURSES.map((c) => (
                  <button key={c.course} type="button" onClick={() => onAction({ type: "chooseCourse", course: c.course })}>
                    {c.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      )}

      <div className="raven-panel__row" role="group" aria-label="Show tasks">
        <button type="button" aria-pressed={view === "next"} onClick={() => setView("next")}>
          One task
        </button>
        <button type="button" aria-pressed={view === "all"} onClick={() => setView("all")}>
          Whole list
        </button>
      </div>

      {view === "next" ? (
        next ? (
          <section aria-labelledby="raven-next" className="raven-panel__card">
            <h3 id="raven-next">Next</h3>
            {CLUES[next.id] && <CrewAsk goal={next.id} giver={CLUES[next.id].giver} />}
            <GoalControls key={next.id} voyage={voyage} goal={next} index={voyage.goals.indexOf(next)} onAction={onAction} onFinish={finish} />
          </section>
        ) : (
          <p className="raven-panel__card">That’s the morning logged. Nothing is owed tomorrow.</p>
        )
      ) : (
        <ol className="raven-panel__list" aria-label="Today’s tasks">
          {voyage.goals.map((g, i) => (
            <li key={g.id} className="raven-panel__card">
              <GoalControls voyage={voyage} goal={g} index={i} onAction={onAction} onFinish={finish} full />
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

/** The quest giver's portrait, name and what they say about the next task. */
function CrewAsk({ goal, giver }: { goal: GoalId; giver: string }) {
  const lines = askLines(goal)
  return (
    <div className="raven-panel__crew">
      <CrewPortrait who={giver} clipKey={goal} />
      <div>
        <p className="raven-panel__giver">From {giver}</p>
        {lines.map((l) => (
          <p key={l.text} className="raven-panel__say">
            <strong>{l.speaker}</strong> · {l.text}
          </p>
        ))}
      </div>
    </div>
  )
}

/** The player-facing word is "goal" (bobdub's choice); voyage.ts stores it as `mainGoal`. */
function DayGoal({ voyage, onAction }: RavenPanelProps) {
  const [editing, setEditing] = useState(false)
  const id = useId()
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const text = new FormData(e.currentTarget).get("goal")
    onAction({ type: "setMainGoal", text: String(text ?? "") })
    setEditing(false)
  }
  if (!editing) {
    return (
      <p className="raven-panel__row">
        <span>
          Goal: <strong>{voyage.mainGoal}</strong>
        </span>
        <button type="button" onClick={() => setEditing(true)}>
          Change goal
        </button>
      </p>
    )
  }
  return (
    <form onSubmit={submit} className="raven-panel__row">
      <label htmlFor={id}>Goal</label>
      <input id={id} name="goal" defaultValue={voyage.mainGoal} maxLength={80} autoFocus />
      <button type="submit">Save goal</button>
      <button type="button" onClick={() => setEditing(false)}>
        Cancel
      </button>
    </form>
  )
}

function StarChart({ stars }: { stars: Star[] }) {
  const count = (c: Star["colour"]) => stars.filter((s) => s.colour === c).length
  const summary = `${stars.length} ${stars.length === 1 ? "star" : "stars"}: ${count("green")} Green, ${count("silver")} Silver, ${count("gold")} Gold`
  return (
    <section aria-labelledby="raven-chart" className="raven-panel__card">
      <h3 id="raven-chart">Cabin door star chart</h3>
      <p>{summary}</p>
      {stars.length > 0 && (
        <ul className="raven-panel__stars" aria-label="Stars on the chart">
          {stars.map((s) => (
            <li key={s.source} className={`raven-star raven-star--${s.colour}`}>
              <span aria-hidden="true">★</span>
              <span className="raven-visually-hidden">{STAR_NAME[s.colour]} Star</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

interface GoalControlsProps extends RavenPanelProps {
  goal: Goal
  index: number
  full?: boolean
  onFinish: (goal: Goal, id?: string) => void
}

function GoalControls({ voyage, goal, index, full, onAction, onFinish }: GoalControlsProps) {
  const [mode, setMode] = useState<"idle" | "edit" | "split">("idle")
  const label = labelFor(goal)
  const done = doneToday(voyage, goal.id)
  const steps = goal.steps ?? []
  const inputId = useId()

  if (done) {
    return (
      <div className="raven-panel__goal">
        <p>
          <span aria-hidden="true">✓ </span>
          {label} <span className="raven-visually-hidden">done today</span>
          {done.gold && <strong> · Gold</strong>}
        </p>
        <button type="button" aria-pressed={done.gold} onClick={() => onAction({ type: "markGold", occurrence: done.occurrence })}>
          {done.gold ? `Remove Gold from ${label}` : `Mark ${label} Gold`}
        </button>
      </div>
    )
  }

  const submitEdit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onAction({ type: "edit", id: goal.id, label: String(new FormData(e.currentTarget).get("label") ?? "") })
    setMode("idle")
  }
  const submitSplit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const list = String(new FormData(e.currentTarget).get("steps") ?? "")
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (list.length) onAction({ type: "split", id: goal.id, steps: list })
    setMode("idle")
  }

  return (
    <div className="raven-panel__goal">
      {steps.length ? (
        <fieldset className="raven-panel__steps">
          <legend>{label}</legend>
          {steps.map((s) =>
            stepDone(voyage, goal.id, s) ? (
              <p key={s}>
                <span aria-hidden="true">✓ </span>
                {s} <span className="raven-visually-hidden">done</span>
              </p>
            ) : (
              <button key={s} type="button" className="raven-panel__primary" onClick={() => onFinish(goal, s)}>
                {s}
              </button>
            ),
          )}
        </fieldset>
      ) : (
        <button type="button" className="raven-panel__primary" onClick={() => onFinish(goal)}>
          {label}
        </button>
      )}

      <div className="raven-panel__row" role="group" aria-label={`Change ${label}`}>
        {ROUTES.filter((r) => r.route !== goal.route).map((r) => (
          <button key={r.route} type="button" onClick={() => onAction({ type: "replace", id: goal.id, route: r.route })}>
            {r.label}
          </button>
        ))}
        {goal.route && (
          <button type="button" onClick={() => onAction({ type: "replace", id: goal.id, route: null })}>
            Back to the usual
          </button>
        )}
        <button type="button" onClick={() => onAction({ type: "defer", id: goal.id })}>
          Later
        </button>
      </div>

      {full && (
        <div className="raven-panel__row" role="group" aria-label={`Arrange ${label}`}>
          <button type="button" disabled={index === 0} onClick={() => onAction({ type: "reorder", id: goal.id, to: index - 1 })}>
            Move up
          </button>
          <button
            type="button"
            disabled={index === voyage.goals.length - 1}
            onClick={() => onAction({ type: "reorder", id: goal.id, to: index + 1 })}
          >
            Move down
          </button>
          <button type="button" aria-expanded={mode === "edit"} onClick={() => setMode(mode === "edit" ? "idle" : "edit")}>
            Rename
          </button>
          {!steps.length && (
            <button type="button" aria-expanded={mode === "split"} onClick={() => setMode(mode === "split" ? "idle" : "split")}>
              Split into small jobs
            </button>
          )}
        </div>
      )}

      {mode === "edit" && (
        <form onSubmit={submitEdit} className="raven-panel__row">
          <label htmlFor={inputId}>New wording</label>
          <input id={inputId} name="label" defaultValue={goal.label ?? ""} placeholder={label} autoFocus />
          <button type="submit">Save wording</button>
        </form>
      )}
      {mode === "split" && (
        <form onSubmit={submitSplit} className="raven-panel__row">
          <label htmlFor={inputId}>Small jobs, separated by commas</label>
          <input id={inputId} name="steps" placeholder="Wash one cup, Wipe the bench" autoFocus />
          <button type="submit">Save small jobs</button>
        </form>
      )}
    </div>
  )
}
