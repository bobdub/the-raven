/** The Raven · Dude, Where's My Wallet?: planning, voting on and asking for a shared purse. Sample balances, and nothing written here is kept. */
import { useId, useState, type FormEvent } from "react"
import { ASKS, JARS, JAR_TOTAL, JAR_WEEKS, PURSE, VOTERS, YOUR_TOKENS, awkward, proposalText, runWeek, tally, type AskId, type Jars as JarsOf, type Proposal } from "../../../lib/raven/walletLessons"
import { Says } from "./RavenPaths"
import { Coin, Named, useFinish, type DoProps } from "./RavenWalletParts"

const EMPTY: JarsOf = { spend: 0, keep: 0, share: 0 }
const STEP = 1

/** Robert: split twenty tokens, then have a week that wasn't mentioned. */
export function Jars(props: DoProps) {
  const [round, setRound] = useState(0)
  const [jars, setJars] = useState<JarsOf>(EMPTY)
  const [ran, setRan] = useState(false)
  const done = useFinish(props, "jars")
  const spare = JAR_TOTAL - jars.spend - jars.keep - jars.share
  const { paid, left } = runWeek(jars, JAR_WEEKS[round % JAR_WEEKS.length])
  if (!ran)
    return (
      <>
        {JARS.map((j) => (
          <div key={j.id} className="raven-wallet__dial" role="group" aria-label={j.label}>
            <span>{j.label}</span>
            <button type="button" aria-label={`Take one out of ${j.label}`} disabled={!jars[j.id]} onClick={() => setJars({ ...jars, [j.id]: jars[j.id] - STEP })}>
              −
            </button>
            <strong>{jars[j.id]}</strong>
            <button type="button" aria-label={`Put one in ${j.label}`} disabled={!spare} onClick={() => setJars({ ...jars, [j.id]: jars[j.id] + STEP })}>
              +
            </button>
          </div>
        ))}
        <p role="status">{spare ? (
            <>
              {spare} <Coin id="swarm" /> left on the table.
            </>
          ) : (
            "All in."
          )}</p>
        <button
          type="button"
          disabled={!!spare}
          onClick={() => {
            setRan(true)
            done.finish()
          }}
        >
          Have the week
        </button>
      </>
    )
  const label = (id: string) => JARS.find((j) => j.id === id)!.label
  const weekLine = (p: (typeof paid)[number]) => {
    const took = Object.entries(p.took).map(([jar, x]) => `${x} from ${label(jar)}`)
    if (!took.length) return p.from === "share" ? "The jar’s empty, so you put in nothing." : "The jars are empty, so it waits."
    if (!p.short) return `You take ${took.join(" and ")}.`
    return `You take ${took.join(" and ")}. ${p.from === "share" ? `You couldn’t put in the other ${p.short}.` : `You’re ${p.short} short, so it waits.`}`
  }
  return (
    <>
      <div role="status">
        <ul className="raven-join__steps" aria-label="The week">
          {paid.map((p) => (
            <li key={p.day}>
              <strong>Day {p.day}.</strong> {p.what}, {p.amount} <Coin id="swarm" />. {weekLine(p)}
            </li>
          ))}
        </ul>
        <p>Left over: {JARS.map((j) => `${j.label} ${left[j.id]}`).join(", ")}.</p>
        {done.won}
      </div>
      <Named id="jars">
        <button
          type="button"
          onClick={() => {
            setRound(round + 1)
            setJars(EMPTY)
            setRan(false)
            done.settle()
          }}
        >
          Fill them for another week
        </button>
      </Named>
    </>
  )
}

