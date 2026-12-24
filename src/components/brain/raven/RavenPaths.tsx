/** The Raven · choosing between the paths: Bob's question on the first visit, and the switches on the You page. */
import type { ReactNode } from "react"
import type { Line } from "../../../lib/raven/crew"
import { PATHS, pathOn, type Path } from "../../../lib/raven/paths"
import type { RavenPanelProps } from "../../../lib/raven/voyage"
import { Speaker } from "./CrewLine"
import "./RavenPaths.css"

/** What the crew say, with their pictures. */
export function Says({ lines, motion, label }: { lines: readonly Line[]; motion: boolean; label: string }) {
  return (
    <ul className="raven-panel__lines" aria-label={label}>
      {lines.map((l) => (
        <Speaker key={l.text} line={l} motion={motion} />
      ))}
    </ul>
  )
}

export function PathChoice({ picked, onPick, children }: { picked: Record<Path, boolean>; onPick: (path: Path, on: boolean) => void; children?: ReactNode }) {
  return (
    <div className="raven-paths" role="group" aria-label="Your paths">
      {PATHS.map(({ path, name, about }) => (
        <button key={path} type="button" aria-pressed={picked[path]} onClick={() => onPick(path, !picked[path])}>
          <span aria-hidden="true" className="raven-paths__tick">
            {picked[path] ? "✓" : ""}
          </span>
          <span>
            <strong>{name}</strong> <span className="raven-paths__about">{about}</span>
          </span>
        </button>
      ))}
      {children}
    </div>
  )
}

export function PathsCard({ voyage, onAction }: RavenPanelProps) {
  return (
    <section aria-labelledby="raven-paths" className="raven-panel__card">
      <h3 id="raven-paths">Your paths</h3>
      <PathChoice picked={{ voyage: pathOn(voyage, "voyage"), crew: pathOn(voyage, "crew"), wallet: pathOn(voyage, "wallet") }} onPick={(path, on) => onAction({ type: "paths", change: { do: "set", path, on } })} />
      <p className="raven-panel__giver">Have as many as you like, or none. Switching one off puts its pages away and keeps everything in them.</p>
    </section>
  )
}
