/**
 * The Raven · the self-care app's ship: your cabin, with doors to the control
 * room and the galley, and the app's pages beside it. bobdub asked for this
 * interior back on 24 December 2026.
 *
 * Loaded only after someone steps aboard on a device that can draw it. The same
 * pages work without it (see RavenApp).
 */
import { useCallback, useEffect, useRef, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { bobState } from "../../../lib/raven/care"
import { shipPage } from "../../../lib/raven/paths"
import { usePrefs } from "../../../lib/raven/prefs"
import type { ShipLog } from "../../../lib/raven/useShipLog"
import { RavenAboard, RavenCabin, type CabinPick, type RoomId, type WalkDir } from "./RavenCabin"
import { RavenPanel, type Inspect, type Page } from "./RavenPanel"
import { Joystick, LostScene, SceneBoundary, useWalkKeys } from "./RavenWalk"
import { ShipLogNotices } from "./ShipLogNotices"
import { useBoardingFocus } from "./useBoardingFocus"

const TITLES: Record<RoomId, string> = { cabin: "Your cabin", tavern: "The Green Cat & Red Dragon", bridge: "The control room", galley: "The galley" }
/** At this width the pages sit beside the room instead of over its lower half. Matches RavenCabin. */
const WIDE = 900

export default function RavenShip({ log, onLeave, onFail, ashore }: { log: ShipLog; onLeave: () => void; onFail: () => void; ashore: boolean }) {
  const { voyage, dispatch } = log
  const [prefs] = usePrefs()
  const [room, setRoom] = useState<RoomId>("cabin")
  const [page, setPage] = useState<Page>("today")
  const [inspect, setInspect] = useState<(Inspect & { nonce: number }) | null>(null)
  const held = useRef(new Set<WalkDir>())

  const here = useRef<RoomId>("cabin")
  const [crossings, setCrossings] = useState(0)

  const goTo = useCallback((r: RoomId) => {
    held.current.clear()
    // The tavern door is a teleporter, whichever side you step in from.
    if (r === "tavern" || here.current === "tavern") setCrossings((n) => n + 1)
    here.current = r
    setRoom(r)
  }, [])
  const pick = useCallback(
    (p: CabinPick) => {
      if (p.kind === "room") return goTo(p.room)
      if (p.kind === "openChest") return dispatch({ type: "openChest" })
      if (p.kind === "talk") dispatch({ type: "care", change: { do: "talk", crew: p.crew } })
      setInspect({ ...p, nonce: Date.now() + Math.random() })
    },
    [goTo, dispatch],
  )

  // Bob isn't on her towel while she is out.
  const [now, setNow] = useState(() => Date.now())
  const bobOut = !!voyage && bobState(voyage, Math.max(now, Date.now())) === "out"
  useEffect(() => {
    if (!bobOut) return
    const t = setInterval(() => setNow(Date.now()), 15_000)
    return () => clearInterval(t)
  }, [bobOut])

  // Each time the player comes aboard, Bob gets up to say hello.
  const [landing, setLanding] = useState(0)
  useEffect(() => {
    if (!ashore) setLanding((n) => n + 1)
  }, [ashore])

  const title = useBoardingFocus(ashore, log.error === "corrupt")
  const wide = useWide()
  // On a phone the longer pages take the whole screen. The first page always shows the room.
  const covered = !wide && !!voyage?.care?.met && page !== shipPage(voyage)
  const walking = room !== "cabin" && !covered && !ashore
  useWalkKeys(held, walking, true)

  return (
    <div className="raven-ship" hidden={ashore}>
      <h1 ref={title} tabIndex={-1} className="raven-visually-hidden">
        The Raven
      </h1>
      <SceneBoundary onError={onFail}>
        <Canvas frameloop={covered || ashore ? "never" : "always"} camera={{ position: [0, 6, 10], fov: 55 }} aria-hidden="true">
          <LostScene onLost={onFail} />
          {voyage && <RavenCabin voyage={voyage} onPick={pick} motion={prefs.motion} room={room} walk={held} home bobOut={bobOut} landing={landing} />}
        </Canvas>
      </SceneBoundary>
      <RavenAboard title={TITLES[room]} onCabin={room === "cabin" ? undefined : () => goTo("cabin")} onLeave={onLeave} tall={covered}>
        <ShipLogNotices log={log} />
        {voyage && (
          <RavenPanel
            voyage={voyage}
            onAction={dispatch}
            layout="app"
            storage={log.status === "temporary" ? "demo" : "private"}
            onReset={log.reset}
            onRestore={log.replace}
            inspect={inspect}
            room={room}
            onRoom={goTo}
            onPage={setPage}
          />
        )}
      </RavenAboard>
      {crossings > 0 && prefs.motion && <div key={crossings} className="raven-ship__crossing" aria-hidden="true" />}
      {walking && <Joystick held={held} aboard />}
    </div>
  )
}

function useWide(): boolean {
  const [wide, setWide] = useState(() => window.innerWidth >= WIDE)
  useEffect(() => {
    const on = () => setWide(window.innerWidth >= WIDE)
    window.addEventListener("resize", on)
    return () => window.removeEventListener("resize", on)
  }, [])
  return wide
}
