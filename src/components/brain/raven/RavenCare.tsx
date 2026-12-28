/**
 * The Raven · Bob and looking after yourself, in the self-care app: Bob's
 * welcome, Bob's card (adventures, with Ember from RavenEmber.tsx), the mood check-in, breathing and
 * reflections. The rules are in care.ts and the words in careLines.ts.
 */
import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  MAX_REFLECTION,
  PAWS_FOR_TRIP,
  bobState,
  isFriend,
  moreTold,
  lowToday,
  pawsToday,
  tripsHeard,
  type CareChange,
  type Mood,
} from "../../../lib/raven/care"
import {
  BOB_HOME,
  BREATHS,
  BREATH_ADVICE,
  BREATH_DONE,
  BREATH_WORDS,
  COMPANY,
  FRIEND_MORE,
  FRIEND_SECRETS,
  MOODS,
  PROMPTS,
  WELCOME,
  adventure,
  breathAt,
  moodLines,
} from "../../../lib/raven/careLines"
import type { Line } from "../../../lib/raven/crew"
import { allKnown, introducing } from "../../../lib/raven/intro"
import { FIRST_COMPANY, FIRST_MOODS, HANDOVER } from "../../../lib/raven/introLines"
import { journeyFind } from "../../../lib/raven/doubloons"
import { placesKnown } from "../../../lib/raven/places"
import { routeFor } from "../../../lib/raven/sailings"
import { CHOOSE_LINES } from "../../../lib/raven/lessons"
import { pathOn, type Path } from "../../../lib/raven/paths"
import { barFor } from "../../../lib/raven/pages"
import { SCENE_ART } from "../../../lib/raven/scenes"
import type { CrewId } from "../../../lib/raven/talk"
import type { RavenPanelProps, Voyage } from "../../../lib/raven/voyage"
import { Speaker, Unasked } from "./CrewLine"
import { CrewPortrait, usePrefersReducedMotion } from "./CrewPortrait"
import { EmberCard } from "./RavenEmber"
import { SailingPanel } from "./RavenSailings"
import { QuestOffers } from "./RavenTrails"
import { OpenCopy, type Restore } from "./RavenBackup"
import { PathChoice } from "./RavenPaths"

type CareProps = RavenPanelProps & { motion: boolean }

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
/** A new line each day, the same all day. */
const ofTheDay = <T,>(list: readonly T[], day: string): T => list[Math.floor(Date.parse(`${day}T12:00:00Z`) / 86_400_000) % list.length]

/** Bob sitting quietly by the window. Her other clips have her hissing at a storm. */
const CALM_BOB = 1

function Lines({ lines, motion, label }: { lines: readonly Line[]; motion: boolean; label: string }) {
  return (
    <ul className="raven-panel__lines" aria-label={label}>
      {lines.map((l) => (
        <Speaker key={l.text} line={l} motion={motion} clip={l.speaker === "Bob" ? CALM_BOB : undefined} />
      ))}
    </ul>
  )
}

// ── Bob's welcome ──────────────────────────────────────────────────────

/**
 * The first visit. Bob says hello and hands over to Captain Otto, who looks
 * after the player and introduces everybody and everything else a little at a
 * time (intro.ts). Anyone who would rather have it all at once is asked which
 * path or paths they want, and shown round those. Every step can be skipped.
 */
