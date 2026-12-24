/**
 * The Raven · Captain Otto, on a low stool in the tavern with his bass.
 *
 * After his pictures (`crew/elder/`): long pale hair and beard, dark red robes
 * under layered leather shoulders, a studded strap. He plays without a sound
 * and nods along when motion is on. The bass you can hear is in his chat.
 */
import { useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { CatmullRomCurve3, Vector2, Vector3, type Group } from "three"

const ROBE = "#5e1a1c"
const ROBE_DARK = "#3a1114"
const LEATHER = "#5a3520"
const BRASS = "#b98a42"
const SKIN = "#c98f6c"
const HAIR = "#cfc6b8"

type V = readonly [number, number, number]

/** A round tube through some points: sleeves, locks of hair, the strap. */
function Tube({ through, r, colour, metal = 0 }: { through: readonly V[]; r: number; colour: string; metal?: number }) {
  const curve = useMemo(() => new CatmullRomCurve3(through.map((p) => new Vector3(...p))), [through])
  return (
    <mesh>
      <tubeGeometry args={[curve, 14, r, 9, false]} />
      <meshStandardMaterial color={colour} roughness={0.9} metalness={metal} />
    </mesh>
  )
}

const Ball = ({ at, r, colour, scale = [1, 1, 1] }: { at: V; r: number; colour: string; scale?: V }) => (
  <mesh position={[at[0], at[1], at[2]]} scale={[scale[0], scale[1], scale[2]]}>
    <sphereGeometry args={[r, 18, 14]} />
    <meshStandardMaterial color={colour} roughness={0.88} />
  </mesh>
)

const ROBE_SHAPE = [[0.33, 0], [0.35, 0.05], [0.33, 0.2], [0.27, 0.36], [0.2, 0.46], [0.205, 0.6], [0.23, 0.72], [0.2, 0.82], [0.08, 0.88]].map(([x, y]) => new Vector2(x, y))
const FRET_ARM: readonly V[] = [[0.22, 0.76, 0.02], [0.36, 0.62, 0.12], [0.43, 0.68, 0.28]]
const PLUCK_ARM: readonly V[] = [[-0.22, 0.76, 0.02], [-0.34, 0.56, 0.1], [-0.17, 0.5, 0.29]]
const LOCKS: ReadonlyArray<readonly V[]> = [-1, 1].flatMap((s) => [
  [[s * 0.07, 1.14, 0], [s * 0.13, 1.02, 0.02], [s * 0.14, 0.86, 0.06], [s * 0.17, 0.7, 0.09]],
  [[s * 0.05, 1.16, -0.04], [s * 0.14, 1.03, -0.05], [s * 0.17, 0.84, -0.04], [s * 0.2, 0.66, -0.05]],
  [[s * 0.02, 1.16, -0.06], [s * 0.07, 1.0, -0.13], [s * 0.08, 0.8, -0.18], [s * 0.1, 0.6, -0.2]],
] as V[][])
const BEARD: ReadonlyArray<readonly V[]> = ([[-0.05, 0.72], [-0.025, 0.66], [0, 0.62], [0.025, 0.66], [0.05, 0.72]] as const).map(
  ([x, end]) => [[x, 0.985, 0.075], [x * 1.4, 0.9, 0.125], [x * 1.1, 0.8, 0.16], [x * 0.6, end, 0.18]] as V[],
)

/** Seated, about 1.2 m to the top of his head, facing +z. */
export function Otto({ animate }: { animate: boolean }) {
  const head = useRef<Group>(null)
  const body = useRef<Group>(null)
  const hand = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    if (head.current) head.current.rotation.x = 0.06 + Math.sin(t * 2.6) * 0.045
    if (body.current) body.current.rotation.z = Math.sin(t * 1.3) * 0.02
    if (hand.current) hand.current.position.y = Math.abs(Math.sin(t * 2.6)) * 0.03
  })
  return (
    <group name="otto">
      <mesh position={[0, 0.17, -0.02]}>
        <cylinderGeometry args={[0.24, 0.26, 0.34, 14]} />
        <meshStandardMaterial color="#3a2414" roughness={0.9} />
      </mesh>
      {/* Knees and boots under the robe */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Tube through={s < 0 ? LEFT_LEG : RIGHT_LEG} r={0.095} colour={ROBE_DARK} />
          <Ball at={[s * 0.2, 0.05, 0.4]} r={0.075} scale={[0.85, 0.7, 1.5]} colour="#21140d" />
        </group>
      ))}
      <group ref={body}>
        <mesh position={[0, 0.03, 0]}>
          <latheGeometry args={[ROBE_SHAPE, 26]} />
          <meshStandardMaterial color={ROBE} roughness={0.92} side={2} />
        </mesh>
        <mesh position={[0, 0.5, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.205, 0.022, 8, 28]} />
          <meshStandardMaterial color={LEATHER} roughness={0.7} />
        </mesh>
        {/* Layered shoulders, edged in brass */}
        {[-1, 1].map((s) =>
          [0, 1].map((n) => (
            <group key={`${s}${n}`} position={[s * (0.2 + n * 0.045), 0.815 - n * 0.055, 0.01]} rotation-z={s * -(0.45 + n * 0.25)} scale={[1, 0.62, 1.1]}>
              <mesh>
                <sphereGeometry args={[0.105, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshStandardMaterial color={LEATHER} roughness={0.65} side={2} />
              </mesh>
              <mesh rotation-x={Math.PI / 2}>
                <torusGeometry args={[0.105, 0.009, 6, 24]} />
                <meshStandardMaterial color={BRASS} metalness={0.5} roughness={0.45} />
              </mesh>
            </group>
          )),
        )}
        <Tube through={STRAP} r={0.02} colour={LEATHER} />
        {STRAP.slice(0, 3).map((p, i) => (
          <Ball key={i} at={[p[0], p[1], p[2] + 0.02]} r={0.014} colour={BRASS} />
        ))}
        <Tube through={FRET_ARM} r={0.062} colour={ROBE} />
        <Tube through={PLUCK_ARM} r={0.062} colour={ROBE} />
        <Bass />
        <Ball at={[0.445, 0.7, 0.325]} r={0.045} scale={[0.9, 1.1, 0.9]} colour={SKIN} />
        <group ref={hand}>
          <Ball at={[-0.13, 0.485, 0.345]} r={0.045} scale={[1.1, 0.85, 0.8]} colour={SKIN} />
        </group>
        <group ref={head} position={[0, 0.9, 0]} rotation-x={0.06}>
          <group position={[0, -0.9, 0]}>
            <Ball at={[0, 0.91, 0.01]} r={0.06} colour={SKIN} />
            <Ball at={[0, 1.065, 0.02]} r={0.1} scale={[0.86, 1.1, 0.95]} colour={SKIN} />
            <Ball at={[0, 1.055, 0.12]} r={0.02} scale={[0.75, 1.35, 1]} colour="#bd8160" />
            {[-1, 1].map((s) => (
              <group key={s}>
                <Ball at={[s * 0.036, 1.08, 0.104]} r={0.0105} colour="#1d1410" />
                <mesh position={[s * 0.038, 1.108, 0.107]} rotation-z={Math.PI / 2 + s * -0.2}>
                  <capsuleGeometry args={[0.008, 0.035, 4, 8]} />
                  <meshStandardMaterial color={HAIR} roughness={1} />
                </mesh>
                <mesh position={[s * 0.028, 1.02, 0.115]} rotation-z={Math.PI / 2 + s * -0.45}>
                  <capsuleGeometry args={[0.013, 0.04, 4, 8]} />
                  <meshStandardMaterial color={HAIR} roughness={1} />
                </mesh>
              </group>
            ))}
            {/* Hair, swept back off his forehead, and a long beard */}
            <Ball at={[0, 1.105, -0.025]} r={0.107} scale={[0.98, 0.98, 0.98]} colour={HAIR} />
            {LOCKS.map((l, i) => (
              <Tube key={i} through={l} r={0.036} colour={i % 2 ? HAIR : "#bdb3a4"} />
            ))}
            <Ball at={[0, 0.965, 0.07]} r={0.068} scale={[1.05, 0.9, 0.8]} colour={HAIR} />
            {BEARD.map((l, i) => (
              <Tube key={i} through={l} r={0.029} colour={i % 2 ? "#bdb3a4" : HAIR} />
            ))}
          </group>
        </group>
      </group>
      <pointLight position={[0.15, 1.1, 0.95]} intensity={0.9} distance={1.9} color="#ffd09a" />
    </group>
  )
}

