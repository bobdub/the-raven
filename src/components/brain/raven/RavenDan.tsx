/**
 * The Raven · Dan, in the tavern, in his mask.
 *
 * After his pictures (`crew/dan/`): a black and white mask with a tall fan and
 * a striped snout, a purple jacket and monarch wings. A bee keeps him company.
 * His face is never shown.
 */
import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { CanvasTexture, SRGBColorSpace, type Group } from "three"
import { Ball, Tube, type V } from "./RavenFigure"

const JACKET = "#7a2f8c"
const JACKET_DARK = "#4c1d5c"
const DARK = "#1b1620"
const BONE = "#efe8da"

/** One monarch wing, body side at the left. */
function wingTexture() {
  const c = document.createElement("canvas")
  c.width = c.height = 256
  const g = c.getContext("2d")!
  const fore = new Path2D("M4 132C30 70 120 6 232 14C250 40 236 92 190 124C130 150 60 146 4 132Z")
  const hind = new Path2D("M4 136C70 140 150 136 186 152C206 190 178 238 130 246C74 236 26 190 4 136Z")
  for (const p of [fore, hind]) {
    g.fillStyle = "#17100c"
    g.fill(p)
    g.save()
    g.clip(p)
    g.fillStyle = "#f07a1c"
    const cells = p === fore
      ? ["M22 126C50 84 100 48 150 36C140 70 110 100 70 120Z", "M80 122C116 104 146 74 158 38L200 34C196 70 160 108 110 126Z"]
      : ["M20 146L84 146C92 176 84 200 70 206C46 192 30 170 20 146Z", "M92 146L140 148C150 180 138 212 112 224C98 222 86 216 80 210C96 192 98 170 92 146Z", "M150 150L176 158C186 186 172 212 146 226C154 202 158 174 150 150Z"]
    for (const d of cells) g.fill(new Path2D(d))
    g.restore()
  }
  g.fillStyle = "#fff4dc"
  for (const [x, y] of [[214, 26], [230, 40], [226, 60], [214, 80], [198, 98], [178, 114], [190, 170], [186, 192], [174, 212], [156, 228], [136, 238]]) {
    g.beginPath()
    g.arc(x, y, 4, 0, 7)
    g.fill()
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

const LEGS: readonly (readonly V[])[] = [-1, 1].map((s) => [[s * 0.08, 0.42, 0], [s * 0.11, 0.45, 0.27], [s * 0.115, 0.28, 0.37], [s * 0.12, 0.08, 0.37]] as V[])
/** One hand held out, palm up, as in his first picture. */
const ARMS: readonly (readonly V[])[] = [
  [[-0.16, 1.2, 0], [-0.25, 1.02, 0.03], [-0.3, 0.98, 0.17], [-0.34, 1.04, 0.28]],
  [[0.16, 1.2, 0], [0.23, 1.0, 0], [0.2, 0.86, 0.14], [0.15, 0.82, 0.24]],
]
const FAN = Array.from({ length: 11 }, (_, i) => (i - 5) * 0.21)

const SEATED = -0.32

/** On a stool, about 1.3 m to the top of the fan, facing +z. */
export function Dan({ animate }: { animate: boolean }) {
  const wings = useRef<(Group | null)[]>([])
  const head = useRef<Group>(null)
  const bee = useRef<Group>(null)
  const map = useMemo(wingTexture, [])
  useEffect(() => () => map.dispose(), [map])
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    wings.current.forEach((w, i) => w && (w.rotation.y = (i ? -1 : 1) * (0.28 + Math.sin(t * 0.9) * 0.2)))
    if (head.current) head.current.rotation.z = Math.sin(t * 0.6) * 0.09
    bee.current?.position.set(-0.36 + Math.sin(t * 1.4) * 0.13, 1.24 + Math.sin(t * 2.9) * 0.05, 0.3 + Math.cos(t * 1.4) * 0.1)
  })
  return (
    <group name="dan">
      <mesh position={[0, 0.18, -0.02]}>
        <cylinderGeometry args={[0.2, 0.22, 0.36, 14]} />
        <meshStandardMaterial color="#3a2414" roughness={0.9} />
      </mesh>
      {LEGS.map((l, i) => (
        <group key={i}>
          <Tube through={l} r={0.066} colour={DARK} />
          <Ball at={[(i ? 1 : -1) * 0.12, 0.04, 0.42]} r={0.07} scale={[0.8, 0.6, 1.6]} colour="#0f0c12" />
        </group>
      ))}
      <group position={[0, SEATED, 0]}>
        {[-1, 1].map((s, i) => (
          <group key={s} ref={(g) => void (wings.current[i] = g)} position={[s * 0.03, 1.08, -0.13]} rotation-y={-s * 0.28}>
            <mesh position={[s * 0.36, 0, 0]} scale={[s, 1, 1]}>
              <planeGeometry args={[0.72, 0.86]} />
              <meshStandardMaterial map={map} emissiveMap={map} emissive="#ffffff" emissiveIntensity={0.3} alphaTest={0.4} side={2} roughness={0.9} />
            </mesh>
          </group>
        ))}
        {/* A long jacket, open on a dark shirt */}
        <Ball at={[0, 1.02, 0.01]} r={0.17} scale={[0.86, 1.4, 0.68]} colour={DARK} />
        <mesh position={[0, 0.94, 0]} scale={[1, 1, 0.76]} rotation-y={0.4}>
          <cylinderGeometry args={[0.185, 0.225, 0.54, 24, 1, true, 0, Math.PI * 2 - 0.8]} />
          <meshStandardMaterial color={JACKET} roughness={0.85} side={2} />
        </mesh>
        <Ball at={[0, 1.2, -0.01]} r={0.17} scale={[1.08, 0.4, 0.75]} colour={JACKET} />
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.075, 1.09, 0.135]} rotation={[0.1, s * 0.35, s * -0.24]}>
            <boxGeometry args={[0.05, 0.22, 0.012]} />
            <meshStandardMaterial color={JACKET_DARK} roughness={0.85} />
          </mesh>
        ))}
        {ARMS.map((a, i) => (
          <Tube key={i} through={a} r={0.053} colour={JACKET} />
        ))}
        <Ball at={[-0.35, 1.06, 0.31]} r={0.042} scale={[1, 0.45, 1.3]} colour="#b98a6a" />
        <Ball at={[0.14, 0.815, 0.27]} r={0.042} scale={[0.95, 0.7, 1.2]} colour="#b98a6a" />
        <Ball at={[0, 1.27, 0]} r={0.06} colour={DARK} />
        <group ref={head} position={[0, 1.3, 0.02]}>
          <Ball at={[0, 0.07, 0]} r={0.09} scale={[0.9, 1.15, 0.95]} colour={DARK} />
          {/* The mask */}
          <Ball at={[0, 0.085, 0.045]} r={0.085} scale={[0.95, 1.15, 0.7]} colour={BONE} />
          {FAN.map((a, i) => (
            <group key={i} position={[0, 0.1, 0.02 - Math.abs(a) * 0.012]} rotation-z={-a}>
              <mesh position={[0, 0.145, 0]} scale={[1, 1, 0.3]}>
                <coneGeometry args={[0.032, 0.17, 8]} />
                <meshStandardMaterial color={i % 2 ? DARK : BONE} roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.21, 0]} scale={[1, 1.25, 0.35]}>
                <sphereGeometry args={[0.03, 12, 8]} />
                <meshStandardMaterial color={i % 2 ? BONE : DARK} roughness={0.85} />
              </mesh>
            </group>
          ))}
          {[-1, 1].map((s) => (
            <group key={s}>
              <Ball at={[s * 0.036, 0.105, 0.098]} r={0.026} scale={[1, 1.15, 0.4]} colour="#0d0a10" />
              <Ball at={[s * 0.074, 0.035, 0.075]} r={0.03} scale={[0.9, 1.1, 0.7]} colour={DARK} />
              <mesh position={[s * 0.074, 0.035, 0.096]}>
                <torusGeometry args={[0.018, 0.005, 6, 18]} />
                <meshStandardMaterial color={BONE} roughness={0.8} />
              </mesh>
            </group>
          ))}
          {/* The long striped snout, pointing down */}
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <Ball key={n} at={[0, 0.06 - n * 0.03, 0.115 + n * 0.012]} r={0.04 - n * 0.0045} scale={[1, 0.6, 1]} colour={n % 2 ? BONE : DARK} />
          ))}
        </group>
        {/* The bee */}
        <group ref={bee} position={[-0.36, 1.24, 0.3]} scale={1.3}>
          {[-1, 0, 1].map((n) => (
            <Ball key={n} at={[n * 0.012, 0, 0]} r={0.015 - Math.abs(n) * 0.002} colour={n ? "#f2b52a" : "#1c140a"} />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[0, 0.016, s * 0.012]} rotation-x={s * 0.9} scale={[0.7, 0.2, 1.2]}>
              <sphereGeometry args={[0.014, 8, 6]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
            </mesh>
          ))}
        </group>
        <pointLight position={[-0.1, 1.5, 0.9]} intensity={1.1} distance={1.9} color="#ffd9b8" />
      </group>
    </group>
  )
}