export function BobWelcome({ voyage, onAction, motion, help, onRestore }: CareProps & { help: ReactNode; onRestore?: Restore }) {
  const [picked, setPicked] = useState<Record<Path, boolean>>({ voyage: false, crew: false, wallet: false })
  const mine = pathOn(voyage, "voyage")
  const joining = pathOn(voyage, "crew")
  const wallet = pathOn(voyage, "wallet")
  const choose = (to: Record<Path, boolean>) => {
    onAction({ type: "paths", change: { do: "set", path: "voyage", on: to.voyage } })
    onAction({ type: "paths", change: { do: "set", path: "crew", on: to.crew } })
    onAction({ type: "paths", change: { do: "set", path: "wallet", on: to.wallet } })
  }
  const { bar } = barFor(voyage)
  const [step, setStep] = useState<"hello" | "otto" | "choose" | "settle" | "mood" | "crew" | "round">("hello")
  const title = useRef<HTMLHeadingElement>(null)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) first.current = false
    else {
      title.current?.closest("[data-raven-log]")?.scrollTo?.(0, 0)
      title.current?.focus({ preventScroll: true })
    }
  }, [step])
  const done = () => {
    onAction({ type: "care", change: { do: "meet" } })
    window.scrollTo(0, 0)
    title.current?.closest("[data-raven-log]")?.scrollTo?.(0, 0)
  }
  /** With one task and Captain Otto to begin with. */
  const gently = () => {
    onAction({ type: "intro", change: { do: "start" } })
    done()
  }
  return (
    <section className="raven-panel raven-panel--app" aria-labelledby="raven-welcome">
      <div className="raven-care__hello">
        {step === "otto" ? <CrewPortrait who="Captain Otto" size={8} motion={motion} /> : <CrewPortrait who="Bob" clip={CALM_BOB} size={8} motion={motion} />}
        <h2 id="raven-welcome" ref={title} tabIndex={-1}>
          {step === "hello" ? "Hello" : step === "otto" ? "Captain Otto" : step === "choose" ? "What would you like to do here?" : step === "settle" ? "Settling in" : step === "mood" ? "How are you?" : step === "crew" ? "The crew" : "What’s here"}
        </h2>
      </div>
      {step === "hello" && (
        <section className="raven-panel__card" aria-label="Bob">
          <Lines lines={WELCOME.hello} motion={motion} label="What Bob says" />
          <button type="button" className="raven-panel__primary" onClick={() => setStep("otto")}>
            Hello, Bob
          </button>
          <p className="raven-panel__giver">The crew are made up, and what you tell them stays on this device.</p>
          {onRestore && (
            <details className="raven-panel__more">
              <summary>I’ve been here before</summary>
              <p>If you saved a copy of your voyage, you can open it here.</p>
              <OpenCopy voyage={voyage} onRestore={onRestore} />
            </details>
          )}
        </section>
      )}
      {step === "otto" && (
        <section className="raven-panel__card" aria-label="Bob and Captain Otto">
          <Lines lines={HANDOVER} motion={motion} label="What they say" />
          <button type="button" className="raven-panel__primary" onClick={gently}>
            Hello, Captain
          </button>
          <p className="raven-panel__giver">Captain Otto will look after you from here. Over the next few weeks he’ll introduce the crew and the rest of the ship, a little at a time.</p>
          <details className="raven-panel__more">
            <summary>I’d rather look round by myself</summary>
            <p>Choose what you’re here for, such as learning about Swarm Space or a wallet, and have the whole ship open from today.</p>
            <button type="button" onClick={() => setStep("choose")}>
              Show me everything now
            </button>
          </details>
        </section>
      )}
      {step === "choose" && (
        <section className="raven-panel__card" aria-label="Bob">
          <Lines lines={CHOOSE_LINES} motion={motion} label="What Bob says" />
          <PathChoice picked={picked} onPick={(path, on) => setPicked({ ...picked, [path]: on })} />
          <button
            type="button"
            className="raven-panel__primary"
            disabled={!picked.voyage && !picked.crew && !picked.wallet}
            onClick={() => {
              choose(picked)
              setStep(picked.voyage ? "settle" : "crew")
            }}
          >
            Carry on
          </button>
          <p className="raven-panel__giver">You can change this whenever you like, on the You page.</p>
          <p>
            <button
              type="button"
              onClick={() => {
                choose({ voyage: false, crew: false, wallet: false })
                done()
              }}
            >
              Just look around
            </button>
          </p>
        </section>
      )}
      {step === "settle" && (
        <>
          <section className="raven-panel__card" aria-label="Bob">
            <Lines lines={WELCOME.settle} motion={motion} label="What Bob says" />
          </section>
          <Breathing onAction={onAction} motion={motion} short />
          <button type="button" className="raven-panel__primary" onClick={() => setStep("mood")}>
            Next
          </button>
        </>
      )}
      {step === "mood" && (
        <>
          <section className="raven-panel__card" aria-label="Bob">
            <Lines lines={WELCOME.mood} motion={motion} label="What Bob says" />
          </section>
          <MoodCheckIn voyage={voyage} onAction={onAction} motion={motion} />
          <button type="button" className="raven-panel__primary" onClick={() => setStep("crew")}>
            Next
          </button>
        </>
      )}
      {step === "crew" && (
        <>
          <section className="raven-panel__card" aria-label="Bob">
            <img className="raven-panel__art" src={SCENE_ART.milestone.src} alt={SCENE_ART.milestone.alt} />
            <Lines lines={WELCOME.crew} motion={motion} label="What Bob says" />
          </section>
          <button type="button" className="raven-panel__primary" onClick={() => setStep("round")}>
            Next
          </button>
        </>
      )}
      {step === "round" && (
        <section className="raven-panel__card" aria-label="Bob">
          <ul className="raven-panel__clues">
            {mine && (
              <>
                <li>
                  <strong>Today:</strong> your cabin, and one small thing at a time.
                </li>
                <li>
                  <strong>Care:</strong> how you are, breathing, and somewhere to write.
                </li>
              </>
            )}
            {joining && (
              <li>
                <strong>Join:</strong> how to join Swarm Space, by yourself or with a friend.
              </li>
            )}
            {wallet && (
              <li>
                <strong>Wallet:</strong> a practice one, and things to do with it.
              </li>
            )}
            {bar.some((p) => p.id === "crew") && (
              <li>
                <strong>Crew:</strong> people to talk to, and their show to watch.
              </li>
            )}
            {bar.some((p) => p.id === "stars") && (
              <li>
                <strong>Stars:</strong> everything you’ve done, kept for good.
              </li>
            )}
            {bar.some((p) => p.id === "you") ? (
              <li>
                <strong>You:</strong> your paths, settings, and saving a copy.
              </li>
            ) : (
              <li>
                <strong>More:</strong> everything else, for whenever you want it.
              </li>
            )}
          </ul>
          <Lines lines={mine ? WELCOME.round : WELCOME.round.slice(1)} motion={motion} label="What Bob says" />
          <button type="button" className="raven-panel__primary" onClick={done}>
            {mine && !lowToday(voyage) ? "Start my day" : "Come aboard"}
          </button>
        </section>
      )}
      {step !== "round" && step !== "choose" && step !== "otto" && (
        <p>
          <button type="button" onClick={step === "hello" ? gently : done}>
            {mine && !lowToday(voyage) ? "Straight to my day" : "Straight in"}
          </button>
        </p>
      )}
      {help}
    </section>
  )
}

