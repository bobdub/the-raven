/** The Raven · harder voyages and journeys with the crew: setting out, how it's going, coming home, and the prizes. The rules are in sailings.ts and the stories in sailingLines.ts, tripLines.ts and timelineLines.ts. */
import { useEffect, useId, useRef, useState } from "react"
import { catalogueQuest } from "../../../lib/raven/questCatalogue"
import {
  CREW_JOURNEYS,
  LAST_CHARTED,
  MOVES,
  OTHER_TIMELINES,
  ROUTES,
  SNAGS,
  heartening,
  journeyNow,
  journeyStates,
  levelName,
  prizeGrade,
  needsOf,
  planWords,
  prizes,
  roadScene,
  routeOf,
  sailingState,
  sailingStates,
  sailingsHome,
  sizeHint,
  storyOf,
  timelineStates,
  timelinesOpen,
  whatItTook,
  type Plan,
  type Sailing,
  type SailingId,
  type SailingState,
  type VoyageRoute,
} from "../../../lib/raven/sailings"
import { MAX_GOALS, gentleOn, labelFor, type RavenPanelProps, type Voyage } from "../../../lib/raven/voyage"
import type { Line } from "../../../lib/raven/crew"
import { Speaker } from "./CrewLine"
import { CrewPortrait, usePrefersReducedMotion } from "./CrewPortrait"

type Props = RavenPanelProps & { motion: boolean }

/** The lore of the show is gospel, so nothing written here is passed off as part of it. */
const NEW_STORY = "A new story, written for The Raven. It isn’t from the show."
/** Nor is a script that was never made passed off as an episode. */
const retold = (from: string) => `Another timeline, retold for The Raven from a script that was never made, “${from}”. It isn’t from an episode.`

const Lines = ({ lines, motion, label }: { lines: readonly Line[]; motion: boolean; label: string }) => (
  <ul className="raven-panel__lines" aria-label={label}>
    {lines.map((l) => (
      <Speaker key={l.text} line={l} motion={motion} />
    ))}
  </ul>
)

// ── The prize ──────────────────────────────────────────────────────────

const around = (n: number, r: number) => Array.from({ length: n }, (_, i) => ({ a: (i * 360) / n, x: 60 + r * Math.sin((i * 2 * Math.PI) / n), y: 60 - r * Math.cos((i * 2 * Math.PI) / n) }))

/** A prize, bigger and in more colours the harder it was. Past the chart it gains a star each time. */
export function Prize({ id, level, motion, waiting = false }: { id: SailingId; level: number; motion: boolean; /** Not home yet: only its outline. */ waiting?: boolean }) {
  const still = usePrefersReducedMotion()
  const grade = prizeGrade(level)
  const { colours } = routeOf(id)
  const { prize } = storyOf(id, level)
  const used = colours.slice(0, grade)
  const rays = [0, 12, 24][grade - 1]
  const stars = Math.min(12, Math.max(0, level - LAST_CHARTED))
  const glow = `raven-prize-${useId().replace(/\W/g, "")}`
  return (
    <span className={`raven-prize raven-prize--${grade}${waiting ? " raven-prize--waiting" : ""}${motion && !still && !waiting ? " raven-prize--moves" : ""}`} aria-hidden="true">
      <svg viewBox={grade > 1 ? "0 0 120 120" : "18 18 84 84"}>
        <defs>
          <radialGradient id={glow}>
            <stop offset="0.35" stopColor={used.at(-1)} stopOpacity="0.55" />
            <stop offset="1" stopColor={colours[0]} stopOpacity="0" />
          </radialGradient>
        </defs>
        {grade > 1 && <circle cx="60" cy="60" r="60" fill={`url(#${glow})`} />}
        <g className="raven-prize__rays">
          {around(rays, 0).map(({ a }, i) => (
            <path key={a} d={i % 2 ? "M57 26 60 9 63 26z" : "M56.5 26 60 2 63.5 26z"} fill={used[i % used.length]} transform={`rotate(${a} 60 60)`} />
          ))}
        </g>
        <circle cx="60" cy="60" r="36" fill="#1a130d" stroke={colours[0]} strokeWidth="5" />
        {grade > 1 && <circle cx="60" cy="60" r="31" fill="none" stroke={colours[1]} strokeWidth="2.5" />}
        {grade > 2 && around(12, 36).map(({ a, x, y }, i) => <circle key={a} cx={x} cy={y} r="3.4" fill={colours[(i + 1) % 3]} stroke="#1a130d" />)}
        {around(stars, 53).map(({ a, x, y }) => (
          <text key={a} x={x} y={y} fontSize="13" textAnchor="middle" dominantBaseline="central" fill="var(--raven-star-gold)">
            ★
          </text>
        ))}
      </svg>
      <span className="raven-prize__icon">{waiting ? "?" : prize.icon}</span>
    </span>
  )
}

