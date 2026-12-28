/** The Raven · the sea chest: dubbloons Bob brings home, things to buy and people to give them to. The rules are in doubloons.ts. */
import { useId, useState, type ReactNode } from "react"
import { CREW_GIFTS, FRIEND_GIFTS, ON_SHOW, boatNews, cabinThings, codeIs, nextBoat, onShow, stock, crewThanks, doubloonsShown, giftMessage, givenTo, newCode, owns, purse, readCode, type DoubloonChange, type Ware } from "../../../lib/raven/doubloons"
import { presents } from "../../../lib/raven/friends"
import type { Line } from "../../../lib/raven/crew"
import { CREW_ROSTER, type CrewId } from "../../../lib/raven/talk"
import { deathInvited, type RavenPanelProps } from "../../../lib/raven/voyage"
import { Speaker, Unasked } from "./CrewLine"

type Props = RavenPanelProps & { motion: boolean }

export const doubloonWords = (n: number) => `${n} ${n === 1 ? "dubbloon" : "dubbloons"}`

export function Doubloons({ voyage, onAction, motion }: Props) {
  const [bought, setBought] = useState<Ware | null>(null)
  if (!doubloonsShown(voyage)) return null
  const have = purse(voyage)
  const due = nextBoat(voyage)
  const from = (id: string) => presents(voyage).filter((p) => p.id === id).map((p) => p.from)[0]
  const change = (c: DoubloonChange) => onAction({ type: "doubloons", change: c })
  const forSale = stock(voyage).filter((x) => !owns(voyage, x.id))
  const mine = [...cabinThings(voyage)].reverse()
  const show = onShow(voyage).map((x) => x.id)
  const buy = (x: Ware) => {
    change({ do: "buy", id: x.id })
    setBought(x)
  }
  return (
    <section aria-labelledby="raven-doubloons" className="raven-panel__card">
      <h3 id="raven-doubloons">Your sea chest</h3>
      <p>
        <span aria-hidden="true">🪙 </span>
        <strong>{doubloonWords(have)}</strong>
      </p>
      <p className="raven-panel__giver">Every one has Bob’s face on it. Bob brings some home from every journey, and harder voyages bring more. They’re treasure in this game, not money or a token, and they never run out of time.</p>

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
        <Wares wares={forSale.filter((x) => !x.grand)} have={have} buy={buy} />
        {forSale.some((x) => x.grand) && (
          <>
            <h4>Grand things</h4>
            <p className="raven-panel__giver">These change the cabin itself. They’re worth saving for, and they’ll wait.</p>
            <Wares wares={forSale.filter((x) => x.grand)} have={have} buy={buy} />
          </>
        )}
        <p className="raven-panel__giver">The supply boat brings something new every month. {due ? `The next is due on ${longDay(due)}, and everything it has brought stays here.` : "The first comes after Bob’s first journey."}</p>
        <p className="raven-panel__giver">Nothing here sells out or changes price.</p>
      </details>

      {mine.length > 0 && (
        <details className="raven-panel__more">
          <summary>What you’ve got ({mine.length})</summary>
          <p className="raven-panel__giver">The step by your sea chest holds the newest {ON_SHOW}. Put something away to make room for something older.</p>
          <ul className="raven-treasures">
            {mine.map((x) => {
              const away = !!voyage.doubloons?.away?.includes(x.id)
              const shown = x.grand ? !away : show.includes(x.id)
              return (
                <WareRow key={x.id} ware={x}>
                  {from(x.id) && <span className="raven-doubloons__yours">A present from {from(x.id)}</span>}
                  <span className="raven-doubloons__yours">{shown ? "In your cabin" : away ? "Put away" : "Waiting for room"}</span>
                  <button type="button" aria-label={`${away ? "Put out" : "Put away"} ${lower(x.name)}`} onClick={() => change({ do: "putAway", id: x.id, away: !away })}>
                    {away ? "Put it out" : "Put it away"}
                  </button>
                </WareRow>
              )
            })}
          </ul>
        </details>
      )}

      <details className="raven-panel__more">
        <summary>Give some away</summary>
        <GiveCrew voyage={voyage} have={have} motion={motion} change={change} />
        <GiveFriend voyage={voyage} have={have} change={change} />
      </details>
    </section>
  )
}

export function WareRow({ ware, children }: { ware: Ware; children: ReactNode }) {
  return (
    <li>
      <span className="raven-treasures__icon" aria-hidden="true" style={ware.edition ? { borderColor: ware.edition, boxShadow: `0 0 0.75rem ${ware.edition}80` } : undefined}>
        {ware.icon}
      </span>
      <span className="raven-doubloons__ware">
        <strong>{ware.name}</strong>
        <span className="raven-panel__giver"> {ware.about}</span>
        {children}
      </span>
    </li>
  )
}

const Wares = ({ wares, have, buy }: { wares: readonly Ware[]; have: number; buy: (x: Ware) => void }) => (
  <ul className="raven-treasures">
    {wares.map((x) => (
      <WareRow key={x.id} ware={x}>
        {have >= x.price ? (
          <button type="button" aria-label={`Buy ${lower(x.name)} for ${doubloonWords(x.price)}`} onClick={() => buy(x)}>
            Buy for {x.price}
          </button>
        ) : (
          <span className="raven-doubloons__yours">{doubloonWords(x.price)}</span>
        )}
      </WareRow>
    ))}
  </ul>
)

const longDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
const times = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** On Today, once a month: who came alongside, what they brought, and what the player has done since the last one. */
export function SupplyBoat({ voyage, onAction, motion, onChest }: Props & { onChest: () => void }) {
  const news = boatNews(voyage)
  if (!news) return null
  const { n, scene, ware, missed, since } = news
  const met = () => onAction({ type: "doubloons", change: { do: "meetBoat" } })
  return (
    <section aria-labelledby="raven-boat" className="raven-panel__card raven-panel__card--boat">
      <h3 id="raven-boat">{n === 1 ? "A supply boat has come" : "The supply boat is back"}</h3>
      <Unasked>
        <ul className="raven-panel__lines" aria-label="What the crew say">
          {scene.map((l) => (
            <Speaker key={l.text} line={l} motion={motion} />
          ))}
        </ul>
      </Unasked>
      <ul className="raven-treasures">
        <WareRow ware={ware}>
          <span className="raven-doubloons__yours">{owns(voyage, ware.id) ? "You’ve already got this one" : doubloonWords(ware.price)}</span>
        </WareRow>
      </ul>
      {since && (
        <p>
          In the last 30 days you did {times(since.jobs, "job")}
          {since.breaths > 0 && `, stopped to breathe on ${times(since.breaths, "day")}`}
          {since.stories > 0 && `, and heard ${times(since.stories, "story", "stories")} from Bob`}. That’s all in the log, and it stays there.
        </p>
      )}
      {missed > 0 && <p>{missed === 1 ? "Another boat came while you were out. It left something for you too." : `${missed} other boats came while you were out. They all left something for you.`}</p>}
      <p className="raven-panel__giver">{n === 1 ? "It comes every month with something new for your cabin. Nothing it brings sells out." : "It’s in your sea chest’s shop now, for good."}</p>
      <div className="raven-panel__row">
        <button
          type="button"
          onClick={() => {
            met()
            onChest()
          }}
        >
          See the shop
        </button>
        <button type="button" onClick={met}>
          Wave it off
        </button>
      </div>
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
      <p>To send something from the shop, go to the Friends page. Dubbloons leave your chest as a code. You send it to your friend yourself, and it works once in their app. The code says how many, and nothing about you.</p>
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
