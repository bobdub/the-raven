/** The Raven · a calmer page: folds that keep what isn't needed yet out of the way, and the More page that leads to everything. */
import { useState, type ReactNode } from "react"
import { findsFor, PAGES, type Find, type Page, type PageInfo, type TuckId } from "../../../lib/raven/pages"
import { introducing } from "../../../lib/raven/intro"
import type { Voyage } from "../../../lib/raven/voyage"

export interface TuckState {
  is: (id: TuckId) => boolean
  set: (id: TuckId, open: boolean) => void
}

/** Part of a page, folded until it's opened. What's inside keeps its place while folded, unless `stops`, which is for anything that plays. */
export function Tuck({ id, title, tucks, stops = false, children }: { id: TuckId; title: string; tucks: TuckState; stops?: boolean; children: ReactNode }) {
  const open = tucks.is(id)
  const [seen, setSeen] = useState(open)
  if (open && !seen) setSeen(true)
  return (
    <details className="raven-panel__more raven-tuck" open={open} onToggle={(e) => e.currentTarget.open !== open && tucks.set(id, e.currentTarget.open)}>
      <summary>{title}</summary>
      {(open || (seen && !stops)) && children}
    </details>
  )
}

/** Everything in the app by name. What hasn't been reached yet says how it arrives. */
export function FindAnything({ voyage, onFind }: { voyage: Voyage; onFind: (to: Find) => void }) {
  const finds = findsFor(voyage)
  return (
    <details className="raven-panel__more raven-finds">
      <summary>Find anything in the app</summary>
      {PAGES.filter((p) => finds.some((f) => f.page === p.id)).map((p) => (
        <div key={p.id}>
          <h4 id={`raven-finds-${p.id}`}>{p.title ?? p.label}</h4>
          <ul aria-labelledby={`raven-finds-${p.id}`}>
            {finds
              .filter((f) => f.page === p.id)
              .map((f) => (
                <li key={f.at}>
                  {!f.ready || f.ready(voyage) ? (
                    <button type="button" onClick={() => onFind(f)}>
                      {f.label}
                    </button>
                  ) : (
                    <span className="raven-panel__giver">
                      {f.label}, {f.until}
                    </span>
                  )}
                </li>
              ))}
          </ul>
        </div>
      ))}
      {introducing(voyage) && <p className="raven-panel__giver">Captain Otto hasn’t got to the rest yet. If you’d rather not wait, there’s a button for that on the You page.</p>}
    </details>
  )
}

/** The pages that don't fit in the bar. */
export function MorePages({ pages, onTurn }: { pages: readonly PageInfo[]; onTurn: (to: Page) => void }) {
  return (
    <ul className="raven-more" aria-label="More pages">
      {pages.map((p) => (
        <li key={p.id}>
          <button type="button" onClick={() => onTurn(p.id)}>
            <span aria-hidden="true" className="raven-more__icon">
              {p.icon}&#xFE0E;
            </span>
            <span>
              <strong>{p.title ?? p.label}</strong> <span className="raven-panel__giver">{p.about}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
