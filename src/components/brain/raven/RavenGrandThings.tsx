/**
 * The Raven · the grand things: what months of dubbloons do to the cabin.
 *
 * Each one is drawn into the room itself, not stood on the step by the sea
 * chest. Names and prices are GRAND in doubloons.ts.
 */
import { useRef, type ReactNode } from "react"
import { useFrame } from "@react-three/fiber"
import { DoubleSide, type Group } from "three"

const GOLD = "#f2c14e"
const BRASS = "#b98a3a"
type V3 = [number, number, number]

/** Turns, or bobs, slowly. Stands still with motion off. */
function Moving({ animate, turn = 0, bob = 0, children, position }: { animate: boolean; turn?: number; bob?: number; children: ReactNode; position?: V3 }) {
  const ref = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!animate || !ref.current) return
    const t = clock.getElapsedTime()
    ref.current.rotation.y = t * turn
    ref.current.position.y = (position?.[1] ?? 0) + Math.sin(t * 0.8) * bob
  })
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  )
}

const Metal = ({ color = BRASS }: { color?: string }) => <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.18} metalness={0.55} roughness={0.35} />

function Rug() {
  const stars = Array.from({ length: 22 }, (_, i) => ({ a: i * 2.4, r: 0.2 + ((i * 37) % 70) / 100, s: 0.018 + (i % 3) * 0.01 }))
  return (
    <group name="grand-rug" position={[0.1, 0.006, 0.35]} rotation-x={-Math.PI / 2}>
      <mesh>
        <circleGeometry args={[1.12, 48]} />
        <meshStandardMaterial color="#d59a5a" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <circleGeometry args={[1.05, 48]} />
        <meshStandardMaterial color="#27346e" emissive="#1a2250" emissiveIntensity={0.5} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 0.004]}>
        <ringGeometry args={[0.93, 0.97, 48]} />
        <meshStandardMaterial color="#ff8fc7" roughness={0.95} />
      </mesh>
      {stars.map(({ a, r, s }, i) => (
        <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0.006]}>
          <circleGeometry args={[s, 5]} />
          <meshBasicMaterial color={["#ffe08a", "#ffffff", "#9fd0ff"][i % 3]} />
        </mesh>
      ))}
    </group>
  )
}

const LAMPS = ["#ff6b6b", "#ffb347", "#ffe066", "#6fe39a", "#6ad7ff", "#8c9eff", "#ff8fc7"]

function HarbourLamps() {
  const at = (i: number): V3 => [-2.1 + i * 0.35, 2.62 - Math.sin((i / 12) * Math.PI * 3) ** 2 * 0.2, -0.75]
  return (
    <group name="grand-stars">
      {Array.from({ length: 13 }, (_, i) => (
        <group key={i} position={at(i)}>
          <mesh>
            <sphereGeometry args={[0.055, 14, 10]} />
            <meshBasicMaterial color={LAMPS[i % LAMPS.length]} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.02, 0.03, 0.05, 8]} />
            <Metal />
          </mesh>
        </group>
      ))}
      <pointLight position={[-1, 2.4, -0.6]} intensity={1.2} distance={3} color="#ffb0d0" />
      <pointLight position={[1.2, 2.4, -0.6]} intensity={1.2} distance={3} color="#a0d8ff" />
    </group>
  )
}

function SeaGlobe({ animate }: { animate: boolean }) {
  return (
    <Moving animate={animate} bob={0.03} position={[1.75, 1.95, -1.1]}>
      <group name="grand-fishbowl">
        <mesh>
          <sphereGeometry args={[0.24, 28, 20]} />
          <meshStandardMaterial color="#4fc3e8" emissive="#1c6f9c" emissiveIntensity={0.6} transparent opacity={0.38} roughness={0.1} depthWrite={false} />
        </mesh>
        {[
          ["#ff8a3c", 0.13, 0.02, 0.5],
          ["#ffd84a", 0.1, -0.08, -0.7],
          ["#ff7fb0", 0.08, 0.1, 0.9],
        ].map(([color, r, y, turn], i) => (
          <Moving key={i} animate={animate} turn={turn as number} position={[0, y as number, 0]}>
            <group position={[r as number, 0, 0]} rotation-y={(turn as number) > 0 ? 0 : Math.PI}>
              <mesh scale={[0.5, 0.75, 1.2]}>
                <sphereGeometry args={[0.04, 12, 10]} />
                <meshBasicMaterial color={color as string} />
              </mesh>
              <mesh position={[0, 0, 0.055]} rotation-x={-Math.PI / 2} scale={[0.4, 1, 1]}>
                <coneGeometry args={[0.03, 0.045, 4]} />
                <meshBasicMaterial color={color as string} />
              </mesh>
            </group>
          </Moving>
        ))}
        <pointLight intensity={0.8} distance={1.6} color="#7fdcff" />
      </group>
    </Moving>
  )
}

