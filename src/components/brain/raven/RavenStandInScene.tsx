/**
 * Stand-in for the Brain village (Voyage 1, task 4).
 *
 * This repo has no BrainUniverseScene, so this small scene plays its part for
 * the first playtest. Everything Raven-specific sits between the
 * `RAVEN:` comments; to move into swarm-space, copy those blocks into
 * BrainUniverseScene.tsx and feed them the real player, boat, build, room and
 * call state instead of the toggles here. Nothing else in this file ports.
 */
import { Component, useCallback, useEffect, useReducer, useRef, useState, type CSSProperties, type MutableRefObject, type ReactNode } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Vector3, type Mesh } from "three"
import { RavenDock } from "./RavenDock"
import { RavenAboard, RavenCabin, type CabinPick, type RoomId } from "./RavenCabin"
import { RavenPanel } from "./RavenPanel"
import { INITIAL_BOARDING, boardingReducer, type Anchor, type BoardingContext } from "../../../lib/raven/boarding"
import { ravenEnabled } from "../../../lib/raven/feature"
import { usePrefs } from "../../../lib/raven/prefs"
import { statusMessage, useShipLog } from "../../../lib/raven/useShipLog"

/** True when this browser can create a WebGL context at all. Checked once, before the Canvas mounts. */
export function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas")
    return !!(c.getContext("webgl2") || c.getContext("webgl"))
  } catch {
    return false
  }
}

const DOCK: Anchor = [6, -4]
const SPEED = 4
type Dir = "up" | "down" | "left" | "right"
const KEY_DIRS: Record<string, Dir> = {
  w: "up", arrowup: "up", s: "down", arrowdown: "down", a: "left", arrowleft: "left", d: "right", arrowright: "right",
}

export function RavenStandInScene() {
  const [gl] = useState(webglAvailable)
  const [crashed, setCrashed] = useState(false)
  if (!gl || crashed) return <NoWebGL crashed={crashed} />
  return (
    <SceneBoundary onError={() => setCrashed(true)}>
      <Village3D />
    </SceneBoundary>
  )
}

/**
 * WebGL is unavailable or the scene failed: the whole voyage stays playable in
 * the ship log, with the same save, clues and choices.
 */
function NoWebGL({ crashed }: { crashed: boolean }) {
  const log = useShipLog()
  const message = statusMessage(log)
  return (
    <main style={{ position: "fixed", inset: 0, overflow: "auto", background: "#120e0b", color: "#f6ecd9", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: "42rem", margin: "0 auto", padding: "1rem 1rem 0" }}>
        <h1 style={{ margin: 0, color: "#e9a94c" }}>The Raven</h1>
        <p role="alert">
          {crashed ? "The 3D ship stopped working on this device." : "The 3D ship can’t start on this device (no WebGL)."} The whole voyage is here in the ship
          log, with the same stars and choices.
        </p>
        {message && <p role="status">{message}</p>}
      </div>
      {log.voyage && <RavenPanel voyage={log.voyage} onAction={log.dispatch} storage={log.status === "temporary" ? "demo" : "private"} onReset={log.reset} crewmates={log.crewmates} company={log.company} />}
    </main>
  )
}

/** The bar title in each room. The cabin keeps “Aboard The Raven”. */
const ROOM_TITLES: Record<RoomId, string | undefined> = {
  cabin: undefined,
  tavern: "The Green Cat & Red Dragon",
  bridge: "The Raven · control room",
  galley: "The Raven · galley",
}

