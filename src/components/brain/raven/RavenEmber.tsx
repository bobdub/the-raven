/**
 * The Raven · Ember's card: the egg, hatching, and then caring for her and
 * watching her grow. The rules are in ember.ts (and the egg's in care.ts), the
 * words in emberLines.ts.
 */
import { useState } from "react"
import { EGG_DAYS, emberState, lowToday } from "../../../lib/raven/care"
import { EMBER_BOOKS, EMBER_HATCHES } from "../../../lib/raven/careLines"
import type { Line } from "../../../lib/raven/crew"
import { EMBER_THINGS, FULL_GROWN, STAGES, emberNow, type EmberNow, type EmberThing } from "../../../lib/raven/ember"
import { EMBER_CLOSE, HABITS, NATURE, THINGS, emberScene, emberToday, growScene, natureLine } from "../../../lib/raven/emberLines"
import { EGG_ART, portraitFor } from "../../../lib/raven/portraits"
import type { RavenPanelProps } from "../../../lib/raven/voyage"
import { Speaker } from "./CrewLine"
import { EmberPicture } from "./RavenEmberPicture"

type Props = RavenPanelProps & { motion: boolean }

const date = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
const HATCHLING = portraitFor("Ember")!

const Said = ({ lines, motion, label }: { lines: readonly Line[]; motion: boolean; label: string }) => (
  <ul className="raven-panel__lines" aria-label={label}>
    {lines.map((l) => (
      <Speaker key={l.text} line={l} motion={motion} clip={l.speaker === "Bob" ? 1 : undefined} />
    ))}
  </ul>
)

export function EmberCard({ voyage, onAction, motion }: Props) {
  const ember = emberState(voyage)
  if (ember.stage === "none") return null
  const hatching = ember.stage === "hatched" && !voyage.care?.emberMet
  return (
    <section aria-labelledby="raven-ember" className="raven-panel__card raven-care__ember">
      <h3 id="raven-ember">{ember.stage === "egg" ? "The warm egg" : hatching ? "The egg is hatching" : "Ember"}</h3>
      {ember.stage === "egg" ? (
        <div className="raven-care__pet">
          <img src={EGG_ART.src} alt={EGG_ART.alt} decoding="async" />
          <p>
            It glows a little on days you look after yourself. {ember.days} of {EGG_DAYS} days so far. They don’t need to be in a row, and it never goes cold.
          </p>
        </div>
      ) : hatching ? (
        <>
          <Said lines={EMBER_HATCHES} motion={motion} label="What happens" />
          <button type="button" onClick={() => onAction({ type: "care", change: { do: "meetEmber" } })}>
            Hello, Ember
          </button>
        </>
      ) : (
        <Ember voyage={voyage} onAction={onAction} motion={motion} />
      )}
    </section>
  )
}

function Ember({ voyage, onAction, motion }: Props) {
  const e = emberNow(voyage)
  const [shown, setShown] = useState<EmberThing | null>(null)
  const scene = shown && e.did.includes(shown) ? emberScene(shown, voyage.care!.ember!.counts[shown]!, e.stage) : null
  const grew = e.grew ? growScene(e.growths.length + e.scales.length) : null
  return (
    <>
      <div className="raven-ember__picture">
        {e.stage === 0 ? <img src={HATCHLING.clips[0].still} alt={HATCHLING.alt} decoding="async" /> : <EmberPicture stage={e.stage} nature={e.nature} scales={e.scales} />}
      </div>
      <p className="raven-panel__giver">
        {e.name}
        {e.nature && `, and ${NATURE[e.nature].name.toLowerCase()}`}
      </p>
      <p className="raven-line__action">Ember {lowToday(voyage) ? EMBER_CLOSE : emberToday(e, voyage.day)}.</p>
      <div className="raven-panel__row" role="group" aria-label="Look after Ember">
        {EMBER_THINGS.map((t) => {
          const done = e.did.includes(t)
          return (
            <button
              key={t}
              type="button"
              aria-pressed={done}
              onClick={() => {
                // Once it's done, pressing again only shows what happened.
                if (!done) onAction({ type: "care", change: { do: "ember", thing: t } })
                setShown(t)
              }}
            >
              {done ? `${THINGS[t].done} today` : THINGS[t].ask}
            </button>
          )
        })}
      </div>
      <div role="status">
        {scene && (
          <>
            <p>
              {scene.you} {scene.she}
            </p>
            <Said lines={scene.crew} motion={motion} label="What the crew say" />
          </>
        )}
        {grew && (
          <div className="raven-ember__grew">
            <h4>{e.scales.length ? "A new scale" : `She’s grown: ${e.name}`}</h4>
            <p>{grew.she}</p>
            <Said lines={grew.crew} motion={motion} label="What the crew say about it" />
            {e.nature && <p>She takes after you. {natureLine((e.scales.at(-1) ?? e.growths.at(-1))!)}</p>}
          </div>
        )}
        {e.learned !== null && HABITS[e.learned] && (
          <p>
            <strong>Something new:</strong> she {HABITS[e.learned]}.
          </p>
        )}
      </div>
      {e.days < STAGES[1].days && <p className="raven-panel__giver">One thing on a day is plenty. She grows by days, not by how much you do, and she’s never hungry or cold while you’re out.</p>}
      <Growing e={e} />
      <details className="raven-panel__more raven-care__books">
        <summary>Ember’s stories</summary>
        <p>Ember is inspired by the Embers saga, by {EMBER_BOOKS.author}. Her pictures, and how she grows up here, were made for this app and aren’t part of the saga.</p>
        <ul className="raven-panel__clues">
          {EMBER_BOOKS.books.map((b) => (
            <li key={b.url}>
              <a className="raven-panel__link" href={b.url} target="_blank" rel="noopener noreferrer">
                {b.title}
              </a>
              : {b.about}
            </li>
          ))}
        </ul>
        <p className="raven-panel__giver">These open on Wattpad, a separate website. Nothing from here goes with you.</p>
      </details>
    </>
  )
}

/** Her story so far. */
function Growing({ e }: { e: EmberNow }) {
  if (!e.days) return null
  return (
    <details className="raven-panel__more">
      <summary>How she’s growing</summary>
      <p>
        {e.days} {e.days === 1 ? "day" : "days"} together. {e.stage < FULL_GROWN ? `She’ll grow again at ${e.next}` : `Her next scale comes in at ${e.next}`}, however long that takes. The days don’t need to be in a row.
      </p>
      {e.favourite && <p>Her favourite thing is {THINGS[e.favourite].favourite}.</p>}
      {(e.growths.length > 0 || e.scales.length > 0) && (
        <ul className="raven-panel__clues">
          {e.growths.map((g, i) => (
            <li key={g.day}>
              <strong>{STAGES[i + 1].name}</strong>, {date(g.day)}. {natureLine(g)}
            </li>
          ))}
          {e.scales.map((g) => (
            <li key={g.day}>
              <strong>{g.nature ? `A ${NATURE[g.nature].colour} scale` : "A scale"}</strong>, {date(g.day)}. {natureLine(g)}
            </li>
          ))}
        </ul>
      )}
      <p className="raven-panel__giver">She takes after how you look after yourself: steady, calm, lively, friendly or curious. It’s worked out on this device each time she {e.stage < FULL_GROWN ? "grows" : "gets a scale"}, and there isn’t a wrong one.</p>
      {e.habits > 0 && (
        <>
          <h4>Things she’s learned</h4>
          <ul className="raven-panel__clues">
            {HABITS.slice(0, e.habits).map((h) => (
              <li key={h}>She {h}.</li>
            ))}
          </ul>
        </>
      )}
    </details>
  )
}
