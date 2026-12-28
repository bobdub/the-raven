/**
 * The Raven · the self-care app, at "/".
 *
 * bobdub's own version: you arrive at the ship, step through the portal into
 * your own cabin, and look after yourself from there. No tokens, and no other
 * players in it: friends' parcels come in by link (friends.ts). It uses the same private save and rules as the ship log at /raven,
 * so stars carry over.
 *
 * The ship is 3D where the device can draw it. Where it can't, fails, or the
 * player switches it off, the same pages open on their own.
 */
import { lazy, Suspense, useEffect, useState } from "react"
import { RavenArrival } from "../components/brain/raven/RavenArrival"
import { RavenPanel, RealHelp } from "../components/brain/raven/RavenPanel"
import { useWaitingParcel } from "../components/brain/raven/RavenFriends"
import { MoodLights } from "../components/brain/raven/RavenSkinPicker"
import { SceneBoundary } from "../components/brain/raven/RavenWalk"
import { ShipLogNotices } from "../components/brain/raven/ShipLogNotices"
import { catchParcel } from "../lib/raven/friends"
import { isAdult } from "../lib/raven/paths"
import { usePrefs } from "../lib/raven/prefs"
import { useBoardingFocus } from "../components/brain/raven/useBoardingFocus"
import { useShipLog, type ShipLog } from "../lib/raven/useShipLog"
import { webglAvailable } from "../lib/raven/webgl"

const loadShip = () => import("../components/brain/raven/RavenShip")
const RavenShip = lazy(loadShip)

/** Remembered until the tab closes, so a reload doesn't ask someone to board twice. */
const ABOARD = "raven.aboard"
const readAboard = () => {
  try {
    return sessionStorage.getItem(ABOARD) === "yes"
  } catch {
    return false
  }
}

export default function RavenApp() {
  const log = useShipLog()
  const [prefs] = usePrefs()
  const [gl] = useState(webglAvailable)
  const [crashed, setCrashed] = useState(false)
  const [aboard, setAboard] = useState(() => readAboard() && isAdult())
  const [boarded, setBoarded] = useState(aboard)
  const ship = gl && !crashed && prefs.ship !== false

  // A friend's link can open the app, or arrive in a tab where it's already open.
  useState(catchParcel)
  const parcel = useWaitingParcel()
  useEffect(() => {
    window.addEventListener("hashchange", catchParcel)
    return () => window.removeEventListener("hashchange", catchParcel)
  }, [])

  // Fetch the ship while the player looks at the outside of it.
  useEffect(() => {
    if (ship) loadShip().catch(() => {})
  }, [ship])

  const go = (on: boolean) => {
    try {
      if (on) sessionStorage.setItem(ABOARD, "yes")
      else sessionStorage.removeItem(ABOARD)
    } catch {
      // Storage refused: arriving again after a reload is fine.
    }
    if (on) setBoarded(true)
    setAboard(on)
    window.scrollTo(0, 0)
  }
  const leave = () => go(false)
  const pages = <Pages log={log} onLeave={leave} ashore={!aboard} crashed={crashed} />

  return (
    <>
      {!aboard && (
        <RavenArrival onAboard={() => go(true)} meadow={ship} back={boarded}>
          {parcel && <p role="status">Something from a friend is waiting for you aboard.</p>}
          <div className="raven-panel raven-arrival__help">
            <RealHelp />
          </div>
        </RavenArrival>
      )}
      {/* Kept in place while outside, so a half-written page is still there on the way back in. */}
      {boarded &&
        (ship ? (
          <SceneBoundary onError={() => setCrashed(true)}>
            <Suspense fallback={aboard ? <p className="raven-arrival__loading">Opening your cabin…</p> : null}>
              <RavenShip log={log} onLeave={leave} onFail={() => setCrashed(true)} ashore={!aboard} />
            </Suspense>
          </SceneBoundary>
        ) : (
          pages
        ))}
    </>
  )
}

/** The app without the 3D ship. */
function Pages({ log, onLeave, ashore, crashed }: { log: ShipLog; onLeave: () => void; ashore: boolean; crashed: boolean }) {
  const title = useBoardingFocus(ashore, log.error === "corrupt")
  return (
    <main hidden={ashore} className="raven-app">
      <div className="raven-app__head">
        <h1 ref={title} tabIndex={-1}>
          The Raven
        </h1>
        <div className="raven-app__ways">
          <MoodLights />
          <button type="button" onClick={onLeave}>
            Leave the ship
          </button>
        </div>
        {crashed && <p role="alert">The 3D ship stopped working on this device. Everything is here without it, with the same stars.</p>}
        <ShipLogNotices log={log} />
      </div>
      {log.voyage && <RavenPanel voyage={log.voyage} onAction={log.dispatch} layout="app" storage={log.status === "temporary" ? "demo" : "private"} onReset={log.reset} onRestore={log.replace} />}
    </main>
  )
}