// ── Bob's card ─────────────────────────────────────────────────────────

export function BobCard({ voyage, onAction, motion, onCare }: CareProps & { onCare: () => void }) {
  const [now, setNow] = useState(() => Date.now())
  const [told, setTold] = useState<number | null>(null)
  const state = bobState(voyage, now)
  useEffect(() => {
    if (state !== "out") return
    const t = setInterval(() => setNow(Date.now()), 15_000)
    return () => clearInterval(t)
  }, [state])
  const care = (change: CareChange) => onAction({ type: "care", change })
  const paws = Math.min(PAWS_FOR_TRIP, pawsToday(voyage))
  const outToday = voyage.care?.trips?.at(-1)?.day === voyage.day
  const story = told === null ? null : adventure(told)
  return (
    <>
      <section aria-labelledby="raven-bob" className="raven-panel__card">
        <h3 id="raven-bob">Bob</h3>
        <div role="status">
          {story ? (
            <>
              <h4 className="raven-care__story">{story.title}</h4>
              {story.place && <img className="raven-panel__art" src={story.place.art.src} alt={story.place.art.alt} decoding="async" />}
              <Lines lines={story.lines} motion={motion} label="Bob’s story" />
              <p>Then she shakes herself, and {journeyFind(told!)} dubbloons fall out. They’re in your sea chest, on the Stars page.</p>
            </>
          ) : state === "out" ? (
            <p>Bob is out on a small adventure. She’ll be home in a while, with a story. No need to wait up.</p>
          ) : state === "back" ? (
            <Unasked reply instead={<p>Bob is back, with a story.</p>}><Lines lines={[{ speaker: "Bob", text: "I’m back. I went somewhere. Do you want to hear?" }]} motion={motion} label="What Bob says" /></Unasked>
          ) : state === "ready" ? (
            <Unasked reply instead={<p>Bob would like to go out on an adventure.</p>}><Lines lines={[{ speaker: "Bob", text: "You did some things. Now I feel like doing a thing. Can I go out?" }]} motion={motion} label="What Bob says" /></Unasked>
          ) : (
            <Unasked instead={<p>Bob is at home.</p>}><Lines lines={[{ speaker: "Bob", text: ofTheDay(BOB_HOME, voyage.day) }]} motion={motion} label="What Bob says" /></Unasked>
          )}
        </div>
        {!story && state === "home" && !outToday && (
          <p className="raven-panel__giver">
            <span role="img" aria-label={`${paws} of ${PAWS_FOR_TRIP} small things today`}>
              {"🐾".repeat(paws)}
              {"·".repeat(PAWS_FOR_TRIP - paws)}
            </span>{" "}
            {PAWS_FOR_TRIP} small things in a day and Bob fancies an adventure. A goal, a check-in, a breath or a page all count.
          </p>
        )}
        <div className="raven-panel__row">
          {state === "ready" && (
            <button
              type="button"
              onClick={() => {
                const t = Date.now()
                setNow(t)
                setTold(null)
                care({ do: "sendBob", now: t })
              }}
            >
              Off you go, Bob
            </button>
          )}
          {state === "back" && (
            <button
              type="button"
              onClick={() => {
                setTold(tripsHeard(voyage))
                care({ do: "hearBob", now: Date.now() })
              }}
            >
              Tell me
            </button>
          )}
          <button type="button" onClick={onCare}>
            {voyage.care?.moods?.some((m) => m.day === voyage.day) ? "Breathe or write" : "Tell Bob how I am"}
          </button>
        </div>
      </section>
      <BobsPlaces voyage={voyage} onAction={onAction} motion={motion} />
      <EmberCard voyage={voyage} onAction={onAction} motion={motion} />
    </>
  )
}