const prizeLine = (find: number) => `${find} dubbloons`

// ── One voyage ─────────────────────────────────────────────────────────

function Needs({ at, voyage }: { at: SailingState; voyage: Voyage }) {
  const { needs, route, progress } = at
  const one = route.quests.length === 1 ? catalogueQuest(route.quests[0])! : null
  const goal = one && voyage.goals.find((g) => g.id === one.id)
  const gentle = gentleOn(voyage)
  const got = (n: number, of: number) => (progress ? ` (${Math.min(n, of)} of ${of})` : "")
  return (
    <ul className="raven-panel__clues">
      <li>
        {one ? `“${goal?.label ?? one.label}”` : "Any of this voyage’s jobs"}, on {needs.days} different days{got(progress?.days ?? 0, needs.days)}
      </li>
      {!one && (
        <li>
          At least {needs.jobs} different jobs between them{got(progress?.jobs ?? 0, needs.jobs)}
        </li>
      )}
      {gentle ? (
        <li>“Keep it gentle” is on, so every size counts</li>
      ) : (
        <>
          <li>{needs.smallerCounts ? "Any size counts, the smaller one too" : "The usual size or bigger"}</li>
          {needs.bigger > 0 && (
            <li>
              On {needs.bigger} of the days, the bigger size{one && !goal?.label ? `: “${one.stretch}”` : ""}
              {got(progress?.bigger ?? 0, needs.bigger)}
            </li>
          )}
        </>
      )}
    </ul>
  )
}

const FIRST_PLAN: Plan = { snag: "mood", move: "start" }

function PlanPicker({ plan, onPlan }: { plan: Plan; onPlan: (p: Plan) => void }) {
  const id = useId()
  const pick = <K extends keyof Plan>(key: K, label: string, from: Record<Plan[K], string>) => (
    <div className="raven-sailing__pick">
      <label htmlFor={`${id}-${key}`}>{label}</label>
      <select id={`${id}-${key}`} value={plan[key]} onChange={(e) => onPlan({ ...plan, [key]: e.target.value })}>
        {(Object.entries(from) as [string, string][]).map(([k, text]) => (
          <option key={k} value={k}>
            {text}
          </option>
        ))}
      </select>
    </div>
  )
  return (
    <>
      {pick("snag", "If", SNAGS)}
      {pick("move", "then", MOVES)}
    </>
  )
}

