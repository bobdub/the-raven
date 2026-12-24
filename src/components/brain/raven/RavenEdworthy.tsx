/**
 * The Raven · Lord Edworthy, grandly drying a plate in the galley.
 *
 * After his pictures (`crew/edworthy/`): tall, thin and pale with dark curls, a
 * navy coat with gold on it and a high collar, a ruffled shirt, a strap, a
 * flask with a blue stone, and the washing-up from the second picture.
 */
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group } from "three"
import { Ball, CurlyHead, Legs, Tube, type V } from "./RavenFigure"

const COAT = "#262f66"
const GOLD = "#cfa04a"
const LINING = "#5b2f73"
const SHIRT = "#efe6d2"
const SKIN = "#e6c3aa"
const LEATHER = "#5a3520"

const ARMS: readonly (readonly V[])[] = [
  [[-0.16, 1.34, 0], [-0.27, 1.13, 0.03], [-0.22, 1.09, 0.18], [-0.13, 1.14, 0.27]],
  [[0.16, 1.34, 0], [0.27, 1.12, 0.03], [0.2, 1.1, 0.19], [0.07, 1.17, 0.29]],
]
const STRAP: readonly V[] = [[-0.13, 1.36, 0.09], [-0.03, 1.18, 0.14], [0.08, 1.0, 0.145], [0.15, 0.9, 0.08]]
/** Gold leaves scattered over the coat: angle round it, height. */
const LEAVES: ReadonlyArray<readonly [number, number]> = [[0.75, 1.12], [1.0, 0.86], [0.72, 0.72], [1.05, 0.6], [0.7, 0.52], [1.5, 1.0], [1.45, 0.7], [-0.75, 1.1], [-1.0, 0.9], [-0.7, 0.75], [-1.05, 0.62], [-0.72, 0.5], [-1.5, 1.02], [-1.45, 0.68]]

/** About 1.75 m tall, facing +z. */
export function Edworthy({ animate }: { animate: boolean }) {
  const head = useRef<Group>(null)
  const cloth = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    if (head.current) head.current.rotation.set(-0.07 + Math.sin(t * 0.5) * 0.04, Math.sin(t * 0.37) * 0.2, 0.05)
    cloth.current?.position.set(Math.cos(t * 1.8) * 0.03, Math.sin(t * 1.8) * 0.03, 0)
  })
  return (
    <group name="edworthy">
      <Legs colour="#1f1c26" boots="#17100c" r={0.062} />
      <Ball at={[0, 1.1, 0.01]} r={0.16} scale={[0.8, 1.75, 0.66]} colour={SHIRT} />
      {[0, 1, 2, 3].map((n) => (
        <Ball key={n} at={[0, 1.31 - n * 0.055, 0.105 + n * 0.006]} r={0.036 - n * 0.004} scale={[1.35, 0.55, 0.7]} colour="#fbf4e4" />
      ))}
      <mesh position={[0, 0.89, 0]} scale={[1, 1, 0.78]} rotation-y={0.42}>
        <cylinderGeometry args={[0.165, 0.265, 0.94, 28, 1, true, 0, Math.PI * 2 - 0.84]} />
        <meshStandardMaterial color={COAT} roughness={0.75} side={2} />
      </mesh>
      {LEAVES.map(([turn, y], i) => {
        const r = 0.172 + (1.36 - y) * 0.106
        return (
          <mesh key={i} position={[Math.sin(turn) * r, y, Math.cos(turn) * r * 0.79]} rotation={[0, turn, i * 1.3]} scale={[1.7, 0.8, 0.25]}>
            <octahedronGeometry args={[0.02]} />
            <meshStandardMaterial color={GOLD} metalness={0.45} roughness={0.45} />
          </mesh>
        )
      })}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.084, 0.89, 0.166]} rotation={[-0.083, 0, s * 0.043]}>
            <boxGeometry args={[0.02, 0.93, 0.008]} />
            <meshStandardMaterial color={GOLD} metalness={0.4} roughness={0.5} />
          </mesh>
          <Ball at={[s * 0.125, 1.355, -0.005]} r={0.09} scale={[1, 0.6, 1]} colour={COAT} />
        </group>
      ))}
      {/* High collar, purple inside, gold along the top */}
      <mesh position={[0, 1.45, -0.012]} rotation-y={0.75}>
        <cylinderGeometry args={[0.128, 0.078, 0.17, 22, 1, true, 0, Math.PI * 2 - 1.5]} />
        <meshStandardMaterial color={COAT} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.45, -0.012]} rotation-y={0.75} scale={0.985}>
        <cylinderGeometry args={[0.128, 0.078, 0.17, 22, 1, true, 0, Math.PI * 2 - 1.5]} />
        <meshStandardMaterial color={LINING} roughness={0.85} side={1} />
      </mesh>
      <mesh position={[0, 1.534, -0.012]} rotation-y={0.75}>
        <cylinderGeometry args={[0.13, 0.129, 0.012, 22, 1, true, 0, Math.PI * 2 - 1.5]} />
        <meshStandardMaterial color={GOLD} metalness={0.4} roughness={0.5} side={2} />
      </mesh>
      <Tube through={STRAP} r={0.015} colour={LEATHER} />
      {/* The flask */}
      <group position={[0.115, 0.9, 0.175]} rotation-z={-0.12}>
        <mesh>
          <boxGeometry args={[0.07, 0.1, 0.03]} />
          <meshStandardMaterial color={GOLD} metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.065, 0]}>
          <cylinderGeometry args={[0.013, 0.013, 0.03, 10]} />
          <meshStandardMaterial color={GOLD} metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <octahedronGeometry args={[0.017]} />
          <meshStandardMaterial color="#3a78ff" emissive="#1f4ad0" emissiveIntensity={0.8} roughness={0.2} />
        </mesh>
      </group>
      {ARMS.map((a, i) => (
        <group key={i}>
          <Tube through={a} r={0.047} colour={COAT} />
          <Ball at={[a[3][0], a[3][1], a[3][2]]} r={0.056} scale={[1, 0.8, 0.9]} colour={SHIRT} />
        </group>
      ))}
      {/* A plate, being dried for longer than it needs */}
      <group position={[-0.045, 1.2, 0.35]} rotation-x={Math.PI / 2 - 0.25}>
        <mesh>
          <cylinderGeometry args={[0.115, 0.075, 0.016, 30]} />
          <meshStandardMaterial color="#f4efe4" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.009, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.092, 0.003, 6, 34]} />
          <meshStandardMaterial color="#3a5a9c" roughness={0.4} />
        </mesh>
      </group>
      <Ball at={[-0.125, 1.155, 0.335]} r={0.035} scale={[1, 1, 0.8]} colour={SKIN} />
      <group ref={cloth}>
        <Ball at={[0.015, 1.2, 0.385]} r={0.05} scale={[1.1, 0.95, 0.4]} colour="#c96a52" />
        <Ball at={[0.035, 1.205, 0.4]} r={0.033} scale={[1.1, 0.9, 0.7]} colour={SKIN} />
      </group>
      <Ball at={[0, 1.44, 0]} r={0.05} scale={[1, 1.4, 1]} colour={SKIN} />
      <group ref={head} position={[0, 1.48, 0.01]} rotation={[-0.07, 0, 0.05]}>
        <CurlyHead skin={SKIN} hair="#2a1b17" stubble="#d3aa91" />
      </group>
      <pointLight position={[0.2, 1.65, 1]} intensity={1.5} distance={2.2} color="#ffe2c4" />
    </group>
  )
}
