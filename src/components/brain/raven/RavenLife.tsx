/** The Raven · a look at what the crew are doing. No reward, no task, nothing kept. The scenes are in shipLife.ts. */
import { useState } from "react"
import { press, ROOM_THINGS, thingsIn, useLastPressed, type ThingRoom } from "../../../lib/raven/roomThings"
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
      <Things motion={motion} />
    </section>
  )
}

/** Buttons, a kettle and a speaker to try. If you're in that room of the ship, you'll see it happen there too. */
function Things({ motion }: { motion: boolean }) {
  const [room, setRoom] = useState<ThingRoom>("bridge")
  const here = thingsIn(room)
  const last = useLastPressed(room)
  const thing = here.things.find((x) => x.id === last)
  return (
    <details className="raven-panel__more">
      <summary>Press something aboard</summary>
      <div className="raven-panel__row" role="group" aria-label="Which room">
        {ROOM_THINGS.map((r) => (
          <button key={r.id} type="button" aria-pressed={r.id === room} onClick={() => setRoom(r.id)}>
            {r.name}
          </button>
        ))}
      </div>
      <p>{here.about}</p>
      <div className="raven-panel__row" role="group" aria-label={`Things to try: ${here.name}`}>
        {here.things.map((x) => (
          <button key={x.id} type="button" onClick={() => press(room, x.id)}>
            {x.label}
          </button>
        ))}
      </div>
      <div role="status">
        {thing && (
          <>
            <p>
              <strong>{thing.label}.</strong> {thing.sight}
            </p>
            <ul className="raven-panel__lines" aria-label="What the crew say">
              {thing.lines.map((l) => (
                <Speaker key={l.text} line={l} motion={motion} />
              ))}
            </ul>
          </>
        )}
      </div>
    </details>
  )
}
