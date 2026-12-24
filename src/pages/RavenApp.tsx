/**
 * The Raven · the self-care app, at "/".
 *
 * bobdub's own version: no 3D, no tokens and no other players. It uses the same
 * private save and the same rules as the ship log at /raven, so stars carry
 * over. Company and lights are left out because the only crewmates so far are
 * pretend ones.
 */
import { RavenPanel } from "../components/brain/raven/RavenPanel"
import { ShipLogNotices } from "../components/brain/raven/ShipLogNotices"
import { useShipLog } from "../lib/raven/useShipLog"

export default function RavenApp() {
  const log = useShipLog()
  return (
    <main style={{ minHeight: "100vh", background: "#120e0b", color: "#f6ecd9" }}>
      <div style={{ maxWidth: "42rem", boxSizing: "border-box", margin: "0 auto", padding: "1rem 1rem 0", fontFamily: "system-ui, sans-serif" }}>
        <h1 style={{ margin: 0, fontSize: "1.25rem", color: "#e9a94c" }}>The Raven</h1>
        <p style={{ margin: 0, color: "#d2bf9f" }}>The ship that carries us.</p>
        <ShipLogNotices log={log} />
      </div>
      {log.voyage && <RavenPanel voyage={log.voyage} onAction={log.dispatch} layout="app" storage={log.status === "temporary" ? "demo" : "private"} onReset={log.reset} />}
    </main>
  )
}
