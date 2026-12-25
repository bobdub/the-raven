/** The Raven · Dude, Where's My Wallet?: a Creator Token of your own. Nothing is minted; the name is kept in the save and the rest is forgotten. */
import { useId, useState, type FormEvent } from "react"
import { HOW_MANY, NAME_MAX, PAIRS, PICTURES, PROMISES, SUPPLY, isToken, ticker, tidySymbol, type PictureId } from "../../../lib/raven/walletLessons"
import { Says } from "./RavenPaths"
import { Named, useFinish, type DoProps } from "./RavenWalletParts"

const n = (x: number) => x.toLocaleString("en-NZ")

/** Storyella: choose a name, and see how many there are and how many people want one. */
export function NameIt(props: DoProps) {
  const id = useId()
  const token = props.book.token
  const [name, setName] = useState("")
  const [symbol, setSymbol] = useState("")
  const [picture, setPicture] = useState<PictureId | null>(null)
  const [naming, setNaming] = useState(!token)
  const done = useFinish(props, "name")
  const next = { name: name.trim(), symbol, ...(picture && { picture }) }
  const make = (e: FormEvent) => {
    e.preventDefault()
    if (!isToken(next)) return
    done.finish({ do: "token", token: next })
    setNaming(false)
  }
  if (naming || !token)
    return (
      <form className="raven-copy" onSubmit={make}>
        <label htmlFor={`${id}-name`}>Its name</label>
        <input id={`${id}-name`} type="text" maxLength={NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        <label htmlFor={`${id}-symbol`}>Three to five letters for short</label>
        <input id={`${id}-symbol`} type="text" value={symbol} onChange={(e) => setSymbol(tidySymbol(e.target.value))} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
        <p>Swap a letter for a picture, if you like.</p>
        <div className="raven-panel__row" role="group" aria-label="A picture for one letter">
          {PICTURES.map((p) => (
            <button key={p.id} type="button" aria-label={p.name} aria-pressed={picture === p.id} onClick={() => setPicture(picture === p.id ? null : p.id)}>
              {p.picture}
            </button>
          ))}
        </div>
        {picture && symbol.length > 1 && <p role="status">It will look like this: {ticker(next)}</p>}
        <button type="submit" disabled={!isToken(next)}>
          Make it
        </button>
      </form>
    )
  return (
    <>
      <div role="status">
        <div className="raven-lesson__wallet">
          <strong>
            {token.name} ({ticker(token)})
          </strong>
          <span>There can ever be {n(SUPPLY.most)}</span>
          <span>Out so far {n(SUPPLY.open)}</span>
          <span>In your wallet {SUPPLY.yours}</span>
          <span>People asking for one 0</span>
        </div>
        {done.won}
      </div>
      <Named id="name">
        <button
          type="button"
          onClick={() => {
            setName("")
            setSymbol("")
            setPicture(null)
            done.settle()
            setNaming(true)
          }}
        >
          Give it another name
        </button>
      </Named>
      <p className="raven-panel__giver">It’s only in here. Nothing has been launched anywhere. Swarm Space takes letters only, so a picture in the name means practice.</p>
    </>
  )
}

/** Dan: two images, and the player makes the third. */
export function Effort(props: DoProps) {
  const id = useId()
  const [at, setAt] = useState(0)
  const [text, setText] = useState("")
  const [wall, setWall] = useState<string[]>([])
  const [hung, setHung] = useState(false)
  const done = useFinish(props, "effort")
  const [one, two] = PAIRS[at % PAIRS.length]
  const token = props.book.token ? ticker(props.book.token) : "Your token"
  const hang = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setWall([...wall, text.trim()])
    setText("")
    setHung(true)
    done.finish()
  }
  return (
    <div className="raven-copy">
      {wall.length > 0 && (
        <>
          <p>On the tavern wall:</p>
          <ul className="raven-join__steps" aria-label="On the tavern wall">
            {wall.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </>
      )}
      {hung ? (
        <>
          <div role="status">
            <p>
              {token}: a few more have opened up{wall.length > 1 ? ", again" : ""}. Nobody bought them. You made something.
            </p>
            {done.won}
          </div>
          <Named id="effort">
            <button
              type="button"
              onClick={() => {
                setAt(at + 1)
                setHung(false)
                done.settle()
              }}
            >
              Two more, please
            </button>
          </Named>
        </>
      ) : (
        <form onSubmit={hang}>
          <blockquote className="raven-lesson__note">
            {one}
            <br />
            {two}
          </blockquote>
          <label htmlFor={`${id}-third`}>What turns up?</label>
          <input id={`${id}-third`} type="text" maxLength={120} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
          <button type="submit" disabled={!text.trim()}>
            Hang it on the wall
          </button>
          <p className="raven-panel__giver">It comes down when you leave. Nothing you write here is kept or sent.</p>
        </form>
      )}
    </div>
  )
}

/** Lord Edworthy: promise something, hand out tokens, and then somebody turns up with one. */
export function KeepPromise(props: DoProps) {
  const id = useId()
  const [what, setWhat] = useState<(typeof PROMISES)[number] | null>(null)
  const [out, setOut] = useState<number | null>(null)
  const [kept, setKept] = useState(0)
  const [text, setText] = useState("")
  const done = useFinish(props, "promise")
  if (!what)
    return (
      <div className="raven-panel__row" role="group" aria-label="One token gets you">
        {PROMISES.map((p) => (
          <button key={p.id} type="button" onClick={() => setWhat(p)}>
            {p.label}
          </button>
        ))}
      </div>
    )
  if (out === null)
    return (
      <>
        <p>One token gets you: {what.label.toLowerCase()}. How many shall he hand out?</p>
        <div className="raven-panel__row" role="group" aria-label="How many to hand out">
          {HOW_MANY.map((h) => (
            <button key={h} type="button" onClick={() => setOut(h)}>
              {h}
            </button>
          ))}
        </div>
      </>
    )
  const waiting = out - kept
  const give = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    setText("")
    setKept(kept + 1)
    done.finish()
  }
  return (
    <div className="raven-copy">
      {kept === 0 && <Says lines={[{ speaker: "Lord Edworthy", text: `I have brought a token. ${what.ask}` }]} motion={props.motion} label="What Lord Edworthy says" />}
      <div role="status">
        {kept > 0 && (
          <p>
            Handed over, and the token is back with you. {waiting === 0 ? "Nobody else is waiting." : `${waiting} more ${waiting === 1 ? "person is" : "people are"} at the door, each with a token.`}
          </p>
        )}
        {done.won}
      </div>
      {waiting > 0 && (
        <form onSubmit={give}>
          <label htmlFor={`${id}-it`}>{what.label}</label>
          <textarea id={`${id}-it`} rows={2} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
          <button type="submit" disabled={!text.trim()}>
            Hand it over
          </button>
        </form>
      )}
      {kept > 0 && (
        <Named id="promise">
          <button
            type="button"
            onClick={() => {
              setWhat(null)
              setOut(null)
              setKept(0)
              setText("")
              done.settle()
            }}
          >
            Promise something else
          </button>
        </Named>
      )}
    </div>
  )
}
