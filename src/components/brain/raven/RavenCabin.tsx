/**
 * The Raven · private 3D cabin (Voyage 1, task 4).
 *
 * `RavenCabin` renders inside the current Canvas as a private HUD layer with
 * its own camera, so there is still one renderer and the shared village keeps
 * running underneath. Nothing here is replicated to peers and the player's
 * public body is never moved. The main camera is snapshotted on mount and
 * restored on unmount, which covers leaving, errors and route changes.
 *
 * `RavenAboard` is the HTML layer shown while aboard: it blocks clicks from
 * reaching world tools, keeps call status visible with a mute toggle, and
 * hosts the ship log (RavenPanel, task 5) as its children.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { useFrame, useThree } from "@react-three/fiber"
import { Hud, PerspectiveCamera } from "@react-three/drei"
import { SRGBColorSpace, Shape, TextureLoader, VideoTexture, type Group, type Quaternion, type Texture, type Vector3 } from "three"
import { CHART_SLOTS, cabinScene, type CabinScene } from "../../../lib/raven/boarding"
import { giverFor } from "../../../lib/raven/crew"
import { SHIP_VIEW, clipFor, portraitFor, type PortraitClip } from "../../../lib/raven/portraits"
import { nextGoal, type RavenCabinProps, type StarColour } from "../../../lib/raven/voyage"

const STAR_COLOURS: Record<StarColour, string> = { green: "#5fe08a", silver: "#c9d1dc", gold: "#e9b949" }

export function RavenCabin({ voyage }: RavenCabinProps) {
  const scene = useMemo(() => cabinScene(voyage), [voyage])
  const next = nextGoal(voyage)
  useRestoreCamera()
  // Widen the view on portrait phones so the bunk, desk and hatch stay in frame.
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height))
  const fov = aspect >= 1.2 ? 60 : Math.min(95, 72 / aspect)
  return (
    <Hud renderPriority={1}>
      <PerspectiveCamera makeDefault position={[0, 1.55, 3.4]} fov={fov} rotation={[-0.08, 0, 0]} />
      <CabinRoom scene={scene} />
      <CrewScreen who={next ? giverFor(next) : "Captain Otto"} clipKey={next ?? "done"} />
    </Hud>
  )
}

/** Snapshot the shared camera on boarding and put it back exactly on exit. */
function useRestoreCamera() {
  const camera = useThree((s) => s.camera)
  const saved = useRef<{ position: Vector3; quaternion: Quaternion; zoom: number } | null>(null)
  useLayoutEffect(() => {
    saved.current = { position: camera.position.clone(), quaternion: camera.quaternion.clone(), zoom: camera.zoom }
    return () => {
      const s = saved.current
      if (!s) return
      camera.position.copy(s.position)
      camera.quaternion.copy(s.quaternion)
      camera.zoom = s.zoom
      camera.updateProjectionMatrix()
    }
  }, [camera])
}

function CabinRoom({ scene }: { scene: CabinScene }) {
  return (
    <group name="raven-cabin">
      <color attach="background" args={["#0e0a1a"]} />
      <ambientLight intensity={0.35} color="#b3a9cf" />
      <pointLight position={[0, 2.7, 1]} intensity={6} distance={8} color="#ffe9c4" />
      {/* Shell: floor, ceiling, walls */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <planeGeometry args={[6, 6]} />
        <meshStandardMaterial color="#151026" />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, 3, 0]}>
        <planeGeometry args={[6, 6]} />
        <meshStandardMaterial color="#1a1430" />
      </mesh>
      <mesh position={[0, 1.5, -2]}>
        <planeGeometry args={[6, 3]} />
        <meshStandardMaterial color="#1d1733" />
      </mesh>
      <mesh position={[-3, 1.5, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[6, 3]} />
        <meshStandardMaterial color="#231c3e" />
      </mesh>
      <mesh position={[3, 1.5, 0]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[6, 3]} />
        <meshStandardMaterial color="#231c3e" />
      </mesh>
      {/* Wall ribs */}
      {[-2, -1, 0, 1, 2].map((x) => (
        <mesh key={x} position={[x, 1.5, -1.98]}>
          <boxGeometry args={[0.06, 3, 0.04]} />
          <meshStandardMaterial color="#2c2450" />
        </mesh>
      ))}
      <Bunk made={scene.bunkMade} />
      <Hatch open={scene.hatchOpen} />
      <Desk lit={scene.deskLit} cup={scene.cleanCup} />
      <Chart stars={scene.chart} />
      <Porthole view={scene.porthole} letter={scene.letterSent} />
    </group>
  )
}

