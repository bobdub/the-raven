/**
 * The Raven · Dude, Where's My Wallet?: practising a token economy at the
 * tavern. The sums and words are in walletTavern.ts. Nothing here is sent.
 */
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react"
import type { Line } from "../../../lib/raven/crew"
import type { WalletBook, WalletChange } from "../../../lib/raven/wallet"
import {
  JOBS,
  PLACES,
  REWARDS,
  ROUND,
  PRACTICE_SUPPLY,
  TRAP,
  TURN_PAY,
  changeTavern,
  donors,
  handedIn,
  isTavern,
  ledger,
  locked,
  offersFor,
  ownOut,
  postOver,
  review,
  trapUp,
  type JobId,
  type Offer,
  type Tavern,
  type TavernAct,
  type Verdict,
} from "../../../lib/raven/walletTavern"
import { ticker } from "../../../lib/raven/walletLessons"
import { Says } from "./RavenPaths"
import { Coin } from "./RavenWalletParts"

interface Props {
  t: Tavern
  act: (a: TavernAct) => void
  motion: boolean
}

export function TavernBoard({ book, change, motion }: { book: WalletBook; change: (c: WalletChange) => void; motion: boolean }) {
  const act = (a: TavernAct) => change({ do: "tavern", act: a })
  const saved = isTavern(book.tavern) ? book.tavern : undefined
  // Shown before anything is saved, so looking at the page changes nothing.
  const t = saved ?? changeTavern(undefined, { act: "open" })!
  const mine = book.token && ticker(book.token)
  const symbol = mine ?? "your token"
  return (
    <section aria-labelledby="raven-tavern-board" className="raven-panel__card">
      <h3 id="raven-tavern-board">The tavern’s token economy</h3>
      <Says lines={[{ speaker: "Captain Otto", text: "The pay on that board comes out of that pot. The pot’s whatever people put in it." }, { speaker: "Bob", text: "I put a spoon in it." }]} motion={motion} label="What Captain Otto and Bob say" />
      <div className="raven-lesson__wallet" role="status" aria-label="Your practice SWARM">
        <strong>Week {t.week}</strong>
        <span>You have {t.have} <Coin id="swarm" /></span>
        <span>In the vault {t.vault}</span>
        <span>Locked for bounties {locked(t)}</span>
        {book.token && (
          <span>
            {symbol} you hold {t.own}
          </span>
        )}
      </div>
      <Turn key={`turn-${t.week}`} t={t} act={act} motion={motion} />
      <Bounties key={`board-${t.week}`} t={t} act={act} motion={motion} />
      <YourBounty t={t} act={act} motion={motion} symbol={mine} />
      <Donations t={t} act={act} motion={motion} />
      <Ledger t={t} symbol={symbol} />
      <NewWeek t={t} act={act} />
      <p className="raven-panel__giver">
        The bee means it’s for practice. Real SWARM hasn’t got one. <Coin id="swarm" /> works only in here, it can’t be sold or turned into SWARM, and goals and stars never earn it.
      </p>
    </section>
  )
}

/** Empty until it's first opened, then left as it was. */
function Fold({ title, children }: { title: string; children: ReactNode }) {
  const [seen, setSeen] = useState(false)
  return (
    <details className="raven-panel__more" onToggle={() => setSeen(true)}>
      <summary onClick={() => setSeen(true)}>{title}</summary>
      {seen && children}
    </details>
  )
}

/** What it is called, and how the real one differs, once it has been done. */
function After({ children }: { children: ReactNode }) {
  return (
    <div className="raven-lesson__why">
      <p>{children}</p>
    </div>
  )
}

const TURNS: ReadonlyArray<{ label: string; lines: readonly Line[] }> = [
  { label: "Wash up with Mike", lines: [{ speaker: "Mike", text: "I washed, you dried, dude." }, { speaker: "Roger", text: "These were clean. They are now wet." }] },
  { label: "Move the piano with Otto", lines: [{ speaker: "Captain Otto", text: "It’s through the door." }, { speaker: "Bob", text: "Which door?" }, { speaker: "Captain Otto", text: "It’s a door now." }] },
  { label: "Hold the ladder for Dan", lines: [{ speaker: "Dan", text: "You can let go now, love. I got down ages ago." }] },
]

