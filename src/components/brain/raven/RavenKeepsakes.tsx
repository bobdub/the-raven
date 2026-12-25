/**
 * The Raven · what you've earned, kept in your cabin (the self-care app).
 *
 * bobdub, 24 December 2026: “with the 3D room we had a place to put all the
 * rewards we earned from looking after ourselves”. Stars already hang on the
 * cabin door. This adds a shelf for the treasures and a cushion by the shelf
 * for the warm egg, then Ember.
 */
import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { CanvasTexture, SRGBColorSpace, type Group, type MeshStandardMaterial } from "three"
import type { EmberState } from "../../../lib/raven/care"
import { SHELF_PLACES, onShelf, type Treasure } from "../../../lib/raven/treasures"

const WOOD = "#5a3d28"
const DARK = "#2e2017"
const PER_ROW = 5
const ROWS = Math.ceil(SHELF_PLACES / PER_ROW)
const ROW_HEIGHT = 0.36
const WIDTH = 1.35

/** Three rows of places. Once they are full, the newest treasures take over. An empty place is only a faint mark, never a gap to feel bad about. */
export function KeepsakeShelf({ found, brought = [] }: { found: readonly Treasure[]; /** Bob’s keepsakes, along the top. */ brought?: readonly Brought[] }) {
  return (
    <group name="keepsake-shelf" userData={{ found: found.length, brought: brought.filter((b) => b.icon).length }}>
      {/* Something to press between the treasures, and the back of the shelf */}
      <mesh position={[0, (ROWS * ROW_HEIGHT) / 2 + 0.06, -0.14]}>
        <boxGeometry args={[WIDTH, ROWS * ROW_HEIGHT + 0.12, 0.03]} />
        <meshStandardMaterial color={DARK} roughness={0.8} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * WIDTH) / 2, (ROWS * ROW_HEIGHT) / 2 + 0.06, 0]}>
          <boxGeometry args={[0.05, ROWS * ROW_HEIGHT + 0.12, 0.3]} />
          <meshStandardMaterial color={WOOD} roughness={0.75} />
        </mesh>
      ))}
      {Array.from({ length: ROWS + 1 }, (_, r) => (
        <mesh key={r} position={[0, 0.06 + r * ROW_HEIGHT, 0]}>
          <boxGeometry args={[WIDTH, 0.04, 0.3]} />
          <meshStandardMaterial color={WOOD} roughness={0.75} />
        </mesh>
      ))}
      {onShelf(found).map((t, i) => {
        // The first treasures take the top row, where they are easiest to see.
        const row = ROWS - 1 - Math.floor(i / PER_ROW)
        const at: [number, number, number] = [((i % PER_ROW) - (PER_ROW - 1) / 2) * 0.25, 0.08 + row * ROW_HEIGHT, 0.03]
        return t ? (
          <Keepsake key={t.id} icon={t.icon} position={at} />
        ) : (
          <mesh key={i} rotation-x={-Math.PI / 2} position={[at[0], at[1] + 0.003, at[2]]}>
            <circleGeometry args={[0.05, 16]} />
            <meshBasicMaterial color="#7a5638" transparent opacity={0.6} />
          </mesh>
        )
      })}
      {brought.map(({ icon, prize }, i) => {
        // The first five stand along the top. The two chapters’ prizes hang above them.
        const above = i >= PER_ROW
        const at: [number, number, number] = [above ? (i - PER_ROW - 0.5) * 0.6 : (i - (PER_ROW - 1) / 2) * 0.27, (above ? 0.52 : 0.08) + ROWS * ROW_HEIGHT, above ? -0.12 : 0.03 + (i % 2) * 0.05]
        return icon && <Keepsake key={i} icon={icon} position={at} prize={prize} />
      })}
      {found.length + brought.length > 0 && <pointLight position={[0, ROWS * ROW_HEIGHT + 0.4, 0.7]} intensity={1.6} distance={2.4} color="#ffcf8a" />}
    </group>
  )
}

/** Something for the top of the shelf. `icon` is null until it's found. A harder voyage's prize has its colours, and a grade from 1 to 3. */
export interface Brought {
  icon: string | null
  prize?: { colours: readonly string[]; grade: number }
}

