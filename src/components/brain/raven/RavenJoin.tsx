/**
 * The Raven · Join the crew: getting ready to use Swarm Space.
 * The guide to its community, eight short lessons, a practice visit, the steps
 * of a first one, what comes after it, and helping somebody new. The words are
 * in community.ts, lessons.ts, visitLines.ts and helpers.ts.
 *
 * Nothing here opens an account, connects to anyone or sends anything. The
 * player reads, practises and copies; Swarm Space is a link they follow
 * themselves. No lesson is needed for the visit, and none is scored.
 */
import { useId, useState, type FormEvent, type ReactNode } from "react"
import { Unasked } from "./CrewLine"
import {
  FIRST_VISIT,
  FIXES,
  JOIN_LINES,
  LESSONS,
  LETTERS,
  MAKE_IT_YOURS,
  NOES,
  READERS,
  SHARED_SHIP,
  STRANGER,
  SWARM_SPACE,
  hailMessage,
  hostGuideText,
  type LessonId,
  type Reader,
} from "../../../lib/raven/lessons"
import { MIN_PHRASE, lock, lockSupported, phraseLongEnough, unlock } from "../../../lib/raven/lockbox"
import { lessonDone } from "../../../lib/raven/paths"
import type { RavenPanelProps } from "../../../lib/raven/voyage"
import { OpenCopy, SaveCopy } from "./RavenBackup"
import { AfterVisit } from "./RavenAfter"
import { Community } from "./RavenCommunity"
import { Helpers } from "./RavenHelpers"
import { Groups } from "./RavenGroups"
import { CopyWords, HostGuide } from "./RavenHost"
import { PracticeVisit } from "./RavenPractice"
import { Says } from "./RavenPaths"
import "./RavenPaths.css"

type JoinProps = RavenPanelProps & { motion: boolean; onFriends?: () => void }

/** Words between asterisks are the ones on Swarm Space's own buttons. */
export const bold = (text: string): ReactNode[] => text.split("*").map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : s))

const land = (id: string) => {
  const el = document.getElementById(id)
  el?.scrollIntoView?.({ block: "start" })
  el?.focus({ preventScroll: true })
}

export function JoinCrew(props: JoinProps) {
  const [open, setOpen] = useState<LessonId | null>(null)
  const { voyage, onAction, motion, onFriends } = props
  const show = (id: LessonId) => {
    setOpen(id)
    requestAnimationFrame(() => land(`raven-lesson-${id}`))
  }
  return (
    <>
      <Unasked><Says lines={JOIN_LINES} motion={motion} label="What Captain Otto says" /></Unasked>
      <Community
        done={voyage.paths?.community ?? []}
        onDone={(id, on) => onAction({ type: "paths", change: { do: "community", id, on } })}
        onFriend={() => land("raven-visit")}
        onGroups={() => show("groups")}
        bold={bold}
        motion={motion}
      />
      <Visit {...props} onLesson={show} />
      <section aria-labelledby="raven-lessons" className="raven-panel__card">
        <h3 id="raven-lessons">Eight things worth knowing</h3>
        <p className="raven-panel__giver">About three minutes each, in any order. There’s no test, and you don’t need any of them to visit.</p>
        {LESSONS.map((l) => {
          const up = lessonDone(voyage, l.id)
          const Practice = PRACTICE[l.id]
          return (
            <details key={l.id} className="raven-panel__more raven-lesson" open={open === l.id}>
              <summary
                id={`raven-lesson-${l.id}`}
                onClick={(e) => {
                  e.preventDefault()
                  setOpen(open === l.id ? null : l.id)
                }}
              >
                <span className={`raven-lesson__flag${up ? " raven-lesson__flag--up" : ""}`} aria-hidden="true">
                  {up ? "⚑" : "⚐"}&#xFE0E;
                </span>
                <span>
                  <strong>{l.title}</strong> <span className="raven-paths__about">{l.about}</span>
                  {up && <span className="raven-visually-hidden"> Your flag is up.</span>}
                </span>
              </summary>
              {open === l.id && (
                <div className="raven-lesson__body">
                  <Says lines={l.lines} motion={motion} label={`What ${l.who} says`} />
                  <Practice {...props} />
                  <p className="raven-lesson__why">{l.why}</p>
                  {up ? (
                    <p role="status">
                      <strong>Your flag is up.</strong> Come back to this whenever you like.
                    </p>
                  ) : (
                    <button type="button" onClick={() => onAction({ type: "paths", change: { do: "lesson", id: l.id } })}>
                      Done. Raise my flag
                    </button>
                  )}
                </div>
              )}
            </details>
          )
        })}
      </section>
      <Helpers book={voyage.paths?.helper} onChange={(change) => onAction({ type: "paths", change: { do: "helper", change } })} motion={motion} onFriends={onFriends} />
    </>
  )
}

