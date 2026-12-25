/** The Raven · the sea chest: dubbloons Bob brings home, things to buy and people to give them to. The rules are in doubloons.ts. */
import { useId, useState } from "react"
import { CREW_GIFTS, FRIEND_GIFTS, WARES, codeIs, crewThanks, doubloonsShown, giftMessage, givenTo, newCode, owns, purse, readCode, type DoubloonChange, type Ware } from "../../../lib/raven/doubloons"
import type { Line } from "../../../lib/raven/crew"
import { CREW_ROSTER, type CrewId } from "../../../lib/raven/talk"
import { deathInvited, type RavenPanelProps } from "../../../lib/raven/voyage"
import { Speaker } from "./CrewLine"

type Props = RavenPanelProps & { motion: boolean }

export const doubloonWords = (n: number) => `${n} ${n === 1 ? "dubbloon" : "dubbloons"}`

export function Doubloons({ voyage, onAction, motion }: Props) {
  const [bought, setBought] = useState<Ware | null>(null)
  if (!doubloonsShown(voyage)) return null
  const have = purse(voyage)
  const change = (c: DoubloonChange) => onAction({ type: "doubloons", change: c })
  return (
    <section aria-labelledby="raven-doubloons" className="raven-panel__card">
      <h3 id="raven-doubloons">Your sea chest</h3>
      <p>
        <span aria-hidden="true">🪙 </span>
        <strong>{doubloonWords(have)}</strong>
      </p>
      <p className="raven-panel__giver">Bob brings some home from every journey, and harder voyages bring more. They’re treasure in this game, not money or a token, and they never run out of time.</p>

      <details className="raven-panel__more">
        <summary>Things for your cabin</summary>
        <div role="status">
          {bought && (
            <>
              <p>{bought.name} is in your cabin now.</p>
              <ul className="raven-panel__lines" aria-label="What the crew say">
                <Speaker line={bought.line} motion={motion} />
              </ul>
            </>
          )}
        </div>
        <ul className="raven-treasures">
          {WARES.map((x) => (
            <li key={x.id}>
              <span className="raven-treasures__icon" aria-hidden="true">
                {x.icon}
              </span>
              <span className="raven-doubloons__ware">
                <strong>{x.name}</strong>
                <span className="raven-panel__giver"> {x.about}</span>
                {owns(voyage, x.id) ? (
                  <span className="raven-doubloons__yours">Yours</span>
                ) : have >= x.price ? (
                  <button
                    type="button"
                    aria-label={`Buy ${lower(x.name)} for ${doubloonWords(x.price)}`}
                    onClick={() => {
                      change({ do: "buy", id: x.id })
                      setBought(x)
                    }}
                  >
                    Buy for {x.price}
                  </button>
                ) : (
                  <span className="raven-doubloons__yours">{doubloonWords(x.price)}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
        <p className="raven-panel__giver">Nothing here sells out or changes price.</p>
      </details>

      <details className="raven-panel__more">
        <summary>Give some away</summary>
        <GiveCrew voyage={voyage} have={have} motion={motion} change={change} />
        <GiveFriend voyage={voyage} have={have} change={change} />
      </details>
    </section>
  )
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

type Part = Pick<Props, "voyage"> & { have: number; change: (c: DoubloonChange) => void }

function GiveCrew({ voyage, have, motion, change }: Part & { motion: boolean }) {
  const [to, setTo] = useState<CrewId | null>(null)
  const [said, setSaid] = useState<Line | null>(null)
  // Death only ever comes by invitation.
  const crew = CREW_ROSTER.filter((c) => c.id !== "death" || deathInvited(voyage))
  const chosen = crew.find((c) => c.id === to)
  return (
    <>
      <h4>To the crew</h4>
      <div className="raven-where raven-where--small" role="group" aria-label="Who to give dubbloons to">
        {crew.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={to === c.id}
            onClick={() => {
              setTo(c.id)
              setSaid(null)
            }}
          >
            {c.name}
            {givenTo(voyage, c.id) > 0 && <span className="raven-panel__giver">Has {givenTo(voyage, c.id)} from you</span>}
          </button>
        ))}
      </div>
      {chosen &&
        (have < CREW_GIFTS[0] ? (
          <p>Your chest is empty just now. {chosen.name} wasn’t expecting anything.</p>
        ) : (
          <div className="raven-panel__row">
            {CREW_GIFTS.filter((n) => n <= have).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setSaid({ speaker: chosen.name, text: crewThanks(voyage, chosen.id) })
                  change({ do: "giveCrew", crew: chosen.id, amount: n })
                }}
              >
                Give {chosen.name} {n}
              </button>
            ))}
          </div>
        ))}
      <div role="status">
        {said && (
          <ul className="raven-panel__lines" aria-label="What they say">
            <Speaker key={said.text} line={said} motion={motion} />
          </ul>
        )}
      </div>
      <p className="raven-panel__giver">They like you the same either way.</p>
    </>
  )
}