/** The prize's rings and rays, as RavenSailings.tsx draws them on the page. */
function drawPrize(g: CanvasRenderingContext2D, { colours, grade }: NonNullable<Brought["prize"]>) {
  const rays = [0, 12, 24][grade - 1]
  g.save()
  g.translate(128, 128)
  for (let i = 0; i < rays; i++) {
    g.rotate((2 * Math.PI) / rays)
    g.fillStyle = colours[i % grade]
    g.beginPath()
    g.moveTo(-9, -80)
    g.lineTo(0, i % 2 ? -112 : -126)
    g.lineTo(9, -80)
    g.fill()
  }
  g.beginPath()
  g.arc(0, 0, 82, 0, 2 * Math.PI)
  g.fillStyle = "#1a130d"
  g.fill()
  for (let i = 0; i < grade; i++) {
    g.beginPath()
    g.arc(0, 0, 80 - i * 9, 0, 2 * Math.PI)
    g.lineWidth = 8
    g.strokeStyle = colours[i]
    g.stroke()
  }
  g.restore()
}

/** One treasure, standing on the shelf as a small picture. */
export function Keepsake({ icon, position, prize }: { icon: string; position: [number, number, number]; prize?: Brought["prize"] }) {
  const map = useMemo(() => {
    const c = document.createElement("canvas")
    c.width = c.height = prize ? 256 : 128
    const g = c.getContext("2d")!
    g.font = "96px sans-serif"
    g.textAlign = "center"
    g.textBaseline = "middle"
    // Icons with no colours of their own are drawn in cream, so they show on dark wood.
    if (prize) drawPrize(g, prize)
    g.fillStyle = "#f6ecd9"
    g.fillText(icon, c.width / 2, c.width / 2 + 6)
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    return t
  }, [icon, prize?.grade, prize?.colours]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => map.dispose(), [map])
  const size = prize ? 0.26 + prize.grade * 0.05 : 0.25
  return (
    <mesh position={[position[0], position[1] + size / 2 + 0.005, position[2]]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={map} transparent toneMapped={false} />
    </mesh>
  )
}

/** Over the bunk: what came back from the journeys with the crew, each always in its own place. It isn't there until the first one is. */
export function CrewLedge({ prizes }: { prizes: ReadonlyArray<Brought | null> }) {
  const step = 0.17
  return (
    <group name="crew-ledge" userData={{ prizes: prizes.filter(Boolean).length }}>
      <mesh>
        <boxGeometry args={[prizes.length * step + 0.06, 0.04, 0.16]} />
        <meshStandardMaterial color={WOOD} roughness={0.75} />
      </mesh>
      {prizes.map((p, i) => p?.icon && <Keepsake key={i} icon={p.icon} prize={p.prize} position={[(i - (prizes.length - 1) / 2) * step, 0.02, 0.02 + (i % 2) * 0.04]} />)}
      <pointLight position={[0, 0.25, 0.5]} intensity={0.8} distance={1.6} color="#ffcf8a" />
    </group>
  )
}

const PILE = 24

/** Something bought. A finer edition has a ring of its colour. */
export interface Shown {
  icon: string
  edition?: string
}

/** An open sea chest. The gold rises with what's in the purse, and what was bought stands on a step behind, or two. */
export function SeaChest({ doubloons, things }: { doubloons: number; things: readonly Shown[] }) {
  const coins = Math.min(PILE, Math.ceil(doubloons / 3))
  return (
    <group name="sea-chest" userData={{ doubloons, things: things.length }}>
      <mesh position={[0, 0.13, 0]}>
        <boxGeometry args={[0.52, 0.26, 0.32]} />
        <meshStandardMaterial color={WOOD} roughness={0.75} />
      </mesh>
      {[-0.2, 0.2].map((x) => (
        <mesh key={x} position={[x, 0.13, 0]}>
          <boxGeometry args={[0.04, 0.27, 0.335]} />
          <meshStandardMaterial color="#b98a3a" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.262, 0]}>
        <boxGeometry args={[0.46, 0.005, 0.26]} />
        <meshStandardMaterial color={DARK} />
      </mesh>
      {/* The lid, thrown back */}
      <mesh position={[0, 0.38, -0.2]} rotation-x={-0.35}>
        <boxGeometry args={[0.52, 0.26, 0.05]} />
        <meshStandardMaterial color={WOOD} roughness={0.75} />
      </mesh>
      {Array.from({ length: coins }, (_, i) => (
        <mesh key={i} position={[Math.sin(i * 2.4) * 0.17, 0.275 + Math.floor(i / 8) * 0.02, Math.cos(i * 1.7) * 0.08]} rotation={[Math.sin(i) * 0.35, 0, Math.cos(i * 3) * 0.35]}>
          <cylinderGeometry args={[0.045, 0.045, 0.012, 16]} />
          <meshStandardMaterial color="#f2c14e" emissive="#8a5a10" emissiveIntensity={0.35} metalness={0.5} roughness={0.35} />
        </mesh>
      ))}
      {things.length > 0 && (
        <group position={[0, 0, -0.5]}>
          {(things.length > PER_ROW ? [0, 1] : [0]).map((r) => (
            <mesh key={r} position={[0, 0.17 + r * 0.17, -r * 0.24]}>
              <boxGeometry args={[1.25, 0.34 + r * 0.34, 0.22]} />
              <meshStandardMaterial color={r ? DARK : WOOD} roughness={0.8} />
            </mesh>
          ))}
          {things.map(({ icon, edition }, i) => {
            const row = Math.floor(i / PER_ROW)
            return <Keepsake key={i} icon={icon} prize={edition ? { colours: [edition], grade: 1 } : undefined} position={[((i % PER_ROW) - (PER_ROW - 1) / 2) * 0.24, row ? 0.68 : 0.34, row ? -0.24 : 0]} />
          })}
        </group>
      )}
    </group>
  )
}

/** The cushion: a warm blue egg that glows, then Ember, the little blue dragon. Matches `crew/ember/1.webp`. */
export function EmberCushion({ stage, animate }: { stage: Exclude<EmberState["stage"], "none">; animate: boolean }) {
  const body = useRef<Group>(null)
  const shell = useRef<MeshStandardMaterial>(null)
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    if (shell.current) shell.current.emissiveIntensity = 0.45 + Math.sin(t * 1.4) * 0.2
    if (body.current && stage === "hatched") {
      body.current.position.y = 0.17 + Math.abs(Math.sin(t * 1.2)) * 0.02
      body.current.rotation.y = -0.35 + Math.sin(t * 0.5) * 0.2
    }
  })
  return (
    <group name="ember" userData={{ stage }}>
      <mesh position={[0, 0.07, 0]} scale={[1, 0.3, 1]}>
        <sphereGeometry args={[0.3, 24, 14]} />
        <meshStandardMaterial color="#7a2f3a" roughness={0.95} />
      </mesh>
      <pointLight position={[0, 0.5, 0.4]} intensity={0.9} distance={1.6} color="#ff9a4a" />
      <group ref={body} position={[0, 0.17, 0]}>{stage === "egg" ? (
        <mesh position={[0, 0.14, 0]} scale={[0.8, 1.05, 0.8]}>
          <sphereGeometry args={[0.18, 24, 18]} />
          <meshStandardMaterial ref={shell} color="#4a94e0" emissive="#2f7fe0" emissiveIntensity={0.5} roughness={0.5} />
        </mesh>
      ) : (
        <Dragon />
      )}</group>
    </group>
  )
}

