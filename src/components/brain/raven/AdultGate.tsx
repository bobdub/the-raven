/**
 * The Raven · the adults-only question, and the page that asks it before the
 * earlier game (/raven and dock.html).
 *
 * The Raven is for adults (bobdub, 24 December 2026), everywhere she opens. It
 * is asked once in each browser and takes the person's word. No date of birth
 * is asked for or kept, and a save is never touched.
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { confirmAdult, isAdult } from "../../../lib/raven/paths"
import { usePrefs } from "../../../lib/raven/prefs"
import { arrivalArt } from "../../../lib/raven/scenes"
import { skinFor } from "../../../lib/raven/skins"
import { RealHelp } from "./RavenPanel"
import "./RavenPanel.css"

/** `ask` is the button that says yes, for anything that needs to send the player to the question. */
export function AdultQuestion({ yes, onYes, ask }: { yes: string; onYes: () => void; ask: RefObject<HTMLButtonElement> }) {
  const [young, setYoung] = useState(false)
  if (young)
    return (
      <div className="raven-arrival__adult">
        <p id="raven-young">The Raven is only for adults, so this is as far as she goes for now.</p>
        <button
          type="button"
          autoFocus
          aria-describedby="raven-young"
          onClick={() => {
            setYoung(false)
            requestAnimationFrame(() => ask.current?.focus())
          }}
        >
          Back
        </button>
      </div>
    )
  return (
    <div className="raven-arrival__adult">
      <p id="raven-adult">The Raven is for adults. She’ll ask this once and won’t ask your birthday.</p>
      <button
        ref={ask}
        type="button"
        className="raven-arrival__board"
        aria-describedby="raven-adult"
        onClick={() => {
          confirmAdult()
          onYes()
        }}
      >
        {yes}
      </button>
      <button type="button" onClick={() => setYoung(true)}>
        I’m under 18
      </button>
    </div>
  )
}

/** Nothing inside is drawn, and no save is opened, until the question is answered. */
export function AdultGate({ children }: { children: ReactNode }) {
  const art = arrivalArt(skinFor(usePrefs()[0].skin))
  const [adult, setAdult] = useState(isAdult)
  const [answered, setAnswered] = useState(false)
  const ask = useRef<HTMLButtonElement>(null)
  const inside = useRef<HTMLDivElement>(null)
  // The button just pressed has gone, so a keyboard or screen reader carries on from the page itself.
  useEffect(() => {
    if (answered) inside.current?.focus({ preventScroll: true })
  }, [answered])
  if (adult)
    return (
      <div ref={inside} tabIndex={-1} role="group" aria-label="The Raven" style={{ outline: "none" }}>
        {children}
      </div>
    )
  return (
    <main className="raven-arrival">
      <img className="raven-arrival__art" src={art.src} alt={art.alt} />
      <div className="raven-arrival__words">
        <h1>The Raven</h1>
        <AdultQuestion
          yes="I’m 18 or over. Carry on"
          ask={ask}
          onYes={() => {
            setAdult(true)
            setAnswered(true)
          }}
        />
        <div className="raven-panel raven-arrival__help">
          <RealHelp />
        </div>
      </div>
    </main>
  )
}
