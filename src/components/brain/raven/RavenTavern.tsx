/**
 * The Raven · stand-in tavern (Voyage 2, “Under the floorboard”).
 *
 * The Green Cat & Red Dragon already exists in Swarm Space. This repository
 * cannot touch it, so this room stands in for it in the same private HUD layer
 * as the cabin: nothing here is replicated, and the player's public body is
 * never moved. When The Raven moves into the Brain, this room is replaced by
 * the real venue and the floorboard, crew and clues are placed there.
 *
 * Look: after `tavern-hearth.webp` in the art pack. Timber floor and beams, a
 * stone hearth with a roaring fire and a dragon skull above it, round tables,
 * the bar. The third board from the hearth warms as clues are found and comes
 * up at the finale, with the brass key in the gap.
 *
 * Anyone can visit: the door is a teleporter, and the floorboard's clues are a
 * separate matter. The first room you can walk around: arrows, WASD or the on-screen pad move
 * the view (see `WalkCamera` in RavenCabin.tsx).
 */
import { useRef } from "react"
import { useFrame } from "@react-three/fiber"
import type { Group, Mesh, MeshStandardMaterial } from "three"
import type { CabinScene } from "../../../lib/raven/boarding"
import { Bob, CrewScreen, EpisodeScreen, Pickable, PawTrail, type CabinPick } from "./RavenCabin"
import { Botty } from "./RavenBotty"
import { Dan } from "./RavenDan"
import { Otto } from "./RavenOtto"
import { Roger } from "./RavenRoger"
import { Storyella } from "./RavenStoryella"
import { TavernDoor } from "./RavenTavernDoor"
import { useSkin } from "./RavenLight"
import { Candles, Fire, Mug, SkyCharts } from "./RavenTavernDressing"

const WOOD = "#9a6a3e"
const WOOD_DARK = "#8a5c34"
const PLANK = ["#c0905c", "#b48350", "#c99a66", "#b98a56"]
const STONE = "#b5aa9b"

/** Rows of floorboards from the hearth wall towards the door; the third is the one. */
const BOARD_DEPTH = 0.45
const HEARTH_Z = -3
export const FLOORBOARD_Z = HEARTH_Z + BOARD_DEPTH * 2.5

/** Where the player can walk: x and z limits for the view. */
export const TAVERN_BOUNDS = { minX: -2.6, maxX: 2.2, minZ: -0.8, maxZ: 5.2 }
export const TAVERN_START: [number, number, number] = [0, 1.7, 4.6]

