/** The Raven · Dude, Where's My Wallet?: trading with Botty's beans. Every balance is a sample. The market moves only when the player presses. */
import { useState } from "react"
import { LIMITS, STALLS, START, TIP_DAY, WEEKS, afterFee, move, playWeek, show, thereAndBack, worth, type Move } from "../../../lib/raven/walletLessons"
import { Says } from "./RavenPaths"
import { Named, useFinish, type DoProps } from "./RavenWalletParts"

const SAMPLE = 100

/** Botty: swap, swap back, and there is less than there was. */
export function ThereAndBack(props: DoProps) {
  const [step, setStep] = useState<"start" | "beans" | "back" | "ten">("start")
  /** On a second go the price goes up while the player holds beans. */
  const [rise, setRise] = useState(0)
  const done = useFinish(props, "fee")
  const beans = afterFee(SAMPLE)
  const back = thereAndBack(SAMPLE, 1, rise)
  const ended = step === "back" || step === "ten"
  return (
    <>
      <div className="raven-lesson__wallet" role="status">
        <strong>Sample wallet</strong>
        <span>Tokens {step === "start" ? SAMPLE : step === "beans" ? 0 : show(step === "back" ? back : thereAndBack(back, 10))}</span>
        <span>Beans {step === "beans" ? show(beans) : 0}</span>
      </div>
      {step === "start" && (
        <button type="button" onClick={() => setStep("beans")}>
          Swap them for beans
        </button>
      )}
      {step === "beans" && (
        <>
          <p>The bell rings.{rise > 0 && " While you’re holding them, beans go up by half a percent. That’s good news."}</p>
          <button
            type="button"
            onClick={() => {
              setStep("back")
              done.finish()
            }}
          >
            Swap them back
          </button>
        </>
      )}
      {ended && (
        <>
          <div role="status">
            <p>
              {step === "ten"
                ? "The bell rings twenty times. Nothing else has happened all day."
                : rise > 0
                  ? "The bell rings again. You sold for more than you paid, and you still have less than you started with."
                  : "The bell rings again. The price never moved."}
            </p>
            {done.won}
          </div>
          {step === "back" && rise === 0 && <Says lines={[{ speaker: "Mike", text: "So who’s got the other one, dude?" }]} motion={props.motion} label="What Mike says" />}
          <Named id="fee">
            <div className="raven-panel__row">
              {step === "back" && (
                <button type="button" onClick={() => setStep("ten")}>
                  Again, ten times
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setRise(rise ? 0 : 0.005)
                  setStep("start")
                  done.settle()
                }}
              >
                Try it on another day
              </button>
            </div>
          </Named>
        </>
      )}
    </>
  )
}

/** Botty's stall: any number can go on the sign. Then somebody has to want it. */
export function Stall(props: DoProps) {
  const [round, setRound] = useState(0)
  const [price, setPrice] = useState(10)
  const [day, setDay] = useState(0)
  const [sold, setSold] = useState(false)
  const done = useFinish(props, "price")
  const { visitors } = STALLS[round % STALLS.length]
  const last = day >= visitors.length
  const over = sold || last
  const wait = () => {
    const most = visitors[day]
    const sells = most !== null && most > 0 && price <= most
    setDay(day + 1)
    setSold(sells)
    if (sells || day + 1 >= visitors.length) done.finish()
  }
  const visitor = day > 0 ? visitors[day - 1] : null
  return (
    <>
      {!over && (
        <div className="raven-wallet__dial" role="group" aria-label="Your price in beans">
          <button type="button" aria-label="Ask for less" disabled={price <= 1} onClick={() => setPrice(price - 1)}>
            −
          </button>
          <strong aria-live="polite">
            {price} {price === 1 ? "bean" : "beans"}
          </strong>
          <button type="button" aria-label="Ask for more" disabled={price >= 99} onClick={() => setPrice(price + 1)}>
            +
          </button>
        </div>
      )}
      <div role="status">
        {day > 0 && (
          <p>
            <strong>Day {day}.</strong>{" "}
            {sold ? `Somebody hands over ${price} ${price === 1 ? "bean" : "beans"} and walks off with your token.` : visitor === null ? "Nobody comes by." : "Somebody reads the sign, says “hm”, and goes."}
            {!sold && last && " That’s the last of the week. You still have your token."}
          </p>
        )}
        {done.won}
      </div>
      {!over && (
        <button type="button" onClick={wait}>
          {day === 0 ? "Open the stall for a day" : "Wait another day"}
        </button>
      )}
      {over && (
        <Named id="price">
          <button
            type="button"
            onClick={() => {
              setRound(round + 1)
              setDay(0)
              setSold(false)
              done.settle()
            }}
          >
            Try another week
          </button>
        </Named>
      )}
    </>
  )
}

