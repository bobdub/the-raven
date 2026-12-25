/**
 * The Raven · Join the crew: a practice visit. The five steps of a first visit
 * to Swarm Space, with Captain Otto as the friend and nobody really there.
 * The words are in visitLines.ts.
 *
 * Nothing connects or is sent, and the name and message are never saved. Every
 * wrong button says what the real one does, and nothing is counted.
 */
import { useEffect, useId, useRef, useState } from "react"
import { OPENERS, PRACTISED, REPLY, STOPS, type Stop } from "../../../lib/raven/visitLines"
import { Says } from "./RavenPaths"

const STEP: Record<Stop, number> = { link: 1, wait: 1, in: 2, menu: 3, chat: 3, peers: 3, hello: 4, leave: 5, done: 5 }

export function PracticeVisit({ practised, onPractised, onHail, motion }: { practised: boolean; onPractised: () => void; onHail: () => void; motion: boolean }) {
  const id = useId()
  const [at, setAt] = useState<Stop>("link")
  const [aside, setAside] = useState("")
  const [draft, setDraft] = useState("")
  const [name, setName] = useState("")
  const [message, setMessage] = useState("")
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)

  // The button that was pressed has gone, so the new step's heading takes the focus.
  useEffect(() => {
    if (moved.current) heading.current?.focus()
  }, [at])
  const go = (to: Stop) => {
    moved.current = true
    setAside("")
    setAt(to)
  }
  const again = () => {
    setDraft("")
    setName("")
    setMessage("")
    go("link")
  }
  const finish = () => {
    onPractised()
    go("done")
  }

  if (at === "done")
    return (
      <div className="raven-practice">
        <h4 ref={heading} tabIndex={-1}>
          That’s the whole visit
        </h4>
        <Says lines={PRACTISED} motion={motion} label="What the crew say" />
        <p>The real one has the same five steps. The only difference is that somebody you know is at the other end.</p>
        <div className="raven-panel__row">
          <button type="button" onClick={onHail}>
            Write to my friend
          </button>
          <button type="button" onClick={again}>
            Practise again
          </button>
        </div>
      </div>
    )

  const stop = STOPS[at]
  return (
    <div className="raven-practice">
      <p className="raven-panel__giver">
        Practice, step {STEP[at]} of 5. Nothing here is connected, and what you type isn’t kept.{practised && at === "link" ? " You’ve done this one before." : ""}
      </p>
      {at === "link" && stop.lines && <Says lines={stop.lines} motion={motion} label="What the crew say" />}
      <div className="raven-practice__screen">
        <h4 ref={heading} tabIndex={-1}>
          {stop.title}
        </h4>
        <p>{stop.about}</p>
        {at === "link" && (
          <button type="button" onClick={() => go("wait")}>
            Open the practice link
          </button>
        )}
        {at === "wait" && (
          <button type="button" onClick={() => go("in")}>
            Wait for him
          </button>
        )}
        {at === "in" && (
          <form
            className="raven-copy"
            onSubmit={(e) => {
              e.preventDefault()
              const next = draft.trim()
              setName(next)
              setAside(next ? `Saved. Captain Otto sees you as ${next}.` : "The box is empty. Without a name you’d show up as Guest, and that’s allowed too.")
            }}
          >
            <label htmlFor={`${id}-name`}>Your display name</label>
            <input id={`${id}-name`} type="text" maxLength={32} value={draft} onChange={(e) => setDraft(e.target.value)} autoComplete="off" />
            <button type="submit">Save</button>
          </form>
        )}
        {at === "hello" && (
          <form
            className="raven-copy"
            onSubmit={(e) => {
              e.preventDefault()
              if (!message.trim()) return setAside("The box is empty. Any few words will do.")
              go("leave")
            }}
          >
            <div className="raven-panel__row" role="group" aria-label="Words to borrow">
              {OPENERS.map((o) => (
                <button key={o} type="button" onClick={() => setMessage(o)}>
                  {o}
                </button>
              ))}
            </div>
            <label htmlFor={`${id}-message`}>Message Captain Otto</label>
            <input id={`${id}-message`} type="text" maxLength={200} value={message} onChange={(e) => setMessage(e.target.value)} autoComplete="off" />
            <button type="submit">Send</button>
          </form>
        )}
        {at === "leave" && (
          <>
            <blockquote className="raven-lesson__note">
              <strong>{name || "Guest"}:</strong> {message}
            </blockquote>
            <blockquote className="raven-lesson__note">
              <strong>Captain Otto:</strong> {REPLY}
            </blockquote>
          </>
        )}
        <div className="raven-panel__row">
          {at === "in" && (
            <button type="button" onClick={() => go("menu")}>
              Open the menu
            </button>
          )}
          {at === "peers" && (
            <button type="button" onClick={() => go("hello")}>
              Captain Otto
            </button>
          )}
          {stop.asides?.map((a) => (
            <button key={a.label} type="button" onClick={() => setAside(a.happens)}>
              {a.label}
            </button>
          ))}
          {at === "menu" && (
            <button type="button" onClick={() => go("chat")}>
              Chat
            </button>
          )}
          {at === "chat" && (
            <button type="button" onClick={() => go("peers")}>
              Peers
            </button>
          )}
          {at === "leave" && (
            <button type="button" onClick={finish}>
              Close the page
            </button>
          )}
        </div>
        <p role="status">{aside}</p>
      </div>
      {at === "leave" && stop.lines && <Says lines={stop.lines} motion={motion} label="What the crew say" />}
    </div>
  )
}
