/**
 * The Raven · /raven ship log route.
 *
 * Opens only the game's ship log: the same RavenPanel and the same private
 * save the 3D cabin uses, with no Brain scene, canvas, three.js or peer
 * imports, so the whole voyage stays playable when WebGL cannot start or the
 * device is offline. A tick made here is already there when the player boards.
 */
import { Link } from "react-router-dom"
import { AdultGate } from "../components/brain/raven/AdultGate"
import { RavenPanel } from "../components/brain/raven/RavenPanel"
import { ShipLogNotices } from "../components/brain/raven/ShipLogNotices"
import { asset } from "../lib/raven/asset"
import { useShipLog } from "../lib/raven/useShipLog"

/** Tall enough to press with a thumb. */
const WAY = { display: "inline-flex", alignItems: "center", minHeight: 44, color: "var(--raven-focus)" }

export default function RavenLog() {
  return (
    <AdultGate>
      <Log />
    </AdultGate>
  )
}

function Log() {
  const log = useShipLog()
  return (
    <main className="raven-log" style={{ minHeight: "100vh", background: "var(--raven-bg)", color: "var(--raven-ink)" }}>
      <div style={{ maxWidth: "42rem", margin: "0 auto", padding: "1rem 1rem 0", fontFamily: "system-ui, sans-serif" }}>
        <h1 style={{ margin: 0, fontSize: "1.75rem", color: "var(--raven-amber)" }}>The Raven</h1>
        <p style={{ margin: "0.25rem 0", color: "var(--raven-muted)" }}>Voyage 1 · Dude, Where’s My Other Slipper?</p>
        <p style={{ margin: "0.5rem 0", display: "flex", flexWrap: "wrap", gap: "0 1rem" }}>
          <a href={asset("dock.html")} style={WAY}>
            Board The Raven in 3D
          </a>
          <Link to="/" style={WAY}>
            Open the app
          </Link>
        </p>
        <ShipLogNotices log={log} />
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
