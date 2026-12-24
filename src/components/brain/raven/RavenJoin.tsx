/**
 * The Raven · Join the crew: getting ready to use Swarm Space with a friend.
 * The words are in lessons.ts.
 *
 * Nothing here opens an account, connects to anyone or sends anything. The
 * player reads, practises and copies; Swarm Space is a link they follow
 * themselves.
 */
import type { ReactNode } from "react"
import { FIRST_VISIT, JOIN_LINES, MAKE_IT_YOURS, SHARED_SHIP, SWARM_SPACE } from "../../../lib/raven/lessons"
import type { RavenPanelProps } from "../../../lib/raven/voyage"
import { Says } from "./RavenPaths"
import "./RavenPaths.css"

/** Words between asterisks are the ones on Swarm Space's own buttons. */
const bold = (text: string): ReactNode[] => text.split("*").map((s, i) => (i % 2 ? <strong key={i}>{s}</strong> : s))

export function JoinCrew({ motion }: RavenPanelProps & { motion: boolean }) {
  return (
    <>
      <Says lines={JOIN_LINES} motion={motion} label="What Captain Otto says" />
      <Visit />
    </>
  )
}

function Visit() {
  return (
    <section aria-labelledby="raven-visit" className="raven-panel__card">
      <h3 id="raven-visit">Your first visit to Swarm Space</h3>
      <p>Go with one friend who already uses it. You don’t need an account or any of the lessons. It takes about 20 minutes.</p>
      <ol className="raven-join__steps">
        {FIRST_VISIT.map((s) => (
          <li key={s}>{bold(s)}</li>
        ))}
      </ol>
      <details className="raven-panel__more">
        <summary>If you’d like to come back</summary>
        <p>Do this on another day.</p>
        <ol className="raven-join__steps">
          {MAKE_IT_YOURS.map((s) => (
            <li key={s}>{bold(s)}</li>
          ))}
        </ol>
        <p>
          <a className="raven-panel__link" href={SWARM_SPACE} target="_blank" rel="noopener noreferrer">
            Open Swarm Space
          </a>
        </p>
        <p className="raven-panel__giver">It’s a separate website, and it opens in the 3D world where anyone may be. Nothing from your voyage goes with you.</p>
      </details>
      <details className="raven-panel__more">
        <summary>The shared Raven</summary>
        <p>There’s a Raven in Swarm Space too, for people who know their way around. Go aboard with your friend the first time. It’s different from here:</p>
        <ul className="raven-join__steps">
          {SHARED_SHIP.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </details>
    </section>
  )
}