function Dragon() {
  const scale = "#3f8fe0"
  const belly = "#ffe3ad"
  return (
    <group rotation-y={-0.35}>
      <mesh position={[0, 0.12, 0]} scale={[0.85, 1, 0.85]}>
        <sphereGeometry args={[0.14, 20, 16]} />
        <meshStandardMaterial color={scale} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.11, 0.05]} scale={[0.65, 0.85, 0.65]}>
        <sphereGeometry args={[0.13, 18, 14]} />
        <meshStandardMaterial color={belly} roughness={0.8} />
      </mesh>
      {/* Head and snout */}
      <mesh position={[0, 0.32, 0.03]}>
        <sphereGeometry args={[0.13, 20, 16]} />
        <meshStandardMaterial color={scale} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.28, 0.14]} scale={[1, 0.7, 0.9]}>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshStandardMaterial color="#a9dcff" roughness={0.7} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.06, 0.35, 0.125]}>
            <sphereGeometry args={[0.035, 14, 12]} />
            <meshStandardMaterial color="#c9822a" roughness={0.2} />
          </mesh>
          <mesh position={[s * 0.05, 0.365, 0.157]}>
            <sphereGeometry args={[0.01, 8, 6]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[s * 0.07, 0.46, -0.02]} rotation-z={-s * 0.35}>
            <coneGeometry args={[0.025, 0.11, 8]} />
            <meshStandardMaterial color={belly} />
          </mesh>
          {/* Wings, too small for anything yet */}
          <mesh position={[s * 0.17, 0.2, -0.05]} rotation={[0, s * 0.5, -s * 0.9]} scale={[1, 1, 0.25]}>
            <coneGeometry args={[0.075, 0.2, 3]} />
            <meshStandardMaterial color="#2a5fb5" roughness={0.8} />
          </mesh>
          <mesh position={[s * 0.08, 0.01, 0.09]} scale={[0.8, 0.5, 1.2]}>
            <sphereGeometry args={[0.05, 12, 10]} />
            <meshStandardMaterial color={scale} roughness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.13, 0.04, -0.06]} rotation={[Math.PI / 2, 0, -1.9]}>
        <coneGeometry args={[0.05, 0.28, 10]} />
        <meshStandardMaterial color={scale} roughness={0.7} />
      </mesh>
    </group>
  )
}
