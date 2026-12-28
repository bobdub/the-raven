/**
 * The Raven · Captain Otto looking after somebody new: his card on the first
 * page, which introduces one person or thing at a time over about four weeks.
 * The rules are in intro.ts and the words in introLines.ts.
 */
import { useEffect, useRef, useState } from "react"
import { friendDays } from "../../../lib/raven/care"
import { introDue, introduced, introducing, type IntroId } from "../../../lib/raven/intro"
import { ALREADY_MET, INTROS, OTTO_DAYS, type Intro } from "../../../lib/raven/introLines"
import { PATHS, pathOn } from "../../../lib/raven/paths"
import type { CrewId } from "../../../lib/raven/talk"
import type { RavenPanelProps } from "../../../lib/raven/voyage"
import { Says } from "./RavenPaths"

const dayNumber = (day: string) => Math.floor(Date.parse(`${day}T12:00:00Z`) / 86_400_000)

/** Every page and crew member at once, for anyone who would rather not wait. */
function EverythingNow({ onAction }: Pick<RavenPanelProps, "onAction">) {
  return (
    <>
      <p>Captain Otto introduces somebody or something new every couple of days, for about four weeks. Nothing is missed if you’re away. The next one waits for you.</p>
      <button type="button" onClick={() => onAction({ type: "intro", change: { do: "everything" } })}>
        Show me everything now
      </button>
    </>
  )
}

export function OttoCard({ voyage, onAction, motion, onTalk, onGo }: RavenPanelProps & { motion: boolean; onTalk: () => void; /** Goes to what has just been introduced. */ onGo: (to: Intro["at"]) => void }) {
  // Kept after it's answered, so it can say where the new thing is. The last answer ends the introductions, and this outlives them.
  const [answered, setAnswered] = useState<{ id: IntroId; path?: boolean } | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    // The button that was pressed has gone.
    if (answered) heading.current?.focus({ preventScroll: true })
  }, [answered])

  if (answered) {
    const it = INTROS[answered.id]
    const at: Intro["at"] = answered.path && it.offer ? { page: it.offer.path === "wallet" ? "wallet" : "join" } : it.at
    return (
      <section aria-labelledby="raven-otto" className="raven-panel__card">
        <h3 id="raven-otto" ref={heading} tabIndex={-1}>
          {it.title}
        </h3>
        <p>
          {it.adds}
          {answered.path && it.offer && ` ${PATHS.find((p) => p.path === it.offer!.path)!.name} is in your menu.`}
        </p>
        <div className="raven-panel__row">
          <button type="button" onClick={() => onGo(at)}>
            Take me there
          </button>
          <button type="button" onClick={() => setAnswered(null)}>
            Later
          </button>
        </div>
      </section>
    )
  }
  if (!introducing(voyage)) return null

  const due = introDue(voyage)
  if (!due) {
    return (
      <section aria-labelledby="raven-otto" className="raven-panel__card">
        <h3 id="raven-otto" ref={heading} tabIndex={-1}>
          Captain Otto
        </h3>
        {/* Until Roger, Otto is already talking about the task above, and once is enough. */}
        {introduced(voyage, "roger") && <Says lines={OTTO_DAYS[dayNumber(voyage.day) % OTTO_DAYS.length]} motion={motion} label="What Captain Otto says" />}
        <div className="raven-panel__row">
          <button type="button" onClick={onTalk}>
            Talk to Captain Otto
          </button>
        </div>
        <details className="raven-panel__more">
          <summary>What else is aboard?</summary>
          <EverythingNow onAction={onAction} />
        </details>
      </section>
    )
  }

  const it = INTROS[due]
  const offer = it.offer && !pathOn(voyage, it.offer.path) ? it.offer : undefined
  const meet = (path = false) => {
    if (path && offer) onAction({ type: "paths", change: { do: "set", path: offer.path, on: true } })
    onAction({ type: "intro", change: { do: "meet", id: due } })
    setAnswered({ id: due, path })
  }
  const met = due !== "bob" && friendDays(voyage, due as CrewId) > 0
  return (
    <section aria-labelledby="raven-otto" className="raven-panel__card raven-panel__card--scene">
      <h3 id="raven-otto" ref={heading} tabIndex={-1}>
        {it.title}
      </h3>
      <Says lines={met ? [ALREADY_MET, ...it.lines] : it.lines} motion={motion} label="What the crew say" />
      {offer && <p>{offer.ask}</p>}
      <div className="raven-panel__row">
        <button type="button" className="raven-panel__primary" onClick={() => meet(!!offer)}>
          {offer ? "Yes, please" : it.yes}
        </button>
        {offer && (
          <button type="button" onClick={() => meet()}>
            {offer.no}
          </button>
        )}
        <button type="button" onClick={() => onAction({ type: "intro", change: { do: "notToday" } })}>
          Not today
        </button>
      </div>
    </section>
  )
}

/** On the You page, until everybody has been introduced. */
export function IntroCard({ voyage, onAction }: RavenPanelProps) {
  if (!introducing(voyage)) return null
  return (
    <section aria-labelledby="raven-round" className="raven-panel__card">
      <h3 id="raven-round">Being shown round</h3>
      <EverythingNow onAction={onAction} />
    </section>
  )
}