/** The harder version that has taken a finished voyage's place. */
export function SailingPanel({ id, voyage, onAction, motion }: Props & { id: SailingId }) {
  const [told, setTold] = useState<Sailing | null>(null)
  const [plan, setPlan] = useState<Plan>(FIRST_PLAN)
  const [changing, setChanging] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const at = sailingState(voyage, id)
  if (!at) return null
  const { route, level, needs, story, sailing, progress } = at
  const { trip, timeline } = route
  const elsewhere = trip ? journeyNow(voyage) : null
  const busy = elsewhere && elsewhere.route.id !== id ? elsewhere.route.trip! : null
  const resting = !!sailing?.resting
  const send = (change: Extract<Parameters<typeof onAction>[0], { type: "sailings" }>["change"]) => {
    onAction({ type: "sailings", change })
    // The button that was pressed has gone, so take the reader to what replaced it.
    setTimeout(() => title.current?.focus({ preventScroll: true }))
  }

  if (told) {
    const job = trip && voyage.goals.find((g) => g.id === route.quests[0])
    const { log, prize, home, title: name, from } = storyOf(id, told.level)
    return (
      <div className="raven-sailing">
        <h4 ref={title} tabIndex={-1}>
          {name}
        </h4>
        <Prize id={id} level={told.level} motion={motion} />
        <p className="raven-sailing__won">
          <strong>{prize.name}</strong>
          <span className="raven-panel__giver">and {prizeLine(needsOf(id, told.level).find)}, in your sea chest</span>
        </p>
        <Lines lines={home} motion={motion} label="What the crew say" />
        <p>{whatItTook(voyage, told)}</p>
        <h5>From the ship’s log</h5>
        <p className="raven-sailing__log">{log}</p>
        <p className="raven-panel__giver">{from ? retold(from) : NEW_STORY}</p>
        {trip && !timeline && sailingsHome(voyage).filter((s) => CREW_JOURNEYS.includes(routeOf(s.voyage))).length === 1 && <p>There are other timelines to visit now, where things went differently. They’re on the Crew page, under the journeys.</p>}
        {job && (
          <p>
            <button type="button" onClick={() => onAction({ type: "remove", id: job.id })}>
              Take “{labelFor(job)}” off my list
            </button>
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            setTold(null)
            setTimeout(() => title.current?.focus({ preventScroll: true }))
          }}
        >
          {trip ? `See where ${trip.who} would go next` : "See where she could go next"}
        </button>
      </div>
    )
  }

  const hint = sailing && !progress!.ready ? sizeHint(voyage, at) : null
  const hinted = hint && voyage.goals.find((g) => g.id === hint.id)
  const scene = roadScene(at)
  const today = progress?.legs.at(-1)?.day === voyage.day
  const full = at.offList && voyage.goals.length >= MAX_GOALS
  const place = route.quests.length === 1
  return (
    <div className="raven-sailing">
      <h4 ref={title} tabIndex={-1}>
        {story.title}
      </h4>
      <p className="raven-panel__giver">
        {route.name} · {trip ? `Journey ${level}` : levelName(level)}
      </p>
      {timeline && level <= LAST_CHARTED && <p>In this timeline, {timeline.twist}</p>}
      {timeline && level > LAST_CHARTED && <p>The way back goes through another timeline now, a different one each time.</p>}
      {trip && <p className="raven-panel__giver">Good for {trip.strength}.</p>}
      <Lines lines={story.out} motion={motion} label="What the crew say" />
      {scene && !progress!.ready && (
        <>
          <h5>On the way</h5>
          <Lines lines={scene} motion={motion} label="On the way" />
        </>
      )}
      <h5>{sailing ? "How it’s going" : "What it takes"}</h5>
      {progress && (
        <div className="raven-meter" role="img" aria-label={`${Math.min(progress.days, needs.days)} of ${needs.days} days`}>
          {Array.from({ length: needs.days }, (_, i) => (
            <span key={i} className={i < progress.days ? "raven-meter__on" : undefined} />
          ))}
        </div>
      )}
      <Needs at={at} voyage={voyage} />
      {resting ? (
        <>
          <p>
            You left this one for now{progress!.days ? ", and what you’ve done on it is kept" : ""}. {trip!.who} is happy to pick it up from the same place.
          </p>
          <BusyWith busy={busy} />
          {full && <p>Your list is full. Take something off it first.</p>}
          <button type="button" className="raven-panel__primary" disabled={!!busy || full} onClick={() => send({ do: "resume", voyage: id })}>
            Carry on with {trip!.who}
          </button>
        </>
      ) : sailing ? (
        <>
          <p role="status">
            {today && !progress!.ready ? "Today’s is in. " : ""}
            {heartening(voyage, sailing)}
          </p>
          {sailing.plan && !progress!.ready && (
            <>
              <p className="raven-sailing__plan">
                <span className="raven-panel__giver">Your plan:</span> {planWords(sailing.plan)}
              </p>
              {changing ? (
                <>
                  <PlanPicker plan={plan} onPlan={setPlan} />
                  <button
                    type="button"
                    onClick={() => {
                      setChanging(false)
                      send({ do: "plan", voyage: id, plan })
                    }}
                  >
                    Keep this plan
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPlan(sailing.plan!)
                    setChanging(true)
                  }}
                >
                  Change the plan
                </button>
              )}
            </>
          )}
          {progress!.ready && (
            <button
              type="button"
              className="raven-panel__primary"
              onClick={() => {
                setTold(sailing)
                send({ do: "home", voyage: id })
              }}
            >
              {trip ? "Head home" : "Bring her home"}
            </button>
          )}
          {!progress!.ready && at.offList && place && (
            <button type="button" disabled={full} onClick={() => onAction({ type: "acceptQuest", id: route.quests[0] })}>
              Put “{catalogueQuest(route.quests[0])!.label}” back on my list
            </button>
          )}
          {!progress!.ready && at.offList && !place && <p>None of its jobs is on your list just now. The crew have them on the Crew page, under “{route.name}”.</p>}
          {hint && hinted && (
            <button type="button" onClick={() => onAction({ type: "replace", id: hint.id, route: hint.to })}>
              {hint.to === "stretch" ? "Try the bigger size" : "Use the usual size"} of “{labelFor({ ...hinted, route: null })}”
            </button>
          )}
          {trip && !progress!.ready && (
            <p>
              <button type="button" onClick={() => send({ do: "rest", voyage: id })}>
                Leave this one for now
              </button>
            </p>
          )}
        </>
      ) : (
        <>
          {needs.plan && (
            <>
              <h5>Your plan for a hard day</h5>
              <p className="raven-panel__giver">There’ll be one. It’s easier to get through if you’ve already decided what you’ll do.</p>
              <PlanPicker plan={plan} onPlan={setPlan} />
            </>
          )}
          <div className="raven-sailing__hold">
            <Prize id={id} level={level} motion={motion} waiting />
            <p>
              <strong>Waiting out there:</strong> {level > LAST_CHARTED ? "another star for your prize" : level === (trip ? 1 : 2) ? "a prize for your cabin" : "a bigger prize, in more colours"}, {prizeLine(needs.find)} and {level === 1 ? "the first" : "another"} page of the story.
            </p>
          </div>
          <BusyWith busy={busy} />
          {full && place && <p>Your list is full. Take something off it first, and {trip ? "you" : "she"} can set out.</p>}
          <button type="button" className="raven-panel__primary" disabled={(full && place) || !!busy} onClick={() => send({ do: "start", voyage: id, ...(needs.plan && { plan }) })}>
            {trip ? `Set out with ${trip.who}` : "Set out"}
          </button>
          {trip && !busy && <p className="raven-panel__giver">This puts “{catalogueQuest(route.quests[0])!.label}” on your list. You can say what that means for you by changing its words.</p>}
        </>
      )}
      {!progress?.ready && <p className="raven-panel__giver">The days don’t need to be in a row, and there’s no last day. Nothing is lost by stopping.</p>}
    </div>
  )
}