/** Pay for taking part, and it takes two. */
function Turn({ t, act, motion }: Props) {
  const [did, setDid] = useState<(typeof TURNS)[number] | null>(null)
  return (
    <Fold title="Take a turn">
      {!t.turned && (t.vault >= TURN_PAY * 2 ? (
        <>
          <p>
            Do something with one of the crew. The vault pays {TURN_PAY} each, once a week.
          </p>
          <div className="raven-panel__row" role="group" aria-label="Take a turn">
            {TURNS.map((x) => (
              <button key={x.label} type="button" onClick={() => (setDid(x), act({ act: "turn" }))}>
                {x.label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p>The vault can’t cover it this week. It has {t.vault}, and two people need {TURN_PAY * 2}.</p>
      ))}
      {t.turned && !did && <p>You’ve had this week’s turn.</p>}
      {did && (
        <>
          <Says lines={did.lines} motion={motion} label="What the crew say" />
          <p role="status">
            {TURN_PAY} <Coin id="swarm" /> for you, and {TURN_PAY} for them.
          </p>
          <After>
            That was a <strong>token reward</strong>. Real SWARM is earned by taking part with somebody too, in Swarm Space. Nobody decides whether you deserved it. You were there.
          </After>
        </>
      )}
    </Fold>
  )
}

function Bounties({ t, act, motion }: Props) {
  const [paidOnce, setPaidOnce] = useState(false)
  return (
    <Fold title="The bounty board">
      <p>The pay is locked before a bounty goes up. Read what counts as done before you start.</p>
      <ul className="raven-tavern__board">
        {offersFor(t.week).map((o) => (
          <Bounty key={o.id} o={o} t={t} act={act} motion={motion} onPaid={() => setPaidOnce(true)} />
        ))}
        {trapUp(t.week) && <Trap motion={motion} />}
      </ul>
      {paidOnce && (
        <After>
          That was a <strong>bounty</strong>. In Swarm Space a bounty pays in its maker’s own Creator Token, and you may wait a while for them to look. A small job first is a good way to find out who pays.
        </After>
      )}
      <p className="raven-panel__giver">In Swarm Space everybody can read what you hand in, so leave out anything private. In here it’s forgotten as soon as it’s been read.</p>
    </Fold>
  )
}

function Bounty({ o, t, act, motion, onPaid }: Props & { o: Offer; onPaid: () => void }) {
  const id = useId()
  const [work, setWork] = useState("")
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const up = t.open.includes(o.id)
  const over = t.closed.includes(o.id)
  const left = !up ? 0 : over ? Math.max(0, o.places - o.taken - 1) : o.places - o.taken
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!work.trim()) return
    const v = review(o, work)
    setVerdict(v)
    if (v === "declined") return
    act({ act: "claim", id: o.id, work })
    setWork("")
    if (v === "paid") onPaid()
  }
  const said = verdict === "paid" ? o.yes : verdict === "late" ? o.late! : verdict === "declined" ? o.no : []
  return (
    <li>
      <h4>
        {o.name} <span className="raven-tavern__pay">{o.reward} each</span>
      </h4>
      {!up ? (
        <p>
          {o.who} can’t put this up. It needs {o.reward * o.places} locked first, and there wasn’t enough in the vault.
        </p>
      ) : (
        <>
          <p>
            <strong>{o.who}:</strong> {o.task}
          </p>
          <p>
            <strong>Done when:</strong> {o.done}
          </p>
          <p className="raven-panel__giver">
            {left} of {o.places} places left
          </p>
          {!over && (
            <form className="raven-copy" onSubmit={send}>
              <label htmlFor={`${id}-work`}>Your work for “{o.name}”</label>
              <textarea id={`${id}-work`} rows={3} maxLength={400} value={work} onChange={(e) => setWork(e.target.value)} />
              <button type="submit" disabled={!work.trim()}>
                Hand it in
              </button>
            </form>
          )}
          <div role="status">
            {verdict && <Says key={verdict} lines={said} motion={motion} label={`What ${o.who} says`} />}
            {verdict === "paid" && <p>Accepted. {o.reward} <Coin id="swarm" /> is yours.</p>}
            {verdict === "declined" && <p>Declined. Nothing’s lost, and you can try again.</p>}
            {verdict === "late" && <p>The last place went first, so there’s no pay for this one. It happens on real boards too. Before a big job, ask if anybody else is on it.</p>}
          </div>
          {over && !verdict && <p>You’ve finished with this one.</p>}
        </>
      )}
    </li>
  )
}

function Trap({ motion }: { motion: boolean }) {
  const [did, setDid] = useState<"gave" | "left" | null>(null)
  return (
    <li>
      <h4>{TRAP.name}</h4>
      <p>
        <strong>{TRAP.who}:</strong> {TRAP.task}
      </p>
      {!did ? (
        <div className="raven-panel__row">
          <button type="button" onClick={() => setDid("gave")}>
            Give them my cards
          </button>
          <button type="button" onClick={() => setDid("left")}>
            Leave it alone
          </button>
        </div>
      ) : (
        <div role="status">
          <Says
            lines={did === "gave" ? [{ speaker: "Mike", text: "That’s not me, dude. I spell it with an i." }, { speaker: "Roger", text: "Your wallet was empty for nine seconds. I have put it back." }] : [{ speaker: "Mike", text: "Who’s M1ke?" }, { speaker: "Roger", text: "Nobody. He has been taken down." }]}
            motion={motion}
            label="What the crew say"
          />
          <p>{did === "gave" ? "A real one would have kept everything." : "It’s gone from the board."} A real bounty pays into your address. It never needs your recovery phrase.</p>
          {did === "gave" && (
            <button type="button" onClick={() => setDid(null)}>
              Read it again
            </button>
          )}
        </div>
      )}
    </li>
  )
}

/** The other side of the board: lock your own token, then decide who did the job. */
function YourBounty({ t, act, motion, symbol }: Props & { symbol?: string }) {
  const [job, setJob] = useState<JobId | null>(null)
  const [clear, setClear] = useState<boolean | null>(null)
  const [reward, setReward] = useState<number>(REWARDS[0])
  const [places, setPlaces] = useState<number>(PLACES[0])
  const [said, setSaid] = useState("")
  const p = t.post
  const body = () => {
    if (!symbol) return <p>A bounty pays in your own Creator Token, and you haven’t got one yet. Open “Name it” above, then come back.</p>
    if (p) {
      const j = JOBS.find((x) => x.id === p.job)!
      const next = handedIn(p)[p.seen]
      const over = postOver(p)
      const left = (p.places - p.paid) * p.reward
      return (
        <>
          <p>
            <strong>{j.name}</strong>, {p.reward} {symbol} each. Done when: {p.clear ? j.clear : j.loose}.
          </p>
          <p>
            {p.paid} of {p.places} {p.places === 1 ? "place" : "places"} paid. {left} {symbol} still locked.
          </p>
          {!over && (
            <>
              <Says key={p.seen} lines={[{ speaker: next.who, text: next.text }]} motion={motion} label={`What ${next.who} handed in`} />
              <div className="raven-panel__row" role="group" aria-label={`${next.who}’s work`}>
                <button type="button" onClick={() => (setSaid(`${next.who} has ${p.reward} ${symbol}.`), act({ act: "judge", yes: true }))}>
                  Accept and pay {p.reward}
                </button>
                <button type="button" onClick={() => (setSaid(p.clear ? `${next.who} has read the board again.` : `${next.who} says it does count. The board only says “${j.loose}”.`), act({ act: "judge", yes: false }))}>
                  Decline
                </button>
              </div>
            </>
          )}
          <p role="status">{said}</p>
          <button type="button" onClick={() => (setSaid(left ? `${left} ${symbol} came back to you.` : "It’s down. Everything in it was paid out."), act({ act: "down" }))}>
            {left ? `Take it down and get ${left} back` : "Take it down"}
          </button>
          {over && (
            <After>
              Those tokens were <strong>locked</strong>, so everybody could see the pay was there before they started. {p.clear ? "You said what done looks like, so there was something to check." : "“Done” could have meant anything, so there was plenty to argue about."}
            </After>
          )}
        </>
      )
    }
    const j = JOBS.find((x) => x.id === job)
    const cost = reward * places
    return (
      <>
        <p role="status">{said}</p>
        <div className="raven-panel__row" role="group" aria-label="What needs doing">
          {JOBS.map((x) => (
            <button key={x.id} type="button" aria-pressed={job === x.id} onClick={() => (setJob(x.id), setClear(null), setSaid(""))}>
              {x.name}
            </button>
          ))}
        </div>
        {j && (
          <>
            <p>It’s done when…</p>
            <div className="raven-panel__row" role="group" aria-label="It’s done when">
              {[false, true].map((c) => (
                <button key={String(c)} type="button" aria-pressed={clear === c} onClick={() => setClear(c)}>
                  {c ? j.clear : j.loose}
                </button>
              ))}
            </div>
          </>
        )}
        {j && clear !== null && (
          <>
            <Pick label="Pay for each person" from={REWARDS} now={reward} pick={setReward} />
            <Pick label="How many people" from={PLACES} now={places} pick={setPlaces} />
            <p>
              Locks {cost} of the {t.own} {symbol} you hold.
            </p>
            <button type="button" disabled={cost > t.own} onClick={() => act({ act: "post", job: j.id, clear, reward, places })}>
              {cost > t.own ? `Not enough ${symbol}` : "Lock it and put it up"}
            </button>
          </>
        )}
      </>
    )
  }
  return (
    <Fold title="Put up a bounty of your own">
      {body()}
      {symbol && ownOut(t) > 0 && (
        <p className="raven-panel__giver">
          The crew hold {ownOut(t)} {symbol} now. If your token promises something, they can come and ask for it.
        </p>
      )}
    </Fold>
  )
}

function Pick({ label, from, now, pick }: { label: string; from: readonly number[]; now: number; pick: (n: number) => void }) {
  return (
    <>
      <p>{label}</p>
      <div className="raven-panel__row" role="group" aria-label={label}>
        {from.map((n) => (
          <button key={n} type="button" aria-pressed={now === n} onClick={() => pick(n)}>
            {n}
          </button>
        ))}
      </div>
    </>
  )
}

const GIFTS = [1, 5, 10] as const

function Donations({ t, act, motion }: Props) {
  const [by, setBy] = useState<"amount" | "share">("amount")
  const [did, setDid] = useState<"gift" | "round" | null>(null)
  return (
    <Fold title="The donation board">
      <p>Gifts to the vault pay for next week’s bounties. The names are up for everybody to see.</p>
      <ol className="raven-join__steps" aria-label="Who has given">
        {donors(t, by).map((d) => (
          <li key={d.who}>
            {d.you ? <strong>You</strong> : d.who}: {by === "amount" ? `${d.gave} so far` : `${d.share} of every 100 ${d.you ? "you" : "they"} had`}
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setBy(by === "amount" ? "share" : "amount")}>
        {by === "amount" ? "Count it by how much they had to give" : "Count it by the amount"}
      </button>
      {by === "share" && <Says lines={[{ speaker: "Lord Edworthy", text: "I preferred the other board." }, { speaker: "Mike", text: "I only had four, dude." }]} motion={motion} label="What Lord Edworthy and Mike say" />}
      <p>You have {t.have} to give, keep or spend.</p>
      <div className="raven-panel__row" role="group" aria-label="Give or spend">
        {GIFTS.map((n) => (
          <button key={n} type="button" disabled={t.have < n} onClick={() => (setDid("gift"), act({ act: "give", n }))}>
            Give {n}
          </button>
        ))}
        <button type="button" disabled={t.have < ROUND} onClick={() => (setDid("round"), act({ act: "round" }))}>
          Buy a round for {ROUND}
        </button>
      </div>
      <div role="status">
        {did === "gift" && (
          <After>
            That was a <strong>donation</strong>. It buys you nothing and doesn’t come back. In Swarm Space gifts go to its Market Vault, signed with your name, and stay on the record. Nobody has to give, and nothing here is held back if you don’t.
          </After>
        )}
        {did === "round" && (
          <After>
            That was <strong>spending</strong>. It fills the same vault, and you got a drink for it, so it isn’t on the board.
          </After>
        )}
      </div>
    </Fold>
  )
}

function Ledger({ t, symbol }: { t: Tavern; symbol: string }) {
  const rows = ledger(t, symbol)
  return (
    <Fold title="Where every token went">
      <p>
        There is {PRACTICE_SUPPLY.toLocaleString("en-NZ")} <Coin id="swarm" /> in here, and it only moves around. New SWARM, the real kind, comes from mining together. You have {t.have}, the crew have {t.crew}, the vault has {t.vault} and {locked(t)} {locked(t) === 1 ? "is" : "are"} locked for bounties.
      </p>
      {rows.length ? (
        <ul className="raven-join__steps" aria-label="What happened">
          {rows.map((r, i) => (
            <li key={rows.length - i}>{r}</li>
          ))}
        </ul>
      ) : (
        <p>Nothing has moved yet.</p>
      )}
      <After>
        A record like this is a <strong>ledger</strong>. On a shared one, everybody has a copy and nobody can rub a line out. It can show where a token went. It can’t make anybody want one.
      </After>
    </Fold>
  )
}

function NewWeek({ t, act }: Pick<Props, "t" | "act">) {
  const [said, setSaid] = useState("")
  // The words depend on the week that has just been put up.
  useEffect(() => {
    if (t.week < 2) return
    const down = offersFor(t.week).filter((o) => !t.open.includes(o.id))
    setSaid(down.length ? `Week ${t.week}. The vault couldn’t cover ${down.map((o) => `“${o.name}”`).join(" or ")}.` : `Week ${t.week}. The vault covered every bounty.`)
  }, [t.week, t.open])
  return (
    <>
      <p role="status">{said}</p>
      <button type="button" onClick={() => act({ act: "week" })}>
        Start a new week
      </button>
      <p className="raven-panel__giver">A week passes only when you press. Pay that nobody claimed goes back to the vault.</p>
    </>
  )
}
