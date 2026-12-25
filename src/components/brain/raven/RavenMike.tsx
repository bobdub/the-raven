/**
 * The Raven · Mike, standing by the console in the control room.
 *
 * After his pictures (`crew/dragon/`): a grown reptilian man, charcoal scales
 * split by molten orange, spines swept back, gold-orange eyes, a black jacket
 * with lit panels. He is drawn here on a day when he isn't a dragon, and has nothing to do with Ember, so no
 * wings and no blue.
 */
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group, MeshStandardMaterial } from "three"
import { Ball, Tube, type V } from "./RavenFigure"

const SCALE = "#484645"
const SCALE_LIGHT = "#625f5c"
const JACKET = "#1c1b1d"
const PLATE = "#2c2a2b"
const MOLTEN = "#ff5410"

const LEGS: readonly (readonly V[])[] = [-1, 1].map((s) => [[s * 0.09, 0.78, 0], [s * 0.11, 0.5, 0.02], [s * 0.12, 0.1, 0]] as V[])
/** One hand in a pocket, one resting on his hip. */
const ARMS: readonly (readonly V[])[] = [
  [[-0.2, 1.24, 0], [-0.31, 1.06, 0.0], [-0.3, 0.9, 0.09], [-0.19, 0.83, 0.13]],
  [[0.2, 1.24, 0], [0.3, 1.05, -0.02], [0.27, 0.88, 0.06], [0.15, 0.8, 0.13]],
]
const CRACKS: readonly (readonly V[])[] = [
  [[0, 1.36, 0.112], [0.018, 1.29, 0.135], [-0.014, 1.2, 0.158], [0.012, 1.1, 0.165], [0, 0.98, 0.155]],
  [[0.018, 1.29, 0.134], [0.05, 1.25, 0.128], [0.055, 1.2, 0.138]],
  [[-0.014, 1.2, 0.156], [-0.05, 1.15, 0.148], [-0.055, 1.08, 0.148]],
]
/** Spines: out from the back of the skull, longest at the crown. */
const SPINES = [-2, -1, 0, 1, 2].flatMap((c) => [0, 1, 2, 3].map((r) => ({ x: c * (0.032 + r * 0.003), row: r, size: 0.2 - Math.abs(c) * 0.018 - r * 0.018 })))