/** The player goes with one person at a time. */
const BusyWith = ({ busy }: { busy: VoyageRoute["trip"] | null }) =>
  busy && (
    <p>
      You’re out with {busy.who} at the moment. You go with one person at a time, so head home first, or leave that one for now.
    </p>
  )

/** On the Crew page: somewhere to go with each of them. `ask` counts the presses of the button on Today that leads here. */
export function JourneysCard({ voyage, onAction, motion, ask = 0 }: Props & { ask?: number }) {
  const states = journeyStates(voyage)
  const now = journeyNow(voyage)
  const [open, setOpen] = useState<SailingId | null>(now?.route.id ?? null)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!ask) return
    heading.current?.scrollIntoView?.({ block: "start" })
    heading.current?.focus({ preventScroll: true })
  }, [ask])
  return (
    <>
      <section aria-labelledby="raven-journeys" className="raven-panel__card raven-panel__card--sailings">
        <h3 id="raven-journeys" ref={heading} tabIndex={-1}>
          Journeys with the crew
        </h3>
        <p className="raven-panel__giver">Everybody has somewhere they’d like to take you. Each journey is one small job on a few different days, and is good for one thing in particular. They go further every time.</p>
        <Choices label="Who to go with" routes={CREW_JOURNEYS} states={states} open={open} onOpen={setOpen} voyage={voyage} onAction={onAction} motion={motion} />
      </section>
      {timelinesOpen(voyage) && (
        <section aria-labelledby="raven-timelines" className="raven-panel__card raven-panel__card--sailings">
          <h3 id="raven-timelines" tabIndex={-1}>
            Other timelines
          </h3>
          <p className="raven-panel__giver">The same crew, only things went differently. These come from scripts for the show that were never made. They work like the journeys, and you’re still out with one person at a time.</p>
          <Choices label="Which timeline" routes={OTHER_TIMELINES} states={timelineStates(voyage)} open={open} onOpen={setOpen} voyage={voyage} onAction={onAction} motion={motion} />
        </section>
      )}
    </>
  )
}

