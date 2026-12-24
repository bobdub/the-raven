/**
 * The Raven · Bob at home in your cabin (the self-care app).
 *
 * bobdub, 24 December 2026: when you land aboard, Bob “should get up and greet
 * the user”. She wakes on her towel, hops down, trots over, sits facing you and
 * lifts a paw. Then she goes back to her towel and lies down, on a first visit
 * too (bobdub, 24 December 2026: “bob goes and lies down after she greets a new
 * user”). The rest of the welcome carries on without her getting up.
 *
 * With motion off she is simply sitting in front of you, then back on her towel.
 */
import { useEffect, useRef, type MutableRefObject } from "react"
import { useFrame } from "@react-three/fiber"
import { MathUtils, type Group, type Mesh } from "three"

type Spot = readonly [number, number, number]

const TOWEL_TOP = 0.56
const LANDING: Spot = [-1.05, 0, 1.1]
/** In front of the player, clear of Ember's cushion and the treasure shelf. */
const GREETING: Spot = [-0.05, 0, 2.35]
/** Further back on a phone, where the pages cover the nearest part of the floor. */
const GREETING_PHONE: Spot = [-0.05, 0, 1.4]
/** Asleep, her head is towards the door you come in by. */
const TOWEL_YAW = 0.7
/** Seconds she sits with you: long enough for the wave and a look. */
const STAYS = 8
const TROT = 1.1

type Phase = "asleep" | "wake" | "down" | "come" | "greet" | "back" | "up"
/** Seconds for the phases that take a set time. */
const LASTS: Partial<Record<Phase, number>> = { wake: 1.3, down: 0.55, up: 0.55 }

/**
 * Three ways to hold herself. body: height, length, height scale, tilt.
 * head: height, how far forward. legs: 0 tucked away, 1 standing. haunches: 0 to 1.
 */
const POSES = {
  lie: { bodyY: 0.13, long: 1.3, tall: 0.75, tilt: 0, headY: 0.2, headZ: 0.27, legs: 0, haunch: 0 },
  stand: { bodyY: 0.29, long: 1.25, tall: 0.8, tilt: 0, headY: 0.45, headZ: 0.27, legs: 1, haunch: 0 },
  sit: { bodyY: 0.27, long: 1.3, tall: 0.85, tilt: -0.95, headY: 0.58, headZ: 0.12, legs: 1, haunch: 1 },
}
type Pose = { -readonly [K in keyof typeof POSES.lie]: number }

/** Shared by the cabin's visits, so Bob greets each landing once and not every walk back from another room. */
export type Greeted = MutableRefObject<number | null>