export function TavernRoom({ scene, animate, pick }: { scene: CabinScene; animate: boolean; pick: (p: CabinPick) => void }) {
  // An evening pub in every skin, with the lamps turned down in the darker one.
  const k = useSkin().light.tavern
  return (
    <group name="raven-tavern">
      <color attach="background" args={["#120a05"]} />
      <ambientLight intensity={1.35 * k} color="#ffe9cc" />
      <hemisphereLight args={["#fff0d6", "#b98a56", 1.1 * k]} />
      <pointLight position={[0, 2.8, 1.5]} intensity={5} distance={12} decay={1.5} color="#ffcf8a" />
      <Walls />
      <Floor clues={scene.tavernClues} lifted={scene.floorboardLifted} animate={animate} pick={pick} />
      <Pickable onPick={() => pick({ kind: "look", target: "hearth" })}>
        <Hearth animate={animate} />
      </Pickable>
      <Table position={[-1.9, 0, 1.2]} />
      <Table position={[1.2, 0, 2.8]} />
      <Bar />
      <SkyCharts z={HEARTH_Z} />
      <Mug position={[-1.45, 0.79, 0.95]} turn={0.6} />
      <Mug position={[1.0, 0.79, 2.45]} turn={2.4} />
      <Mug position={[1.55, 0.79, 2.75]} />
      <Candles at={[[-2.15, 0.79, 0.95], [1.25, 0.79, 2.6]]} />
      <Pickable onPick={() => pick({ kind: "talk", crew: "bob" })}>
        {/* On a table until the clues start; then sitting by the third board, which is warm. */}
        <group position={scene.tavernClues ? [0.95, 0.01, FLOORBOARD_Z + 0.15] : [-1.75, 0.79, 1.2]}>
          <Bob animate={animate} />
        </group>
      </Pickable>
      {/* Some of the crew are on screens */}
      <Pickable onPick={() => pick({ kind: "talk", crew: "mike" })}>
        <CrewScreen who="Mike" clipKey="tavern" animate={animate} position={[-1.5, 1.45, -2.2]} rotationY={0.35} />
      </Pickable>
      <Pickable onPick={() => pick({ kind: "talk", crew: "robert" })}>
        <CrewScreen who="Robert" clipKey="tavern" animate={animate} position={[1.75, 1.45, -2.2]} rotationY={-0.35} />
      </Pickable>
      <Pickable onPick={() => pick({ kind: "talk", crew: "edworthy" })}>
        <CrewScreen who="Lord Edworthy" clipKey="tavern" animate={animate} position={[3.2, 1.75, 0.9]} rotationY={-Math.PI / 2 + 0.6} />
      </Pickable>
      <Pickable onPick={() => pick({ kind: "talk", crew: "botty" })}>
        <group position={[2.68, 1.15, -1.15]} rotation-y={-0.75} scale={1.1}>
          <Botty animate={animate} />
        </group>
      </Pickable>
      <Pickable onPick={() => pick({ kind: "talk", crew: "otto" })}>
        <group position={[-1.0, 0, -0.35]} rotation-y={0.3}>
          <Otto animate={animate} />
        </group>
      </Pickable>
      <Pickable onPick={() => pick({ kind: "talk", crew: "roger" })}>
        <group position={[2.28, 0, -1.65]} rotation-y={-0.35}>
          <Roger animate={animate} />
        </group>
      </Pickable>
      <Pickable onPick={() => pick({ kind: "talk", crew: "dan" })}>
        <group position={[1.12, 0, -0.4]} rotation-y={-0.25}>
          <Dan animate={animate} />
        </group>
      </Pickable>
      <Pickable onPick={() => pick({ kind: "talk", crew: "storyella" })}>
        <Storyella at={[0.35, 2.05, 0.4]} reach={0.8} animate={animate} />
      </Pickable>
      {/* The tavern's own screen: one click fills the window with an episode */}
      <Pickable onPick={() => pick({ kind: "look", target: "tavernScreen" })}>
        <EpisodeScreen position={[-3.1, 1.75, -0.6]} rotationY={Math.PI / 2 - 0.6} scale={0.85} />
      </Pickable>
      {/* Bob's paw prints from the door, once the story follows them. The door leads back to the control room. */}
      {scene.pawTrail && <PawTrail from={[-2.2, 0.014, -1.6]} to={[0.2, 0.014, FLOORBOARD_Z + 0.5]} colour="#5fe08a" glow />}
      <Pickable onPick={() => pick({ kind: "room", room: "bridge" })}>
        <group position={[-2.5, 0, -2.1]} rotation-y={0.7}>
          <TavernDoor sign="THE RAVEN" green={scene.pawTrail} animate={animate} />
        </group>
      </Pickable>
    </group>
  )
}

