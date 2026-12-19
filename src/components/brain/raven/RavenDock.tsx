/**
 * The Raven · dock beacon for the Brain village (Voyage 1, task 4).
 *
 * Lobby-only. Draws a boarding beacon and a miniature of The Raven at a
 * local-space anchor, and checks proximity against that same anchor. Boarding
 * needs an explicit tap on the prompt or the E key: walking into range never
 * boards on its own.
 */
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { Html } from "@react-three/drei"
import type { Group, Mesh, Vector3 } from "three"
import { DOCK_RADIUS, boardingReason, inRange, type Anchor, type BoardingContext } from "../../../lib/raven/boarding"

export interface RavenDockProps {
  onBoard: () => void
  /** Dock position in the village's local space (x, z). */
  anchor?: Anchor
  radius?: number
  /** Player's world position. Defaults to the active camera. */
  player?: RefObject<Vector3 | null>
  /** Everything except range, which the dock measures itself. */
  status?: Omit<BoardingContext, "atDock">
  /** Reports range changes so the scene can pass `atDock` to its own checks. */
  onRangeChange?: (atDock: boolean) => void
  reducedMotion?: boolean
  /** False while aboard or in a menu: hides the prompt and ignores E. */
  active?: boolean
}

const LOBBY: Omit<BoardingContext, "atDock"> = { lobby: true, onBoat: false, placing: false }

export function RavenDock({
  onBoard,
  anchor = [6, -4],
  radius = DOCK_RADIUS,
  player,
  status = LOBBY,
  onRangeChange,
  reducedMotion = false,
  active = true,
}: RavenDockProps) {
  const camera = useThree((s) => s.camera)
  const [atDock, setAtDock] = useState(false)
  const ring = useRef<Mesh>(null)
  const ship = useRef<Group>(null)

  useFrame(({ clock }) => {
    const p = player?.current ?? camera.position
    const near = inRange([p.x, p.z], anchor, radius)
    if (near !== atDock) {
      setAtDock(near)
      onRangeChange?.(near)
    }
    if (reducedMotion) return
    const t = clock.getElapsedTime()
    if (ring.current) ring.current.scale.setScalar(1 + 0.08 * Math.sin(t * 2))
    if (ship.current) ship.current.position.y = 1.6 + 0.12 * Math.sin(t * 1.3)
  })

  const context: BoardingContext = { ...status, atDock }
  const reason = boardingReason(context)
  const board = () => {
    if (!boardingReason(context)) onBoard()
  }

  // E key boards only while allowed. The listener is re-bound with fresh state
  // and removed on unmount, so repeated mounts never stack handlers.
  const boardRef = useRef(board)
  boardRef.current = board
  useEffect(() => {
    if (!status.lobby || !active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.key.toLowerCase() !== "e") return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      boardRef.current()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [status.lobby, active])

  if (!status.lobby) return null

  return (
    <group position={[anchor[0], 0, anchor[1]]} name="raven-dock">
      {/* Dock boards */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[3.2, 0.1, 2.2]} />
        <meshStandardMaterial color="#6b4f35" />
      </mesh>
      {/* Range ring, drawn at the same anchor the proximity check uses */}
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.12, 0]}>
        <ringGeometry args={[radius - 0.12, radius, 48]} />
        <meshBasicMaterial color={atDock ? "#5fe08a" : "#8b84ad"} transparent opacity={0.7} />
      </mesh>
      {/* Beacon post and lamp, emissive so it reads at night */}
      <mesh position={[-1.2, 0.7, 0.8]}>
        <cylinderGeometry args={[0.06, 0.08, 1.3, 8]} />
        <meshStandardMaterial color="#2c2450" />
      </mesh>
      <mesh position={[-1.2, 1.45, 0.8]}>
        <sphereGeometry args={[0.16, 16, 12]} />
        <meshStandardMaterial color="#5fe08a" emissive="#5fe08a" emissiveIntensity={atDock ? 2.5 : 1.2} />
      </mesh>
      <pointLight position={[-1.2, 1.6, 0.8]} color="#5fe08a" intensity={atDock ? 3 : 1.5} distance={6} />
      <group ref={ship} position={[0, 1.6, 0]}>
        <RavenMiniature />
      </group>
      {active && <Html position={[0, 2.8, 0]} center zIndexRange={[20, 0]}>
        <div style={promptStyle}>
          {reason ? (
            <span role="status">{reason}</span>
          ) : (
            <button type="button" onClick={board} style={boardButtonStyle}>
              Board The Raven <kbd style={kbdStyle}>E</kbd>
            </button>
          )}
        </div>
      </Html>}
    </group>
  )
}

/** Simple original geometry: a small dark ship with green running lights. */
export function RavenMiniature() {
  return (
    <group scale={0.7} rotation-y={Math.PI / 6}>
      <mesh rotation-z={-Math.PI / 2}>
        <capsuleGeometry args={[0.32, 1.2, 6, 12]} />
        <meshStandardMaterial color="#1d1733" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[0.95, 0, 0]} rotation-z={-Math.PI / 2}>
        <coneGeometry args={[0.32, 0.55, 12]} />
        <meshStandardMaterial color="#2c2450" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[0.45, 0.24, 0]}>
        <sphereGeometry args={[0.2, 16, 12]} />
        <meshStandardMaterial color="#7fd6ff" emissive="#3b7bd6" emissiveIntensity={0.6} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[-0.15, -0.05, side * 0.6]} rotation-y={side * 0.35}>
          <boxGeometry args={[0.7, 0.05, 0.7]} />
          <meshStandardMaterial color="#332a52" />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={`light${side}`} position={[-0.3, -0.02, side * 0.92]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#5fe08a" emissive="#5fe08a" emissiveIntensity={2} />
        </mesh>
      ))}
      <mesh position={[-0.95, 0, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.2, 0.26, 0.2, 12]} />
        <meshStandardMaterial color="#ffd98a" emissive="#ffb347" emissiveIntensity={1.5} />
      </mesh>
    </group>
  )
}

const promptStyle: CSSProperties = {
  font: "15px system-ui, sans-serif",
  color: "#ece8f7",
  background: "rgba(26,20,48,0.92)",
  border: "1px solid #332a52",
  borderRadius: 10,
  padding: "8px 12px",
  width: "max-content",
  maxWidth: 240,
  textAlign: "center",
}

const boardButtonStyle: CSSProperties = {
  font: "inherit",
  fontWeight: 600,
  minHeight: 44,
  minWidth: 44,
  padding: "8px 14px",
  borderRadius: 8,
  border: "none",
  background: "#5fe08a",
  color: "#0b2414",
  cursor: "pointer",
}

const kbdStyle: CSSProperties = {
  marginLeft: 6,
  padding: "0 6px",
  borderRadius: 4,
  border: "1px solid #0b2414",
  fontSize: 12,
}