/** Places from the show that Bob has told you about: her story again, one optional job, and what she brought back. */
function BobsPlaces({ voyage, onAction, motion }: CareProps) {
  const [open, setOpen] = useState<string | null>(null)
  const places = placesKnown(voyage)
  const chosen = places.find((p) => p.quest.id === open)
  if (!places.length) return null
  return (
    <details className="raven-panel__more raven-places">
      <summary>Places Bob has been</summary>
      <div className="raven-where raven-where--small" role="group" aria-label="Places Bob has been">
        {places.map(({ place, quest, found }) => (
          <button key={quest.id} type="button" aria-pressed={open === quest.id} onClick={() => setOpen(open === quest.id ? null : quest.id)}>
            {place.name}
            {found && (
              <span className="raven-panel__giver">
                <span aria-hidden="true">{place.icon}</span> {place.keepsake}
              </span>
            )}
          </button>
        ))}
      </div>
      {chosen?.found && <SailingPanel key={chosen.quest.id} id={routeFor(chosen.quest.id)!.id} voyage={voyage} onAction={onAction} motion={motion} />}
      {chosen && (
        <PlaceStory folded={chosen.found}>
          <h4>{chosen.trip.title}</h4>
          <img className="raven-panel__art" src={chosen.place.art.src} alt={chosen.place.art.alt} decoding="async" />
          <Lines lines={chosen.trip.lines} motion={motion} label={`Bob’s story from ${chosen.place.name}`} />
          <p className="raven-panel__giver">The place is from {chosen.place.from}. You don’t need to have seen it.</p>
          {chosen.accepted ? (
            <p role="status">“{chosen.quest.label}” is on your list.</p>
          ) : (
            <QuestOffers offers={[chosen]} unit="keepsake" voyage={voyage} onAction={onAction} />
          )}
        </PlaceStory>
      )}
    </details>
  )
}

