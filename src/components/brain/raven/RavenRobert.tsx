/**
 * The Raven · Robert the Wizard, reading his orb in the control room.
 *
 * After his picture (`crew/robert/1.webp`): brown curls, round spectacles, a
 * blue coat edged in gold over a pale shirt, bottles on his belt and the orb
 * between his hands. He has no
 * wand, so nothing long and thin shows behind the orb.
 */
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group, MeshBasicMaterial } from "three"
import { Ball, CurlyHead, Legs, Tube, type V } from "./RavenFigure"

const COAT = "#213c86"
const GOLD = "#c99a3e"
const SHIRT = "#e6dcc6"
const SKIN = "#dca988"
const LEATHER = "#5a3520"

const ARMS: readonly (readonly V[])[] = [
  [[-0.17, 1.24, 0], [-0.29, 1.06, 0.04], [-0.25, 1.14, 0.2], [-0.15, 1.24, 0.29]],
  [[0.17, 1.24, 0], [0.28, 1.02, 0.03], [0.19, 0.95, 0.19], [0.06, 0.96, 0.31]],
]

/** About 1.6 m tall, facing +z. */
export function Robert({ animate }: { animate: boolean }) {
  const head = useRef<Group>(null)
  const orb = useRef<Group>(null)
  const mist = useRef<MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    if (head.current) head.current.rotation.set(0.16 + Math.sin(t * 0.7) * 0.05, Math.sin(t * 0.5) * 0.12, 0)
    if (orb.current) {
      orb.current.position.y = 1.1 + Math.sin(t * 1.3) * 0.012
      orb.current.rotation.y = t * 0.5
    }
    if (mist.current) mist.current.opacity = 0.32 + Math.sin(t * 1.9) * 0.1
  })
  return (
    <group name="robert">
      <Legs colour="#33241b" boots="#24150d" />
      <Ball at={[0, 1.04, 0.01]} r={0.165} scale={[0.86, 1.5, 0.7]} colour={SHIRT} />
      {/* The coat, open at the front, with a gold hem and a turned-up collar */}
      <mesh position={[0, 0.86, 0]} scale={[1, 1, 0.8]} rotation-y={0.42}>
        <cylinderGeometry args={[0.18, 0.27, 0.78, 28, 1, true, 0, Math.PI * 2 - 0.84]} />
        <meshStandardMaterial color={COAT} roughness={0.8} side={2} />
      </mesh>
      <mesh position={[0, 0.47, 0]} scale={[1, 1, 0.8]} rotation-y={0.42}>
        <cylinderGeometry args={[0.27, 0.273, 0.03, 28, 1, true, 0, Math.PI * 2 - 0.84]} />
        <meshStandardMaterial color={GOLD} metalness={0.4} roughness={0.5} side={2} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.088, 0.86, 0.172]} rotation={[-0.09, 0, s * 0.045]}>
            <boxGeometry args={[0.018, 0.77, 0.008]} />
            <meshStandardMaterial color={GOLD} metalness={0.4} roughness={0.5} />
          </mesh>
          <Ball at={[s * 0.13, 1.25, -0.005]} r={0.095} scale={[1, 0.62, 1]} colour={COAT} />
        </group>
      ))}
      <mesh position={[0, 1.33, -0.012]} rotation-y={0.8}>
        <cylinderGeometry args={[0.115, 0.08, 0.13, 20, 1, true, 0, Math.PI * 2 - 1.6]} />
        <meshStandardMaterial color={COAT} roughness={0.8} side={2} />
      </mesh>
      <mesh position={[0, 0.86, 0]} scale={[1, 1, 0.8]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.165, 0.02, 8, 28]} />
        <meshStandardMaterial color={LEATHER} roughness={0.7} />
      </mesh>
      {[["#4a9bd8", -0.05], ["#5cb86a", 0.0], ["#c46ad0", 0.05]].map(([colour, x]) => (
        <mesh key={colour} position={[x as number, 0.8, 0.15]}>
          <capsuleGeometry args={[0.015, 0.05, 4, 10]} />
          <meshStandardMaterial color={colour as string} emissive={colour as string} emissiveIntensity={0.35} roughness={0.2} />
        </mesh>
      ))}
      {ARMS.map((a, i) => (
        <Tube key={i} through={a} r={0.052} colour={COAT} />
      ))}
      <Ball at={[-0.165, 1.225, 0.275]} r={0.056} scale={[0.9, 0.7, 0.9]} colour={SHIRT} />
      <Ball at={[0.09, 0.957, 0.29]} r={0.056} scale={[0.9, 0.8, 0.9]} colour={SHIRT} />
      {/* One hand under the orb, one above */}
      <Ball at={[-0.1, 1.255, 0.33]} r={0.036} scale={[1.4, 0.5, 1]} colour={SKIN} />
      <Ball at={[0.01, 0.968, 0.35]} r={0.042} scale={[1.4, 0.5, 1.1]} colour={SKIN} />
      <group ref={orb} position={[0, 1.1, 0.35]}>
        <mesh>
          <sphereGeometry args={[0.105, 26, 20]} />
          <meshBasicMaterial ref={mist} color="#3aa8ff" transparent opacity={0.36} toneMapped={false} />
        </mesh>
        {[0, 1, 2, 3, 4].map((n) => (
          <mesh key={n} position={[Math.sin(n * 1.4) * 0.05, -0.045 + (n % 3) * 0.03, Math.cos(n * 1.4) * 0.05]}>
            <coneGeometry args={[0.016, 0.05, 5]} />
            <meshBasicMaterial color="#d8f4ff" toneMapped={false} />
          </mesh>
        ))}
        <mesh rotation={[0.5, 0, 0.4]}>
          <torusGeometry args={[0.125, 0.0025, 6, 40]} />
          <meshBasicMaterial color="#8fd6ff" toneMapped={false} />
        </mesh>
        <pointLight intensity={0.6} distance={1.5} color="#6ac0ff" />
      </group>
      <Ball at={[0, 1.33, 0]} r={0.052} scale={[1, 1.3, 1]} colour={SKIN} />
      <group ref={head} position={[0, 1.36, 0.015]} rotation-x={0.16}>
        <CurlyHead skin={SKIN} hair="#4f3019">
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.036, 0.012, 0.102]} rotation-y={s * 0.12}>
              <torusGeometry args={[0.027, 0.0036, 8, 26]} />
              <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, 0.018, 0.106]} rotation-z={Math.PI / 2}>
            <capsuleGeometry args={[0.0026, 0.014, 4, 6]} />
            <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.3} />
          </mesh>
        </CurlyHead>
      </group>
      <pointLight position={[0.1, 1.55, 0.95]} intensity={0.8} distance={2} color="#ffe2c4" />
    </group>
  )
}
