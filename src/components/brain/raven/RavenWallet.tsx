/**
 * The Raven · Dude, Where's My Wallet?: a practice wallet and things to do with
 * it. The rules and words are in wallet.ts.
 *
 * Every activity starts with something to press and says what it was called
 * afterwards. Nothing here is connected to a real wallet, and nothing is sent.
 */
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react"
import { FIRST_VISIT, SWARM_SPACE } from "../../../lib/raven/lessons"
import type { RavenPanelProps } from "../../../lib/raven/voyage"
import {
  ACTIVITIES,
  CARDS,
  GEMS,
  ROUNDS,
  SKILLS,
  creatorTokens,
  dealCards,
  gems,
  makeAddress,
  opens,
  sameAddress,
  slip,
  type ActivityId,
  type CardId,
  type Reply,
  type WalletChange,
} from "../../../lib/raven/wallet"
import { cover, inWallet } from "../../../lib/raven/walletShelf"
import { SUPPLY, ticker } from "../../../lib/raven/walletLessons"
import { bold } from "./RavenJoin"
import { Says } from "./RavenPaths"
import { NamesToKnow, WhichNetwork } from "./RavenWalletNetwork"
import { AskForIt, Jars, Vote } from "./RavenWalletPurse"
import { Named, Won, type DoProps } from "./RavenWalletParts"
import { Shelf } from "./RavenWalletShelf"
import { TavernBoard } from "./RavenWalletTavern"
import { Effort, NameIt, KeepPromise } from "./RavenWalletToken"
import { SevenDays, Stall, ThereAndBack } from "./RavenWalletTrade"
import "./RavenPaths.css"
import "./RavenWallet.css"

const cardOf = (id: CardId) => CARDS.find((c) => c.id === id)!

/** Checked 25 December 2026. Public or not-for-profit services only, and the ones that can charge say so. */
const MONEY_HELP = [
  { where: "New Zealand", name: "MoneyTalks", href: "https://www.moneytalks.co.nz/introducing-moneytalks/", about: "A free, confidential helpline." },
  { where: "Australia", name: "Financial counselling", href: "https://moneysmart.gov.au/managing-debt/financial-counselling", about: "Free and confidential, by phone or chat." },
  { where: "United Kingdom", name: "MoneyHelper", href: "https://www.moneyhelper.org.uk/en/about-us/who-we-are", about: "Free guidance, backed by the government." },
  { where: "United States", name: "Consumer Financial Protection Bureau", href: "https://www.consumerfinance.gov/ask-cfpb/what-is-credit-counseling-en-1451/", about: "How to find a credit counselor. Some charge, so ask first." },
  { where: "Canada", name: "Financial Consumer Agency", href: "https://www.canada.ca/en/financial-consumer-agency/services/debt/debt-help.html", about: "How to find a credit counsellor. Some charge, so ask first." },
] as const