/** Bob's story, folded away once a harder voyage has taken its place. */
const PlaceStory = ({ folded, children }: { folded: boolean; children: ReactNode }) =>
  folded ? (
    <details className="raven-panel__more">
      <summary>The first time</summary>
      {children}
    </details>
  ) : (
    <div>{children}</div>
  )

/** What a friend tells you that they don't tell everyone. */
export function FriendNote({ voyage, crew }: { voyage: Voyage; crew: CrewId }) {
  if (!isFriend(voyage, crew)) return null
  return (
    <details className="raven-panel__more">
      <summary>{moreTold(voyage, crew) ? "Things they’ve told you" : "Something they told you"}</summary>
      {/* The newest first, because that's the one they haven't read. */}
      {[...FRIEND_MORE[crew].slice(0, moreTold(voyage, crew))].reverse().map((told) => (
        <p key={told}>{told}</p>
      ))}
      <p>{FRIEND_SECRETS[crew].text}</p>
    </details>
  )
}

// ── Mood ───────────────────────────────────────────────────────────────

/**
 * After a Rough or Low check-in: somebody to sit with, before anything to do.
 * It asks for nothing, earns nothing and isn't kept.
 */
export function SitWithCrew({ voyage, motion, children }: { voyage: Voyage; motion: boolean; children?: ReactNode }) {
  const [sat, setSat] = useState(0)
  // Only people they've met come and sit down.
  const company = introducing(voyage) ? [...FIRST_COMPANY, ...COMPANY.filter((c) => allKnown(voyage, c)).slice(2)] : COMPANY
  return (
    <>
      <div role="status">{sat > 0 && <Lines lines={company[(sat - 1) % company.length]} motion={motion} label="Who’s here" />}</div>
      <div className="raven-panel__row">
        <button type="button" onClick={() => setSat(sat + 1)}>
          {sat ? "Stay a bit longer" : "Sit with the crew"}
        </button>
        {children}
      </div>
    </>
  )
}

/** Today, on a day like that. The list is put away until it's asked for. */
export function CompanyFirst({ voyage, motion, onWrite, onBreathe, onList, friend }: { voyage: Voyage; /** A friend’s own words, when there are any. */ friend?: ReactNode; motion: boolean; onWrite: () => void; onBreathe: () => void; onList: () => void }) {
  return (
    <section aria-labelledby="raven-company-first" className="raven-panel__card raven-panel__card--next">
      <h3 id="raven-company-first">Company first</h3>
      <p>Your list is put away. Nothing on it is late, and it’s fine if it stays there today.</p>
      <SitWithCrew voyage={voyage} motion={motion}>
        <button type="button" onClick={onWrite}>
          Write to one of them
        </button>
        <button type="button" onClick={onBreathe}>
          Breathe for a minute
        </button>
      </SitWithCrew>
      {friend}
      <p>
        <button type="button" onClick={onList}>
          Show my list
        </button>
      </p>
    </section>
  )
}

