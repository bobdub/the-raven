/**
 * The Raven · the meadow you arrive in, in the light of the skin
 * the person has chosen (skins.ts). The Raven hovers over a dock
 * by the water with her beam down to the beacon, as bobdub's screenshots of
 * 21 December 2026 show it. It was dusk there until bobdub asked for a lighter,
 * airier feeling on 28 December 2026. Bob walks there with you.
 *
 * Its own small scene: it needs no village, server or other players. Walking is
 * optional, because the page always has a button that goes straight aboard.
 */
import { useMemo, useRef, type MutableRefObject } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Vector3, type Group, type PerspectiveCamera } from "three"
import type { WalkDir } from "./RavenCabin"
import { RavenDock } from "./RavenDock"
import { useSkin } from "./RavenLight"

const DOCK: [number, number] = [-5, -50]
const SPEED = 9
/** The meadow you can walk in: x and z limits. */
const EDGE = { minX: -9, maxX: 26, minZ: -56, maxZ: 6 }

export default function RavenMeadow({ onBoard, held, motion }: { onBoard: () => void; held: MutableRefObject<Set<WalkDir>>; motion: boolean }) {
  const bob = useRef(new Vector3(0, 0, 0))
  const { meadow } = useSkin()
  return (
    <Canvas className="raven-meadow" gl={{ alpha: true }} camera={{ position: [0, 2.6, 6], fov: 55, far: 400 }}>
      <fog attach="fog" args={[meadow.fog, 55, 210]} />
      <ambientLight intensity={meadow.light[0]} color={meadow.light[1]} />
      <directionalLight position={[40, 40, 30]} intensity={meadow.sun[0]} color={meadow.sun[1]} />
      <Ground />
      <Growth />
      <Walker at={bob} held={held} motion={motion} />
      <RavenDock anchor={DOCK} player={bob} onBoard={onBoard} reducedMotion={!motion} shipHeading={-0.95} />
    </Canvas>
  )
}

/** Bob from behind, and the camera that follows her. */
function Walker({ at, held, motion }: { at: MutableRefObject<Vector3>; held: MutableRefObject<Set<WalkDir>>; motion: boolean }) {
  const cat = useRef<Group>(null)
  const tail = useRef<Group>(null)
  const size = useThree((s) => s.size)
  useFrame(({ camera, clock }, dt) => {
    const h = held.current
    const dx = (h.has("right") ? 1 : 0) - (h.has("left") ? 1 : 0)
    const dz = (h.has("down") ? 1 : 0) - (h.has("up") ? 1 : 0)
    const p = at.current
    const moving = dx !== 0 || dz !== 0
    if (moving) {
      const step = (SPEED * Math.min(dt, 0.1)) / Math.hypot(dx, dz)
      p.x = Math.max(EDGE.minX, Math.min(EDGE.maxX, p.x + dx * step))
      p.z = Math.max(EDGE.minZ, Math.min(EDGE.maxZ, p.z + dz * step))
      if (cat.current) cat.current.rotation.y = Math.atan2(-dx, -dz)
    }
    const t = clock.getElapsedTime()
    cat.current?.position.set(p.x, moving && motion ? Math.abs(Math.sin(t * 9)) * 0.08 : 0, p.z)
    if (tail.current && motion) tail.current.rotation.z = Math.sin(t * 1.5) * 0.2
    // Widen the view on portrait phones so all of The Raven fits.
    const cam = camera as PerspectiveCamera
    const fov = size.width / Math.max(1, size.height) > 1 ? 55 : 88
    if (cam.fov !== fov) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }
    cam.position.set(p.x, 2.6, p.z + 6)
    cam.lookAt(p.x, 6.2, p.z - 20)
  })
  const fur = "#4bb04f"
  const dark = "#35903e"
  return (
    <group ref={cat} name="bob-walking">
      <mesh position={[0, 0.55, 0]}>
        <capsuleGeometry args={[0.36, 0.45, 8, 18]} />
        <meshStandardMaterial color={fur} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.25, -0.04]}>
        <sphereGeometry args={[0.36, 22, 18]} />
        <meshStandardMaterial color={fur} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.2, 1.6, -0.04]} rotation-z={-s * 0.2}>
            <coneGeometry args={[0.12, 0.28, 4]} />
            <meshStandardMaterial color={dark} roughness={0.9} />
          </mesh>
          <mesh position={[s * 0.17, 0.1, -0.12]} scale={[1, 0.6, 1.4]}>
            <sphereGeometry args={[0.14, 12, 10]} />
            <meshStandardMaterial color={dark} roughness={0.9} />
          </mesh>
        </group>
      ))}
      <group ref={tail} position={[0, 0.35, 0.32]}>
        <mesh position={[0, 0.12, 0.16]} rotation-x={0.9}>
          <capsuleGeometry args={[0.06, 0.4, 6, 10]} />
          <meshStandardMaterial color={dark} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.48, 0.34]} rotation-x={0.05}>
          <capsuleGeometry args={[0.055, 0.4, 6, 10]} />
          <meshStandardMaterial color={dark} roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}

