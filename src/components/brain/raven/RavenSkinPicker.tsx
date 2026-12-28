/** The Raven · choosing how the ship looks. In Settings, and from Mood lights at the top of the ship. It changes straight away. */
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { usePrefs } from "../../../lib/raven/prefs"
import { SKINS, type Skin } from "../../../lib/raven/skins"

/** A little of the sky, a beam, the wall and the floor. */
const Swatch = ({ sky, ship }: Skin) => (
  <span className="raven-skins__swatch" aria-hidden="true" style={{ background: `linear-gradient(${sky.roof[0][1]}, ${sky.roof[1][1]} 45%, ${ship.rib} 45% 53%, ${ship.panel} 53% 80%, ${ship.floor} 80%)` }} />
)

export function RavenSkinPicker() {
  const [prefs, setPrefs] = usePrefs()
  return (
    <div className="raven-skins" role="group" aria-labelledby="raven-skins">
      <h4 id="raven-skins">How the ship looks</h4>
      <div className="raven-skins__choices">
        {SKINS.map((s) => (
          <button key={s.id} type="button" aria-pressed={prefs.skin === s.id} onClick={() => setPrefs({ skin: s.id })}>
            <Swatch {...s} />
            <span>
              <strong>{s.name}</strong>
              <span className="raven-panel__giver">{s.about}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * The same choice by mood, one press away on every page (a user's idea, passed
 * on by bobdub, 28 December 2026). It is not the check-in on the Care page: it
 * only changes the colours, and nothing about it is kept with the voyage.
 */
export function MoodLights({ style }: { style?: CSSProperties }) {
  const [prefs, setPrefs] = usePrefs()
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      const at = e.target as Node
      if (!panel.current?.contains(at) && !button.current?.contains(at)) setOpen(false)
    }
    // Capture, because the ship's strip keeps presses to itself.
    document.addEventListener("pointerdown", away, true)
    return () => document.removeEventListener("pointerdown", away, true)
  }, [open])

  const close = () => {
    setOpen(false)
    button.current?.focus({ preventScroll: true })
  }
  // Escape closes this, and doesn't go on to leave the ship.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !open) return
    e.stopPropagation()
    close()
  }

  return (
    <>
      <button ref={button} type="button" style={style} aria-expanded={open} onKeyDown={onKeyDown} onClick={() => setOpen(!open)}>
        Mood lights
      </button>
      {open && (
        <div ref={panel} className="raven-mood" role="group" aria-labelledby="raven-mood" onKeyDown={onKeyDown}>
          <p id="raven-mood">
            <strong>What mood would you like the ship in?</strong>
          </p>
          {SKINS.map((s) => (
            <button key={s.id} type="button" aria-pressed={prefs.skin === s.id} onClick={() => setPrefs({ skin: s.id })}>
              <Swatch {...s} />
              <span>
                <strong>{s.mood}</strong>
                <span className="raven-mood__name">{s.name}</span>
              </span>
            </button>
          ))}
          <p className="raven-mood__note">This only changes the colours. Nothing is written down.</p>
          <button type="button" className="raven-mood__done" onClick={close}>
            Done
          </button>
        </div>
      )}
    </>
  )
}
