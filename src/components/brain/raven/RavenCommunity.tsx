/**
 * The Raven · Join the crew: six steps into the Swarm Space community, for
 * going alone or with a friend. The words are in community.ts.
 *
 * Nothing here opens an account or sends anything. A tick only keeps somebody's
 * place while they are in the other tab. It earns nothing, and can be taken off.
 */
import { useState, type ReactNode } from "react"
import { Unasked } from "./CrewLine"
import { COMMUNITY, COMMUNITY_LINES, JOINED_LINES, type CommunityId, type CommunityStep } from "../../../lib/raven/community"
import { CopyWords } from "./RavenHost"
import { Says } from "./RavenPaths"

export function Community({ done, onDone, onFriend, onGroups, bold, motion }: { done: readonly CommunityId[]; onDone: (id: CommunityId, on: boolean) => void; onFriend: () => void; onGroups: () => void; bold: (text: string) => ReactNode; motion: boolean }) {
  const [open, setOpen] = useState<CommunityId | null>(null)
  const next = COMMUNITY.find((s) => !done.includes(s.id))
  const finish = (id: CommunityId) => {
    onDone(id, true)
    const after = COMMUNITY.find((s) => s.id !== id && !done.includes(s.id))
    setOpen(after?.id ?? null)
    // The button that was pressed has gone, so the next step takes the focus.
    requestAnimationFrame(() => document.getElementById(after ? `raven-community-${after.id}` : "raven-community-in")?.focus())
  }
  return (
    <section aria-labelledby="raven-community" className="raven-panel__card">
      <h3 id="raven-community">Join the Swarm community</h3>
      <Unasked><Says lines={COMMUNITY_LINES} motion={motion} label="What the crew say about the community" /></Unasked>
      <p>Six steps, from making an account to finding your people. You can go by yourself. Stop after any of them, and your place is kept here.</p>
      {COMMUNITY.map((s: CommunityStep & { id: CommunityId }, i) => {
        const ticked = done.includes(s.id)
        return (
          <details key={s.id} className="raven-panel__more raven-lesson" open={open === s.id}>
            <summary
              id={`raven-community-${s.id}`}
              onClick={(e) => {
                e.preventDefault()
                setOpen(open === s.id ? null : s.id)
              }}
            >
              <span className={`raven-lesson__flag${ticked ? " raven-lesson__flag--up" : ""}`} aria-hidden="true">
                {ticked ? "✓" : i + 1}
              </span>
              <span>
                <strong>{s.title}</strong> <span className="raven-paths__about">{s.about}</span>
                {ticked && <span className="raven-visually-hidden"> Done.</span>}
              </span>
            </summary>
            {open === s.id && (
              <div className="raven-lesson__body">
                <ul className="raven-join__steps">
                  {s.says.map((t) => (
                    <li key={t}>{bold(t)}</li>
                  ))}
                </ul>
                {s.words?.map((w, n) => (
                  <div key={w} className="raven-copy">
                    <blockquote className="raven-lesson__note">{w}</blockquote>
                    <CopyWords text={w} label={n ? "Copy this one" : "Copy these words"} />
                  </div>
                ))}
                {s.link && (
                  <p>
                    <a className="raven-panel__link" href={s.link.href} target="_blank" rel="noopener noreferrer">
                      {s.link.label}
                    </a>
                  </p>
                )}
                <button type="button" onClick={() => (ticked ? onDone(s.id, false) : finish(s.id))}>
                  {ticked ? "Take the tick off" : "I’ve done this"}
                </button>
              </div>
            )}
          </details>
        )
      })}
      {!next && (
        <div id="raven-community-in" tabIndex={-1}>
          <p>
            <strong>You’re part of it.</strong> The steps stay here if you want them again.
          </p>
          <Unasked reply><Says lines={JOINED_LINES} motion={motion} label="What the crew say now you’ve joined" /></Unasked>
        </div>
      )}
      <div className="raven-panel__row">
        <button type="button" onClick={onFriend}>
          I’d rather go with a friend
        </button>
        <button type="button" onClick={onGroups}>
          How to tell a good group
        </button>
      </div>
      <p className="raven-panel__giver">Swarm Space is a separate website, and anyone may be there. Nothing from your voyage goes with you.</p>
    </section>
  )
}