const LEFT_LEG: readonly V[] = [[-0.1, 0.4, 0], [-0.19, 0.42, 0.24], [-0.2, 0.26, 0.35], [-0.2, 0.07, 0.36]]
const RIGHT_LEG: readonly V[] = [[0.1, 0.4, 0], [0.19, 0.42, 0.24], [0.2, 0.26, 0.35], [0.2, 0.07, 0.36]]
const STRAP: readonly V[] = [[0.12, 0.8, 0.15], [0.02, 0.7, 0.215], [-0.09, 0.6, 0.215], [-0.17, 0.5, 0.14]]

/** Across his lap, the neck up to his left. Four strings, as in his chat. */
function Bass() {
  return (
    <group position={[-0.1, 0.47, 0.29]} rotation-z={0.38}>
      {[[-0.07, 0, 0.13], [0.07, 0, 0.105], [0.13, 0.07, 0.045], [0.11, -0.075, 0.045]].map(([x, y, r], i) => (
        <mesh key={i} position={[x, y, 0]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[r, r, 0.045, 26]} />
          <meshStandardMaterial color="#8a3f1c" roughness={0.35} metalness={0.1} />
        </mesh>
      ))}
      <mesh position={[0.45, 0, 0.022]}>
        <boxGeometry args={[0.68, 0.042, 0.026]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.6} />
      </mesh>
      <mesh position={[0.84, 0.008, 0.018]} rotation-z={0.12}>
        <boxGeometry args={[0.13, 0.07, 0.022]} />
        <meshStandardMaterial color="#8a3f1c" roughness={0.4} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <group key={i}>
          <mesh position={[0.36, -0.0135 + i * 0.009, 0.038]}>
            <boxGeometry args={[0.94, 0.003, 0.003]} />
            <meshStandardMaterial color="#e8dcc0" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0.8 + (i % 2) * 0.06, i < 2 ? 0.055 : -0.038, 0.02]}>
            <sphereGeometry args={[0.013, 8, 6]} />
            <meshStandardMaterial color={BRASS} metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      ))}
      <mesh position={[-0.11, 0, 0.035]}>
        <boxGeometry args={[0.02, 0.06, 0.012]} />
        <meshStandardMaterial color={BRASS} metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  )
}