/** Somewhere to go with each person, opening in place. */
function Choices({ label, routes, states, open, onOpen, voyage, onAction, motion }: Props & { label: string; routes: readonly VoyageRoute[]; states: SailingState[]; open: SailingId | null; onOpen: (id: SailingId | null) => void }) {
  return (
    <ul className="raven-journeys" aria-label={label}>
      {routes.map(({ id, trip, name }) => {
        const at = states.find((s) => s.route.id === id)
        return (
          <li key={id}>
            <button type="button" disabled={!at} aria-pressed={open === id} onClick={() => onOpen(open === id ? null : id)}>
              <CrewPortrait who={trip!.who} size={2.75} motion={false} />
              <span>
                <strong>{trip!.who}</strong>
                <span className="raven-journeys__for">{name}</span>
                <span className="raven-panel__giver">{at ? whereIs(at) : trip!.crew === "death" ? "Invite Death for tea first" : `Talk to ${trip!.who} first`}</span>
              </span>
            </button>
            {open === id && at && <SailingPanel id={id} voyage={voyage} onAction={onAction} motion={motion} />}
          </li>
        )
      })}
    </ul>
  )
}

const whereIs = ({ sailing, progress, needs, level, route }: SailingState): string =>
  !sailing
    ? `${level === 1 ? "Good" : `Journey ${level}, good`} for ${route.trip!.strength}`
    : progress!.ready
      ? "Ready to head home"
      : `${Math.min(progress!.days, needs.days)} of ${needs.days} days${sailing.resting ? ", left for now" : ""}`