export function CabinBob({ rest, out, landing, greeted, animate }: { rest: Spot; out: boolean; landing: number; greeted: Greeted; animate: boolean }) {
  const root = useRef<Group>(null)
  const body = useRef<Mesh>(null)
  const head = useRef<Group>(null)
  const legs = useRef<Group>(null)
  const haunches = useRef<Group>(null)
  const paw = useRef<Group>(null)
  const tail = useRef<Group>(null)
  const eyes = useRef<Group>(null)
  const lids = useRef<Group>(null)
  const me = useRef({ phase: "asleep" as Phase, t: 0, clock: 0, x: rest[0], y: rest[1], z: rest[2], yaw: TOWEL_YAW, open: 0, pose: { ...POSES.lie } as Pose })

  // Coming home from an adventure is worth a greeting too.
  useEffect(() => {
    if (out) greeted.current = null
  }, [out, greeted])

  useFrame(({ camera, size }, delta) => {
    const greeting = size.width < size.height * 1.2 ? GREETING_PHONE : GREETING
    const g = root.current
    if (!g) return
    const m = me.current
    const dt = Math.min(delta, 0.1)
    const go = (phase: Phase) => {
      m.phase = phase
      m.t = 0
    }
    if (greeted.current !== landing) {
      greeted.current = landing
      go("wake")
    }
    m.t += dt
    m.clock += dt

    /** Walks towards a place on the floor. True once there. */
    const walkTo = (to: Spot) => {
      const dx = to[0] - m.x
      const dz = to[2] - m.z
      const far = Math.hypot(dx, dz)
      const step = TROT * dt
      m.y = 0
      if (far <= step) {
        m.x = to[0]
        m.z = to[2]
        return true
      }
      m.x += (dx / far) * step
      m.z += (dz / far) * step
      yawTo = Math.atan2(dx, dz)
      return false
    }
    const hop = (from: Spot, to: Spot, k: number) => {
      m.x = MathUtils.lerp(from[0], to[0], k)
      m.y = MathUtils.lerp(from[1], to[1], k) + Math.sin(k * Math.PI) * 0.22
      m.z = MathUtils.lerp(from[2], to[2], k)
      yawTo = Math.atan2(to[0] - from[0], to[2] - from[2])
    }

    let yawTo = TOWEL_YAW
    let want: Pose = POSES.stand
    let awake = true
    const bed: Spot = [rest[0], TOWEL_TOP, rest[2]]
    const over = m.t >= (LASTS[m.phase] ?? Infinity)
    switch (m.phase) {
      case "asleep": {
        want = POSES.lie
        awake = false
        const k = animate ? 1 - Math.exp(-1.5 * dt) : 1
        m.x += (bed[0] - m.x) * k
        m.y += (bed[1] - m.y) * k
        m.z += (bed[2] - m.z) * k
        break
      }
      case "wake":
        m.x = bed[0]
        m.y = bed[1]
        m.z = bed[2]
        // Eyes first, then up.
        want = m.t < 0.6 ? POSES.lie : POSES.stand
        if (!animate) {
          ;[m.x, m.y, m.z] = greeting
          go("greet")
        } else if (over) go("down")
        break
      case "down":
        hop(bed, LANDING, Math.min(1, m.t / LASTS.down!))
        if (over) go("come")
        break
      case "come":
        if (walkTo(greeting)) go("greet")
        break
      case "greet":
        want = POSES.sit
        yawTo = Math.atan2(camera.position.x - m.x, camera.position.z - m.z)
        if (m.t >= STAYS) go(animate ? "back" : "asleep")
        break
      case "back":
        if (walkTo(LANDING)) go("up")
        break
      case "up":
        hop(LANDING, bed, Math.min(1, m.t / LASTS.up!))
        if (over) go("asleep")
        break
    }

    const ease = animate ? 1 - Math.exp(-9 * dt) : 1
    const p = m.pose
    for (const key of Object.keys(p) as (keyof Pose)[]) p[key] += (want[key] - p[key]) * ease
    const turn = Math.atan2(Math.sin(yawTo - m.yaw), Math.cos(yawTo - m.yaw))
    m.yaw += turn * ease
    const blink = animate && m.clock % 4.2 < 0.14
    m.open += ((awake ? 1 : 0) - m.open) * ease
    const open = blink ? 0 : m.open

    const t = m.clock
    const walking = animate && (m.phase === "come" || m.phase === "back")
    g.position.set(m.x, m.y + (walking ? Math.abs(Math.sin(t * 11)) * 0.025 : 0), m.z)
    g.rotation.y = m.yaw
    if (body.current) {
      const breath = animate ? 1 + Math.sin(t * 1.6) * 0.03 : 1
      body.current.position.y = p.bodyY
      body.current.scale.set(0.95, p.tall * breath, p.long)
      body.current.rotation.x = p.tilt
    }
    const sitting = m.phase === "greet"
    if (head.current) {
      head.current.position.set(0, p.headY, p.headZ)
      // A curious tilt, now and then.
      const tilt = sitting && animate ? Math.max(0, Math.sin(t * 0.8)) * 0.22 : 0
      head.current.rotation.set(sitting ? -0.18 : 0, 0, tilt)
    }
    if (legs.current) {
      legs.current.scale.y = Math.max(0.02, p.legs)
      legs.current.visible = p.legs > 0.1
      legs.current.children.forEach((leg, i) => {
        leg.rotation.x = walking ? Math.sin(t * 11 + (i % 3 === 0 ? 0 : Math.PI)) * 0.5 : 0
        // Sitting, her back legs are under her.
        if (i > 1) leg.visible = p.haunch < 0.5
      })
    }
    if (haunches.current) {
      haunches.current.visible = p.haunch > 0.1
      haunches.current.scale.setScalar(Math.max(0.01, p.haunch))
    }
    if (paw.current) {
      // Hello: one front paw up for a couple of waves.
      const waving = sitting && animate && m.t > 0.7 && m.t < 3.4
      const lift = waving ? -1.9 + Math.sin(m.t * 9) * 0.25 : walking ? paw.current.rotation.x : 0
      paw.current.rotation.x += (lift - paw.current.rotation.x) * (walking ? 1 : ease)
      paw.current.rotation.z += ((waving ? 0.35 : 0) - paw.current.rotation.z) * ease
    }
    if (tail.current) {
      const up = m.phase === "asleep" ? 0 : sitting ? 0.35 : 1
      tail.current.rotation.x += (up * 0.9 - tail.current.rotation.x) * ease
      tail.current.rotation.y = (animate ? Math.sin(t * (sitting ? 1.8 : 0.9)) * 0.35 : 0) + (up === 0 ? 0.9 : 0)
    }
    if (eyes.current) {
      eyes.current.visible = open > 0.15
      eyes.current.scale.y = Math.max(0.05, open)
    }
    if (lids.current) lids.current.visible = open <= 0.15
    // Read by scripts/ship-check.cjs. Local and harmless.
    ;(window as { __ravenBob?: unknown }).__ravenBob = { phase: m.phase, z: m.z, toYou: Math.cos(m.yaw - Math.atan2(camera.position.x - m.x, camera.position.z - m.z)) }
  })

  if (out) return null
  const fur = <meshStandardMaterial color="#5fae3a" roughness={1} />
  const dark = <meshStandardMaterial color="#4c9430" roughness={1} />
  return (
    <group ref={root} name="bob" position={[rest[0], rest[1], rest[2]]}>
      <mesh ref={body}>
        <sphereGeometry args={[0.19, 22, 16]} />
        {fur}
      </mesh>
      <group ref={legs}>
        {([[-0.09, 0.17], [0.09, 0.17], [0.09, -0.15], [-0.09, -0.15]] as const).map(([x, z], i) => (
          <group key={i} ref={i === 1 ? paw : undefined} position={[x, 0.24, z]}>
            <mesh position={[0, -0.11, 0]}>
              <capsuleGeometry args={[0.036, 0.15, 6, 10]} />
              {dark}
            </mesh>
            <mesh position={[0, -0.21, 0.02]} scale={[1, 0.65, 1.35]}>
              <sphereGeometry args={[0.045, 12, 10]} />
              {fur}
            </mesh>
          </group>
        ))}
      </group>
      <group ref={haunches} visible={false}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.13, 0.11, -0.05]} scale={[0.75, 1, 1.15]}>
              <sphereGeometry args={[0.11, 14, 12]} />
              {fur}
            </mesh>
            <mesh position={[s * 0.15, 0.03, 0.09]} scale={[1, 0.65, 1.5]}>
              <sphereGeometry args={[0.045, 12, 10]} />
              {dark}
            </mesh>
          </group>
        ))}
      </group>
      <group ref={head} position={[0, 0.2, 0.27]}>
        <mesh scale={[1.08, 0.95, 0.95]}>
          <sphereGeometry args={[0.135, 22, 18]} />
          {fur}
        </mesh>
        <mesh position={[0, -0.04, 0.1]} scale={[1.2, 0.75, 0.8]}>
          <sphereGeometry args={[0.055, 14, 12]} />
          <meshStandardMaterial color="#8fd066" roughness={1} />
        </mesh>
        <mesh position={[0, -0.018, 0.146]}>
          <sphereGeometry args={[0.014, 10, 8]} />
          <meshStandardMaterial color="#e8879a" />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.085, 0.135, -0.01]} rotation-z={-s * 0.25}>
            <mesh>
              <coneGeometry args={[0.05, 0.11, 4]} />
              {dark}
            </mesh>
            <mesh position={[0, -0.008, 0.022]}>
              <coneGeometry args={[0.028, 0.075, 4]} />
              <meshStandardMaterial color="#e8a3a8" roughness={1} />
            </mesh>
          </group>
        ))}
        <group ref={eyes} position={[0, 0.03, 0]} visible={false}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.055, 0, 0.108]} rotation-y={s * 0.4}>
              <mesh scale={[1, 1.1, 0.55]}>
                <sphereGeometry args={[0.03, 14, 12]} />
                <meshStandardMaterial color="#f2cf3a" emissive="#c99a1c" emissiveIntensity={0.35} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0, 0.013]} scale={[0.5, 1.1, 0.4]}>
                <sphereGeometry args={[0.021, 12, 10]} />
                <meshBasicMaterial color="#11160b" />
              </mesh>
            </group>
          ))}
        </group>
        <group ref={lids} position={[0, 0.025, 0]}>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.055, 0, 0.122]} rotation-y={s * 0.4}>
              <planeGeometry args={[0.045, 0.009]} />
              <meshBasicMaterial color="#1a2a10" />
            </mesh>
          ))}
        </group>
      </group>
      <group ref={tail} position={[0, 0.12, -0.2]}>
        <mesh position={[0, 0, -0.15]} rotation-x={Math.PI / 2}>
          <capsuleGeometry args={[0.032, 0.28, 6, 10]} />
          {dark}
        </mesh>
      </group>
    </group>
  )
}
