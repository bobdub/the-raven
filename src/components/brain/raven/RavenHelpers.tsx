/**
 * The Raven · Join the crew: helping somebody new. A short practice for each of
 * the three kinds of helper, then a guide to keep, and words to offer or ask
 * with. The rules and words are in helpers.ts.
 *
 * Nothing is sent, and no name typed here is kept.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import {
  DANGER,
  EVERY_HELPER,
  FIRST,
  HELPERS,
  HELPER_LINES,
  askMessage,
  drillDone,
  guideText,
  isUp,
  offerMessage,
  readyFor,
  type Helper,
  type HelperBook,
  type HelperChange,
  type HelperRole,
  type Moment,
} from "../../../lib/raven/helpers"
import { CopyWords } from "./RavenHost"
import { Says } from "./RavenPaths"
import "./RavenHelpers.css"

interface Props {
  book?: HelperBook
  onChange: (c: HelperChange) => void
  motion: boolean
  /** The real help, already open. */
  help?: ReactNode
  onFriends?: () => void
}

const appAddress = () => location.origin + location.pathname

/** A sewn patch for each seat: two seats, a compass, and a blanket round a cup. */
const PATCH: Record<HelperRole, ReactNode> = {
  copilot: <path d="M13 31V18a4 4 0 0 1 8 0v13M27 31V18a4 4 0 0 1 8 0v13M10 31h14M24 31h14M17 31v5M31 31v5" />,
  navigator: (
    <>
      <circle cx="24" cy="24" r="12" />
      <path d="m24 15 3.5 9L24 33l-3.5-9ZM20.5 24h7" />
    </>
  ),
  life: <path d="M14 22h16v7a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6ZM30 24h2a3 3 0 0 1 0 6h-2M19 18c-2-2 2-3 0-6M25 18c-2-2 2-3 0-6" />,
}

function Patch({ role, up }: { role: HelperRole; up: boolean }) {
  return (
    <svg className={`raven-helper__patch raven-helper__patch--${role}${up ? " raven-helper__patch--up" : ""}`} viewBox="0 0 48 48" aria-hidden="true">
      <circle className="raven-helper__cloth" cx="24" cy="24" r="22" />
      <circle className="raven-helper__stitch" cx="24" cy="24" r="19" />
      {PATCH[role]}
    </svg>
  )
}

/** One message at a time. Every answer says what it leads to, and any of them lets the practice carry on. */
function Practice({ moments, onDone, last }: { moments: readonly Moment[]; onDone: () => void; /** Shown with the last message once it's answered. */ last?: ReactNode }) {
  const id = useId()
  const [at, setAt] = useState(0)
  const [did, setDid] = useState<number | null>(null)
  const place = useRef<HTMLParagraphElement>(null)
  const moved = useRef(false)
  // The button that was pressed has gone, so the new message takes the focus.
  useEffect(() => {
    if (moved.current) place.current?.focus()
  }, [at])
  const m = moments[at]
  const end = at === moments.length - 1
  return (
    <div className="raven-practice__screen">
      <p className="raven-panel__giver" ref={place} tabIndex={-1}>
        Message {at + 1} of {moments.length}. Nobody is really there.
      </p>
      <blockquote id={`${id}-m`} className="raven-lesson__note">
        <strong>{m.from}:</strong> {m.text}
      </blockquote>
      <div className="raven-helper__answers" role="group" aria-labelledby={`${id}-m`}>
        {m.answers.map((a, i) => (
          <button key={a.say} type="button" aria-pressed={did === i} onClick={() => setDid(i)}>
            {a.say}
          </button>
        ))}
      </div>
      <div role="status">{did !== null && <p>{m.answers[did].then}</p>}</div>
      {did !== null && (
        <>
          {end && last}
          <button
            type="button"
            onClick={() => {
              if (end) return onDone()
              moved.current = true
              setDid(null)
              setAt(at + 1)
            }}
          >
            {end ? "That’s the practice" : "Next message"}
          </button>
        </>
      )}
    </div>
  )
}