/** On Today: the journey that's under way, or before the first one, a way to the list of them. After that the list is on the Crew page. */
export function JourneyToday({ voyage, onAction, motion, onChoose }: Props & { onChoose: () => void }) {
  // Kept while its last page is being read, when nothing is under way any more.
  const [showing, setShowing] = useState<SailingId | null>(null)
  const now = journeyNow(voyage)?.route.id ?? null
  useEffect(() => {
    if (now) setShowing(now)
  }, [now])
  const id = now ?? showing
  if (id)
    return (
      <section aria-labelledby="raven-journey-now" className="raven-panel__card raven-panel__card--sailings">
        <h3 id="raven-journey-now">
          {routeOf(id).timeline ? "In another timeline" : "Out"} with {routeOf(id).trip!.who}
        </h3>
        <SailingPanel key={id} id={id} voyage={voyage} onAction={onAction} motion={motion} />
      </section>
    )
  const met = journeyStates(voyage)
  if (!met.length || sailingsHome(voyage).some((s) => routeOf(s.voyage).trip)) return null
  return (
    <section aria-labelledby="raven-journey-now" className="raven-panel__card">
      <h3 id="raven-journey-now">Go somewhere with the crew</h3>
      <p className="raven-panel__giver">{met.length === 1 ? `${met[0].route.trip!.who} has` : `${met.length} of them have`} somewhere they’d like to take you.</p>
      <button type="button" onClick={onChoose}>
        See the journeys
      </button>
    </section>
  )
}

/** On Today: every voyage that has a harder version, with what's under way first. */
export function SailingsCard({ voyage, onAction, motion }: Props) {
  const all = sailingStates(voyage)
  const [open, setOpen] = useState<SailingId | null>(() => all.find((s) => s.sailing)?.route.id ?? null)
  if (!all.length) return null
  return (
    <section aria-labelledby="raven-sailings" className="raven-panel__card raven-panel__card--sailings">
      <h3 id="raven-sailings">Harder voyages</h3>
      <p className="raven-panel__giver">You’ve finished these once. Each goes further now, asks more of you, and has more to bring back.</p>
      <div className="raven-where raven-where--small" role="group" aria-label="Harder voyages">
        {all.map(({ route, level, sailing, progress, needs }) => (
          <button key={route.id} type="button" aria-pressed={open === route.id} onClick={() => setOpen(open === route.id ? null : route.id)}>
            {route.name}
            <span className="raven-panel__giver">{!sailing ? levelName(level) : progress!.ready ? "Ready to come home" : `${Math.min(progress!.days, needs.days)} of ${needs.days} days`}</span>
          </button>
        ))}
      </div>
      {open && <SailingPanel key={open} id={open} voyage={voyage} onAction={onAction} motion={motion} />}
    </section>
  )
}

/** On Stars: the best prize from each voyage, with every page of its story to read again. */
export function PrizeCard({ voyage, motion }: { voyage: Voyage; motion: boolean }) {
  const best = prizes(voyage)
  if (!best.length) return null
  return (
    <section aria-labelledby="raven-prizes" className="raven-panel__card">
      <h3 id="raven-prizes">Voyage prizes</h3>
      <ul className="raven-prizes">
        {best.map((b) => (
          <li key={b.voyage}>
            <Prize id={b.voyage} level={b.level} motion={motion} />
            <strong>{storyOf(b.voyage, b.level).prize.name}</strong>
            <span className="raven-panel__giver">
              {routeOf(b.voyage).name} · {routeOf(b.voyage).trip ? `Journey ${b.level}` : levelName(b.level)}
            </span>
          </li>
        ))}
      </ul>
      <details className="raven-panel__more">
        <summary>The story so far</summary>
        <p className="raven-panel__giver">These are new stories, written for The Raven. They aren’t from the show. The ones from other timelines are retold from scripts that were never made.</p>
        {ROUTES.filter((r) => best.some((b) => b.voyage === r.id)).map((r) => (
          <div key={r.id}>
            <h4>{r.name}</h4>
            {sailingsHome(voyage)
              .filter((s) => s.voyage === r.id)
              .map((s) => {
                const { title, log } = storyOf(s.voyage, s.level)
                return (
                  <p key={s.level} className="raven-sailing__log">
                    <strong>{title}.</strong> {log}
                  </p>
                )
              })}
          </div>
        ))}
      </details>
    </section>
  )
}