function Bunk({ made }: { made: boolean }) {
  return (
    <group position={[-2.1, 0, -1.2]} name="bunk">
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1.6, 0.3, 1.4]} />
        <meshStandardMaterial color="#3a3066" />
      </mesh>
      <mesh position={[0, 0.66, 0]}>
        <boxGeometry args={[1.5, 0.14, 1.3]} />
        <meshStandardMaterial color={made ? "#7d74b0" : "#5a5390"} />
      </mesh>
      {made ? (
        <mesh position={[0, 0.79, -0.45]}>
          <boxGeometry args={[1.0, 0.12, 0.3]} />
          <meshStandardMaterial color="#d8d2f0" />
        </mesh>
      ) : (
        <mesh position={[0.1, 0.82, 0.1]} rotation-z={0.2}>
          <sphereGeometry args={[0.45, 16, 10]} />
          <meshStandardMaterial color="#6a62a0" />
        </mesh>
      )}
      {/* Bunk light */}
      <mesh position={[0, 2.2, -0.6]}>
        <boxGeometry args={[0.4, 0.12, 0.1]} />
        <meshStandardMaterial color={made ? "#ffd98a" : "#4a426e"} emissive={made ? "#ffb347" : "#000000"} emissiveIntensity={made ? 1.5 : 0} />
      </mesh>
      {made && <pointLight position={[0, 2, -0.3]} intensity={2} distance={3} color="#ffd98a" />}
      {/* One slipper, found once the player is up */}
      {made && (
        <mesh position={[0.9, 0.06, 0.9]} scale={[1, 0.4, 0.6]}>
          <sphereGeometry args={[0.14, 12, 8]} />
          <meshStandardMaterial color="#e56b6f" />
        </mesh>
      )}
    </group>
  )
}

function Hatch({ open }: { open: boolean }) {
  return (
    <group position={[2.98, 0, -0.9]} rotation-y={-Math.PI / 2} name="hatch">
      <mesh position={[0, 1.1, 0]}>
        <boxGeometry args={[1.1, 2.2, 0.06]} />
        <meshStandardMaterial color={open ? "#07051a" : "#2c2450"} />
      </mesh>
      {/* Door leaf slides aside when open */}
      <mesh position={[open ? 0.95 : 0, 1.1, 0.05]}>
        <boxGeometry args={[1.0, 2.1, 0.05]} />
        <meshStandardMaterial color="#4a426e" metalness={0.3} />
      </mesh>
      {open && <pointLight position={[0, 1.4, -0.6]} intensity={1.5} distance={3} color="#7fd6ff" />}
      {/* Clean clothes on a hook */}
      {open && (
        <mesh position={[-0.8, 1.4, 0.1]}>
          <boxGeometry args={[0.35, 0.5, 0.06]} />
          <meshStandardMaterial color="#a7c4e0" />
        </mesh>
      )}
    </group>
  )
}

function Desk({ lit, cup }: { lit: boolean; cup: boolean }) {
  return (
    <group position={[1.6, 0, -1.5]} name="desk">
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[1.4, 0.08, 0.7]} />
        <meshStandardMaterial color="#5a4632" />
      </mesh>
      {[-0.62, 0.62].map((x) => (
        <mesh key={x} position={[x, 0.4, 0]}>
          <boxGeometry args={[0.06, 0.8, 0.6]} />
          <meshStandardMaterial color="#3d2f22" />
        </mesh>
      ))}
      {/* Logbook: closed until work starts */}
      <mesh position={[-0.15, 0.86, 0.05]}>
        <boxGeometry args={lit ? [0.6, 0.02, 0.4] : [0.3, 0.06, 0.4]} />
        <meshStandardMaterial color={lit ? "#efe6cf" : "#6b2f3a"} />
      </mesh>
      {/* Lamp */}
      <mesh position={[0.5, 1.05, -0.15]}>
        <coneGeometry args={[0.14, 0.2, 12, 1, true]} />
        <meshStandardMaterial color="#8b84ad" emissive={lit ? "#ffd98a" : "#000000"} emissiveIntensity={lit ? 1.2 : 0} />
      </mesh>
      <mesh position={[0.5, 0.92, -0.15]}>
        <cylinderGeometry args={[0.015, 0.015, 0.2, 6]} />
        <meshStandardMaterial color="#8b84ad" />
      </mesh>
      {lit && <pointLight position={[0.4, 1.0, 0]} intensity={2.5} distance={2.5} color="#ffd98a" />}
      {/* Clean cup once the galley is done */}
      {cup && (
        <mesh position={[0.25, 0.92, 0.18]}>
          <cylinderGeometry args={[0.06, 0.05, 0.13, 12]} />
          <meshStandardMaterial color="#e8f3ff" />
        </mesh>
      )}
    </group>
  )
}

function starShape(r: number) {
  const s = new Shape()
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / 5
    const rad = i % 2 ? r * 0.45 : r
    const x = Math.cos(a) * rad
    const y = Math.sin(a) * rad
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  s.closePath()
  return s
}

