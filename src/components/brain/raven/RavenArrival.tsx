/**
 * The Raven · arriving. The ship in front of you, then the golden portal, then
 * your own cabin. Where the device can draw it, you arrive in the meadow and can
 * walk up to the beacon under the ship. Otherwise it is a picture. Either way one
 * press goes aboard, and the portal can be skipped. With motion off it opens
 * straight into the cabin.
 *
 * The Raven is for adults (bobdub, 24 December 2026), so the first press on a
 * device also says the player is 18 or over. No date of birth is asked for.
 */
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react"
import { SHIP_VIEW } from "../../../lib/raven/portraits"
import { confirmAdult, isAdult } from "../../../lib/raven/paths"
import { usePrefs } from "../../../lib/raven/prefs"
import { SCENE_ART } from "../../../lib/raven/scenes"
import type { WalkDir } from "./RavenCabin"
import { usePrefersReducedMotion } from "./CrewPortrait"
import { Joystick, SceneBoundary, useWalkKeys } from "./RavenWalk"
import "./RavenPanel.css"

const RavenMeadow = lazy(() => import("./RavenMeadow"))

export const PORTAL_MS = 2200

export function RavenArrival({ onAboard, meadow = false, back = false, children }: { onAboard: () => void; /** Arrive in the 3D meadow. */ meadow?: boolean; /** The player has just left the ship. */ back?: boolean; children?: ReactNode }) {
  const [prefs] = usePrefs()
  const reduced = usePrefersReducedMotion()
  const [portal, setPortal] = useState(false)
  const [failed, setFailed] = useState(false)
  const held = useRef(new Set<WalkDir>())
  const walk = meadow && !failed && !portal
  useWalkKeys(held, walk, true)
  const moves = prefs.motion && !reduced
  const [adult, setAdult] = useState(isAdult)
  const [young, setYoung] = useState(false)
  const ask = useRef<HTMLButtonElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (back) title.current?.focus({ preventScroll: true })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const goAboard = () => (moves ? setPortal(true) : onAboard())
  /** The beacon in the meadow boards too, so it stops at the same question. */
  const board = () => (isAdult() ? goAboard() : ask.current?.focus())
  const confirm = () => {
    confirmAdult()
    setAdult(true)
    goAboard()
  }
  const done = useRef(onAboard)
  done.current = onAboard
  useEffect(() => {
    if (!portal) return
    const t = setTimeout(() => done.current(), PORTAL_MS)
    return () => clearTimeout(t)
  }, [portal])

  if (portal)
    return (
      <main className="raven-arrival raven-arrival--portal">
        <video className="raven-arrival__art" src={SHIP_VIEW.video} poster={SHIP_VIEW.still} autoPlay muted loop playsInline aria-hidden="true" />
        <div className="raven-arrival__words">
          <p role="status">Stepping through…</p>
          <button type="button" autoFocus onClick={onAboard}>
            Go straight in
          </button>
        </div>
      </main>
    )
  const picture = <img className="raven-arrival__art" src={SCENE_ART.boarding.src} alt={SCENE_ART.boarding.alt} />
  return (
    <main className={`raven-arrival${walk ? " raven-arrival--meadow" : ""}`}>
      {walk ? (
        <div className="raven-arrival__view" role="group" aria-label="A meadow at dusk. The Raven, a ship shaped like a raven, hovers over a dock with a beam of light down to a beacon. Bob the Green Cat is with you.">
          <SceneBoundary onError={() => setFailed(true)}>
            <Suspense fallback={null}>
              <RavenMeadow onBoard={board} held={held} motion={moves} />
            </Suspense>
          </SceneBoundary>
          <Joystick held={held} className="raven-arrival__pad" />
        </div>
      ) : (
        picture
      )}
      <div className="raven-arrival__words">
        <h1 ref={title} tabIndex={-1}>
          The Raven
        </h1>
        <p>{walk ? "The ship that carries us. Walk to her beam, or step straight aboard." : "The ship that carries us. Your cabin is ready."}</p>
        {adult ? (
          <button type="button" className="raven-arrival__board" onClick={board}>
            Step aboard
          </button>
        ) : young ? (
          <div className="raven-arrival__adult">
            <p id="raven-young">The Raven is only for adults, so this is as far as she goes for now. If you came for some help, there are real people under “Talk to a real person”.</p>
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
        ) : (
          <div className="raven-arrival__adult">
            <p id="raven-adult">The Raven is for adults. She’ll ask this once and won’t ask your birthday.</p>
            <button ref={ask} type="button" className="raven-arrival__board" aria-describedby="raven-adult" onClick={confirm}>
              I’m 18 or over. Step aboard
            </button>
            <button type="button" onClick={() => setYoung(true)}>
              I’m under 18
            </button>
          </div>
        )}
        {children}
      </div>
    </main>
  )
}
