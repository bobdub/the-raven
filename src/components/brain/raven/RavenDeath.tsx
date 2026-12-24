/**
 * The Raven · Death, sitting in the galley with a cup of tea.
 *
 * After his pictures (`crew/death/`): a dark-haired man of about forty in a
 * dark hooded coat and his “World's Best Dad” apron. Not a skeleton. He is only
 * here once you have talked to him yourself (`CabinScene.deathInvited`).
 */
import { useEffect, useMemo, useRef } from "react"
import { useFrame } from "@react-three/fiber"
import { CanvasTexture, SRGBColorSpace, type Group, type Mesh } from "three"
import { Ball, CurlyHead, Tube, type V } from "./RavenFigure"

const COAT = "#2b2a2f"
const HOOD = "#3a383e"
const TROUSERS = "#222026"
const APRON = "#ded3bd"
const SKIN = "#d1a083"

const LEGS: readonly (readonly V[])[] = [-1, 1].map((s) => [[s * 0.09, 0.45, 0], [s * 0.14, 0.48, 0.28], [s * 0.145, 0.3, 0.37], [s * 0.15, 0.08, 0.37]] as V[])
const ARMS: readonly (readonly V[])[] = [
  [[-0.18, 0.9, 0], [-0.28, 0.69, 0.05], [-0.2, 0.67, 0.22], [-0.075, 0.72, 0.31]],
  [[0.18, 0.9, 0], [0.28, 0.69, 0.05], [0.2, 0.67, 0.22], [0.075, 0.72, 0.31]],
]

function apronTexture() {
  const c = document.createElement("canvas")
  c.width = 128
  c.height = 160
  const g = c.getContext("2d")!
  g.fillStyle = APRON
  g.fillRect(0, 0, 128, 160)
  g.fillStyle = "#2a2522"
  g.font = "bold 24px sans-serif"
  g.textAlign = "center"
  ;["WORLD’S", "BEST", "DAD"].forEach((w, i) => g.fillText(w, 64, 33 + i * 24, 112))
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

/** On an old crate, about 1.25 m to the top of his head, facing +z. */
export function Death({ animate }: { animate: boolean }) {
  const head = useRef<Group>(null)
  const steam = useRef<(Mesh | null)[]>([])
  const map = useMemo(apronTexture, [])
  useEffect(() => () => map.dispose(), [map])
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.getElapsedTime()
    if (head.current) head.current.rotation.set(0.1 + Math.sin(t * 0.45) * 0.05, Math.sin(t * 0.3) * 0.1, 0)
    steam.current.forEach((m, i) => {
      if (!m) return
      const up = (t * 0.22 + i / 3) % 1
      m.position.set(Math.sin(t + i * 2) * 0.012, 0.05 + up * 0.17, 0)
      m.scale.setScalar(0.6 + up)
      m.visible = up < 0.85
    })
  })
  return (
    <group name="death">
      <mesh position={[0, 0.2, -0.03]}>
        <boxGeometry args={[0.48, 0.4, 0.42]} />
        <meshStandardMaterial color="#5a4028" roughness={0.85} />
      </mesh>
      {[0.12, 0.28].map((y) => (
        <mesh key={y} position={[0, y, 0.182]}>
          <boxGeometry args={[0.49, 0.02, 0.012]} />
          <meshStandardMaterial color="#33220f" roughness={0.9} />
        </mesh>
      ))}
      {LEGS.map((l, i) => (
        <group key={i}>
          <Tube through={l} r={0.077} colour={TROUSERS} />
          <Ball at={[(i ? 1 : -1) * 0.15, 0.045, 0.42]} r={0.075} scale={[0.82, 0.6, 1.5]} colour="#141216" />
        </group>
      ))}
      <Ball at={[0, 0.7, 0]} r={0.19} scale={[0.95, 1.45, 0.76]} colour={COAT} />
      <Ball at={[0, 0.89, -0.01]} r={0.18} scale={[1.18, 0.46, 0.8]} colour={COAT} />
      {/* The hood, down, and the apron over it all */}
      <mesh position={[0, 0.965, -0.03]} rotation-x={Math.PI / 2 - 0.3}>
        <torusGeometry args={[0.088, 0.034, 10, 26]} />
        <meshStandardMaterial color={HOOD} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.765, 0.008]} scale={[1, 1, 0.84]} rotation-y={-0.62}>
        <cylinderGeometry args={[0.17, 0.205, 0.28, 18, 1, true, 0, 1.24]} />
        <meshStandardMaterial map={map} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.535, 0.2]} rotation-x={-1.25}>
        <boxGeometry args={[0.27, 0.24, 0.012]} />
        <meshStandardMaterial color={APRON} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.08, 0.92, 0.118]} rotation={[-0.5, 0, s * 0.1]}>
          <boxGeometry args={[0.02, 0.1, 0.008]} />
          <meshStandardMaterial color={APRON} roughness={0.9} />
        </mesh>
      ))}
      {ARMS.map((a, i) => (
        <group key={i}>
          <Tube through={a} r={0.058} colour={COAT} />
          <Ball at={[(i ? 1 : -1) * 0.055, 0.73, 0.335]} r={0.036} scale={[0.85, 1.05, 1]} colour={SKIN} />
        </group>
      ))}
      {/* Tea */}
      <group position={[0, 0.74, 0.35]}>
        <mesh>
          <cylinderGeometry args={[0.042, 0.03, 0.065, 20]} />
          <meshStandardMaterial color="#f7f3ea" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.0335, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.037, 20]} />
          <meshStandardMaterial color="#8a4a1c" roughness={0.2} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} ref={(m) => void (steam.current[i] = m)} position={[0, 0.07 + i * 0.045, 0]}>
            <sphereGeometry args={[0.013, 8, 6]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.16} depthWrite={false} />
          </mesh>
        ))}
      </group>
      <Ball at={[0, 0.98, 0.005]} r={0.052} scale={[1, 1.2, 1]} colour={SKIN} />
      <group ref={head} position={[0, 1.01, 0.02]} rotation-x={0.1}>
        <CurlyHead skin={SKIN} hair="#1f1715" stubble="#7d5a4a" />
      </group>
      <pointLight position={[-0.2, 1.3, 0.95]} intensity={1.4} distance={2} color="#ffe2c4" />
    </group>
  )
}
