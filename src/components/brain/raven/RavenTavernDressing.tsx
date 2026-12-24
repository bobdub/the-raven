/**
 * The Raven · what makes The Green Cat & Red Dragon a tavern: the four sky
 * charts, candles, mugs, and a proper fire with a pot over it, after the
 * approved picture of the hearth (`scenes/tavern-hearth.webp`).
 */
import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { CanvasTexture, SRGBColorSpace, type Group, type MeshBasicMaterial, type PointLight } from "three"

type P = readonly [number, number]

/** Swarm Space's four figures. Points run 0 to 1, left to right and top to bottom. */
const CHARTS: ReadonlyArray<{ name: string; points: readonly P[]; lines: readonly P[] }> = [
  { name: "THE CAT", points: [[0.27, 0.16], [0.36, 0.33], [0.6, 0.33], [0.7, 0.15], [0.72, 0.5], [0.48, 0.66], [0.25, 0.5], [0.4, 0.46]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]] },
  { name: "THE DRAGON", points: [[0.13, 0.3], [0.27, 0.19], [0.36, 0.34], [0.52, 0.27], [0.62, 0.45], [0.48, 0.58], [0.62, 0.69], [0.86, 0.57], [0.6, 0.12]], lines: [[0, 1], [1, 2], [0, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [3, 8], [8, 4]] },
  { name: "THE PIRATE SHIP", points: [[0.5, 0.11], [0.5, 0.52], [0.24, 0.46], [0.76, 0.46], [0.14, 0.53], [0.27, 0.69], [0.74, 0.69], [0.88, 0.5]], lines: [[0, 1], [0, 2], [0, 3], [2, 3], [4, 5], [5, 6], [6, 7], [7, 4]] },
  { name: "THE FLASK", points: [[0.42, 0.18], [0.58, 0.18], [0.57, 0.33], [0.73, 0.48], [0.66, 0.7], [0.34, 0.7], [0.27, 0.48], [0.43, 0.33], [0.66, 0.09]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0]] },
]