function ColouredWindow() {
  const petals = ["#ff6b6b", "#ffb347", "#ffe066", "#6fe39a", "#5ce1e6", "#6d8fff", "#c77dff", "#ff8fc7"]
  return (
    <group name="grand-window" position={[2.44, 2.05, 0.75]} rotation-y={-Math.PI / 2}>
      <mesh>
        <torusGeometry args={[0.44, 0.04, 10, 40]} />
        <Metal />
      </mesh>
      {petals.map((color, i) => (
        <mesh key={color} position={[0, 0, 0.005]}>
          <circleGeometry args={[0.42, 8, (i * Math.PI) / 4 + 0.03, Math.PI / 4 - 0.06]} />
          <meshBasicMaterial color={color} side={DoubleSide} toneMapped={false} />
        </mesh>
      ))}
      {/* The Raven, dark against the glass */}
      <group position={[0, 0, 0.02]}>
        <mesh scale={[1.5, 0.55, 0.2]}>
          <sphereGeometry args={[0.09, 16, 10]} />
          <meshBasicMaterial color="#14100c" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.02 - 0.02, s * 0.11, 0]} rotation-z={s * 0.35} scale={[0.7, 1, 0.1]}>
            <coneGeometry args={[0.09, 0.22, 3]} />
            <meshBasicMaterial color="#14100c" />
          </mesh>
        ))}
        <mesh position={[0.16, 0, 0]} rotation-z={-Math.PI / 2 - 0.3} scale={[1, 1, 0.2]}>
          <coneGeometry args={[0.035, 0.1, 8]} />
          <meshBasicMaterial color="#14100c" />
        </mesh>
      </group>
      <pointLight position={[0, 0, 0.5]} intensity={1.5} distance={2.5} color="#ffc0e0" />
    </group>
  )
}

function Orrery({ animate }: { animate: boolean }) {
  const planets: Array<[string, number, number, number]> = [
    ["#ff8a5c", 0.17, 0.035, 0.6],
    ["#6ad7ff", 0.28, 0.05, 0.38],
    ["#c77dff", 0.42, 0.045, 0.24],
  ]
  return (
    <group name="grand-orrery" position={[0.72, 2.4, -0.35]}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.7, 8]} />
        <Metal />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.08, 20, 16]} />
        <meshBasicMaterial color="#ffd866" toneMapped={false} />
      </mesh>
      {planets.map(([color, r, size, turn], i) => (
        <Moving key={color} animate={animate} turn={turn}>
          <mesh rotation-x={Math.PI / 2}>
            <torusGeometry args={[r, 0.006, 8, 48]} />
            <Metal />
          </mesh>
          <group rotation-y={i * 2.1 + 0.6}>
            <mesh position={[r, 0, 0]}>
              <sphereGeometry args={[size, 18, 14]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.5} />
            </mesh>
          </group>
        </Moving>
      ))}
      <pointLight intensity={1.2} distance={2.2} color="#ffd866" />
    </group>
  )
}

function GoldenRaven({ animate }: { animate: boolean }) {
  return (
    <Moving animate={animate} bob={0.008} position={[-0.25, 2.62, -1.8]}>
      <group name="grand-raven" rotation-y={-0.5} scale={1.15}>
        <mesh scale={[1.35, 1, 0.9]} rotation-z={0.35}>
          <sphereGeometry args={[0.1, 20, 16]} />
          <Metal color={GOLD} />
        </mesh>
        <mesh position={[0.12, 0.12, 0]}>
          <sphereGeometry args={[0.065, 18, 14]} />
          <Metal color={GOLD} />
        </mesh>
        <mesh position={[0.21, 0.115, 0]} rotation-z={-Math.PI / 2 - 0.15}>
          <coneGeometry args={[0.024, 0.1, 10]} />
          <Metal />
        </mesh>
        <mesh position={[-0.19, -0.07, 0]} rotation-z={1.95} scale={[1, 1, 0.45]}>
          <coneGeometry args={[0.06, 0.2, 4]} />
          <Metal color={GOLD} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[-0.02, 0.01, s * 0.085]} rotation-z={0.45} scale={[1.3, 0.75, 0.3]}>
              <sphereGeometry args={[0.09, 16, 12]} />
              <Metal />
            </mesh>
            <mesh position={[0.155, 0.135, s * 0.048]}>
              <sphereGeometry args={[0.012, 10, 8]} />
              <meshBasicMaterial color="#ff7a30" toneMapped={false} />
            </mesh>
          </group>
        ))}
        <pointLight position={[0.2, 0.1, 0.5]} intensity={0.8} distance={1.4} color="#ffd98a" />
      </group>
    </Moving>
  )
}

export function GrandThings({ shown, animate }: { shown: readonly string[]; animate: boolean }) {
  const has = (id: string) => shown.includes(id)
  return (
    <>
      {has("rug") && <Rug />}
      {has("stars") && <HarbourLamps />}
      {has("fishbowl") && <SeaGlobe animate={animate} />}
      {has("window") && <ColouredWindow />}
      {has("orrery") && <Orrery animate={animate} />}
      {has("raven") && <GoldenRaven animate={animate} />}
    </>
  )
}