function Village3D() {
  const log = useShipLog()
  const voyage = log.voyage
  const dispatch = log.dispatch
  const [prefs] = usePrefs()
  const enabled = useState(() => ravenEnabled())[0]
  const [inspect, setInspect] = useState<(Exclude<CabinPick, { kind: "room" } | { kind: "openChest" }> & { nonce: number }) | null>(null)
  // RAVEN: which room of the private layer is showing. The tavern stands in for the Swarm Space venue.
  const [room, setRoom] = useState<RoomId>("cabin")
  const goTo = useCallback((r: RoomId) => {
    held.current.clear()
    setRoom(r)
  }, [])
  const pick = useCallback(
    (p: CabinPick) => {
      if (p.kind === "room") goTo(p.room)
      else if (p.kind === "openChest") dispatch({ type: "openChest" })
      else setInspect({ ...p, nonce: Date.now() + Math.random() })
    },
    [goTo, dispatch],
  )

  // Stand-ins for the real Brain state.
  const [night, setNight] = useState(false)
  const [onBoat, setOnBoat] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [inRoom, setInRoom] = useState(false)
  const [chatFocus, setChatFocus] = useState(false)
  const [muted, setMuted] = useState(false)
  const [atDock, setAtDock] = useState(false)
  const [worldClicks, setWorldClicks] = useState(0)

  const player = useRef(new Vector3(0, 0, 2))
  const held = useRef(new Set<Dir>())

  // RAVEN: local boarding session; never sent to peers.
  const [boarding, send] = useReducer(boardingReducer, INITIAL_BOARDING)
  const status: Omit<BoardingContext, "atDock"> = { lobby: !inRoom, onBoat, placing, chatFocus }
  const board = useCallback(() => {
    held.current.clear() // no stuck joystick or key after boarding
    send({ type: "board", context: { ...status, atDock } })
  }, [inRoom, onBoat, placing, chatFocus, atDock]) // eslint-disable-line react-hooks/exhaustive-deps
  const leave = useCallback(() => {
    held.current.clear()
    setRoom("cabin")
    send({ type: "leave" })
  }, [])
  // Walking aboard: in every room but the cabin (the tavern, the control room, the galley).
  const walking = boarding.aboard && room !== "cabin"
  // Leaving a room or stepping onto a boat cannot happen aboard, but if the
  // host forces it (e.g. a room invite), close the cabin.
  useEffect(() => {
    if (inRoom) leave()
  }, [inRoom, leave])
  // RAVEN: end

  // Movement input, ignored while typing, and aboard except in a room you can walk around.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
      // Arrow keys inside the ship log keep scrolling it; WASD walks from anywhere.
      if (e.key.startsWith("Arrow") && t?.closest?.("[data-raven-log]")) return
      const d = KEY_DIRS[e.key.toLowerCase()]
      if (d && (!boarding.aboard || walking)) {
        held.current.add(d)
        if (walking) e.preventDefault()
      }
    }
    const up = (e: KeyboardEvent) => {
      const d = KEY_DIRS[e.key.toLowerCase()]
      if (d) held.current.delete(d)
    }
    const clear = () => held.current.clear()
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    window.addEventListener("blur", clear)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
      window.removeEventListener("blur", clear)
    }
  }, [boarding.aboard, walking])

  return (
    <div style={{ position: "fixed", inset: 0, background: night ? "#07051a" : "#9ec9f0" }}>
      <Canvas shadows="percentage" camera={{ position: [0, 6, 10], fov: 55 }} onPointerDown={() => !boarding.aboard && setWorldClicks((n) => n + 1)}>
        <Village night={night} />
        <Player position={player} held={held} frozen={boarding.aboard} onBoat={onBoat} />
        {/* RAVEN: lobby-only dock and private cabin layer */}
        {enabled && (
          <RavenDock onBoard={board} anchor={DOCK} player={player} status={status} onRangeChange={setAtDock} active={!boarding.aboard} reducedMotion={!prefs.motion} />
        )}
        {boarding.aboard && voyage && (
          <CabinBoundary onError={leave}>
            <RavenCabin voyage={voyage} onPick={pick} motion={prefs.motion} room={room} walk={held} />
          </CabinBoundary>
        )}
        {/* RAVEN: end */}
      </Canvas>

      {!boarding.aboard && (
        <>
          <div style={hudStyle}>
            <strong>Stand-in village</strong>
            <Toggle label="Night" on={night} set={setNight} />
            <Toggle label="On a boat" on={onBoat} set={setOnBoat} />
            <Toggle label="Placing a build" on={placing} set={setPlacing} />
            <Toggle label="In a project room" on={inRoom} set={setInRoom} />
            <input
              aria-label="Chat"
              placeholder="Chat (focus blocks boarding)"
              style={inputStyle}
              onFocus={() => setChatFocus(true)}
              onBlur={() => setChatFocus(false)}
            />
            <span style={{ color: "#b3a9cf" }}>
              Call: simulated, {muted ? "muted" : "live"} · world clicks {worldClicks} · boarded {boarding.boardings}×
            </span>
            {enabled && !atDock && (
              <button type="button" style={toggleStyle} onClick={() => player.current.set(DOCK[0] - 1.2, 0, DOCK[1] + 1.2)}>
                Walk to The Raven’s dock
              </button>
            )}
            {boarding.refused && <span role="alert">{boarding.refused}</span>}
          </div>
          <Joystick held={held} />
        </>
      )}

      {/* RAVEN: HTML layer while aboard */}
      {boarding.aboard && (
        <RavenAboard
          title={ROOM_TITLES[room]}
          onCabin={walking ? () => goTo("cabin") : undefined}
          onLeave={leave}
          call={{ label: "In call with 2 crew (simulated)", muted, onToggleMute: () => setMuted((m) => !m) }}
        >
          {statusMessage(log) && <p role="status">{statusMessage(log)}</p>}
          {voyage && (
            <RavenPanel
              voyage={voyage}
              onAction={dispatch}
              layout="aboard"
              storage={log.status === "temporary" ? "demo" : "private"}
              onReset={log.reset}
              inspect={inspect}
              room={room}
              onRoom={goTo}
              crewmates={log.crewmates}
              company={log.company}
            />
          )}
        </RavenAboard>
      )}
      {walking && <Joystick held={held} aboard />}
      {/* RAVEN: end */}
    </div>
  )
}