export function PracticeWallet({ voyage, onAction, motion }: RavenPanelProps & { motion: boolean }) {
  const book = voyage.paths?.purse
  const [open, setOpen] = useState<ActivityId | null>(null)
  const change = (c: WalletChange) => onAction({ type: "paths", change: { do: "wallet", change: c } })
  // The wallet is simply there on the first look.
  useEffect(() => {
    if (!book) change({ do: "open", address: makeAddress() })
  }, [book]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!book) return null
  return (
    <>
      <section aria-labelledby="raven-purse" className="raven-panel__card">
        <h3 id="raven-purse">Your practice wallet</h3>
        {book.lost ? (
          <p className="raven-lesson__wallet">It isn’t here. You lost it on purpose. Mike has your cards.</p>
        ) : (
          <div className={`raven-lesson__wallet raven-wallet--${cover(book)?.id ?? "plain"}`}>
            <strong className="raven-wallet__address">{book.address}</strong>
            <span>
              {GEMS} {gems(book)}
            </span>
            <span>Creator Tokens {creatorTokens(book)}</span>
            {book.token && (
              <span>
                {book.token.name} ({ticker(book.token)}) {SUPPLY.yours}
              </span>
            )}
            {inWallet(book).map((t) => (
              <span key={t.id}>
                <span aria-hidden="true">{t.icon}</span> {t.name}
              </span>
            ))}
          </div>
        )}
        {book.done.length > 0 && (
          <>
            <h4>Your trophies</h4>
            <ul className="raven-wallet__trophies">
              {ACTIVITIES.filter((a) => book.done.includes(a.id)).map((a) => (
                <li key={a.id}>
                  <span aria-hidden="true">🏆</span> {a.trophy}
                </li>
              ))}
            </ul>
          </>
        )}
        {!book.lost && <Shelf book={book} change={change} motion={motion} />}
        <p className="raven-panel__giver">Only for practice. {GEMS} and trophies are part of this game and stay aboard. They can’t be sold or turned into SWARM.</p>
      </section>

      <section aria-labelledby="raven-doing" className="raven-panel__card">
        <h3 id="raven-doing">Things to do</h3>
        <p className="raven-panel__giver">About five minutes each, in any order. Everything you win or lose along the way is a sample, and goes back in the box.</p>
        {SKILLS.map((skill) => (
          <div key={skill.id}>
            <h4>{skill.title}</h4>
            {ACTIVITIES.filter((a) => a.skill === skill.id).map((a) => {
              const done = book.done.includes(a.id)
              const Doing = DOING[a.id]
              return (
                <details key={a.id} className="raven-panel__more raven-lesson" open={open === a.id}>
                  <summary
                    id={`raven-wallet-${a.id}`}
                    onClick={(e) => {
                      e.preventDefault()
                      setOpen(open === a.id ? null : a.id)
                    }}
                  >
                    <span className="raven-lesson__flag" aria-hidden="true">
                      {done ? "🏆" : "◇"}
                    </span>
                    <span>
                      <strong>{a.title}</strong> <span className="raven-paths__about">{a.about}</span>
                      {done && <span className="raven-visually-hidden"> Done.</span>}
                    </span>
                  </summary>
                  {open === a.id && (
                    <div className="raven-lesson__body">
                      <Says lines={a.lines} motion={motion} label={`What ${a.who} says`} />
                      <Doing book={book} change={change} motion={motion} />
                    </div>
                  )}
                </details>
              )
            })}
          </div>
        ))}
      </section>

      <TavernBoard book={book} change={change} motion={motion} />

      <section aria-labelledby="raven-real" className="raven-panel__card">
        <h3 id="raven-real">When you want the real thing</h3>
        <p>In Swarm Space, people earn SWARM by taking part together. It’s earned, not bought, and it takes two of you to be there.</p>
        <details className="raven-panel__more">
          <summary>How to go with a friend</summary>
          <ol className="raven-join__steps">
            {FIRST_VISIT.map((s) => (
              <li key={s}>{bold(s)}</li>
            ))}
          </ol>
          <p>
            <a className="raven-panel__link" href={SWARM_SPACE} target="_blank" rel="noopener noreferrer">
              Open Swarm Space
            </a>
          </p>
          <p className="raven-panel__giver">It’s a separate website. Your {GEMS} and trophies stay here.</p>
        </details>
        <NamesToKnow />
        <details className="raven-panel__more">
          <summary>Talk to someone about real money</summary>
          <p>The crew can’t advise you, and Botty takes beans. These services are real.</p>
          <ul className="raven-wallet__money">
            {MONEY_HELP.map((h) => (
              <li key={h.where}>
                {h.where}:{" "}
                <a href={h.href} target="_blank" rel="noopener noreferrer">
                  {h.name}
                </a>
                . {h.about}
              </li>
            ))}
          </ul>
          <p className="raven-panel__giver">Each link opens a separate website. Nothing from here goes with it.</p>
        </details>
        <Again onClear={() => (setOpen(null), change({ do: "clear" }))} />
      </section>
    </>
  )
}

