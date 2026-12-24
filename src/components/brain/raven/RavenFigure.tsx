/** The Raven · the round shapes the crew's 3D figures are made from. */
import { useMemo } from "react"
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