/** Swaps to the ship log if the whole 3D scene throws (for example, a lost WebGL context on start). */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** Leaves the ship if the cabin throws, so the player is never stuck aboard. */
class CabinBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function Village({ night }: { night: boolean }) {
  return (
    <>
      <color attach="background" args={[night ? "#07051a" : "#9ec9f0"]} />
      <ambientLight intensity={night ? 0.15 : 0.6} color={night ? "#6a62a0" : "#ffffff"} />
      <directionalLight position={[8, 12, 6]} intensity={night ? 0.15 : 1.6} castShadow />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color={night ? "#1f3324" : "#6fa35a"} />
      </mesh>
      {/* Water beyond the dock */}
      <mesh rotation-x={-Math.PI / 2} position={[10, 0.02, -6]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color={night ? "#0d1d3a" : "#3b7bd6"} />
      </mesh>
      {/* Paths: the dock sits beside them, not on them */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}>
        <planeGeometry args={[1.4, 30]} />
        <meshStandardMaterial color={night ? "#3a3326" : "#c8b38a"} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[2.5, 0.01, 3]}>
        <planeGeometry args={[5, 1.2]} />
        <meshStandardMaterial color={night ? "#3a3326" : "#c8b38a"} />
      </mesh>
      {[[-4, -3], [-4, 4], [4, 6]].map(([x, z]) => (
        <group key={`${x},${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.8, 0]} castShadow>
            <boxGeometry args={[2, 1.6, 2]} />
            <meshStandardMaterial color="#d9c7a6" />
          </mesh>
          <mesh position={[0, 2, 0]} rotation-y={Math.PI / 4} castShadow>
            <coneGeometry args={[1.6, 1, 4]} />
            <meshStandardMaterial color="#8b3a3a" />
          </mesh>
          <mesh position={[0, 0.9, 1.01]}>
            <planeGeometry args={[0.4, 0.4]} />
            <meshStandardMaterial color="#ffd98a" emissive="#ffd98a" emissiveIntensity={night ? 1.5 : 0} />
          </mesh>
        </group>
      ))}
      {/* The Green Cat & Red Dragon (stand-in): timber, a warm window and its sign */}
      <group position={[1.5, 0, -8]} name="tavern">
        <mesh position={[0, 1.2, 0]} castShadow>
          <boxGeometry args={[4, 2.4, 3]} />
          <meshStandardMaterial color="#7a5a3a" />
        </mesh>
        <mesh position={[0, 2.9, 0]} rotation-y={Math.PI / 4} castShadow>
          <coneGeometry args={[3, 1.2, 4]} />
          <meshStandardMaterial color="#3b2a1d" />
        </mesh>
        <mesh position={[0, 0.9, 1.51]}>
          <planeGeometry args={[0.9, 1.8]} />
          <meshStandardMaterial color="#3b2416" />
        </mesh>
        {[-1.3, 1.3].map((x) => (
          <mesh key={x} position={[x, 1.3, 1.51]}>
            <planeGeometry args={[0.7, 0.6]} />
            <meshStandardMaterial color="#ffb347" emissive="#ff9a3c" emissiveIntensity={night ? 1.8 : 0.4} />
          </mesh>
        ))}
        <mesh position={[0, 2.15, 1.6]}>
          <boxGeometry args={[1.6, 0.45, 0.06]} />
          <meshStandardMaterial color="#2a4a22" />
        </mesh>
        <mesh position={[-0.4, 2.15, 1.64]}>
          <circleGeometry args={[0.14, 12]} />
          <meshStandardMaterial color="#5fae3a" emissive="#5fae3a" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0.4, 2.15, 1.64]}>
          <circleGeometry args={[0.14, 3]} />
          <meshStandardMaterial color="#c0392b" emissive="#c0392b" emissiveIntensity={0.4} />
        </mesh>
      </group>
      {/* A village boat, as in the real scene */}
      <mesh position={[11, 0.2, -9]}>
        <boxGeometry args={[2, 0.4, 0.9]} />
        <meshStandardMaterial color="#7a5230" />
      </mesh>
    </>
  )
}

function Player({
  position,
  held,
  frozen,
  onBoat,
}: {
  position: MutableRefObject<Vector3>
  held: MutableRefObject<Set<Dir>>
  frozen: boolean
  onBoat: boolean
}) {
  const mesh = useRef<Mesh>(null)
  const offset = useRef(new Vector3(0, 6, 8))
  useFrame(({ camera }, dt) => {
    const p = position.current
    if (!frozen && !onBoat) {
      const h = held.current
      const dx = (h.has("right") ? 1 : 0) - (h.has("left") ? 1 : 0)
      const dz = (h.has("down") ? 1 : 0) - (h.has("up") ? 1 : 0)
      const len = Math.hypot(dx, dz) || 1
      p.x = Math.max(-18, Math.min(18, p.x + (dx / len) * SPEED * dt))
      p.z = Math.max(-18, Math.min(18, p.z + (dz / len) * SPEED * dt))
    }
    mesh.current?.position.set(p.x, 0.8, p.z)
    // The village camera only follows while the player is ashore; aboard it stays put.
    if (!frozen) {
      camera.position.set(p.x + offset.current.x, offset.current.y, p.z + offset.current.z)
      camera.lookAt(p.x, 0.8, p.z)
    }
  })
  return (
    <mesh ref={mesh} castShadow>
      <capsuleGeometry args={[0.35, 0.9, 6, 12]} />
      <meshStandardMaterial color="#e9b949" />
    </mesh>
  )
}

function Joystick({ held, aboard = false }: { held: MutableRefObject<Set<Dir>>; aboard?: boolean }) {
  const pad = (d: Dir, label: string, style: CSSProperties) => (
    <button
      type="button"
      aria-label={`Move ${d}`}
      style={{ ...padStyle, ...style }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        held.current.add(d)
      }}
      onPointerUp={() => held.current.delete(d)}
      onPointerCancel={() => held.current.delete(d)}
      onLostPointerCapture={() => held.current.delete(d)}
    >
      {label}
    </button>
  )
  useEffect(() => () => held.current.clear(), [held])
  return (
    <div
      role="group"
      aria-label="Walk"
      // Aboard, the ship log covers the right on wide screens and the bottom half on phones, so the pad sits just above it.
      style={{ position: "absolute", left: 16, bottom: aboard && window.innerWidth < 900 ? "calc(50% + 12px)" : 16, width: 150, height: 150, zIndex: aboard ? 3 : undefined }}
    >
      {pad("up", "▲", { left: 50, top: 0 })}
      {pad("left", "◀", { left: 0, top: 50 })}
      {pad("right", "▶", { left: 100, top: 50 })}
      {pad("down", "▼", { left: 50, top: 100 })}
    </div>
  )
}

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button type="button" aria-pressed={on} style={{ ...toggleStyle, ...(on ? toggleOnStyle : null) }} onClick={() => set(!on)}>
      {label}
    </button>
  )
}

const hudStyle: CSSProperties = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 8,
  padding: "8px 12px",
  font: "14px system-ui, sans-serif",
  color: "#ece8f7",
  background: "rgba(14,10,26,0.8)",
}
const toggleStyle: CSSProperties = {
  font: "inherit",
  minHeight: 44,
  padding: "6px 12px",
  borderRadius: 8,
  border: "1px solid #332a52",
  background: "#1a1430",
  color: "#ece8f7",
  cursor: "pointer",
}
const toggleOnStyle: CSSProperties = { background: "#e9b949", color: "#2a1c00", borderColor: "#e9b949" }
const inputStyle: CSSProperties = { ...toggleStyle, cursor: "text", width: 220 }
const padStyle: CSSProperties = {
  position: "absolute",
  width: 50,
  height: 50,
  fontSize: 18,
  borderRadius: 10,
  border: "1px solid #332a52",
  background: "rgba(26,20,48,0.8)",
  color: "#ece8f7",
  touchAction: "none",
}