/** Bob and Botty: hand over an address, and see where things go when it's wrong. */
function Pockets({ book, change }: DoProps) {
  const id = useId()
  const [copied, setCopied] = useState(false)
  const [to, setTo] = useState("")
  const [sent, setSent] = useState<"here" | "nowhere" | null>(null)
  const [won, setWon] = useState(false)
  if (book.lost) return <p>Your wallet is lost just now. Open “Lose it on purpose” to get it back.</p>
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!to.trim()) return
    const here = sameAddress(to, book.address)
    setSent(here ? "here" : "nowhere")
    if (here && !book.done.includes("pockets")) {
      setWon(true)
      change({ do: "done", id: "pockets" })
    }
  }
  const slipped = sameAddress(to, slip(book.address))
  return (
    <div className="raven-copy">
      <p>
        On your wallet: <strong className="raven-wallet__address">{book.address}</strong>
      </p>
      <button type="button" onClick={() => setCopied(true)}>
        {copied ? "Copied" : "Copy that"}
      </button>
      {copied && (
        <form onSubmit={send}>
          <label htmlFor={`${id}-to`}>Botty’s delivery slip: where to?</label>
          <input
            id={`${id}-to`}
            type="text"
            maxLength={40}
            value={to}
            onChange={(e) => {
              setTo(e.target.value)
              setSent(null)
            }}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
          <div className="raven-panel__row">
            <button
              type="button"
              onClick={() => {
                setTo(book.address)
                setSent(null)
              }}
            >
              Paste it
            </button>
            <button type="submit" disabled={!to.trim() || !!sent}>
              Give Botty the slip
            </button>
          </div>
        </form>
      )}
      <div role="status">
        {sent === "here" && <p>Clink. A Creator Token has landed in your wallet.</p>}
        {sent === "nowhere" && (
          <p>
            <strong>Nothing arrives.</strong> Botty sent it exactly where the slip said, and nobody can bring it back.
            {slipped ? " It was one letter out." : ""}
          </p>
        )}
        {won && sent === "here" && <Won id="pockets" />}
      </div>
      {sent && book.done.includes("pockets") && (
        <Named id="pockets">
          {sent === "here" && (
            <button
              type="button"
              onClick={() => {
                setTo(slip(book.address))
                setWon(false)
                setSent(null)
              }}
            >
              Now get one letter wrong
            </button>
          )}
        </Named>
      )}
    </div>
  )
}

