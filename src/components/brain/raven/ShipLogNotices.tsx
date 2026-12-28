/** The Raven · what the player needs to know about their save: loading, locked, not saved, or a demo that resets. */
import { DamagedSave } from "./RavenBackup"
import { RealHelp } from "./RavenPanel"
import { statusMessage, type ShipLog } from "../../../lib/raven/useShipLog"

export function ShipLogNotices({ log }: { log: Pick<ShipLog, "status" | "error" | "retry" | "voyage" | "replace"> }) {
  const message = statusMessage(log)
  return (
    <>
      {log.status === "temporary" && (
        <p role="note" style={{ margin: "0.5rem 0", padding: "0.5rem 0.75rem", border: "1px dashed var(--raven-line)", borderRadius: "0.5rem" }}>
          Demo storage: this browser cannot keep a private save, so this voyage resets when you close the page. Use fictional goals.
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
      {log.status === "save-error" && !log.voyage && (
        <div className="raven-panel raven-panel--damaged">
          {log.error === "corrupt" && <DamagedSave onRestore={log.replace} />}
          <RealHelp />
        </div>
      )}
    </>
  )
}
