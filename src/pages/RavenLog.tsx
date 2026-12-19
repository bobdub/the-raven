/**
 * The Raven · /raven ship log route (Voyage 1, task 5).
 *
 * Opens only the game's ship log: the same RavenPanel the 3D cabin uses,
 * with no Brain scene, canvas, three.js or peer imports, so the whole
 * morning stays playable when WebGL cannot start or the device is offline.
 *
 * TODO(task 3): replace the in-memory state below with `useVoyage(owner)`
 * from src/lib/raven/useVoyage.ts so a tick made here is already visible
 * when the player boards, and show its loading, locked and save-error states.
 */
import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { RavenPanel } from "../components/brain/raven/RavenPanel"
import { applyAction, localDay, rollDay, startVoyage, type Voyage, type VoyageAction } from "../lib/raven/voyage"

export default function RavenLog() {
  const [voyage, setVoyage] = useState<Voyage>(() => startVoyage(localDay(new Date())))
  const onAction = useCallback((a: VoyageAction) => setVoyage((v) => applyAction(v, a)), [])

  // A new local day brings a fresh offer and keeps every star. Never the Brain sky clock.
  useEffect(() => {
    const roll = () => setVoyage((v) => rollDay(v, localDay(new Date())))
    const onVisible = () => document.visibilityState === "visible" && roll()
    document.addEventListener("visibilitychange", onVisible)
    window.addEventListener("focus", roll)
    return () => {
      document.removeEventListener("visibilitychange", onVisible)
      window.removeEventListener("focus", roll)
    }
  }, [])

  return (
    <main className="raven-log" style={{ minHeight: "100vh", background: "#1b1730", color: "#f3eefe" }}>
      <div style={{ maxWidth: "40rem", margin: "0 auto", padding: "1rem 1rem 0", fontFamily: "system-ui, sans-serif" }}>
        <h1 style={{ margin: 0, fontSize: "1.75rem" }}>The Raven</h1>
        <p style={{ margin: "0.25rem 0", color: "#c9bfe6" }}>Voyage 1 · Dude, Where’s My Other Slipper?</p>
        <p role="note" style={{ margin: "0.5rem 0", padding: "0.5rem 0.75rem", border: "1px dashed #c9bfe6", borderRadius: "0.5rem" }}>
          Temporary demo: this log is not saved yet and resets when you close the page. Rewards are simulated.
        </p>
        <p style={{ margin: "0.5rem 0" }}>
          <Link to="/" style={{ color: "#ffd166" }}>
            Back to the ship
          </Link>
        </p>
      </div>
      <RavenPanel voyage={voyage} onAction={onAction} />
    </main>
  )
}