/** Mike: write the cards down, lose the wallet, and get it back from the paper. */
function LoseIt({ book, change }: DoProps) {
  const [laid, setLaid] = useState<CardId[]>([])
  const [said, setSaid] = useState("")
  const [back, setBack] = useState<"first" | "again" | null>(null)
  const deal = () => {
    change({ do: "deal", cards: dealCards() })
    setLaid([])
    setSaid("")
    setBack(null)
  }

  if (back)
    return (
      <>
        <div role="status">
          <p>There it is. Everything that was in it still is.</p>
          {back === "first" && <Won id="lose" />}
        </div>
        <Named id="lose">
          <button type="button" onClick={deal}>
            Lose it again, with new cards
          </button>
        </Named>
      </>
    )

  if (!book.lost)
    return book.cards ? (
      <>
        <p>Write them on paper, in this order.</p>
        <ol className="raven-wallet__cards" aria-label="Your cards">
          {book.cards.map((c) => (
            <li key={c}>
              <span aria-hidden="true">{cardOf(c).picture}</span> {cardOf(c).name}
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => {
            setLaid([])
            setSaid("")
            change({ do: "lose" })
          }}
        >
          Written down. Lose it
        </button>
      </>
    ) : (
      <button type="button" onClick={deal}>
        Deal me the cards
      </button>
    )

  const lay = (c: CardId) => {
    const next = [...laid, c]
    setLaid(next)
    setSaid("")
    if (next.length < CARDS.length) return
    if (!opens(book, next)) return setSaid("Nothing happens. Something is out of order. Have another look at your paper.")
    setBack(book.done.includes("lose") ? "again" : "first")
    change({ do: "find", cards: next })
  }
  return (
    <>
      <p>
        <strong>It’s gone.</strong> Press the cards in the order on your paper.
      </p>
      <div className="raven-wallet__cards" role="group" aria-label="The cards">
        {CARDS.map((c) => {
          const at = laid.indexOf(c.id)
          return (
            <button key={c.id} type="button" disabled={at >= 0} onClick={() => lay(c.id)}>
              <span aria-hidden="true">{c.picture}</span> {c.name}
              {at >= 0 && <span className="raven-wallet__at"> {at + 1}</span>}
            </button>
          )
        })}
      </div>
      <p role="status">{said || (laid.length > 0 && `${laid.length} of ${CARDS.length} laid out.`)}</p>
      <div className="raven-panel__row">
        <button type="button" disabled={!laid.length} onClick={() => (setLaid(laid.slice(0, -1)), setSaid(""))}>
          Take one back
        </button>
        <button type="button" disabled={!laid.length} onClick={() => (setLaid([]), setSaid(""))}>
          Start the row again
        </button>
      </div>
      <details className="raven-panel__more">
        <summary>I haven’t got the paper</summary>
        <p>Then a real wallet would be gone, with everything in it, and nobody could open it for you. This one’s only practice, so Mike will let you off.</p>
        <button type="button" onClick={deal}>
          Give me new cards
        </button>
      </details>
    </>
  )
}

/** Roger: messages, one at a time. Some are all right. */
function Asking({ book, change, motion }: DoProps) {
  const [round, setRound] = useState(0)
  const [at, setAt] = useState(0)
  const [reply, setReply] = useState<Reply | null>(null)
  const [won, setWon] = useState(false)
  const messages = ROUNDS[round]
  const over = at >= messages.length
  const next = () => {
    setReply(null)
    setAt(at + 1)
    if (at + 1 === messages.length && !book.done.includes("asking")) {
      setWon(true)
      change({ do: "done", id: "asking" })
    }
  }
  if (over)
    return (
      <>
        <div role="status">
          <p>That’s all of them.</p>
          {won && <Won id="asking" />}
        </div>
        <Named id="asking">
          <button
            type="button"
            onClick={() => {
              setRound((round + 1) % ROUNDS.length)
              setAt(0)
              setWon(false)
            }}
          >
            See who else is asking
          </button>
        </Named>
      </>
    )
  const m = messages[at]
  return (
    <>
      <p className="raven-panel__giver">
        Message {at + 1} of {messages.length}. Your cards open your wallet.
      </p>
      <blockquote className="raven-lesson__note">
        <strong>{m.from}:</strong> {m.text}
      </blockquote>
      {!reply && (
        <div className="raven-panel__row" role="group" aria-label="What do you do?">
          {m.replies.map((r) => (
            <button key={r.label} type="button" onClick={() => setReply(r)}>
              {r.label}
            </button>
          ))}
        </div>
      )}
      <div role="status">
        {reply && (
          <>
            <p>
              <strong>{reply.label}.</strong> {reply.happens}
            </p>
            {reply.gone && (
              <Says key={m.id} lines={[{ speaker: "Roger", text: `That is where it went wrong: the message from ${m.from}. I have put everything back. I can only do that here.` }]} motion={motion} label="What Roger says" />
            )}
            {m.after && <Says lines={[m.after]} motion={motion} label={`What ${m.after.speaker} says`} />}
          </>
        )}
      </div>
      {reply && (
        <button type="button" onClick={next}>
          {at + 1 < messages.length ? "Next message" : "That’s the last one"}
        </button>
      )}
    </>
  )
}

const DOING: Record<ActivityId, (props: DoProps) => ReactNode> = {
  pockets: Pockets,
  lose: LoseIt,
  asking: Asking,
  network: WhichNetwork,
  name: NameIt,
  effort: Effort,
  promise: KeepPromise,
  fee: ThereAndBack,
  price: Stall,
  days: SevenDays,
  jars: Jars,
  vote: Vote,
  ask: AskForIt,
}

function Again({ onClear }: { onClear: () => void }) {
  const [sure, setSure] = useState(false)
  return (
    <details className="raven-panel__more">
      <summary>Start again with a new wallet</summary>
      <p>This clears the practice wallet, its {GEMS}, its trophies, anything from Botty’s shelf and your weeks at the tavern. Everything else aboard stays as it is.</p>
      {sure ? (
        <div className="raven-panel__row">
          <button type="button" onClick={() => (setSure(false), onClear())}>
            Yes, clear it
          </button>
          <button type="button" onClick={() => setSure(false)}>
            Keep it
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setSure(true)}>
          Clear my practice wallet
        </button>
      )}
    </details>
  )
}