function Chart({ stars }: { stars: StarColour[] }) {
  const shape = useMemo(() => starShape(0.09), [])
  return (
    <group position={[-0.5, 1.75, -1.96]} name="chart">
      <mesh>
        <planeGeometry args={[1.1, 1.3]} />
        <meshStandardMaterial color="#efe6cf" />
      </mesh>
      {Array.from({ length: CHART_SLOTS }, (_, i) => {
        const colour = stars[i]
        const x = -0.3 + (i % 3) * 0.3
        const y = 0.45 - Math.floor(i / 3) * 0.3
        return (
          <mesh key={i} position={[x, y, 0.01]}>
            <shapeGeometry args={[shape]} />
            <meshStandardMaterial
              color={colour ? STAR_COLOURS[colour] : "#d6cbb0"}
              emissive={colour ? STAR_COLOURS[colour] : "#000000"}
              emissiveIntensity={colour ? 0.6 : 0}
            />
          </mesh>
        )
      })}
    </group>
  )
}

function Porthole({ view, letter }: { view: CabinScene["porthole"]; letter: boolean }) {
  const planet = useRef<Group>(null)
  useFrame((_, dt) => {
    if (planet.current) planet.current.rotation.z += dt * 0.05
  })
  return (
    <group position={[0.95, 2.15, -1.97]} scale={0.8} name="porthole">
      <mesh>
        <circleGeometry args={[0.55, 32]} />
        <meshBasicMaterial color={view === "dock" ? "#2a3b5c" : "#07051a"} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <ringGeometry args={[0.55, 0.68, 32]} />
        <meshStandardMaterial color="#8b84ad" metalness={0.5} />
      </mesh>
      <group ref={planet} position={[0, 0, 0.02]}>
        {view === "dock" && (
          // Village lights on the dock
          [[-0.2, -0.25], [0.05, -0.3], [0.25, -0.2]].map(([x, y]) => (
            <mesh key={x} position={[x, y, 0]}>
              <circleGeometry args={[0.04, 8]} />
              <meshBasicMaterial color="#ffd98a" />
            </mesh>
          ))
        )}
        {view === "tavern" && (
          <mesh position={[0.15, -0.15, 0]}>
            <circleGeometry args={[0.25, 24]} />
            <meshBasicMaterial color="#c97b3b" />
          </mesh>
        )}
        {view === "flower" && (
          <mesh position={[0.15, -0.15, 0]}>
            <circleGeometry args={[0.25, 24]} />
            <meshBasicMaterial color="#3b7bd6" />
          </mesh>
        )}
      </group>
      {/* Flower course: blooms around the rim */}
      {view === "flower" &&
        Array.from({ length: 10 }, (_, i) => {
          const a = (i * Math.PI) / 5
          return (
            <mesh key={i} position={[Math.cos(a) * 0.74, Math.sin(a) * 0.74, 0.03]}>
              <circleGeometry args={[0.07, 10]} />
              <meshBasicMaterial color={i % 2 ? "#f28fb5" : "#ffd166"} />
            </mesh>
          )
        })}
      {/* Tavern course: a warm lantern hangs by the porthole */}
      {view === "tavern" && (
        <mesh position={[0.85, -0.2, 0.08]}>
          <sphereGeometry args={[0.08, 12, 8]} />
          <meshStandardMaterial color="#ffb347" emissive="#ffb347" emissiveIntensity={2} />
        </mesh>
      )}
      {/* Greeting sent: a letter pinned by the porthole */}
      {letter && (
        <mesh position={[0.1, -0.98, 0.02]} rotation-z={0.08}>
          <planeGeometry args={[0.36, 0.24]} />
          <meshStandardMaterial color="#f4ecd8" />
        </mesh>
      )}
    </group>
  )
}

/**
 * The intercom screen on the back wall: whoever gives the next task, playing
 * their clip (or their still with reduced motion). Crew without a portrait yet
 * show the view from the bridge. If media cannot load the screen stays dark;
 * it never throws, so a missing file cannot push the player off the ship.
 */
function CrewScreen({ who, clipKey }: { who: string; clipKey: string }) {
  const portrait = portraitFor(who)
  const clip = portrait ? clipFor(portrait, clipKey) : SHIP_VIEW
  const texture = useClipTexture(clip, !usePrefersReducedMotion())
  return (
    <group position={[-1.75, 1.6, -1.95]} name="crew-screen" userData={{ crew: portrait?.id ?? null }}>
      <mesh position={[0, 0, -0.01]}>
        <boxGeometry args={[0.92, 0.56, 0.03]} />
        <meshStandardMaterial color="#3a2a14" metalness={0.6} roughness={0.4} emissive="#e0a64a" emissiveIntensity={0.15} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[0.8, 0.45]} />
        {texture ? <meshBasicMaterial map={texture} toneMapped={false} /> : <meshBasicMaterial color="#07051a" />}
      </mesh>
      <pointLight position={[0, 0, 0.4]} intensity={0.8} distance={1.6} color="#ffcf8a" />
    </group>
  )
}

