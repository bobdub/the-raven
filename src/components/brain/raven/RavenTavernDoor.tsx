/**
 * The Raven · the door between the control room and The Green Cat & Red Dragon.
 *
 * A teleporter, after the one on the Swarm Space ship: the same oak door on
 * both sides, with iron straps, firelight through a little window, a sign for
 * where it goes and a lamp over it. It works wherever she is, and costs
 * nothing either way. Here the light round the frame and the ring on the floor
 * say it is no ordinary door. The lamp is Bob's green while her paw prints
 * lead here, and amber otherwise.
 */
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group, MeshBasicMaterial } from "three"
import { DoorSign } from "./RavenCabin"

const OAK = ["#7a4a26", "#6b4020", "#84522c"]
const FRAME = "#4a2f1a"
const IRON = "#2a2420"
const BRASS = "#c9983f"
const GOLD = "#ffb347"
const W = 0.96
const H = 2.1

/** Stands at the origin against a wall behind it, facing +z. */
export function TavernDoor({ sign, green, animate }: { sign: string; green: boolean; animate: boolean }) {
  const edge = useRef<Group>(null)
  const rings = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    edge.current?.children.forEach((c, i) => {
      const m = (c as unknown as { material: MeshBasicMaterial }).material
      m.opacity = 0.7 + Math.sin(t * 2.2 - i * 1.1) * 0.3
    })
    rings.current?.children.forEach((c, i) => c.scale.setScalar(0.45 + ((t * 0.22 + i / 3) % 1) * 0.55))
  })
  const plank = W / 5
  const lamp = green ? "#5fe08a" : GOLD
  return (
    <group name="tavern-door">
      {OAK.concat(OAK[0], OAK[1]).map((c, i) => (
        <mesh key={i} position={[-W / 2 + plank * (i + 0.5), H / 2, 0.02]}>
          <boxGeometry args={[plank - 0.012, H, 0.07]} />
          <meshStandardMaterial color={c} roughness={0.85} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (W / 2 + 0.06), H / 2 + 0.05, 0.03]}>
          <boxGeometry args={[0.12, H + 0.1, 0.16]} />
          <meshStandardMaterial color={FRAME} roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, H + 0.06, 0.03]}>
        <boxGeometry args={[W + 0.24, 0.12, 0.17]} />
        <meshStandardMaterial color={FRAME} roughness={0.85} />
      </mesh>
      {[0.4, 1.12].map((y) => (
        <mesh key={y} position={[0, y, 0.062]}>
          <boxGeometry args={[W - 0.08, 0.06, 0.02]} />
          <meshStandardMaterial color={IRON} metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[W / 2 - 0.16, 0.92, 0.08]}>
        <torusGeometry args={[0.06, 0.012, 6, 18]} />
        <meshStandardMaterial color={BRASS} metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Firelight from the other side */}
      <mesh position={[0, 1.36, 0.062]}>
        <planeGeometry args={[0.36, 0.28]} />
        <meshBasicMaterial color="#ffb45a" toneMapped={false} />
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} position={[0, 1.36, 0.07]}>
          <boxGeometry args={i ? [0.36, 0.022, 0.02] : [0.022, 0.28, 0.02]} />
          <meshStandardMaterial color={IRON} />
        </mesh>
      ))}
      <DoorSign text={sign} position={[0, 1.72, 0.08]} />
      <group scale={0.62} position={[0, 0.68, 0.082]}>
        <DoorSign text="TELEPORTER" position={[0, 0, 0]} />
      </group>
      {/* The light round the frame, top and both sides */}
      <group ref={edge}>
        {([[-(W / 2 + 0.005), H / 2, 0.025, H], [0, H - 0.005, W, 0.025], [W / 2 + 0.005, H / 2, 0.025, H]] as const).map(([x, y, w, h]) => (
          <mesh key={x} position={[x, y, 0.118]}>
            <planeGeometry args={[w, h]} />
            <meshBasicMaterial color={GOLD} transparent toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* Rings on the floor, opening outwards */}
      <group ref={rings} position={[0, 0.018, 0.62]}>
        {[0.45, 0.72, 1].map((s) => (
          <mesh key={s} rotation-x={-Math.PI / 2} scale={s}>
            <ringGeometry args={[0.42, 0.45, 40]} />
            <meshBasicMaterial color={GOLD} transparent opacity={0.75} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 2.32, 0.08]}>
        <sphereGeometry args={[0.07, 12, 8]} />
        <meshBasicMaterial color={lamp} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 1.5, 0.8]} intensity={2.4} distance={3} color={lamp} />
    </group>
  )
}
