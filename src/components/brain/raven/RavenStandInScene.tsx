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
import { RavenAboard, RavenCabin } from "./RavenCabin"
import { CrewPortrait } from "./CrewPortrait"
import { askLines, giverFor } from "../../../lib/raven/crew"
import { INITIAL_BOARDING, boardingReducer, type Anchor, type BoardingContext } from "../../../lib/raven/boarding"
import { applyAction, labelFor, localDay, nextGoal, startVoyage } from "../../../lib/raven/voyage"

const DOCK: Anchor = [6, -4]
const SPEED = 4
type Dir = "up" | "down" | "left" | "right"
const KEY_DIRS: Record<string, Dir> = {
  w: "up", arrowup: "up", s: "down", arrowdown: "down", a: "left", arrowleft: "left", d: "right", arrowright: "right",
}

export function RavenStandInScene() {
  // Task 3's useVoyage replaces this reducer with the saved private voyage.
  const [voyage, dispatch] = useReducer(applyAction, localDay(new Date()), startVoyage)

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
    send({ type: "leave" })
  }, [])
  // Leaving a room or stepping onto a boat cannot happen aboard, but if the
  // host forces it (e.g. a room invite), close the cabin.
  useEffect(() => {
    if (inRoom) leave()
  }, [inRoom, leave])
  // RAVEN: end

  // Movement input, ignored while aboard or typing.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
      const d = KEY_DIRS[e.key.toLowerCase()]
      if (d && !boarding.aboard) held.current.add(d)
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
  }, [boarding.aboard])

  const next = nextGoal(voyage)
  const goal = voyage.goals.find((g) => g.id === next)

  return (
    <div style={{ position: "fixed", inset: 0, background: night ? "#07051a" : "#9ec9f0" }}>
      <Canvas shadows="percentage" camera={{ position: [0, 6, 10], fov: 55 }} onPointerDown={() => !boarding.aboard && setWorldClicks((n) => n + 1)}>
        <Village night={night} />
        <Player position={player} held={held} frozen={boarding.aboard} onBoat={onBoat} />
        {/* RAVEN: lobby-only dock and private cabin layer */}
        <RavenDock onBoard={board} anchor={DOCK} player={player} status={status} onRangeChange={setAtDock} active={!boarding.aboard} />
        {boarding.aboard && (
          <CabinBoundary onError={leave}>
            <RavenCabin voyage={voyage} />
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
            {boarding.refused && <span role="alert">{boarding.refused}</span>}
          </div>
          <Joystick held={held} />
        </>
      )}

      {/* RAVEN: HTML layer while aboard */}
      {boarding.aboard && (
        <RavenAboard
          onLeave={leave}
          call={{ label: "In call with 2 crew (simulated)", muted, onToggleMute: () => setMuted((m) => !m) }}
        >
          {/* Task 5's RavenPanel goes here: <RavenPanel voyage={voyage} onAction={dispatch} /> */}
          <p style={{ margin: "0 0 8px" }}>Goal: <strong>{voyage.mainGoal}</strong></p>
          {goal && (
            <div style={{ display: "flex", gap: 10, alignItems: "center", margin: "0 0 8px" }}>
              <CrewPortrait who={giverFor(goal.id)} clipKey={goal.id} size={3.5} />
              <div>
                <div style={{ color: "#b3a9cf" }}>From {giverFor(goal.id)}</div>
                {askLines(goal.id).map((l) => (
                  <div key={l.text} style={{ fontStyle: "italic" }}>
                    <strong>{l.speaker}</strong> · {l.text}
                  </div>
                ))}
              </div>
            </div>
          )}
          {goal ? (
            <button type="button" style={actionStyle} onClick={() => dispatch({ type: "finish", id: goal.id })}>
              {labelFor(goal)}
            </button>
          ) : (
            <p>That’s the morning logged.</p>
          )}
          <p style={{ margin: "8px 0 0", color: "#b3a9cf" }}>{voyage.stars.length} stars on the chart</p>
        </RavenAboard>
      )}
      {/* RAVEN: end */}
    </div>
  )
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

function Joystick({ held }: { held: MutableRefObject<Set<Dir>> }) {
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
    <div style={{ position: "absolute", left: 16, bottom: 16, width: 150, height: 150 }}>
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
const actionStyle: CSSProperties = {
  font: "inherit",
  fontWeight: 600,
  minHeight: 44,
  padding: "8px 14px",
  borderRadius: 8,
  border: "none",
  background: "#5fe08a",
  color: "#0b2414",
  cursor: "pointer",
}