export function MoodCheckIn({ voyage, onAction, motion }: CareProps) {
  const moods = voyage.care?.moods ?? []
  const last = moods.at(-1)
  const said = (mood: Mood) => {
    const lines = moodLines(mood, moods.length)
    return allKnown(voyage, lines) ? lines : FIRST_MOODS[mood]
  }
  const [answered, setAnswered] = useState<Mood | null>(null)
  const [sure, setSure] = useState(false)
  return (
    <section aria-labelledby="raven-mood" className="raven-panel__card">
      <h3 id="raven-mood">Right now I’m…</h3>
      <div className="raven-care__moods" role="group" aria-label="How you are right now">
        {MOODS.map((m) => (
          <button
            key={m.mood}
            type="button"
            aria-pressed={answered === m.mood}
            onClick={() => {
              if (answered === m.mood) return
              setAnswered(m.mood)
              onAction({ type: "care", change: { do: "mood", id: newId(), mood: m.mood } })
            }}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div role="status">
        {answered && (
          <>
            <Unasked reply instead={<p>Logged. Thank you for saying.</p>}><Lines lines={said(answered)} motion={motion} label="What the crew say" /></Unasked>
          </>
        )}
      </div>
      {answered !== null && answered <= 2 && <SitWithCrew key={answered} voyage={voyage} motion={motion} />}
      {!answered && <p className="raven-panel__giver">Every answer counts the same. Check in as often as you like, or not at all.</p>}
      {last && (
        <details className="raven-panel__more" onToggle={() => setSure(false)}>
          <summary>How you’ve been lately</summary>
          <ul className="raven-panel__clues">
            {moods
              .slice(-14)
              .reverse()
              .map((m) => (
                <li key={m.id}>
                  {MOODS[m.mood - 1].label}, {m.day}
                </li>
              ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              if (!sure) return setSure(true)
              setAnswered(null)
              onAction({ type: "care", change: { do: "forgetMoods" } })
            }}
          >
            {sure ? "Yes, forget them all" : "Forget my check-ins"}
          </button>
        </details>
      )}
    </section>
  )
}

// ── Breathing ──────────────────────────────────────────────────────────

const MINUTES = [1, 3, 5] as const
/** Long enough to have breathed, so stopping early still counts. */
const COUNTS_AFTER = 10

export function Breathing({ onAction, motion, short = false }: Pick<CareProps, "onAction" | "motion"> & { short?: boolean }) {
  const [pick, setPick] = useState(BREATHS[0])
  const [minutes, setMinutes] = useState<number>(1)
  const [start, setStart] = useState<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [ended, setEnded] = useState(0)
  const reduced = usePrefersReducedMotion()
  const moves = motion && !reduced
  const round = pick.phases.reduce((n, p) => n + p.seconds, 0)
  // Whole rounds, so it always ends on a finished breath.
  const total = Math.ceil((minutes * 60) / round) * round

  const finish = (seconds: number) => {
    setStart(null)
    setElapsed(0)
    if (seconds < COUNTS_AFTER) return
    setEnded((n) => n + 1)
    onAction({ type: "care", change: { do: "breathe" } })
  }
  const finishRef = useRef(finish)
  finishRef.current = finish
  useEffect(() => {
    if (start === null) return
    const t = setInterval(() => {
      const s = Math.floor((Date.now() - start) / 1000)
      if (s >= total) finishRef.current(total)
      else setElapsed(s)
    }, 200)
    return () => clearInterval(t)
  }, [start, total])

  const now = breathAt(pick, elapsed)
  // Holding keeps the size of the breath before it.
  const before = pick.phases[(now.index + pick.phases.length - 1) % pick.phases.length].phase
  const big = now.phase === "in" || (now.phase === "hold" && before === "in")

  return (
    <section aria-labelledby="raven-breathe" className="raven-panel__card">
      <h3 id="raven-breathe">Breathe with Bob</h3>
      {start === null ? (
        <>
          <div role="status">{ended > 0 && <Unasked reply instead={<p>That’s the breathing done.</p>}><Lines lines={[BREATH_DONE[(ended - 1) % BREATH_DONE.length]]} motion={motion} label="What Bob says" /></Unasked>}</div>
          {!short && (
            <>
              <div className="raven-care__breaths" role="group" aria-label="Exercise">
                {BREATHS.map((b) => (
                  <button key={b.id} type="button" aria-pressed={pick.id === b.id} onClick={() => setPick(b)}>
                    <strong>{b.name}</strong>
                    <span className="raven-panel__giver">{b.about}</span>
                  </button>
                ))}
              </div>
              <div className="raven-panel__row" role="group" aria-label="How long">
                {MINUTES.map((m) => (
                  <button key={m} type="button" aria-pressed={minutes === m} onClick={() => setMinutes(m)}>
                    {m} {m === 1 ? "minute" : "minutes"}
                  </button>
                ))}
              </div>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setElapsed(0)
              setStart(Date.now())
            }}
          >
            {short ? "Breathe for a minute" : "Start"}
          </button>
          <p className="raven-panel__giver raven-care__advice">{BREATH_ADVICE}</p>
        </>
      ) : (
        <div className="raven-care__breath">
          <div className="raven-care__ring">
            <div
              className="raven-care__orb"
              data-testid="breath-orb"
              style={moves ? { transform: `scale(${big ? 1 : 0.45})`, transition: `transform ${now.phase === "hold" ? 0 : now.seconds}s ease-in-out` } : undefined}
            />
            <p className="raven-care__word">
              <span aria-live="polite">{BREATH_WORDS[now.phase]}</span>
              <span aria-hidden="true">{now.left}</span>
            </p>
          </div>
          <p className="raven-panel__giver">
            In through your nose if that’s easy. About {Math.max(1, Math.ceil((total - elapsed) / 60))} {Math.ceil((total - elapsed) / 60) <= 1 ? "minute" : "minutes"} left.
          </p>
          <button type="button" onClick={() => finish(elapsed)}>
            Stop here
          </button>
        </div>
      )}
    </section>
  )
}

// ── Reflections ────────────────────────────────────────────────────────

export function Reflections({ voyage, onAction, motion, draft, onDraft }: CareProps & { draft: string; onDraft: (text: string) => void }) {
  const pages = voyage.care?.reflections ?? []
  const [turn, setTurn] = useState(() => Math.floor(Date.parse(`${voyage.day}T12:00:00Z`) / 86_400_000) % PROMPTS.length)
  const [saved, setSaved] = useState(false)
  const [sure, setSure] = useState<string | null>(null)
  const prompt = PROMPTS[turn % PROMPTS.length]
  return (
    <section aria-labelledby="raven-write" className="raven-panel__card">
      <h3 id="raven-write">Write it down</h3>
      <Lines lines={[prompt]} motion={motion} label="A question, if you’d like one" />
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!draft.trim()) return
          onAction({ type: "care", change: { do: "reflect", id: newId(), prompt: `${prompt.speaker}: ${prompt.text}`, text: draft } })
          onDraft("")
          setSaved(true)
        }}
      >
        <textarea
          className="raven-care__page"
          aria-label="Your page"
          rows={5}
          maxLength={MAX_REFLECTION}
          value={draft}
          placeholder="A word is enough. So is a list of complaints."
          onChange={(e) => {
            setSaved(false)
            onDraft(e.target.value)
          }}
        />
        <div className="raven-panel__row">
          <button type="submit" disabled={!draft.trim()}>
            Keep this page
          </button>
          <button type="button" onClick={() => setTurn(turn + 1)}>
            Another question
          </button>
        </div>
      </form>
      <p role="status" className="raven-panel__giver">
        {saved ? "Kept. Only you can read it here, and nobody aboard has peeked." : "Your pages stay on this device. The crew don’t read them. The app checks the words here, on this device, in case something sounds like danger."}
      </p>
      {pages.length > 0 && (
        <details className="raven-panel__more">
          <summary>
            Your pages ({pages.length})
          </summary>
          <ul className="raven-panel__list">
            {[...pages].reverse().map((r) => (
              <li key={r.id} className="raven-panel__item">
                <p className="raven-panel__giver">
                  {r.day} · {r.prompt}
                </p>
                <p className="raven-care__text">{r.text}</p>
                <button
                  type="button"
                  onClick={() => {
                    if (sure !== r.id) return setSure(r.id)
                    setSure(null)
                    onAction({ type: "care", change: { do: "throwAway", id: r.id } })
                  }}
                >
                  {sure === r.id ? "Yes, throw it away for good" : "Throw this page away"}
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}
