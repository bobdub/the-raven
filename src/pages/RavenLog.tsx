/**
 * The Raven · /raven ship log route.
 *
 * Opens only the game's ship log: the same RavenPanel and the same private
 * save the 3D cabin uses, with no Brain scene, canvas, three.js or peer
 * imports, so the whole voyage stays playable when WebGL cannot start or the
 * device is offline. A tick made here is already there when the player boards.
 */
import { Link } from "react-router-dom"
import { RavenPanel } from "../components/brain/raven/RavenPanel"
import { statusMessage, useShipLog } from "../lib/raven/useShipLog"

export default function RavenLog() {
  const log = useShipLog()
  const message = statusMessage(log)
  return (
    <main className="raven-log" style={{ minHeight: "100vh", background: "#120e0b", color: "#f6ecd9" }}>
      <div style={{ maxWidth: "42rem", margin: "0 auto", padding: "1rem 1rem 0", fontFamily: "system-ui, sans-serif" }}>
        <h1 style={{ margin: 0, fontSize: "1.75rem", color: "#e9a94c" }}>The Raven</h1>
        <p style={{ margin: "0.25rem 0", color: "#d2bf9f" }}>Voyage 1 · Dude, Where’s My Other Slipper?</p>
        <p style={{ margin: "0.5rem 0", display: "flex", flexWrap: "wrap", gap: "1rem" }}>
          <a href="/dock.html" style={{ color: "#ffd166" }}>
            Board The Raven in 3D
          </a>
          <Link to="/" style={{ color: "#ffd166" }}>
            Home
          </Link>
        </p>
        {log.status === "temporary" && (
          <p role="note" style={{ margin: "0.5rem 0", padding: "0.5rem 0.75rem", border: "1px dashed #d2bf9f", borderRadius: "0.5rem" }}>
            Demo storage: this browser cannot keep a private save, so this voyage resets when you close the page. Use fictional goals.
            Rewards are simulated.
          </p>
        )}
        {message && (
          <p role={log.status === "loading" ? "status" : "alert"} style={{ margin: "0.5rem 0" }}>
            {message}{" "}
            {log.status === "save-error" && (
              <button type="button" onClick={log.retry} style={{ minHeight: 44 }}>
                Try again
              </button>
            )}
          </p>
        )}
      </div>
      {log.voyage && (
        <RavenPanel
          voyage={log.voyage}
          onAction={log.dispatch}
          storage={log.status === "temporary" ? "demo" : "private"}
          crewmates={log.crewmates}
          company={log.company}
          onReset={log.reset}
        />
      )}
    </main>
  )
}
