/**
 * The Raven · Botty, a small oblong robot with luminous eyes.
 *
 * After his picture (`crew/botty/1.webp`): a rounded white shell with worn
 * orange edges, a dark face with two teal eyes and a smile, an orange lamp on
 * an aerial, stubby feet and a raised hand. He stands beside his chest in the
 * control room and on the bar in the tavern.
 */
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group, MeshBasicMaterial } from "three"

const SHELL = "#efe3cf"
const RUST = "#c8702c"
const FACE = "#14182a"
const EYE = "#4fe0d2"

/** About half a metre tall, standing at the origin and facing +z. */
export function Botty({ animate }: { animate: boolean }) {
  const body = useRef<Group>(null)
  const hand = useRef<Group>(null)
  const lamp = useRef<MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    if (body.current) body.current.rotation.z = Math.sin(t * 1.1) * 0.04
    if (hand.current) hand.current.rotation.z = -0.5 + Math.sin(t * 2.2) * 0.18
    lamp.current?.color.set(Math.sin(t * 2) > 0 ? "#ffb04a" : "#d9651f")
  })
  return (
    <group name="botty">
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.11, 0.045, 0.03]} scale={[1, 0.55, 1.3]}>
          <sphereGeometry args={[0.075, 14, 10]} />
          <meshStandardMaterial color={SHELL} roughness={0.8} />
        </mesh>
      ))}
      <group ref={body} position={[0, 0.24, 0]}>
        {/* The shell, lying on its side */}
        <mesh rotation-z={Math.PI / 2}>
          <capsuleGeometry args={[0.15, 0.2, 8, 20]} />
          <meshStandardMaterial color={SHELL} roughness={0.75} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.17, 0, 0]} rotation-y={Math.PI / 2}>
            <torusGeometry args={[0.135, 0.018, 8, 24]} />
            <meshStandardMaterial color={RUST} roughness={0.7} />
          </mesh>
        ))}
        <mesh position={[0, 0.01, 0.08]} rotation-z={Math.PI / 2} scale={[1, 1, 0.75]}>
          <capsuleGeometry args={[0.105, 0.12, 8, 18]} />
          <meshStandardMaterial color={FACE} roughness={0.25} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.065, 0.025, 0.165]} scale={[0.75, 1.1, 0.3]}>
            <sphereGeometry args={[0.033, 14, 12]} />
            <meshBasicMaterial color={EYE} toneMapped={false} />
          </mesh>
        ))}
        <mesh position={[0, -0.022, 0.162]} rotation-z={Math.PI}>
          <torusGeometry args={[0.022, 0.006, 6, 14, Math.PI]} />
          <meshBasicMaterial color={EYE} toneMapped={false} />
        </mesh>
        {/* Aerial and lamp */}
        <mesh position={[-0.05, 0.19, 0]}>
          <cylinderGeometry args={[0.01, 0.014, 0.1, 8]} />
          <meshStandardMaterial color="#8d8a84" metalness={0.7} roughness={0.4} />
        </mesh>
        <mesh position={[-0.05, 0.265, 0]}>
          <sphereGeometry args={[0.038, 14, 12]} />
          <meshBasicMaterial ref={lamp} color="#ffb04a" toneMapped={false} />
        </mesh>
        {/* One hand up, one hand down */}
        <group ref={hand} position={[0.25, 0.03, 0.02]} rotation-z={-0.5}>
          <Arm />
        </group>
        <group position={[-0.25, -0.02, 0.02]} rotation-z={2.3}>
          <Arm />
        </group>
      </group>
      <pointLight position={[0, 0.35, 0.4]} intensity={0.5} distance={1.4} color={EYE} />
    </group>
  )
}

function Arm() {
  return (
    <>
      <mesh position={[0, 0.045, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.09, 8]} />
        <meshStandardMaterial color={RUST} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.115, 0]}>
        <sphereGeometry args={[0.036, 12, 10]} />
        <meshStandardMaterial color={SHELL} roughness={0.8} />
      </mesh>
    </>
  )
}