const Danger = ({ help }: { help?: ReactNode }) => (
  <>
    <ul className="raven-join__steps">
      {DANGER.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
    {help}
  </>
)

function Message({ make, label, testId }: { make: (name: string) => string; label: string; testId: string }) {
  const id = useId()
  const [name, setName] = useState("")
  return (
    <div className="raven-copy">
      <label htmlFor={id}>Their name</label>
      <input id={id} type="text" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
      <blockquote className="raven-lesson__note" data-testid={testId}>
        {make(name)}
      </blockquote>
      <CopyWords text={make(name)} label={label} />
    </div>
  )
}

function Seat({ helper: h, book, onChange, motion, help, onFriends }: Props & { helper: Helper }) {
  const first = drillDone(book, "first")
  const [again, setAgain] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const ready = readyFor(book, h.id)
  const stage = !first ? "first" : !ready || again ? "scene" : "guide"
  const was = useRef(stage)
  useEffect(() => {
    if (was.current !== stage) heading.current?.focus()
    was.current = stage
  }, [stage])

  const intro = <Says lines={h.lines} motion={motion} label="What the crew say" />
  if (stage === "first")
    return (
      <>
        {intro}
        <h4 ref={heading} tabIndex={-1}>
          {FIRST.title}
        </h4>
        <p>{FIRST.about}</p>
        <Practice key="first" moments={FIRST.moments} onDone={() => onChange({ do: "done", drill: "first" })} last={<Danger help={help} />} />
      </>
    )
  if (stage === "scene")
    return (
      <>
        {!ready && intro}
        <h4 ref={heading} tabIndex={-1}>
          {h.name} practice
        </h4>
        <p>{h.scene}</p>
        <Practice
          key="scene"
          moments={h.moments}
          onDone={() => {
            setAgain(false)
            onChange({ do: "done", drill: h.id })
          }}
        />
      </>
    )
  const up = isUp(book, h.id)
  return (
    <>
      <h4 ref={heading} tabIndex={-1}>
        Your {h.name} guide
      </h4>
      <Says lines={h.after} motion={motion} label="What the crew say afterwards" />
      <ul className="raven-join__steps">
        {h.guide.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <h4>Whichever way you help</h4>
      <ul className="raven-join__steps">
        {EVERY_HELPER.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <details className="raven-panel__more">
        <summary>If somebody is in danger</summary>
        <Danger help={help} />
      </details>
      <div className="raven-panel__row">
        <button type="button" onClick={() => onChange({ do: "up", role: h.id, on: !up })}>
          {up ? "Take the patch off" : "Wear the patch"}
        </button>
        <button type="button" onClick={() => setAgain(true)}>
          Practise again
        </button>
      </div>
      <p role="status">{up ? "The patch is yours. Nobody else can see it, so tell somebody, and take it off whenever you’ve had enough." : ""}</p>
      {up && (
        <>
          <h4>Offer it to somebody you know</h4>
          <Message make={(name) => offerMessage(h, name, appAddress())} label="Copy the offer" testId="offer" />
        </>
      )}
      <CopyWords text={guideText(h)} label="Copy the guide to keep" />
      {onFriends && (
        <p>
          Once they’re aboard, you can be buddies and send each other notes.{" "}
          <button type="button" onClick={onFriends}>
            Go to Friends
          </button>
        </p>
      )}
    </>
  )
}

function AskForOne() {
  const [want, setWant] = useState<HelperRole | null>(null)
  const h = HELPERS.find((x) => x.id === want)
  return (
    <>
      <p>Ask somebody you already know. It’s a message to copy, and The Raven sends nothing.</p>
      <div className="raven-helper__answers" role="group" aria-label="Who would help most?">
        {HELPERS.map((x) => (
          <button key={x.id} type="button" aria-pressed={want === x.id} onClick={() => setWant(x.id)}>
            <strong>{x.name}</strong> {x.about}
          </button>
        ))}
      </div>
      {h && <Message make={(name) => askMessage(h, name, appAddress())} label="Copy the question" testId="ask" />}
      <p className="raven-panel__giver">A helper is a friend, not a counsellor. They’ll never need your password, your recovery phrase or any money.</p>
    </>
  )
}

export function Helpers(props: Props) {
  const { book, motion } = props
  const [open, setOpen] = useState<HelperRole | null>(null)
  return (
    <section aria-labelledby="raven-helpers" className="raven-panel__card">
      <h3 id="raven-helpers">Helping somebody new</h3>
      <Says lines={HELPER_LINES} motion={motion} label="What the crew say about it" />
      <p>Three ways to look after a friend who’s new here or on Swarm Space. Do one, or all of them. Each has a practice of about four minutes, then a guide to keep.</p>
      {HELPERS.map((h) => {
        const up = isUp(book, h.id)
        return (
          <details key={h.id} className="raven-panel__more raven-lesson raven-helper" open={open === h.id}>
            <summary
              id={`raven-helper-${h.id}`}
              onClick={(e) => {
                e.preventDefault()
                setOpen(open === h.id ? null : h.id)
              }}
            >
              <Patch role={h.id} up={up} />
              <span>
                <strong>{h.name}</strong> <span className="raven-paths__about">{h.about}</span>
                {up && <span className="raven-visually-hidden"> You’re wearing this patch.</span>}
              </span>
            </summary>
            {open === h.id && (
              <div className="raven-lesson__body">
                <Seat {...props} helper={h} />
              </div>
            )}
          </details>
        )
      })}
      <details className="raven-panel__more">
        <summary id="raven-ask-helper">I’d like a helper myself</summary>
        <AskForOne />
      </details>
    </section>
  )
}