function GiveFriend({ voyage, have, change }: Part) {
  const [said, setSaid] = useState("")
  const [text, setText] = useState("")
  const id = useId()
  const sent = voyage.doubloons?.sent ?? []
  const last = sent.at(-1)
  const copy = (code: string) => {
    const no = () => setSaid("This browser wouldn’t copy it. You can write the code down instead.")
    if (!navigator.clipboard) return no()
    navigator.clipboard.writeText(giftMessage(code)).then(() => setSaid("Copied. Paste it wherever you normally talk to them."), no)
  }
  return (
    <>
      <h4>To a friend who has The Raven</h4>
      <p>Dubbloons leave your chest as a code. You send it to your friend yourself, and it works once in their app. The code says how many, and nothing about you.</p>
      {have >= FRIEND_GIFTS[0] ? (
        <div className="raven-panel__row">
          {FRIEND_GIFTS.filter((n) => n <= have).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                change({ do: "wrap", code: newCode(n) })
                setSaid(`${doubloonWords(n)} wrapped.`)
              }}
            >
              Wrap {n} for a friend
            </button>
          ))}
        </div>
      ) : (
        <p className="raven-panel__giver">You can wrap {FRIEND_GIFTS[0]} or more.</p>
      )}
      {last && (
        <div className="raven-panel__row">
          <code className="raven-doubloons__code">{last.code}</code>
          <button type="button" onClick={() => copy(last.code)}>
            Copy a message with it
          </button>
        </div>
      )}
      {sent.length > 1 && (
        <details className="raven-panel__more">
          <summary>Earlier codes</summary>
          <ul className="raven-panel__clues">
            {sent
              .slice(0, -1)
              .reverse()
              .map((c) => (
                <li key={c.code}>
                  <code className="raven-doubloons__code">{c.code}</code>, {c.day}
                </li>
              ))}
          </ul>
        </details>
      )}
      <form
        className="raven-doubloons__open"
        onSubmit={(e) => {
          e.preventDefault()
          const gift = readCode(text)
          if (!gift) return setSaid("That isn’t a whole code. It looks like RAVEN-10- and then seven letters and numbers.")
          const is = codeIs(voyage, gift.code)
          if (is === "mine") return setSaid("That’s one you wrapped. It’s for somebody else to open.")
          if (is === "opened") return setSaid("You’ve already opened that one. It’s in your chest.")
          change({ do: "open", code: gift.code })
          setText("")
          setSaid(`${doubloonWords(gift.amount)} from a friend. They’re in your sea chest.`)
        }}
      >
        <label htmlFor={id}>A code from a friend</label>
        <div className="raven-panel__row">
          <input id={id} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
          <button type="submit" disabled={!text.trim()}>
            Open it
          </button>
        </div>
      </form>
      <p role="status">{said}</p>
    </>
  )
}
