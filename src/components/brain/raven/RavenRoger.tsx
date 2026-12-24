/**
 * The Raven · Roger, beside the bar in the tavern with his arms folded.
 *
 * After his pictures (`crew/roger/`): a man-shaped machine in worn bronze
 * plates, a smooth riveted head with a disc over each ear, lit amber eyes and
 * an amber lamp in his chest. The ship's instruments still speak for him too.
 */
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group, MeshBasicMaterial } from "three"
import { Tube, type V } from "./RavenFigure"

const BRONZE = "#a5713f"
const BRONZE_DARK = "#6e4727"
const JOINT = "#2a201a"
const LAMP = "#ffb03a"

const LEGS: readonly V[] = [[0.085, 0.8, 0], [0.095, 0.47, 0.02], [0.105, 0.1, 0]]
/** Folded: left forearm across, right forearm over it. */
const ARMS: readonly (readonly V[])[] = [
  [[-0.21, 1.27, 0], [-0.27, 1.1, 0.06], [-0.1, 1.07, 0.21], [0.12, 1.1, 0.2]],
  [[0.21, 1.27, 0], [0.27, 1.08, 0.06], [0.1, 1.13, 0.235], [-0.13, 1.15, 0.2]],
]

function Plate({ at, r, scale = [1, 1, 1], colour = BRONZE }: { at: V; r: number; scale?: V; colour?: string }) {
  return (
    <mesh position={[at[0], at[1], at[2]]} scale={[scale[0], scale[1], scale[2]]}>
      <sphereGeometry args={[r, 22, 16]} />
      <meshStandardMaterial color={colour} metalness={0.45} roughness={0.42} />
    </mesh>
  )
}

function Seam({ at, r, turn = [Math.PI / 2, 0, 0], thick = 0.004 }: { at: V; r: number; turn?: V; thick?: number }) {
  return (
    <mesh position={[at[0], at[1], at[2]]} rotation={[turn[0], turn[1], turn[2]]}>
      <torusGeometry args={[r, thick, 6, 30]} />
      <meshStandardMaterial color={JOINT} metalness={0.4} roughness={0.6} />
    </mesh>
  )
}

/** About 1.65 m tall, facing +z. */
export function Roger({ animate }: { animate: boolean }) {
  const head = useRef<Group>(null)
  const lamp = useRef<MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    // Looks from one thing to the next in small exact steps.
    const step = Math.floor(t / 2.4)
    const ease = Math.min(1, ((t / 2.4) % 1) * 5)
    const at = (n: number) => [0, 0.32, 0.1, -0.28][n % 4]
    if (head.current) head.current.rotation.y = at(step + 3) + (at(step) - at(step + 3)) * ease
    lamp.current?.color.set(Math.sin(t * 1.6) > -0.2 ? LAMP : "#c9771c")
  })
  return (
    <group name="roger">
      {[-1, 1].map((s) => (
        <group key={s} scale={[s, 1, 1]}>
          <Tube through={LEGS} r={0.042} colour={JOINT} metal={0.4} />
          <Plate at={[0.09, 0.66, 0.01]} r={0.085} scale={[0.9, 1.6, 0.95]} />
          <Plate at={[0.096, 0.46, 0.045]} r={0.054} colour={BRONZE_DARK} />
          <Plate at={[0.101, 0.28, 0.02]} r={0.07} scale={[0.85, 1.95, 0.95]} />
          <Plate at={[0.108, 0.05, 0.05]} r={0.075} scale={[0.85, 0.6, 1.6]} colour={BRONZE_DARK} />
          <Plate at={[0.225, 1.29, 0]} r={0.092} scale={[1, 0.95, 1.05]} />
          <Seam at={[0.225, 1.262, 0]} r={0.089} />
        </group>
      ))}
      <Plate at={[0, 0.83, 0]} r={0.15} scale={[1.05, 0.55, 0.78]} colour={BRONZE_DARK} />
      <Plate at={[0, 0.95, 0]} r={0.125} scale={[1, 0.85, 0.8]} colour={JOINT} />
      {[0, 1].map((n) => (
        <Plate key={n} at={[0, 0.915 + n * 0.055, 0.03]} r={0.112} scale={[0.95, 0.24, 0.78]} />
      ))}
      <Plate at={[0, 1.18, 0]} r={0.2} scale={[1.02, 0.88, 0.72]} />
      <Seam at={[0, 1.18, 0]} r={0.178} turn={[0, Math.PI / 2, 0]} thick={0.003} />
      <mesh position={[0, 1.268, 0.142]} rotation-x={-0.5}>
        <boxGeometry args={[0.056, 0.042, 0.02]} />
        <meshBasicMaterial ref={lamp} color={LAMP} toneMapped={false} />
      </mesh>
      {ARMS.map((a, i) => (
        <group key={i}>
          <Tube through={a} r={0.045} colour={i ? BRONZE : BRONZE_DARK} metal={0.45} />
          <Plate at={a[1]} r={0.06} colour={BRONZE_DARK} />
          <Seam at={[a[2][0], a[2][1], a[2][2]]} r={0.047} turn={[0, Math.PI / 2, 0]} />
          <Plate at={a[3]} r={0.043} scale={[1.35, 0.85, 0.7]} colour={i ? BRONZE : BRONZE_DARK} />
        </group>
      ))}
      {[0, 1, 2].map((n) => (
        <mesh key={n} position={[0, 1.345 + n * 0.026, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.048, 0.013, 8, 22]} />
          <meshStandardMaterial color={n % 2 ? BRONZE_DARK : JOINT} metalness={0.5} roughness={0.45} />
        </mesh>
      ))}
      <group ref={head} position={[0, 1.53, 0.01]}>
        <Plate at={[0, 0.015, -0.005]} r={0.105} scale={[0.88, 1.08, 1]} />
        <Plate at={[0, -0.055, 0.022]} r={0.076} scale={[0.88, 0.82, 1]} />
        <Seam at={[0, 0.02, -0.005]} r={0.107} turn={[0, Math.PI / 2, 0]} thick={0.0025} />
        <Seam at={[0, 0.062, -0.005]} r={0.093} thick={0.0025} />
        <Plate at={[0, -0.008, 0.1]} r={0.015} scale={[0.8, 1.7, 1]} />
        <mesh position={[0, -0.072, 0.096]} rotation-z={Math.PI / 2}>
          <capsuleGeometry args={[0.0035, 0.038, 4, 6]} />
          <meshStandardMaterial color={JOINT} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.037, 0.018, 0.088]} scale={[1, 1, 0.45]}>
              <sphereGeometry args={[0.022, 14, 10]} />
              <meshStandardMaterial color={JOINT} roughness={0.7} />
            </mesh>
            <mesh position={[s * 0.037, 0.018, 0.096]} scale={[1, 1, 0.4]}>
              <sphereGeometry args={[0.0145, 14, 10]} />
              <meshBasicMaterial color="#ffc85a" toneMapped={false} />
            </mesh>
            <mesh position={[s * 0.095, -0.005, 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.034, 0.038, 0.026, 20]} />
              <meshStandardMaterial color={BRONZE_DARK} metalness={0.5} roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>
      <pointLight position={[-0.15, 1.6, 0.95]} intensity={1.4} distance={2.1} color="#ffd9a8" />
    </group>
  )
}
