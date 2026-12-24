/** The Raven · Dude, Where's My Wallet?: Botty's shelf, where Raven Gems go. */
import { useState } from "react"
import { GEMS, canTake, gems, type WalletBook, type WalletChange } from "../../../lib/raven/wallet"
import { THINGS, inWallet, type Thing } from "../../../lib/raven/walletShelf"
import { Says } from "./RavenPaths"

export function Shelf({ book, change, motion }: { book: WalletBook; change: (c: WalletChange) => void; motion: boolean }) {
  const [said, setSaid] = useState("")
  const mine = inWallet(book)
  const press = (t: Thing, has: boolean) => {
    change({ do: has ? "return" : "take", id: t.id })
    setSaid(has ? `Back on the shelf, and your ${t.price} ${GEMS} are back with you.` : `${t.name}. ${t.says}`)
  }
  return (
    <details className="raven-panel__more">
      <summary>Botty’s shelf</summary>
      <Says lines={[{ speaker: "Botty", text: "THESE GO IN YOUR WALLET. THEY DO NOTHING. BRING ONE BACK AND YOU GET EVERY GEM BACK." }]} motion={motion} label="What Botty says" />
      <ul className="raven-wallet__shelf">
        {THINGS.map((t) => {
          const has = mine.includes(t)
          return (
            <li key={t.id}>
              <span>
                <span aria-hidden="true">{t.icon}</span> {t.name}
              </span>
              <button type="button" disabled={!has && !canTake(book, t.id)} onClick={() => press(t, has)} aria-label={has ? `Put back ${t.name.toLowerCase()}` : `Take ${t.name.toLowerCase()} for ${t.price} ${GEMS}`}>
                {has ? "Put it back" : `${t.price} gems`}
              </button>
            </li>
          )
        })}
      </ul>
      <p role="status">{said}</p>
      <p className="raven-panel__giver">
        You have {gems(book)}. Only one cover fits at a time, so the old one goes back when you take another.
      </p>
    </details>
  )
}