function Walls() {
  return (
    <group name="tavern-walls">
      {/* Enclosure so nothing of the village shows through */}
      <mesh position={[0, 1.7, 1.5]}>
        <boxGeometry args={[7, 3.6, 9.2]} />
        <meshStandardMaterial color={WOOD_DARK} side={1} roughness={0.9} />
      </mesh>
      {/* Timber wall boards */}
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} position={[-3.25 + i * 0.5, 1.7, HEARTH_Z - 0.01]}>
          <planeGeometry args={[0.48, 3.6]} />
          <meshStandardMaterial color={i % 2 ? "#dcbb8c" : "#d1ad7c"} roughness={0.9} />
        </mesh>
      ))}
      {/* Beams overhead */}
      {[-2, 0, 2, 4].map((z) => (
        <mesh key={z} position={[0, 3.25, z]}>
          <boxGeometry args={[7, 0.22, 0.22]} />
          <meshStandardMaterial color={WOOD_DARK} roughness={0.9} />
        </mesh>
      ))}
      {/* Lanterns */}
      {[-2, 2].map((x) => (
        <group key={x} position={[x, 2.75, 0.5]}>
          <mesh>
            <boxGeometry args={[0.16, 0.24, 0.16]} />
            <meshBasicMaterial color="#ffc56a" toneMapped={false} />
          </mesh>
          <pointLight intensity={2.5} distance={5} decay={1.6} color="#ffc56a" />
        </group>
      ))}
    </group>
  )
}

function Floor({ clues, lifted, animate, pick }: { clues: number; lifted: boolean; animate: boolean; pick: (p: CabinPick) => void }) {
  const rows = 19
  const board = useRef<Group>(null)
  const glow = useRef<MeshStandardMaterial>(null)
  const key = useRef<Mesh>(null)
  // The board comes up on a hinge at its near edge, tilting towards you; with motion off it is simply up.
  useFrame(({ clock }, dt) => {
    const g = board.current
    if (g) {
      const target = lifted ? 1.15 : 0
      g.rotation.x = animate ? g.rotation.x + (target - g.rotation.x) * (1 - Math.exp(-2 * dt)) : target
    }
    if (glow.current) glow.current.emissiveIntensity = clues && !lifted ? 0.12 * Math.min(clues, 3) + (animate ? Math.sin(clock.getElapsedTime() * 2) * 0.05 : 0) : 0
    if (key.current && animate) key.current.rotation.y = clock.getElapsedTime() * 1.2
  })
  return (
    <group name="tavern-floor">
      {Array.from({ length: rows }, (_, i) => {
        const z = HEARTH_Z + BOARD_DEPTH * (i + 0.5)
        if (i === 2) return null
        return (
          <mesh key={i} rotation-x={-Math.PI / 2} position={[0, 0, z]}>
            <planeGeometry args={[7, BOARD_DEPTH - 0.02]} />
            <meshStandardMaterial color={PLANK[i % PLANK.length]} roughness={0.85} />
          </mesh>
        )
      })}
      {/* The third board from the hearth */}
      <Pickable onPick={() => pick({ kind: "look", target: "floorboard" })}>
        <group position={[0, 0.01, FLOORBOARD_Z + BOARD_DEPTH / 2]}>
          <group ref={board} name="floorboard">
            <mesh rotation-x={-Math.PI / 2} position={[0, 0, -BOARD_DEPTH / 2]}>
              <planeGeometry args={[1.6, BOARD_DEPTH - 0.02]} />
              <meshStandardMaterial ref={glow} color="#a9713f" emissive="#ffb347" emissiveIntensity={0} roughness={0.8} side={2} />
            </mesh>
          </group>
        </group>
        {/* The rest of the row either side of the loose board */}
        {[-2.2, 2.2].map((x) => (
          <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0, FLOORBOARD_Z]}>
            <planeGeometry args={[2.6, BOARD_DEPTH - 0.02]} />
            <meshStandardMaterial color={PLANK[2]} roughness={0.85} />
          </mesh>
        ))}
        {/* The gap under it, and the brass key once it's up */}
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.005, FLOORBOARD_Z]}>
          <planeGeometry args={[1.6, BOARD_DEPTH - 0.02]} />
          <meshBasicMaterial color="#0d0704" />
        </mesh>
        {lifted && (
          <group position={[0, 0.05, FLOORBOARD_Z]} name="brass-key">
            <mesh ref={key}>
              <torusGeometry args={[0.05, 0.015, 8, 16]} />
              <meshStandardMaterial color="#d9a84a" metalness={0.9} roughness={0.25} emissive="#ffb347" emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[0.11, 0, 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.012, 0.012, 0.14, 6]} />
              <meshStandardMaterial color="#d9a84a" metalness={0.9} roughness={0.25} />
            </mesh>
            <mesh position={[-0.05, 0.03, 0.1]} rotation-x={-Math.PI / 2}>
              <planeGeometry args={[0.18, 0.12]} />
              <meshStandardMaterial color="#efe6cf" />
            </mesh>
          </group>
        )}
      </Pickable>
    </group>
  )
}

