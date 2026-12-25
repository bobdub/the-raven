/**
 * The Raven · Ember on her cushion in the cabin, in 3D: the warm egg, the
 * hatchling, and the five ages after it. The cushion never changes size.
 * Matches her pictures (`crew/ember/1.webp` and RavenEmberPicture.tsx).
 */
import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { DoubleSide, Shape, type Group, type MeshStandardMaterial } from "three"
import type { EmberState } from "../../../lib/raven/care"
import type { Nature } from "../../../lib/raven/ember"
import { BLUES, NATURE_COLOUR, PLAIN_COLOUR } from "./RavenEmberPicture"

const CREAM = "#ffe3ad"

export function EmberCushion({ stage, age = 0, nature, animate }: { stage: Exclude<EmberState["stage"], "none">; /** 0 hatchling to 5 full-grown. */ age?: number; nature?: Nature; animate: boolean }) {
  const body = useRef<Group>(null)
  const shell = useRef<MeshStandardMaterial>(null)
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    if (shell.current) shell.current.emissiveIntensity = 0.45 + Math.sin(t * 1.4) * 0.2
    if (body.current && stage === "hatched") {
      // The bigger she is, the slower she moves.
      const pace = 1 - age * 0.12
      body.current.position.y = 0.17 + Math.abs(Math.sin(t * 1.2 * pace)) * 0.02 * pace
      body.current.rotation.y = -0.35 * pace + Math.sin(t * 0.5 * pace) * 0.2 * pace
    }
  })
  return (
    <group name="ember" userData={{ stage, age, nature }}>
      <mesh position={[0, 0.07, 0]} scale={[1, 0.3, 1]}>
        <sphereGeometry args={[0.3, 24, 14]} />
        <meshStandardMaterial color="#7a2f3a" roughness={0.95} />
      </mesh>
      <pointLight position={[0, 0.5 + age * 0.08, 0.4 + age * 0.05]} intensity={0.9 + age * 0.12} distance={1.6 + age * 0.15} color="#ff9a4a" />
      <group ref={body} position={[0, 0.17, 0]}>
        {stage === "egg" ? (
          <mesh position={[0, 0.14, 0]} scale={[0.8, 1.05, 0.8]}>
            <sphereGeometry args={[0.18, 24, 18]} />
            <meshStandardMaterial ref={shell} color="#4a94e0" emissive="#2f7fe0" emissiveIntensity={0.5} roughness={0.5} />
          </mesh>
        ) : (
          <Dragon age={age} tint={nature ? NATURE_COLOUR[nature] : PLAIN_COLOUR} />
        )}
      </group>
    </group>
  )
}

/** Body height and half-width, neck, head, horns and wing reach, in metres. She stays small enough for the cabin. */
const SIZES = [
  { h: 0.14, w: 0.12, neck: 0.05, head: 0.13, horn: 0.11, wing: 0, tail: 0.28 },
  { h: 0.17, w: 0.13, neck: 0.09, head: 0.125, horn: 0.13, wing: 0.24, tail: 0.32 },
  { h: 0.2, w: 0.145, neck: 0.15, head: 0.12, horn: 0.15, wing: 0.32, tail: 0.38 },
  { h: 0.23, w: 0.16, neck: 0.21, head: 0.12, horn: 0.17, wing: 0.4, tail: 0.44 },
  { h: 0.26, w: 0.18, neck: 0.26, head: 0.125, horn: 0.2, wing: 0.48, tail: 0.5 },
  { h: 0.29, w: 0.2, neck: 0.3, head: 0.13, horn: 0.23, wing: 0.55, tail: 0.56 },
] as const

/** One wing, held up and half open. */
function wingShape(r: number): Shape {
  const s = new Shape()
  s.moveTo(0, 0)
  s.quadraticCurveTo(r * 0.15, r * 0.6, r * 0.42, r * 0.85)
  s.quadraticCurveTo(r * 0.85, r * 0.8, r, r * 0.45)
  s.quadraticCurveTo(r * 0.82, r * 0.4, r * 0.86, r * 0.08)
  s.quadraticCurveTo(r * 0.62, r * 0.12, r * 0.6, -r * 0.16)
  s.quadraticCurveTo(r * 0.35, -r * 0.02, 0, -r * 0.2)
  return s
}