/** About 1.65 m tall, facing +z. */
export function Mike({ animate }: { animate: boolean }) {
  const head = useRef<Group>(null)
  const chest = useRef<Group>(null)
  const heat = useRef<(MeshStandardMaterial | null)[]>([])
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    if (head.current) head.current.rotation.y = Math.sin(t * 0.45) * 0.22
    if (chest.current) chest.current.scale.z = 1 + Math.sin(t * 1.2) * 0.012
    heat.current.forEach((m) => m && (m.emissiveIntensity = 1.1 + Math.sin(t * 1.2) * 0.35))
  })
  return (
    <group name="mike">
      {LEGS.map((l, i) => (
        <group key={i}>
          <Tube through={l} r={0.082} colour="#1d1a19" />
          <Ball at={[(i ? 1 : -1) * 0.12, 0.05, 0.05]} r={0.085} scale={[0.85, 0.6, 1.5]} colour="#14110f" />
        </group>
      ))}
      <Ball at={[0, 0.81, 0]} r={0.17} scale={[1, 0.62, 0.8]} colour="#1d1a19" />
      <group ref={chest}>
        {/* Scaled chest inside an open jacket */}
        <Ball at={[0, 1.08, 0.02]} r={0.2} scale={[0.82, 1.35, 0.72]} colour={SCALE} />
        <mesh position={[0, 1.02, 0]} scale={[1, 1, 0.78]} rotation-y={0.62}>
          <cylinderGeometry args={[0.235, 0.205, 0.5, 24, 1, true, 0, Math.PI * 2 - 1.24]} />
          <meshStandardMaterial color={JACKET} roughness={0.55} metalness={0.25} side={2} />
        </mesh>
        <Ball at={[0, 1.24, -0.015]} r={0.2} scale={[1.16, 0.42, 0.78]} colour={JACKET} />
        {CRACKS.map((c, i) => (
          <Tube key={i} through={c} r={i ? 0.007 : 0.012} colour="#501000" glow={MOLTEN} />
        ))}
        {/* Lit panels down each side of the jacket */}
        {[-1, 1].flatMap((s) =>
          [0, 1, 2].map((n) => (
            <mesh key={`${s}${n}`} position={[s * 0.163, 1.17 - n * 0.09, 0.142 - n * 0.004]} rotation-y={s * 0.72}>
              <boxGeometry args={[0.07, 0.04, 0.012]} />
              <meshStandardMaterial ref={(m) => void (heat.current[(s + 1) * 2 + n] = m)} color="#4a1c00" emissive="#ff7a1a" emissiveIntensity={1.1} />
            </mesh>
          )),
        )}
        {ARMS.map((a, i) => (
          <group key={i}>
            <Tube through={a} r={0.066} colour={JACKET} />
            {[0, 1, 2].map((n) => (
              <Ball key={n} at={[(i ? 1 : -1) * (0.225 + n * 0.03), 1.245 - n * 0.06, 0]} r={0.084} scale={[0.95, 0.55, 1.05]} colour={PLATE} />
            ))}
          </group>
        ))}
        {/* The hand on his hip; the other's in a pocket */}
        <Ball at={[-0.175, 0.83, 0.15]} r={0.045} scale={[1.2, 0.8, 0.8]} colour={SCALE_LIGHT} />
      </group>
      <Tube through={NECK} r={0.078} colour={SCALE} />
      <group ref={head} position={[0, 1.48, 0.03]}>
        <Ball at={[0, 0.03, -0.01]} r={0.105} scale={[0.92, 0.88, 1.08]} colour={SCALE} />
        {/* Snout and jaw */}
        <Ball at={[0, 0.005, 0.115]} r={0.075} scale={[0.86, 0.6, 1.4]} colour={SCALE_LIGHT} />
        <Ball at={[0, -0.045, 0.085]} r={0.066} scale={[0.86, 0.42, 1.5]} colour={SCALE} />
        <Tube through={MOUTH} r={0.0035} colour="#120d0b" />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Ball at={[s * 0.026, 0.022, 0.208]} r={0.006} colour="#120d0b" />
            <Ball at={[s * 0.06, 0.062, 0.068]} r={0.034} scale={[1.1, 0.45, 1.4]} colour="#383331" />
            <mesh position={[s * 0.062, 0.043, 0.084]} scale={[0.8, 0.85, 1]}>
              <sphereGeometry args={[0.02, 14, 10]} />
              <meshBasicMaterial color="#ffab2e" toneMapped={false} />
            </mesh>
            <mesh position={[s * 0.066, 0.043, 0.102]} scale={[0.35, 1, 0.5]}>
              <sphereGeometry args={[0.011, 8, 8]} />
              <meshBasicMaterial color="#140a04" />
            </mesh>
            <Tube through={s < 0 ? CHEEK_L : CHEEK_R} r={0.006} colour="#501000" glow={MOLTEN} />
          </group>
        ))}
        {SPINES.map(({ x, row, size }, i) => (
          <group key={i} position={[x, 0.112 - row * 0.032 - Math.abs(x) * 0.35, 0.01 - row * 0.032]} rotation={[-1.05 - row * 0.22, 0, -x * 5]}>
            <mesh position={[0, size / 2, 0]}>
              <coneGeometry args={[0.022, size, 6]} />
              <meshStandardMaterial color={row % 2 ? SCALE_LIGHT : "#7a7068"} roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>
      <pointLight position={[0.1, 1.55, 0.9]} intensity={2} distance={2.4} color="#ffe6cf" />
      <pointLight position={[0, 1.6, -0.5]} intensity={0.8} distance={1.3} color="#ff8a3a" />
    </group>
  )
}

const NECK: readonly V[] = [[0, 1.2, 0.0], [0, 1.34, 0.02], [0, 1.48, 0.02]]
const MOUTH: readonly V[] = [[-0.064, -0.02, 0.06], [-0.05, -0.024, 0.16], [0, -0.02, 0.215], [0.05, -0.024, 0.16], [0.064, -0.02, 0.06]]
const CHEEK_L: readonly V[] = [[-0.094, 0.02, 0.03], [-0.098, -0.02, 0.0], [-0.08, -0.06, 0.0], [-0.07, -0.12, 0.03]]
const CHEEK_R: readonly V[] = CHEEK_L.map(([x, y, z]) => [-x, y, z] as V)