function chartTexture({ name, points, lines }: (typeof CHARTS)[number]): CanvasTexture {
  const c = document.createElement("canvas")
  c.width = c.height = 256
  const g = c.getContext("2d")!
  g.fillStyle = "#13203c"
  g.fillRect(0, 0, 256, 256)
  g.strokeStyle = "#c9a15a"
  g.lineWidth = 5
  g.strokeRect(9, 9, 238, 238)
  g.fillStyle = "rgba(220,230,255,.55)"
  for (let i = 0; i < 46; i++) g.fillRect(18 + ((i * 71) % 220), 18 + ((i * 113) % 220), 1.6, 1.6)
  g.strokeStyle = "rgba(255,214,140,.75)"
  g.lineWidth = 2.5
  for (const [a, b] of lines) {
    g.beginPath()
    g.moveTo(points[a][0] * 256, points[a][1] * 256)
    g.lineTo(points[b][0] * 256, points[b][1] * 256)
    g.stroke()
  }
  g.fillStyle = "#fff3cf"
  for (const [x, y] of points) {
    g.beginPath()
    g.arc(x * 256, y * 256, 5.5, 0, 7)
    g.fill()
  }
  g.fillStyle = "#e9c987"
  g.font = "600 21px Georgia, serif"
  g.textAlign = "center"
  g.fillText(name, 128, 222)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

/** Four framed charts on the hearth wall, two each side of the skull. */
export function SkyCharts({ z }: { z: number }) {
  const maps = useMemo(() => CHARTS.map(chartTexture), [])
  useEffect(() => () => maps.forEach((m) => m.dispose()), [maps])
  return (
    <group name="sky-charts">
      {maps.map((map, i) => (
        <group key={i} position={[[-2.02, -1.2, 1.2, 2.02][i], 2.62, z + 0.03]} rotation-z={[0.02, -0.015, 0.012, -0.02][i]}>
          <mesh>
            <boxGeometry args={[0.76, 0.76, 0.04]} />
            <meshStandardMaterial color="#2c1a0e" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0, 0.023]}>
            <planeGeometry args={[0.68, 0.68]} />
            <meshBasicMaterial map={map} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** A candle with a flame that breathes when motion is on. */
function Candle({ position, tall = 0.16 }: { position: readonly [number, number, number]; tall?: number }) {
  return (
    <group position={[position[0], position[1], position[2]]}>
      <mesh position={[0, tall / 2, 0]}>
        <cylinderGeometry args={[0.032, 0.036, tall, 12]} />
        <meshStandardMaterial color="#efe0bd" emissive="#7a4a18" emissiveIntensity={0.35} roughness={0.7} />
      </mesh>
      <mesh position={[0, tall + 0.045, 0]} scale={[1, 2, 1]}>
        <sphereGeometry args={[0.018, 10, 8]} />
        <meshBasicMaterial color="#ffdf8f" toneMapped={false} />
      </mesh>
    </group>
  )
}

export const Candles = ({ at }: { at: ReadonlyArray<readonly [number, number, number]> }) => (
  <>
    {at.map((p, i) => (
      <Candle key={i} position={p} tall={0.12 + (i % 3) * 0.05} />
    ))}
  </>
)

/** A pewter mug, with something in it. */
export function Mug({ position, turn = 0 }: { position: readonly [number, number, number]; turn?: number }) {
  return (
    <group position={[position[0], position[1], position[2]]} rotation-y={turn}>
      <mesh position={[0, 0.075, 0]}>
        <cylinderGeometry args={[0.055, 0.065, 0.15, 18]} />
        <meshStandardMaterial color="#a89a86" metalness={0.45} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.151, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.046, 18]} />
        <meshStandardMaterial color="#f3e4c2" roughness={0.9} />
      </mesh>
      <mesh position={[0.075, 0.08, 0]}>
        <torusGeometry args={[0.036, 0.011, 8, 18]} />
        <meshStandardMaterial color="#a89a86" metalness={0.45} roughness={0.45} />
      </mesh>
    </group>
  )
}

const FLAMES: ReadonlyArray<readonly [x: number, z: number, size: number, colour: string]> = [
  [-0.34, 0, 0.3, "#e8501c"], [-0.18, -0.02, 0.46, "#ff7a2a"], [0, 0, 0.58, "#ff8f33"], [0.18, -0.02, 0.44, "#ff7a2a"], [0.35, 0, 0.28, "#e8501c"],
  [-0.1, 0.05, 0.3, "#ffc04f"], [0.07, 0.05, 0.36, "#ffd36a"], [0.2, 0.05, 0.22, "#ffc04f"],
]

/** Logs, embers, flames and a pot on a hook. Sits in front of the firebox. */
export function Fire({ animate }: { animate: boolean }) {
  const light = useRef<PointLight>(null)
  const flames = useRef<Group>(null)
  const embers = useRef<MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    if (light.current) light.current.intensity = 9 + Math.sin(t * 7) * 1.2 + Math.sin(t * 13) * 0.8
    embers.current?.color.setHSL(0.045, 1, 0.42 + Math.sin(t * 1.7) * 0.06)
    flames.current?.children.forEach((c, i) => {
      const lick = 1 + Math.sin(t * (4.3 + i * 0.7) + i * 2) * 0.2
      c.scale.y = lick
      c.rotation.z = Math.sin(t * (2 + i * 0.4) + i) * 0.09
    })
  })
  return (
    <group name="fire">
      <mesh position={[0, 0.17, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.05, 0.26]} />
        <meshBasicMaterial ref={embers} color="#d9531a" toneMapped={false} />
      </mesh>
      {[[-0.12, 0.2, 0.06, 0.16], [0.14, 0.2, 0.07, -0.2], [0.02, 0.27, 0.03, 0.04]].map(([x, y, z, turn], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, turn, Math.PI / 2]}>
          <cylinderGeometry args={[0.055, 0.06, 0.78, 9]} />
          <meshStandardMaterial color="#3a2114" emissive="#7a2408" emissiveIntensity={0.5} roughness={1} />
        </mesh>
      ))}
      <group ref={flames} position={[0, 0.24, 0]}>
        {FLAMES.map(([x, z, size, colour], i) => (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, size * 0.42, 0]}>
              <coneGeometry args={[size * 0.2, size, 10]} />
              <meshBasicMaterial color={colour} transparent opacity={0.88} toneMapped={false} />
            </mesh>
            <mesh>
              <sphereGeometry args={[size * 0.2, 12, 8]} />
              <meshBasicMaterial color={colour} transparent opacity={0.88} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
      {/* The pot */}
      <mesh position={[0.02, 0.93, 0.02]}>
        <cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
        <meshStandardMaterial color="#1c1714" metalness={0.6} roughness={0.5} />
      </mesh>
      <mesh position={[0.02, 0.76, 0.02]}>
        <torusGeometry args={[0.14, 0.009, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#1c1714" metalness={0.6} roughness={0.5} />
      </mesh>
      <mesh position={[0.02, 0.72, 0.02]} scale={[1, 0.78, 1]}>
        <sphereGeometry args={[0.165, 20, 14, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.7]} />
        <meshStandardMaterial color="#2a2320" metalness={0.5} roughness={0.55} side={2} />
      </mesh>
      <pointLight ref={light} position={[0, 0.45, 0.65]} intensity={9} distance={6} decay={1.4} color="#ff9a3a" />
    </group>
  )
}