function Visit({ voyage, onAction, motion, onLesson }: JoinProps & { onLesson: (id: LessonId) => void }) {
  const visit = voyage.paths?.visit
  return (
    <section aria-labelledby="raven-visit" className="raven-panel__card">
      <h3 id="raven-visit" tabIndex={-1}>Your first visit to Swarm Space</h3>
      <p>Go with one friend who already uses it. You don’t need an account or any of the lessons. It takes about 20 minutes.</p>
      <ol className="raven-join__steps">
        {FIRST_VISIT.map((s) => (
          <li key={s}>{bold(s)}</li>
        ))}
      </ol>
      <div className="raven-panel__row">
        <button type="button" onClick={() => onLesson("hail")}>
          Write to my friend
        </button>
        <button type="button" onClick={() => onLesson("trouble")}>
          It isn’t working
        </button>
      </div>
      <details className="raven-panel__more">
        <summary id="raven-practise">Practise it here first</summary>
        <PracticeVisit practised={!!visit?.practised} onPractised={() => onAction({ type: "paths", change: { do: "practised" } })} onHail={() => onLesson("hail")} motion={motion} />
      </details>
      <details className="raven-panel__more">
        <summary id="raven-host">For the friend who hosts</summary>
        <HostGuide bold={bold} />
      </details>
      <details className="raven-panel__more">
        <summary id="raven-after">I’ve been. What now?</summary>
        <AfterVisit went={visit?.went} onWent={(went) => onAction({ type: "paths", change: { do: "went", went } })} yours={<MakeItYours />} bold={bold} motion={motion} />
      </details>
      <details className="raven-panel__more">
        <summary>The shared Raven</summary>
        <p>There’s a Raven in Swarm Space too, for people who know their way around. Go aboard with your friend the first time. It’s different from here:</p>
        <ul className="raven-join__steps">
          {SHARED_SHIP.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </details>
    </section>
  )
}

function MakeItYours() {
  return (
    <>
      <ol className="raven-join__steps">
        {MAKE_IT_YOURS.map((s) => (
          <li key={s}>{bold(s)}</li>
        ))}
      </ol>
      <p>
        <a className="raven-panel__link" href={SWARM_SPACE} target="_blank" rel="noopener noreferrer">
          Open Swarm Space
        </a>
      </p>
      <p className="raven-panel__giver">It’s a separate website. Signed in, it opens in the 3D world where anyone may be. Nothing from your voyage goes with you.</p>
    </>
  )
}

/** Roger: save a copy, then check that the file opens. */
function OwnLog({ voyage }: JoinProps) {
  const [checked, setChecked] = useState(false)
  return (
    <>
      <h4>1. Save it</h4>
      <SaveCopy voyage={voyage} />
      <h4>2. Check that it opens</h4>
      <p className="raven-panel__giver">This only looks. It won’t change anything here.</p>
      <OpenCopy voyage={voyage} onProved={() => setChecked(true)} />
      {checked && <p>Roger has recorded that there are now two. If you ever need it, open it from the You page.</p>}
    </>
  )
}

/** Botty: a note in a box, opened with a practice phrase another day. */
function PracticeBox({ voyage, onAction, motion }: JoinProps) {
  const id = useId()
  const box = voyage.paths?.box
  const [note, setNote] = useState("")
  const [phrase, setPhrase] = useState("")
  const [busy, setBusy] = useState(false)
  const [found, setFound] = useState<string | null>(null)
  const [said, setSaid] = useState("")
  if (!lockSupported()) return <p>This browser can’t lock things, so Botty has put the box away. The advice still stands: choose words you can keep.</p>

  const put = async (e: FormEvent) => {
    e.preventDefault()
    if (!note.trim()) return setSaid("The box is empty. Write a few words to put in it.")
    if (!phraseLongEnough(phrase)) return setSaid(`Use at least ${MIN_PHRASE} letters. Four or five ordinary words are easy to keep.`)
    setBusy(true)
    try {
      onAction({ type: "paths", change: { do: "box", box: { day: voyage.day, locked: await lock(note.trim(), phrase) } } })
      setNote("")
      setPhrase("")
      setSaid("The box is locked. Come back another day and see if you still have the phrase.")
    } catch {
      setSaid("This browser wouldn’t lock the box. Nothing was kept.")
    } finally {
      setBusy(false)
    }
  }
  const tryPhrase = async (e: FormEvent) => {
    e.preventDefault()
    if (!box) return
    setBusy(true)
    const inside = await unlock(box.locked, phrase)
    setBusy(false)
    setFound(inside)
    setSaid(inside === null ? "The lid stays shut. That isn’t the phrase." : "")
    if (inside !== null) setPhrase("")
  }
  const again = () => {
    onAction({ type: "paths", change: { do: "box", box: null } })
    setFound(null)
    setPhrase("")
    setSaid("A new box is on the table.")
  }
  return (
    <div className="raven-copy">
      {box ? (
        found !== null ? (
          <>
            <p>The lid comes up. Inside:</p>
            <blockquote className="raven-lesson__note">{found}</blockquote>
            <Says lines={[{ speaker: "Botty", text: "I HAVE OPENED NOTHING. YOU HAVE OPENED IT. THIS IS THE CORRECT ARRANGEMENT." }]} motion={motion} label="What Botty says" />
            <button type="button" onClick={again}>
              Start with a new box
            </button>
          </>
        ) : (
          <>
            <form onSubmit={tryPhrase}>
              <label htmlFor={`${id}-try`}>Your practice phrase</label>
              <input id={`${id}-try`} type="text" value={phrase} onChange={(e) => setPhrase(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
              <button type="submit" disabled={busy || !phrase.trim()}>
                {busy ? "Trying the lock…" : "Open the box"}
              </button>
            </form>
            <details className="raven-panel__more">
              <summary>I’ve forgotten it</summary>
              <p>Then this note is gone, and nobody can get it back. That’s what the lesson is for: here it was only practice.</p>
              <button type="button" onClick={again}>
                Bring me a new box
              </button>
            </details>
          </>
        )
      ) : (
        <form onSubmit={put}>
          <p>
            Make up a phrase just for this. <strong>Don’t use a real password.</strong>
          </p>
          <label htmlFor={`${id}-note`}>A few words to put inside</label>
          <input id={`${id}-note`} type="text" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} autoComplete="off" />
          <label htmlFor={`${id}-phrase`}>A practice phrase</label>
          <input id={`${id}-phrase`} type="text" value={phrase} onChange={(e) => setPhrase(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
          <p className="raven-panel__giver">Four or five ordinary words that don’t belong together work well. For the real one, write it on paper or use a password manager.</p>
          <button type="submit" disabled={busy}>
            {busy ? "Turning the key…" : "Lock the box"}
          </button>
        </form>
      )}
      <p role="status">{said}</p>
    </div>
  )
}

/** Lord Edworthy: who will read each letter? Every answer gets the reason, and nothing is counted. */
function Letters() {
  const [chosen, setChosen] = useState<Record<string, Reader>>({})
  return (
    <ol className="raven-letters">
      {LETTERS.map((l) => {
        const mine = chosen[l.id]
        const reader = READERS.find((r) => r.reader === l.reader)!.label
        return (
          <li key={l.id}>
            <p id={`raven-letter-${l.id}`}>{l.text}</p>
            <div className="raven-panel__row" role="group" aria-labelledby={`raven-letter-${l.id}`}>
              {READERS.map((r) => (
                <button key={r.reader} type="button" aria-pressed={mine === r.reader} onClick={() => setChosen({ ...chosen, [l.id]: r.reader })}>
                  {r.label}
                </button>
              ))}
            </div>
            <p role="status">
              {mine && (
                <>
                  <strong>{mine === l.reader ? `Yes. ${reader}.` : `It’s “${reader}”.`}</strong> {l.because}
                </>
              )}
            </p>
          </li>
        )
      })}
    </ol>
  )
}

/** Mike: four ways of saying no to a made-up stranger. */
function Noes({ motion }: JoinProps) {
  const [did, setDid] = useState<string | null>(null)
  const no = NOES.find((n) => n.id === did)
  return (
    <>
      <p className="raven-panel__giver">A practice chat. Nobody is really there.</p>
      <blockquote className="raven-lesson__note">
        <strong>A stranger:</strong> {STRANGER}
      </blockquote>
      <div className="raven-panel__row" role="group" aria-label="What would you like to do?">
        {NOES.map((n) => (
          <button key={n.id} type="button" aria-pressed={did === n.id} onClick={() => setDid(n.id)}>
            {n.label}
          </button>
        ))}
      </div>
      <div role="status">
        {no && (
          <>
            <p>
              <strong>{no.happens}</strong> {no.where}
            </p>
            <Says key={no.id} lines={[no.line]} motion={motion} label="What Mike says" />
          </>
        )}
      </div>
    </>
  )
}

/** Captain Otto: a message to copy. The name and time are never saved. */
function Hail() {
  const id = useId()
  const [name, setName] = useState("")
  const [when, setWhen] = useState("")
  const text = hailMessage(name, when)
  return (
    <div className="raven-copy">
      <p>Choose someone you already know, who already uses Swarm Space.</p>
      <label htmlFor={`${id}-name`}>Their name</label>
      <input id={`${id}-name`} type="text" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
      <label htmlFor={`${id}-when`}>When you’ll both be online</label>
      <input id={`${id}-when`} type="text" maxLength={60} placeholder="on Saturday at 3" value={when} onChange={(e) => setWhen(e.target.value)} autoComplete="off" />
      <p>Your message:</p>
      <blockquote className="raven-lesson__note" data-testid="hail">
        {text}
      </blockquote>
      <CopyWords text={text} label="Copy the message" />
      <CopyWords text={hostGuideText()} label="Copy a short guide for them too" />
      <p className="raven-panel__giver">The Raven sends nothing, and doesn’t keep the name or the time.</p>
    </div>
  )
}

/** Robert: one thing at a time, in order. */
function Fixes() {
  const [at, setAt] = useState(0)
  const [fixed, setFixed] = useState(false)
  const last = at === FIXES.length - 1
  const start = () => {
    setAt(0)
    setFixed(false)
  }
  return (
    <>
      <ol className="raven-join__steps" aria-live="polite">
        {FIXES.slice(0, at + 1).map((f) => (
          <li key={f.try}>
            <strong>{f.try}</strong> {f.how}
          </li>
        ))}
      </ol>
      {fixed ? (
        <p role="status">Good. Robert will be telling people it was the window.</p>
      ) : (
        <div className="raven-panel__row">
          <button type="button" onClick={() => setFixed(true)}>
            That did it
          </button>
          {!last && (
            <button type="button" onClick={() => setAt(at + 1)}>
              Still not working
            </button>
          )}
        </div>
      )}
      {(fixed || last) && (
        <button type="button" onClick={start}>
          Start from the top
        </button>
      )}
    </>
  )
}

/** Bob: a practice wallet with nothing in it, and nothing to press but questions. */
function Wallet({ motion }: JoinProps) {
  const [asked, setAsked] = useState<"yes" | "no" | null>(null)
  return (
    <>
      <div className="raven-lesson__wallet" role="img" aria-label="A practice wallet. Credits: 0. SWARM: 0. Creator Tokens: 0.">
        <strong>Practice wallet</strong>
        <span>Credits 0</span>
        <span>SWARM 0</span>
        <span>Creator Tokens 0</span>
      </div>
      <p className="raven-panel__giver">This is only an example. It isn’t connected to a real wallet.</p>
      <Says lines={[{ speaker: "Bob", text: "Do you need any of it to say hello?" }]} motion={motion} label="What Bob asks" />
      <div className="raven-panel__row" role="group" aria-label="Your answer">
        <button type="button" aria-pressed={asked === "yes"} onClick={() => setAsked("yes")}>
          Yes
        </button>
        <button type="button" aria-pressed={asked === "no"} onClick={() => setAsked("no")}>
          No
        </button>
      </div>
      <div role="status">
        {asked && (
          <Says key={asked} lines={[{ speaker: "Bob", text: asked === "no" ? "No. I said hello to you and I haven’t got pockets." : "I thought so too. Then I said hello by accident and it was free." }]} motion={motion} label="What Bob says" />
        )}
      </div>
      <ul className="raven-join__steps">
        <li>Visiting, chatting and private projects need no money.</li>
        <li>
          <strong>Never send anyone your password, your recovery link or a wallet’s recovery phrase.</strong> Not even someone who says they’re helping.
        </li>
        <li>If somebody says you have to pay or act fast, close the page and ask your friend.</li>
      </ul>
    </>
  )
}

const PRACTICE: Record<LessonId, (props: JoinProps) => ReactNode> = {
  log: OwnLog,
  box: PracticeBox,
  letters: Letters,
  no: Noes,
  hail: Hail,
  trouble: Fixes,
  look: Wallet,
  groups: Groups,
}