/** Captain Otto: one vote, counted twice. */
export function Vote(props: DoProps) {
  const [yours, setYours] = useState<AskId | null>(null)
  const [by, setBy] = useState<"head" | "tokens">("head")
  const done = useFinish(props, "vote")
  if (!yours)
    return (
      <>
        <ul className="raven-join__steps" aria-label="Who is asking">
          {ASKS.map((a) => (
            <li key={a.id}>
              <strong>{a.who}</strong> asks for {a.amount} <Coin id="swarm" />. {a.what}.
            </li>
          ))}
        </ul>
        <p>There’s enough for one.</p>
        <div className="raven-panel__row" role="group" aria-label="Your vote">
          {ASKS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                setYours(a.id)
                setBy("head")
              }}
            >
              {a.who}
            </button>
          ))}
        </div>
      </>
    )
  const { counts, winner } = tally(yours, by)
  const who = (id: AskId) => ASKS.find((a) => a.id === id)!.who
  return (
    <>
      <div role="status">
        <p>
          <strong>{by === "head" ? "Counted by head, one each:" : "The same votes, counted by tokens held:"}</strong> {ASKS.map((a) => `${a.who} ${counts[a.id]}`).join(", ")}.
        </p>
        <p>
          <strong>{who(winner)} gets the {ASKS[0].amount}.</strong>
          {by === "tokens" && ` Lord Edworthy holds ${VOTERS.find((v) => v.who === "Lord Edworthy")!.tokens} tokens. You hold ${YOUR_TOKENS}. Nobody changed their mind.`}
        </p>
        {done.won}
      </div>
      {by === "head" ? (
        <button
          type="button"
          onClick={() => {
            setBy("tokens")
            done.finish()
          }}
        >
          Count them again, by tokens held
        </button>
      ) : (
        <Named id="vote">
          <button
            type="button"
            onClick={() => {
              setYours(null)
              done.settle()
            }}
          >
            Vote again
          </button>
        </Named>
      )}
    </>
  )
}

const FIELDS: ReadonlyArray<{ key: Exclude<keyof Proposal, "amount">; label: string }> = [
  { key: "what", label: "What will you make or do?" },
  { key: "who", label: "Who does it help?" },
  { key: "good", label: "How will people know it’s done well?" },
]

/** Write a proposal, get one awkward question, and keep the page. */
export function AskForIt(props: DoProps) {
  const id = useId()
  const [p, setP] = useState<Proposal>({ what: "", who: "", good: "", amount: "" })
  const [stage, setStage] = useState<"write" | "asked" | "page">("write")
  const [question, setQuestion] = useState<ReturnType<typeof awkward> | null>(null)
  const [said, setSaid] = useState("")
  const done = useFinish(props, "ask")
  const amount = Number(p.amount)
  const ready = !!p.what.trim() && !!p.who.trim() && !!p.good.trim() && Number.isInteger(amount) && amount > 0
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!ready) return
    if (stage === "write") {
      setQuestion(awkward(p))
      setStage("asked")
    } else if (amount <= PURSE) {
      setStage("page")
      done.finish()
    }
  }
  if (stage === "page")
    return (
      <>
        <blockquote className="raven-lesson__note raven-wallet__page" data-testid="proposal">
          {proposalText(p)}
        </blockquote>
        <div className="raven-panel__row">
          <button
            type="button"
            onClick={() => {
              const no = () => setSaid("This browser wouldn’t copy it. Select the words and copy them yourself.")
              if (!navigator.clipboard) return no()
              navigator.clipboard.writeText(proposalText(p)).then(() => setSaid("Copied. The Raven doesn’t keep it, so paste it somewhere you’ll find it."), no)
            }}
          >
            Copy my page
          </button>
        </div>
        <div role="status">
          {said && <p>{said}</p>}
          {done.won}
        </div>
        <Named id="ask">
          <button
            type="button"
            onClick={() => {
              setP({ what: "", who: "", good: "", amount: "" })
              setStage("write")
              setSaid("")
              done.settle()
            }}
          >
            Write another
          </button>
        </Named>
      </>
    )
  return (
    <form className="raven-copy" onSubmit={send}>
      {FIELDS.map((f) => (
        <div key={f.key}>
          <label htmlFor={`${id}-${f.key}`}>{f.label}</label>
          <input id={`${id}-${f.key}`} type="text" maxLength={160} value={p[f.key]} onChange={(e) => setP({ ...p, [f.key]: e.target.value })} autoComplete="off" />
        </div>
      ))}
      <label htmlFor={`${id}-amount`}>How much of the {PURSE} would you need?</label>
      <input id={`${id}-amount`} type="text" inputMode="numeric" value={p.amount} onChange={(e) => setP({ ...p, amount: e.target.value.replace(/\D/g, "").slice(0, 4) })} autoComplete="off" />
      {stage === "asked" && question && (
        <div role="status">
          <Says lines={[question]} motion={props.motion} label={`What ${question.speaker} asks`} />
          <p>Change anything you like, or leave it.{amount > PURSE && ` The purse only has ${PURSE}.`}</p>
        </div>
      )}
      <button type="submit" disabled={!ready || (stage === "asked" && amount > PURSE)}>
        {stage === "write" ? "Read it to the crew" : "That’s my page"}
      </button>
      <p className="raven-panel__giver">For something you’d do for other people. Looking after yourself is never paid for. Nothing you write here is kept or sent.</p>
    </form>
  )
}
