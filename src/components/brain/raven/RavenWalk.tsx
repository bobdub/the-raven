/**
 * The Raven · walking: the on-screen pad, the keys, and the boundary that
 * keeps a failed 3D scene from taking the page with it. Shared by the
 * self-care app's ship and the stand-in village.
 */
import { useThree } from "@react-three/fiber"
import { Component, useEffect, type CSSProperties, type MutableRefObject, type ReactNode } from "react"
import type { WalkDir } from "./RavenCabin"

const KEY_DIRS: Record<string, WalkDir> = {
  w: "up", arrowup: "up", s: "down", arrowdown: "down", a: "left", arrowleft: "left", d: "right", arrowright: "right",
}

/** Holds directions while keys are down. Ignored while typing; arrow keys inside the ship log keep scrolling it. */
export function useWalkKeys(held: MutableRefObject<Set<WalkDir>>, active: boolean, preventDefault: boolean) {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
      if (e.key.startsWith("Arrow") && t?.closest?.("[data-raven-log]")) return
      const d = KEY_DIRS[e.key.toLowerCase()]
      if (d && active) {
        held.current.add(d)
        if (preventDefault) e.preventDefault()
      }
    }
    const up = (e: KeyboardEvent) => {
      const d = KEY_DIRS[e.key.toLowerCase()]
      if (d) held.current.delete(d)
    }
    const clear = () => held.current.clear()
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    window.addEventListener("blur", clear)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
      window.removeEventListener("blur", clear)
    }
  }, [held, active, preventDefault])
}

export function Joystick({ held, aboard = false, className }: { held: MutableRefObject<Set<WalkDir>>; aboard?: boolean; /** Places the pad from CSS instead. */ className?: string }) {
  const pad = (d: WalkDir, label: string, style: CSSProperties) => (
    <button
      type="button"
      aria-label={`Move ${d}`}
      style={{ ...padStyle, ...style }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        held.current.add(d)
      }}
      onPointerUp={() => held.current.delete(d)}
      onPointerCancel={() => held.current.delete(d)}
      onLostPointerCapture={() => held.current.delete(d)}
    >
      {label}
    </button>
  )
  useEffect(() => () => held.current.clear(), [held])
  return (
    <div
      role="group"
      className={className}
      aria-label="Walk"
      // Aboard, the ship log covers the right on wide screens and the bottom half on phones, so the pad sits just above it.
      style={className ? { width: 150, height: 150 } : { position: "absolute", left: 16, bottom: aboard && window.innerWidth < 900 ? "calc(50% + 12px)" : 16, width: 150, height: 150, zIndex: aboard ? 3 : undefined }}
    >
      {pad("up", "▲", { left: 50, top: 0 })}
      {pad("left", "◀", { left: 0, top: 50 })}
      {pad("right", "▶", { left: 100, top: 50 })}
      {pad("down", "▼", { left: 50, top: 100 })}
    </div>
  )
}

const padStyle: CSSProperties = {
  position: "absolute",
  width: 50,
  height: 50,
  fontSize: 18,
  borderRadius: 10,
  border: "1px solid var(--raven-pad-line)",
  background: "var(--raven-pad)",
  color: "var(--raven-ink)",
  touchAction: "none",
}

/** How long a lost 3D picture has to come back while someone is looking at it. */
const LOST_FOR = 4000

/**
 * Goes inside the canvas. A device can take 3D away (a phone short of memory,
 * a graphics driver restarting), which leaves a black room without an error.
 * If it doesn't come back while the page is in view, the host is told.
 */
export function LostScene({ onLost }: { onLost: () => void }) {
  const canvas = useThree((s) => s.gl.domElement)
  useEffect(() => {
    let lost = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const wait = () => {
      clearTimeout(timer)
      if (lost && document.visibilityState === "visible") timer = setTimeout(onLost, LOST_FOR)
    }
    const gone = () => ((lost = true), wait())
    const back = () => ((lost = false), wait())
    canvas.addEventListener("webglcontextlost", gone)
    canvas.addEventListener("webglcontextrestored", back)
    document.addEventListener("visibilitychange", wait)
    return () => {
      clearTimeout(timer)
      canvas.removeEventListener("webglcontextlost", gone)
      canvas.removeEventListener("webglcontextrestored", back)
      document.removeEventListener("visibilitychange", wait)
    }
  }, [canvas, onLost])
  return null
}

/** Draws nothing and tells the host when the 3D inside it throws. */
export class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
