/** The Raven · Dude, Where's My Wallet?: what every activity shares. */
import { useState, type ReactNode } from "react"
import { ACTIVITIES, GEMS, GEMS_EACH, NAMES, type ActivityId, type WalletBook, type WalletChange } from "../../../lib/raven/wallet"
import { tokenOf, type TokenId } from "../../../lib/raven/walletNetworks"

export interface DoProps {
  book: WalletBook
  change: (c: WalletChange) => void
  motion: boolean
}

/** A practice token, with its picture. A screen reader says “practice”, then the real name. */
export function Coin({ id }: { id: TokenId }) {
  const { name, shown } = tokenOf(id)
  return (
    <span role="img" aria-label={`practice ${name}`} className="raven-wallet__coin">
      {shown}
    </span>
  )
}

/** The name of the thing, once it has been done. */
export function Named({ id, children }: { id: ActivityId; children?: ReactNode }) {
  const { was, word, says } = NAMES[id]
  return (
    <div className="raven-lesson__why">
      <p>
        {was} <strong>{word}</strong>. {says}
      </p>
      {children}
    </div>
  )
}

/** Shown when an activity is finished for the first time in this sitting. */
export function Won({ id }: { id: ActivityId }) {
  return (
    <p>
      🏆 <strong>{ACTIVITIES.find((a) => a.id === id)!.trophy}</strong> is yours, and there are {GEMS_EACH} {GEMS} in your wallet for it.
    </p>
  )
}

/** Finish an activity. `won` is true only the first time it is ever finished, until `settle`. */
export function useFinish({ book, change }: DoProps, id: ActivityId) {
  const [won, setWon] = useState(false)
  return {
    won: won && <Won id={id} />,
    settle: () => setWon(false),
    finish: (c: WalletChange = { do: "done", id }) => {
      if (!book.done.includes(id)) setWon(true)
      change(c)
    },
  }
}
