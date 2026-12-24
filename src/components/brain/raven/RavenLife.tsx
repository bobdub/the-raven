/** The Raven · a look at what the crew are doing. No reward, no task, nothing kept. The scenes are in shipLife.ts. */
import { useState } from "react"
import { shipScene } from "../../../lib/raven/shipLife"
import { Speaker } from "./CrewLine"

export function LifeAboard({ day, motion }: { day: string; motion: boolean }) {
  const [hour] = useState(() => new Date().getHours())
  const [look, setLook] = useState(0)
  const scene = shipScene(day, hour, look)
  return (
    <section aria-labelledby="raven-life" className="raven-panel__card">
      <h3 id="raven-life">Aboard just now</h3>
      <div role="status">
        <p>
          <strong>{scene.where}.</strong> {scene.sight}
        </p>
        <ul className="raven-panel__lines" aria-label="What you overhear">
          {scene.lines.map((l) => (
            <Speaker key={l.text} line={l} motion={motion} />
          ))}
        </ul>
      </div>
      <div className="raven-panel__row">
        <button type="button" onClick={() => setLook((n) => n + 1)}>
          Look somewhere else
        </button>
      </div>
    </section>
  )
}
