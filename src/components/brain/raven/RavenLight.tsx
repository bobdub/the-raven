/**
 * The Raven · the light aboard, in whichever skin the person has chosen
 * (skins.ts). bobdub asked for a lighter, airier feeling, after the ship in
 * Swarm Space (28 December 2026): big openings to the sky, pale panels and
 * honey-coloured beams. The rooms share the daylight and the glass roof, so
 * they feel like one ship under one sky.
 */
import { useEffect, useMemo } from "react"
import { CanvasTexture, SRGBColorSpace } from "three"
import { usePrefs } from "../../../lib/raven/prefs"
import { skinFor, type Skin } from "../../../lib/raven/skins"

export const useSkin = (): Skin => skinFor(usePrefs()[0].skin)

/** Light in a room, and the colour behind it. `dim` is the control room with somebody's hand on the switch. */
export function Daylight({ dim = false }: { dim?: boolean }) {
  const { light, sky } = useSkin()
  const k = dim ? 0.25 : 1
  return (
    <>
      <color attach="background" args={[sky.roof[1][1]]} />
      <ambientLight intensity={light.all[0] * k} color={light.all[1]} />
      <hemisphereLight args={[light.above, light.below, light.soft * k]} />
      <directionalLight position={[2.5, 6, 3]} intensity={light.sun[0] * k} color={light.sun[1]} />
      {light.lamp > 0 && <pointLight position={[0, 2.5, 1]} intensity={light.lamp * k} distance={11} decay={1.6} color="#ffd9a0" />}
    </>
  )
}

/**
 * The sky, painted once: the skin's colours from the top down, a few stars and
 * some long clouds. `deep` is the control room's window, where the player's own
 * constellations hang.
 */
export function useSky(deep = false): CanvasTexture {
  const { sky } = useSkin()
  const painted = useMemo(() => {
    const c = document.createElement("canvas")
    c.width = 1024
    c.height = 512
    const g = c.getContext("2d")
    if (g) {
      const bg = g.createLinearGradient(0, 0, 0, 512)
      for (const [at, colour] of deep ? sky.window : sky.roof) bg.addColorStop(at, colour)
      g.fillStyle = bg
      g.fillRect(0, 0, 1024, 512)
      let seed = 7
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
      // By day only the last few stars are left, up at the top.
      const down = sky.cloud ? 220 : 512
      for (let i = 0; i < sky.stars * (deep ? 1.5 : 1); i++) {
        g.globalAlpha = 0.35 + rnd() * 0.5
        g.fillStyle = rnd() < 0.15 ? "#ffd98a" : "#ffffff"
        g.beginPath()
        g.arc(rnd() * 1024, rnd() * down, 0.7 + rnd() * 1.2, 0, Math.PI * 2)
        g.fill()
      }
      // Each cloud is a few flat puffs, so no blur is needed.
      for (let i = 0; i < (sky.cloud ? 9 : 0); i++) {
        const x = rnd() * 1024
        const y = deep ? 230 + rnd() * 110 : 190 + rnd() * 190
        for (let k = 0; k < 7; k++) {
          g.globalAlpha = sky.cloud
          g.fillStyle = k % 3 ? "#ffffff" : "#fff3df"
          g.beginPath()
          g.ellipse(x + (k - 3) * 26, y + Math.sin(k * 2.1) * 5, 62 - Math.abs(k - 3) * 9, 13 - Math.abs(k - 3) * 2, 0, 0, Math.PI * 2)
          g.fill()
        }
      }
      g.globalAlpha = 1
    }
    const t = new CanvasTexture(c)
    t.colorSpace = SRGBColorSpace
    return t
  }, [deep, sky])
  useEffect(() => () => painted.dispose(), [painted])
  return painted
}

/** Where the glass starts, up from each side: high enough to clear the signs over the doors. */
const GLASS_FROM = 0.28
/**
 * A glass roof between the ribs, with the sky on the other side of it.
 * `radius`, `squash` and `base` are the ribs' own, so it always sits on them.
 */
export function GlassRoof({ radius, squash, base, from, to }: { radius: number; squash: number; base: number; from: number; to: number }) {
  const sky = useSky()
  const { ship } = useSkin()
  const length = to - from
  const arc = Math.PI * (1 - GLASS_FROM * 2)
  return (
    <group position={[0, base, (from + to) / 2]} scale={[1, squash, 1]} name="glass-roof">
      {/* The cylinder's own axis is y; laid along the ship, its angles run from straight up. */}
      <mesh rotation-x={-Math.PI / 2}>
        <cylinderGeometry args={[radius + 0.05, radius + 0.05, length, 40, 1, true, -arc / 2, arc]} />
        <meshBasicMaterial map={sky} side={2} toneMapped={false} />
      </mesh>
      {/* Timbers running the length of the ship */}
      {[-0.5, -0.17, 0.17, 0.5].map((at) => {
        const a = Math.PI / 2 + at * arc
        return (
          <mesh key={at} position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]} rotation-z={a}>
            <boxGeometry args={[0.07, Math.abs(at) === 0.5 ? 0.12 : 0.06, length]} />
            <meshStandardMaterial color={ship.rib} roughness={0.7} />
          </mesh>
        )
      })}
    </group>
  )
}