/** Grass with earth showing through, a strip of sand, and the sea beyond the dock. */
function Ground() {
  const { meadow } = useSkin()
  const patches = useMemo(() => scatter(90, 5, [-14, 45], [-75, 8]), [])
  return (
    <group name="meadow-ground">
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, -60]}>
        <planeGeometry args={[500, 320]} />
        <meshStandardMaterial color={meadow.grass[0]} roughness={1} />
      </mesh>
      {patches.map(([x, z, r], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, r * 3]} position={[x, 0, z]} scale={[1 + r * 1.6, 0.5 + r * 0.5, 1]}>
          <circleGeometry args={[0.55, 10]} />
          <meshStandardMaterial color={i % 3 ? meadow.grass[1] : meadow.grass[2]} roughness={1} />
        </mesh>
      ))}
      {/* The shore runs away past the dock on the left */}
      <group rotation-y={-0.12} position={[-14, 0, -50]}>
        <mesh rotation-x={-Math.PI / 2} position={[-2, 0.01, 0]}>
          <planeGeometry args={[9, 260]} />
          <meshStandardMaterial color={meadow.sand} roughness={1} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position={[-105, 0.03, 0]}>
          <planeGeometry args={[200, 320]} />
          <meshStandardMaterial color={meadow.water} roughness={0.35} metalness={0.2} />
        </mesh>
      </group>
      {/* A jetty out over the water from the dock */}
      <group position={[DOCK[0] - 9, 0, DOCK[1]]}>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[16, 0.1, 1.8]} />
          <meshStandardMaterial color={meadow.wood} />
        </mesh>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[-8 + i * 2, 0.4, -0.85]}>
            <boxGeometry args={[0.12, 0.9, 0.12]} />
            <meshStandardMaterial color={meadow.post} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

const PINES: ReadonlyArray<[number, number, number]> = [
  [-8.5, -14, 1.15], [-6.6, -17, 0.95], [9, -42, 1], [16, -36, 1.05], [21, -33, 1.1], [30, -34, 0.95], [32, -31, 1.1], [36, -33, 1], [44, -52, 1.3], [-9.5, -66, 1.2],
]

function Growth() {
  const { meadow } = useSkin()
  const puffs = useMemo(() => scatter(26, 11, [-9, 26], [-44, 0]).filter(([x, z]) => Math.hypot(x, z) > 3), [])
  return (
    <group name="meadow-growth">
      {PINES.map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s}>
          <mesh position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.2, 0.26, 2.2, 8]} />
            <meshStandardMaterial color={meadow.trunk} roughness={1} />
          </mesh>
          {[[2.7, 1.5, 2.2], [3.9, 1.1, 1.9]].map(([y, r, h]) => (
            <mesh key={y} position={[0, y, 0]}>
              <coneGeometry args={[r, h, 8]} />
              <meshStandardMaterial color={meadow.pine} roughness={0.95} flatShading />
            </mesh>
          ))}
        </group>
      ))}
      {puffs.map(([x, z, r], i) =>
        i % 3 === 2 ? (
          <mesh key={i} position={[x, 0.18, z]}>
            <coneGeometry args={[0.07, 0.36, 6]} />
            <meshStandardMaterial color={meadow.spike} />
          </mesh>
        ) : (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.16, 0]}>
              <cylinderGeometry args={[0.015, 0.02, 0.32, 6]} />
              <meshStandardMaterial color="#3f7a3a" />
            </mesh>
            <mesh position={[0, 0.36, 0]} scale={[1, 0.75, 1]}>
              <sphereGeometry args={[0.1 + r * 0.04, 12, 10]} />
              <meshStandardMaterial color="#e6b8dc" emissive="#a06a9a" emissiveIntensity={0.25} />
            </mesh>
          </group>
        ),
      )}
      {[[28, -26, 1.4], [13, -45, 0.8]].map(([x, z, s]) => (
        <mesh key={x} position={[x, 0.3 * s, z]} scale={[1.5 * s, 0.7 * s, s]}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={meadow.rock} roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  )
}

/** The same scatter every time, so the meadow is a place and not a surprise. */
function scatter(n: number, seed: number, [x0, x1]: [number, number], [z0, z1]: [number, number]): [number, number, number][] {
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 5; i++) rnd()
  return Array.from({ length: n }, () => [x0 + rnd() * (x1 - x0), z0 + rnd() * (z1 - z0), rnd()])
}