function Dragon({ age, tint }: { age: number; tint: string }) {
  const z = SIZES[age]
  const [light, scale, dark] = age ? BLUES[age] : ["#a9dcff", "#3f8fe0", "#2a5fb5"]
  const wing = useMemo(() => wingShape(SIZES[age].wing), [age])
  const long = age / 5
  const neckTop = z.h * 1.85 + z.neck
  const head = neckTop + z.head * 0.5
  return (
    <group>
      <mesh position={[0, z.h * 0.86, 0]} scale={[z.w / z.h, 1, z.w / z.h]}>
        <sphereGeometry args={[z.h, 20, 16]} />
        <meshStandardMaterial color={scale} roughness={0.7} />
      </mesh>
      <mesh position={[0, z.h * 0.8, z.w * 0.4]} scale={[(z.w / z.h) * 0.76, 0.85, (z.w / z.h) * 0.76]}>
        <sphereGeometry args={[z.h * 0.93, 18, 14]} />
        <meshStandardMaterial color={CREAM} roughness={0.8} />
      </mesh>
      {age > 0 && (
        <>
          <mesh position={[0, z.h * 1.5 + z.neck * 0.5, 0]}>
            <cylinderGeometry args={[z.head * 0.5, z.w * 0.66, z.h * 0.7 + z.neck, 16]} />
            <meshStandardMaterial color={scale} roughness={0.7} />
          </mesh>
          <mesh position={[0, z.h * 1.5 + z.neck * 0.5, z.w * 0.2]} scale={[1, 1, 0.8]}>
            <cylinderGeometry args={[z.head * 0.36, z.w * 0.52, z.h * 0.68 + z.neck, 16]} />
            <meshStandardMaterial color={CREAM} roughness={0.8} />
          </mesh>
        </>
      )}
      {/* Head and snout */}
      <group position={[0, head, 0.03]}>
        <mesh scale={[1 - long * 0.12, 1 - long * 0.05, 1]}>
          <sphereGeometry args={[z.head, 20, 16]} />
          <meshStandardMaterial color={scale} roughness={0.7} />
        </mesh>
        <mesh position={[0, -z.head * 0.3, z.head * (0.85 + long * 0.35)]} scale={[1, 0.7, 0.9 + long * 0.9]}>
          <sphereGeometry args={[z.head * 0.54, 16, 12]} />
          <meshStandardMaterial color={light} roughness={0.7} />
        </mesh>
        {/* Crest */}
        {age > 0 &&
          [-1, 0, 1].map((i) => (
            <mesh key={i} position={[i * z.head * 0.3, z.head * (1.04 - Math.abs(i) * 0.08), 0]} rotation-z={-i * 0.3}>
              <coneGeometry args={[0.016 + age * 0.002, 0.05 + age * 0.012, 6]} />
              <meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={0.25} />
            </mesh>
          ))}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * z.head * 0.46, z.head * 0.23, z.head * 0.75]} scale={[1, 1 - long * 0.35, 1]}>
              <sphereGeometry args={[z.head * (0.27 - long * 0.05), 14, 12]} />
              <meshStandardMaterial color="#c9822a" emissive="#c9822a" emissiveIntensity={long * 0.3} roughness={0.2} />
            </mesh>
            <mesh position={[s * z.head * 0.38, z.head * 0.35, z.head * 0.98]}>
              <sphereGeometry args={[0.01, 8, 6]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[s * z.head * 0.55, z.head * 0.75 + z.horn * 0.4, -z.head * (0.38 + long * 0.3)]} rotation={[-long * 0.5, 0, -s * 0.35]}>
              <coneGeometry args={[0.025 + age * 0.003, z.horn, 8]} />
              <meshStandardMaterial color={CREAM} />
            </mesh>
          </group>
        ))}
      </group>
      {[-1, 1].map((s) => (
        <group key={s}>
          {age === 0 ? (
            /* Wings, too small for anything yet */
            <mesh position={[s * 0.17, 0.2, -0.05]} rotation={[0, s * 0.5, -s * 0.9]} scale={[1, 1, 0.25]}>
              <coneGeometry args={[0.075, 0.2, 3]} />
              <meshStandardMaterial color={dark} roughness={0.8} />
            </mesh>
          ) : (
            <group position={[s * z.w * 0.55, z.h * 1.45, -z.w * 0.7]} rotation-y={s * 0.35} scale-x={s}>
              <mesh>
                <shapeGeometry args={[wing]} />
                <meshStandardMaterial color={tint} roughness={0.8} side={DoubleSide} />
              </mesh>
              {/* The bones, from the wrist */}
              {[[1, 0.45], [0.86, 0.08], [0.6, -0.16], [0, 0]].map(([x, y], i) => (
                <Bone key={i} from={[z.wing * 0.42, z.wing * 0.85]} to={[z.wing * x, z.wing * y]} r={i === 3 ? 0.014 + age * 0.002 : 0.007 + age * 0.001} colour={scale} />
              ))}
            </group>
          )}
          <mesh position={[s * z.w * 0.68, 0.01, z.w * 0.75]} scale={[0.8, 0.5, 1.2]}>
            <sphereGeometry args={[0.05 + age * 0.007, 12, 10]} />
            <meshStandardMaterial color={scale} roughness={0.7} />
          </mesh>
          {age > 0 && (
            <mesh position={[s * z.w * 0.95, z.h * 0.35, 0]} scale={[0.6, 1, 1]}>
              <sphereGeometry args={[z.h * 0.45, 14, 12]} />
              <meshStandardMaterial color={scale} roughness={0.7} />
            </mesh>
          )}
        </group>
      ))}
      <group rotation-y={-0.15}>
        <mesh position={[z.w * 0.8 + z.tail * 0.18, 0.04, -z.w * 0.3]} rotation={[Math.PI / 2, 0, -1.9]}>
          <coneGeometry args={[0.05 + age * 0.008, z.tail, 10]} />
          <meshStandardMaterial color={scale} roughness={0.7} />
        </mesh>
      </group>
    </group>
  )
}

function Bone({ from, to, r, colour }: { from: readonly [number, number]; to: readonly [number, number]; r: number; colour: string }) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  return (
    <mesh position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0.004]} rotation-z={Math.atan2(dy, dx) - Math.PI / 2}>
      <cylinderGeometry args={[r, r, Math.hypot(dx, dy), 6]} />
      <meshStandardMaterial color={colour} roughness={0.7} />
    </mesh>
  )
}