/** A texture for a clip: the playing video, or the still. Null until loaded or if loading fails. */
function useClipTexture(clip: PortraitClip, animate: boolean): Texture | null {
  const [texture, setTexture] = useState<Texture | null>(null)
  useEffect(() => {
    let live = true
    let tex: Texture | null = null
    let video: HTMLVideoElement | null = null
    const ready = (t: Texture) => {
      if (!live || tex) return t.dispose()
      t.colorSpace = SRGBColorSpace
      tex = t
      setTexture(t)
    }
    if (animate) {
      video = document.createElement("video")
      video.muted = true
      video.loop = true
      video.playsInline = true
      video.setAttribute("playsinline", "")
      video.crossOrigin = "anonymous"
      video.preload = "auto"
      video.src = clip.video
      const v = video
      v.addEventListener("loadeddata", () => ready(new VideoTexture(v)), { once: true })
      v.play().catch(() => {
        // Autoplay refused: fall back to the still.
        if (live && !tex) new TextureLoader().load(clip.still, ready, undefined, () => {})
      })
    } else {
      new TextureLoader().load(clip.still, ready, undefined, () => {})
    }
    return () => {
      live = false
      setTexture(null)
      tex?.dispose()
      if (video) {
        video.pause()
        video.removeAttribute("src")
        video.load()
      }
    }
  }, [clip.video, clip.still, animate])
  return texture
}

function usePrefersReducedMotion(): boolean {
  const query = "(prefers-reduced-motion: reduce)"
  const [reduced] = useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches)
  return reduced
}

export interface CallStatus {
  /** What the call is doing, e.g. "In call with 2 crew". Shown verbatim. */
  label: string
  muted: boolean
  onToggleMute: () => void
}

export interface RavenAboardProps {
  onLeave: () => void
  call?: CallStatus
  /** The ship log (RavenPanel). */
  children?: ReactNode
}

/**
 * HTML layer while aboard. Escape or the button leaves. Pointer and wheel
 * events stop here so nothing reaches the world tools underneath.
 */
export function RavenAboard({ onLeave, call, children }: RavenAboardProps) {
  const leaveRef = useRef(onLeave)
  leaveRef.current = onLeave
  const leaveButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") leaveRef.current()
    }
    window.addEventListener("keydown", onKey)
    leaveButton.current?.focus({ preventScroll: true })
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation()

  return (
    <div
      role="region"
      aria-label="Aboard The Raven"
      style={overlayStyle}
      onPointerDown={stop}
      onPointerUp={stop}
      onClick={stop}
      onWheel={stop}
      onContextMenu={stop}
    >
      <div style={barStyle}>
        <strong style={{ fontSize: 17 }}>Aboard The Raven</strong>
        <span style={{ flex: 1 }} />
        {call && (
          <span style={callStyle} role="status" aria-live="polite">
            <span aria-hidden style={{ color: call.muted ? "#e0565f" : "#5fe08a" }}>●</span> {call.label}
            {call.muted ? " · muted" : ""}
            <button type="button" style={buttonStyle} aria-pressed={call.muted} onClick={call.onToggleMute}>
              {call.muted ? "Unmute" : "Mute"}
            </button>
          </span>
        )}
        <button ref={leaveButton} type="button" style={{ ...buttonStyle, ...leaveStyle }} onClick={onLeave}>
          Leave the ship
        </button>
      </div>
      <div style={{ flex: 1, pointerEvents: "none" }} />
      {children && <div style={panelStyle}>{children}</div>}
    </div>
  )
}

const overlayStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  display: "flex",
  flexDirection: "column",
  font: "15px system-ui, sans-serif",
  color: "#ece8f7",
  zIndex: 30,
  touchAction: "none",
}

const barStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 8,
  padding: "10px 12px",
  background: "rgba(14,10,26,0.88)",
  borderBottom: "1px solid #332a52",
}

const callStyle: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 6, color: "#b3a9cf" }

const buttonStyle: CSSProperties = {
  font: "inherit",
  minHeight: 44,
  minWidth: 44,
  padding: "8px 14px",
  borderRadius: 8,
  border: "1px solid #332a52",
  background: "#1a1430",
  color: "#ece8f7",
  cursor: "pointer",
}

const leaveStyle: CSSProperties = { background: "#5fe08a", color: "#0b2414", border: "none", fontWeight: 600 }

const panelStyle: CSSProperties = {
  margin: 12,
  padding: 12,
  maxHeight: "45%",
  overflow: "auto",
  background: "rgba(26,20,48,0.94)",
  border: "1px solid #332a52",
  borderRadius: 12,
  touchAction: "auto",
}
