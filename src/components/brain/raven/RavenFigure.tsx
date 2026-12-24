/** The Raven · the round shapes the crew's 3D figures are made from. */
import { useMemo, type ReactNode } from "react"
import { CatmullRomCurve3, Vector3 } from "three"

export type V = readonly [number, number, number]

/** A round tube through some points: sleeves, locks of hair, the strap. */
export function Tube({ through, r, colour, metal = 0, glow }: { through: readonly V[]; r: number; colour: string; metal?: number; glow?: string }) {
  const curve = useMemo(() => new CatmullRomCurve3(through.map((p) => new Vector3(...p))), [through])
  return (
    <mesh>
      <tubeGeometry args={[curve, 14, r, 9, false]} />
      <meshStandardMaterial color={colour} roughness={0.9} metalness={metal} emissive={glow ?? "#000000"} emissiveIntensity={glow ? 1 : 0} />
    </mesh>
  )
}

export const Ball = ({ at, r, colour, scale = [1, 1, 1] }: { at: V; r: number; colour: string; scale?: V }) => (
  <mesh position={[at[0], at[1], at[2]]} scale={[scale[0], scale[1], scale[2]]}>
    <sphereGeometry args={[r, 18, 14]} />
    <meshStandardMaterial color={colour} roughness={0.88} />
  </mesh>
)

/** Where each curl sits: over the crown, down the back and a few on the forehead. */
const CURLS: ReadonlyArray<readonly [x: number, y: number, z: number, r: number]> = Array.from({ length: 46 }, (_, i) => {
  const up = 1 - (i / 45) * 1.15
  const turn = i * 2.4
  const out = Math.sqrt(1 - up * up)
  const [x, y, z] = [Math.cos(turn) * out, up, Math.sin(turn) * out]
  return [x * 0.098, 0.03 + y * 0.105, z * 0.1 - 0.018, 0.03 + (i % 4) * 0.004] as const
}).filter(([, y, z]) => z < 0.035 || y > 0.095)

/** A person's head with loose curls, about 25 cm tall, its chin at the origin and facing +z. */
export function CurlyHead({ skin, hair, stubble, children }: { skin: string; hair: string; stubble?: string; children?: ReactNode }) {
  return (
    <group position={[0, 0.1, 0]}>
      <Ball at={[0, 0, 0]} r={0.1} scale={[0.82, 1.12, 0.92]} colour={skin} />
      {stubble && <Ball at={[0, -0.052, 0.006]} r={0.082} scale={[0.9, 0.78, 1]} colour={stubble} />}
      <Ball at={[0, -0.012, 0.094]} r={0.016} scale={[0.75, 1.5, 1]} colour={skin} />
      <mesh position={[0, -0.057, 0.088]} rotation-z={Math.PI / 2}>
        <capsuleGeometry args={[0.005, 0.03, 4, 8]} />
        <meshStandardMaterial color="#8a4a3c" roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Ball at={[s * 0.034, 0.014, 0.083]} r={0.0115} colour="#17110f" />
          <mesh position={[s * 0.035, 0.042, 0.087]} rotation-z={Math.PI / 2 + s * 0.12}>
            <capsuleGeometry args={[0.0055, 0.026, 4, 8]} />
            <meshStandardMaterial color={hair} roughness={1} />
          </mesh>
          <Ball at={[s * 0.082, -0.005, 0]} r={0.019} scale={[0.6, 1.2, 0.9]} colour={skin} />
        </group>
      ))}
      {CURLS.map(([x, y, z, r], i) => (
        <Ball key={i} at={[x, y, z]} r={r} colour={hair} />
      ))}
      {children}
    </group>
  )
}

/** Trousers and boots, hips at 0.78 m. */
export function Legs({ colour, boots, r = 0.072 }: { colour: string; boots: string; r?: number }) {
  return (
    <>
      <Ball at={[0, 0.79, 0]} r={0.15} scale={[1, 0.6, 0.78]} colour={colour} />
      {STANDING.map((l, i) => (
        <group key={i}>
          <Tube through={l} r={r} colour={colour} />
          <Ball at={[(i ? 1 : -1) * 0.105, 0.045, 0.045]} r={0.074} scale={[0.82, 0.6, 1.55]} colour={boots} />
        </group>
      ))}
    </>
  )
}
const STANDING: readonly (readonly V[])[] = [-1, 1].map((s) => [[s * 0.08, 0.78, 0], [s * 0.095, 0.45, 0.02], [s * 0.105, 0.09, 0]] as V[])