/** Stone hearth with a fire that flickers when motion is on, candles on the mantel, and the dragon skull above. */
function Hearth({ animate }: { animate: boolean }) {
  return (
    <group position={[0, 0, HEARTH_Z + 0.3]} name="hearth">
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[2.4, 1.7, 0.6]} />
        <meshStandardMaterial color={STONE} roughness={1} />
      </mesh>
      {/* Stones */}
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i} position={[-1.05 + (i % 5) * 0.52, 0.3 + Math.floor(i / 5) * 1.15, 0.31]}>
          <boxGeometry args={[0.42, 0.22, 0.02]} />
          <meshStandardMaterial color={i % 2 ? "#c9beb0" : "#a2978a"} roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 0.55, 0.31]}>
        <planeGeometry args={[1.3, 0.85]} />
        <meshBasicMaterial color="#140804" />
      </mesh>
      <group position={[0, 0, 0.44]}>
        <Fire animate={animate} />
      </group>
      {/* Mantel */}
      <mesh position={[0, 1.75, 0.1]}>
        <boxGeometry args={[2.7, 0.14, 0.75]} />
        <meshStandardMaterial color={WOOD} roughness={0.8} />
      </mesh>
      <DragonSkull />
      <Candles at={[[-1.18, 1.82, 0.2], [-1.02, 1.82, 0.32], [-0.88, 1.82, 0.18], [0.94, 1.82, 0.3], [1.12, 1.82, 0.2]]} />
    </group>
  )
}

function DragonSkull() {
  const bone = "#e8dcc0"
  return (
    <group position={[0, 2.35, 0.1]} name="dragon-skull">
      <mesh scale={[1.2, 0.8, 1]}>
        <sphereGeometry args={[0.32, 18, 14]} />
        <meshStandardMaterial color={bone} roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.16, 0.5]} rotation-x={Math.PI / 2} scale={[1, 1, 0.6]}>
        <coneGeometry args={[0.22, 0.8, 8]} />
        <meshStandardMaterial color={bone} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.16, 0.06, 0.24]}>
            <sphereGeometry args={[0.07, 10, 8]} />
            <meshBasicMaterial color="#1a0c05" />
          </mesh>
          <mesh position={[s * 0.26, 0.24, -0.2]} rotation={[-0.9, 0, -s * 0.35]}>
            <coneGeometry args={[0.06, 0.55, 8]} />
            <meshStandardMaterial color="#cdbf9f" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Table({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.08, 20]} />
        <meshStandardMaterial color={WOOD} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.37, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.74, 8]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.9} />
      </mesh>
      {[0, 2.1, 4.2].map((a) => (
        <mesh key={a} position={[Math.cos(a) * 0.85, 0.24, Math.sin(a) * 0.85]}>
          <cylinderGeometry args={[0.18, 0.18, 0.48, 10]} />
          <meshStandardMaterial color={WOOD_DARK} roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

function Bar() {
  return (
    <group position={[2.95, 0, -0.3]} name="bar">
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[0.7, 1.1, 2.6]} />
        <meshStandardMaterial color={WOOD} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <boxGeometry args={[0.85, 0.06, 2.75]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.6} />
      </mesh>
      {[-0.9, -0.5, 0.3, 0.8].map((z, i) => (
        <mesh key={z} position={[0.1, 1.27, z]}>
          <cylinderGeometry args={[0.05, 0.06, 0.24, 8]} />
          <meshStandardMaterial color={["#3f7a3a", "#7a2a1f", "#c99a3a", "#2a4f7a"][i]} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}
