import type { ReactNode } from "react"
import type { Line } from "../../../lib/raven/crew"
import { usePrefs } from "../../../lib/raven/prefs"
import { speaksAt } from "../../../lib/raven/talkative"
import { CrewPortrait } from "./CrewPortrait"

/** One line from a crew member, with their portrait. */
export function Speaker({ line, motion, clip }: { line: Line; motion: boolean; clip?: number }) {
  const action = line.text.startsWith("(")
  return (
    <li className="raven-line">
      <CrewPortrait who={line.speaker} size={2.5} clip={clip} motion={motion} decorative />
      <p>
        <strong>{line.speaker}</strong> <span className={action ? "raven-line__action" : undefined}>{line.text}</span>
      </p>
    </li>
  )
}

/**
 * Something the crew say without being asked, kept back when they've been asked to talk less.
 * A `reply` answers what the player just did, so it stays at “A few words”. Never put
 * anything in here that somebody needs to read, or has asked to hear.
 */
export function Unasked({ reply = false, children, instead = null }: { reply?: boolean; children: ReactNode; instead?: ReactNode }) {
  const [prefs] = usePrefs()
  return <>{speaksAt(prefs, reply ? "few" : "chatty") ? children : instead}</>
}
