/**
 * The Raven · Storyella, a small fairy made mostly of light.
 *
 * After her pictures (`crew/storyella/`): long golden hair, a dress of gold
 * petals and two pairs of amber-glass wings with veins in them. “Movement and
 * light do the rest” (docs/dwmw-canon.md), so she flies slow circles, lights
 * what she passes and leaves a few sparks behind. With motion off she hovers.
 */
import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { AdditiveBlending, DoubleSide, Shape, type Group, type Mesh } from "three"

const GOLD = "#ffcf6a"
const SPARKS = 9

function wingShape(length: number, width: number) {
  const s = new Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(length * 0.2, width * 0.9, length * 0.8, width * 1.25, length, width * 0.75)
  s.bezierCurveTo(length * 1.08, width * 0.25, length * 0.5, -width * 0.2, 0, 0)
  return s
}

/** Circles `at`, about 40 cm tall. `reach` is how wide she flies. */
export function Storyella({ at, reach, animate }: { at: readonly [number, number, number]; reach: number; animate: boolean }) {
  const root = useRef<Group>(null)
  const wings = useRef<(Group | null)[]>([])
  const sparks = useRef<(Mesh | null)[]>([])
  const upper = useMemo(() => wingShape(0.34, 0.2), [])
  const lower = useMemo(() => wingShape(0.22, 0.12), [])
  const place = (t: number) => [at[0] + Math.sin(t) * reach, at[1] + Math.sin(t * 2.3) * 0.12, at[2] + Math.cos(t) * reach * 0.6] as const

  useFrame(({ clock }) => {
    const now = animate ? clock.getElapsedTime() : 0
    const t = now * 0.55
    const [x, y, z] = place(t)
    if (root.current) {
      root.current.position.set(x, y, z)
      // Faces you, and leans the way she's going.
      root.current.rotation.set(0, Math.cos(t) * 0.6, animate ? -Math.cos(t) * 0.25 : 0)
    }
    wings.current.forEach((w, i) => {
      const side = i % 2 ? 1 : -1
      if (w) w.rotation.y = side * (0.35 + (animate ? Math.sin(now * 16) * 0.4 : 0))
    })
    sparks.current.forEach((s, i) => {
      if (!s) return
      const back = (i + 1) * 0.11 + ((now * 0.4) % 0.11)
      const p = place(t - back)
      s.visible = animate
      s.position.set(p[0] + Math.sin(i * 9) * 0.04, p[1] - back * 0.28, p[2])
      s.scale.setScalar(Math.max(0.05, 1 - back))
    })
  })

  return (
    <group name="storyella">
      <group ref={root} position={[at[0], at[1], at[2]]}>
        {/* Dress: a ring of petals */}
        <mesh position={[0, -0.02, 0]}>
          <coneGeometry args={[0.075, 0.18, 14]} />
          <meshStandardMaterial color="#b8741f" emissive="#7a4210" emissiveIntensity={0.35} roughness={0.5} />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} position={[Math.sin((i / 8) * Math.PI * 2) * 0.062, -0.095, Math.cos((i / 8) * Math.PI * 2) * 0.062]} scale={[0.8, 1.7, 0.8]}>
            <sphereGeometry args={[0.03, 10, 8]} />
            <meshStandardMaterial color="#d9962f" emissive="#8a4e12" emissiveIntensity={0.35} roughness={0.5} />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.022, -0.17, 0]}>
              <capsuleGeometry args={[0.011, 0.09, 4, 8]} />
              <meshStandardMaterial color="#f0c39a" emissive="#5a3214" emissiveIntensity={0.25} />
            </mesh>
            <mesh position={[s * 0.068, 0.035, 0.012]} rotation-z={s * 0.75}>
              <capsuleGeometry args={[0.009, 0.09, 4, 8]} />
              <meshStandardMaterial color="#f0c39a" emissive="#5a3214" emissiveIntensity={0.25} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.115, 0]}>
          <sphereGeometry args={[0.044, 18, 14]} />
          <meshStandardMaterial color="#f5cda6" emissive="#5a3214" emissiveIntensity={0.25} />
        </mesh>
        {/* Hair, long and loose */}
        <mesh position={[0, 0.128, -0.014]} scale={[1.12, 1.02, 1]}>
          <sphereGeometry args={[0.047, 16, 12]} />
          <meshStandardMaterial color="#b9772a" emissive="#6a3a0c" emissiveIntensity={0.3} roughness={0.9} />
        </mesh>
        {[[-0.036, 0.055, -0.012], [0.036, 0.055, -0.012], [0, 0.045, -0.035]].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <capsuleGeometry args={[0.021, 0.1, 4, 10]} />
            <meshStandardMaterial color="#b9772a" emissive="#6a3a0c" emissiveIntensity={0.3} roughness={0.9} />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.016, 0.117, 0.042]}>
            <sphereGeometry args={[0.0055, 8, 6]} />
            <meshBasicMaterial color="#3a2010" />
          </mesh>
        ))}
        {/* Amber glass, two pairs */}
        {[upper, upper, lower, lower].map((shape, i) => (
          <group key={i} ref={(g) => void (wings.current[i] = g)} position={[0, i < 2 ? 0.03 : 0.015, -0.035]}>
            <group scale={[i % 2 ? 1 : -1, i < 2 ? 1 : -1, 1]}>
              <mesh>
                <shapeGeometry args={[shape, 18]} />
                <meshBasicMaterial color="#ff9d2e" transparent opacity={0.5} side={DoubleSide} depthWrite={false} blending={AdditiveBlending} />
              </mesh>
              {(i < 2 ? [0.32, 0.6, 0.9] : [0.35, 0.75]).map((a) => (
                <mesh key={a} position={[(i < 2 ? 0.15 : 0.095) * Math.cos(a), (i < 2 ? 0.15 : 0.095) * Math.sin(a), 0.002]} rotation-z={a}>
                  <planeGeometry args={[i < 2 ? 0.28 : 0.18, 0.004]} />
                  <meshBasicMaterial color="#ffe6b0" side={DoubleSide} transparent opacity={0.85} toneMapped={false} />
                </mesh>
              ))}
            </group>
          </group>
        ))}
        <pointLight position={[0, 0.3, 0.55]} intensity={0.9} distance={3} decay={1.6} color={GOLD} />
        {/* Something big enough to press */}
        <mesh visible={false}>
          <sphereGeometry args={[0.3, 8, 6]} />
        </mesh>
      </group>
      {Array.from({ length: SPARKS }, (_, i) => (
        <mesh key={i} ref={(m) => void (sparks.current[i] = m)} visible={false}>
          <sphereGeometry args={[0.012, 6, 5]} />
          <meshBasicMaterial color={GOLD} transparent opacity={0.8} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
