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
import { isAdult } from "../../../lib/raven/paths"
import { usePrefs } from "../../../lib/raven/prefs"
import { skinFor } from "../../../lib/raven/skins"
import { arrivalArt } from "../../../lib/raven/scenes"
import type { WalkDir } from "./RavenCabin"
import { AdultQuestion } from "./AdultGate"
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
  const ask = useRef<HTMLButtonElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (back) title.current?.focus({ preventScroll: true })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const goAboard = () => (moves ? setPortal(true) : onAboard())
  /** The beacon in the meadow boards too, so it stops at the same question. */
  const board = () => (isAdult() ? goAboard() : ask.current?.focus())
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
  const art = arrivalArt(skinFor(prefs.skin))
  const picture = <img className="raven-arrival__art" src={art.src} alt={art.alt} />
  return (
    <main className={`raven-arrival${walk ? " raven-arrival--meadow" : ""}`}>
      {walk ? (
        <div className="raven-arrival__view" role="group" aria-label={`A meadow ${skinFor(prefs.skin).meadow.words}. The Raven, a ship shaped like a raven, hovers over a dock with a beam of light down to a beacon. Bob the Green Cat is with you.`}>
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
        <p className="raven-arrival__about">
          A free app for getting through the day, one small thing at a time, with the crew of <cite>Dude, Where’s My Wallet?</cite> for company.
        </p>
        <p>{walk ? "The ship that carries us. Walk to her beam, or step straight aboard." : "The ship that carries us. Your cabin is ready."}</p>
        {adult ? (
          <button type="button" className="raven-arrival__board" onClick={board}>
            Step aboard
          </button>
        ) : (
          <AdultQuestion
            yes="I’m 18 or over. Step aboard"
            ask={ask}
            onYes={() => {
              setAdult(true)
              goAboard()
            }}
          />
        )}
        {children}
      </div>
    </main>
  )
}
