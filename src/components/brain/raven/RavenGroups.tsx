/** The Raven · Join the crew: groups that aren't what they seem, and what to do if you've been caught. Nothing is scored or kept. */
import { useState } from "react"
import { CAUGHT, GROUP, GROUP_SIGNS, REPORT, SEEMS, type Seems } from "../../../lib/raven/visitLines"

export function Groups() {
  const [chosen, setChosen] = useState<Record<string, Seems>>({})
  return (
    <>
      <p className="raven-panel__giver">Five things you might see in a chat. All made up.</p>
      <ol className="raven-letters">
        {GROUP.map((g) => {
          const mine = chosen[g.id]
          const about = `raven-group-${g.id}`
          return (
            <li key={g.id}>
              <blockquote id={about} className="raven-lesson__note">
                <strong>{g.from}</strong>
                {g.says.map((s) => (
                  <p key={s}>{s}</p>
                ))}
              </blockquote>
              <div className="raven-panel__row" role="group" aria-labelledby={about}>
                {SEEMS.map((s) => (
                  <button key={s.id} type="button" aria-pressed={mine === s.id} onClick={() => setChosen({ ...chosen, [g.id]: s.id })}>
                    {s.label}
                  </button>
                ))}
              </div>
              <p role="status">
                {mine && (
                  <>
                    <strong>{g.is === "fine" ? "This one’s fine." : "Something’s off."}</strong> {g.because}
                  </>
                )}
              </p>
            </li>
          )
        })}
      </ol>
      <h4>Four questions for any group</h4>
      <ul className="raven-join__steps">
        {GROUP_SIGNS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <details className="raven-panel__more">
        <summary>If it’s already happened to you</summary>
        <p>{CAUGHT.says}</p>
        <ol className="raven-join__steps">
          {CAUGHT.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <p>Where to report it:</p>
        <ul className="raven-join__steps">
          {REPORT.map((r) => (
            <li key={r.where}>
              {r.where}:{" "}
              <a className="raven-panel__link" href={r.href} target="_blank" rel="noopener noreferrer">
                {r.name}
              </a>
            </li>
          ))}
        </ul>
        <p className="raven-panel__giver">Each link opens a separate website. Nothing from here goes with it.</p>
      </details>
    </>
  )
}
