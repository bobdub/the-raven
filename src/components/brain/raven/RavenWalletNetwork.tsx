/** The Raven · Dude, Where's My Wallet?: which network, and the names people will meet. */
import { useState } from "react"
import { BOX, DELIVERIES, NETWORKS, deliver, lend, networkOf, tokensOn, type NetworkId, type Outcome } from "../../../lib/raven/walletNetworks"
import { Says } from "./RavenPaths"
import { Coin, Named, useFinish, type DoProps } from "./RavenWalletParts"

/** Roger and Bob: the right token, on the right network, with something to pay the network. */
export function WhichNetwork(props: DoProps) {
  const [at, setAt] = useState(0)
  const [on, setOn] = useState<NetworkId | null>(null)
  const [box, setBox] = useState(BOX)
  const [was, setWas] = useState<Outcome | null>(null)
  const [lent, setLent] = useState(false)
  const done = useFinish(props, "network")
  if (at === DELIVERIES.length)
    return (
      <>
        <div role="status">
          <p>All three have arrived.</p>
          {done.won}
        </div>
        <Named id="network">
          <button
            type="button"
            onClick={() => {
              setAt(0)
              setBox(BOX)
              setLent(false)
              done.settle()
            }}
          >
            Deliver them again
          </button>
        </Named>
      </>
    )
  const job = DELIVERIES[at]
  const net = on && networkOf(on)
  const fee = net && "fee" in net ? net.fee : null
  const pick = (id: NetworkId) => {
    setOn(id)
    setWas(null)
    setLent(false)
  }
  return (
    <>
      <p>
        <strong>
          Delivery {at + 1} of {DELIVERIES.length}.
        </strong>{" "}
        {job.amount} <Coin id={job.token} /> for {job.who}, who is on {networkOf(job.on).name}.
      </p>
      {was !== "sent" && (
        <>
          <div className="raven-panel__row" role="group" aria-label="Network">
            {NETWORKS.map((n) => (
              <button key={n.id} type="button" aria-pressed={on === n.id} onClick={() => pick(n.id)}>
                {n.name}
              </button>
            ))}
          </div>
          {net && (
            <>
              <p>What you have on {net.name}. Press one to send it.</p>
              <div className="raven-panel__row" role="group" aria-label={`What you have on ${net.name}`}>
                {tokensOn(net.id)
                  .filter((t) => box[net.id][t.id] !== undefined)
                  .map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      disabled={!box[net.id][t.id]}
                      onClick={() => {
                        const r = deliver(box, job, net.id, t.id)
                        setBox(r.box)
                        setWas(r.was)
                      }}
                    >
                      <Coin id={t.id} /> {box[net.id][t.id]}
                    </button>
                  ))}
              </div>
            </>
          )}
        </>
      )}
      <div role="status">
        {was === "wrong" && (
          <p>
            {job.who} asked for <Coin id={job.token} />. Nothing has left.
          </p>
        )}
        {was === "strayed" && net && (
          <p>
            It went to {net.name}. {job.who} looked on {networkOf(job.on).name}, and there’s nothing there. Botty has fetched it back, which only works in here.
          </p>
        )}
        {was === "nofee" && net && fee && !lent && (
          <p>
            It won’t go. {net.name} wants {fee.amount} <Coin id={fee.token} /> for carrying it, and you haven’t any.
          </p>
        )}
        {lent && was === "nofee" && <Says lines={[{ speaker: "Bob", text: "I found some. It was under Mike." }]} motion={props.motion} label="What Bob says" />}
        {was === "sent" && net && (
          <p>
            {job.who} has it.{" "}
            {fee && (
              <>
                {net.name} took {fee.amount} <Coin id={fee.token} /> for carrying it.{net.id === "ethereum" && " That number is made up. A real one changes all day."}
              </>
            )}
          </p>
        )}
      </div>
      {was === "nofee" && !lent && (
        <button
          type="button"
          onClick={() => {
            setBox(lend(box))
            setLent(true)
          }}
        >
          Look down the side of the seat
        </button>
      )}
      {was === "sent" && (
        <button
          type="button"
          onClick={() => {
            setAt(at + 1)
            setOn(null)
            setWas(null)
            if (at + 1 === DELIVERIES.length) done.finish()
          }}
        >
          {at + 1 < DELIVERIES.length ? "Next delivery" : "That’s the last one"}
        </button>
      )}
    </>
  )
}

/** The real spelling beside the practice one, sorted by network. */
export function NamesToKnow() {
  return (
    <details className="raven-panel__more">
      <summary>The names you’ll meet</summary>
      <p>A picture in the name means it’s for practice. The real ones have letters only. These are names to know, not things to buy.</p>
      {NETWORKS.map((n) => (
        <div key={n.id}>
          <h4>{n.name}</h4>
          <ul className="raven-wallet__money">
            {tokensOn(n.id).map((t) => (
              <li key={t.id}>
                <strong>{t.name}</strong>, <Coin id={t.id} /> in here. {t.about}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="raven-panel__giver">Anybody can make another token with the same name. Ask somebody you know where they got theirs.</p>
    </details>
  )
}