const MOVES: ReadonlyArray<{ move: Move; label: string }> = [
  { move: "hold", label: "Do nothing" },
  { move: "sell", label: "Sell the tokens" },
  { move: "buy", label: "Buy with all the beans" },
]
const DAYS = WEEKS[0].length - 1

/** Seven choices, then the same seven in a different week. */
export function SevenDays(props: DoProps) {
  const [round, setRound] = useState(0)
  const [limit, setLimit] = useState<number | null>(null)
  const [moves, setMoves] = useState<Move[]>([])
  const [other, setOther] = useState(false)
  const done = useFinish(props, "days")
  const week = WEEKS[round % WEEKS.length]
  const start = worth(START, week[0])
  if (limit === null)
    return (
      <div className="raven-panel__row" role="group" aria-label={`Out of ${start} beans, I could stand to lose`}>
        {LIMITS.map((l) => (
          <button key={l} type="button" onClick={() => setLimit(l)}>
            {(start * l) / 100} of {start} beans
          </button>
        ))}
      </div>
    )
  const day = moves.length
  const pocket = moves.reduce((p, m, d) => move(p, m, week[d]), START)
  const price = week[day]
  const now = worth(pocket, price)
  const lost = start - now
  const over = day === DAYS
  const elsewhere = playWeek(WEEKS[(round + 1) % WEEKS.length], moves)
  return (
    <>
      <div className="raven-lesson__wallet" role="status">
        <strong>{over ? "The week is over" : `Day ${day + 1} of ${DAYS}`}</strong>
        <span>
          One token {price} beans
          {day > 0 && (price > week[day - 1] ? " (up)" : price < week[day - 1] ? " (down)" : "")}
        </span>
        <span>You have {show(Math.round(pocket.tokens * 100) / 100)} tokens</span>
        <span>and {show(Math.round(pocket.beans * 100) / 100)} beans</span>
        <span>All together {Math.round(now)} beans</span>
      </div>
      {!over && (
        <>
          {day + 1 === TIP_DAY && (
            <p>
              <strong>Browkoski comes through the wall.</strong> “It only goes up!” he says, and leaves through a different wall.
            </p>
          )}
          {lost >= (start * limit) / 100 && pocket.tokens > 0 && (
            <p>
              You said you could stand to lose {(start * limit) / 100}. You’re there. It’s still up to you.
            </p>
          )}
          <div className="raven-panel__row" role="group" aria-label="What do you do?">
            {MOVES.map((m) => (
              <button key={m.move} type="button" disabled={(m.move === "sell" && !pocket.tokens) || (m.move === "buy" && !pocket.beans)} onClick={() => setMoves([...moves, m.move])}>
                {m.label}
              </button>
            ))}
          </div>
          <p className="raven-panel__giver">The next day comes when you press.</p>
        </>
      )}
      {over && (
        <p>
          You went in with {start} beans’ worth and came out with {Math.round(now)}.
        </p>
      )}
      {over && !other && (
        <button
          type="button"
          onClick={() => {
            setOther(true)
            done.finish()
          }}
        >
          Same choices, a different week
        </button>
      )}
      {over && other && (
        <>
          <div role="status">
            <p>
              {Math.round(elsewhere) === Math.round(now)
                ? `Still ${Math.round(elsewhere)}. You weren’t holding anything the week could change.`
                : `This time you come out with ${Math.round(elsewhere)}. You did exactly the same things.`}
            </p>
            {done.won}
          </div>
          <Named id="days">
            <button
              type="button"
              onClick={() => {
                setRound(round + 1)
                setMoves([])
                setLimit(null)
                setOther(false)
                done.settle()
              }}
            >
              Go in again
            </button>
          </Named>
        </>
      )}
    </>
  )
}
