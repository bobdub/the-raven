/**
 * The Raven · Dude, Where's My Wallet?: what Raven Gems are for. Botty keeps a
 * shelf of small things that go in or on the practice wallet.
 *
 * - They change how the wallet looks and nothing else. No activity needs one.
 * - Everything together costs more than there are gems, so choosing is real.
 * - Anything goes back for exactly what it cost, so no choice is ever a mistake.
 * - Nothing runs out, goes up in price or is only here today.
 */
import type { WalletBook } from "./wallet"

export const THINGS = [
  { id: "receipt", kind: "pocket", icon: "🧾", price: 10, name: "A receipt", says: "It says PAID. It doesn’t say what for." },
  { id: "button", kind: "pocket", icon: "🔘", price: 20, name: "A spare button", says: "It doesn’t match anything you own. Yet." },
  { id: "map", kind: "pocket", icon: "🗺️", price: 30, name: "A map of this pocket", says: "You are here." },
  { id: "moss", kind: "cover", icon: "🌿", price: 30, name: "A mossy cover", says: "Please don’t water it." },
  { id: "night", kind: "cover", icon: "🌙", price: 40, name: "A night sky cover", says: "Slightly bigger on the inside." },
  { id: "brass", kind: "cover", icon: "⚙️", price: 50, name: "A brass cover", says: "BOTTY POLISHED IT. BOTTY WOULD LIKE THIS KNOWN." },
] as const
export type Thing = (typeof THINGS)[number]
export type ThingId = Thing["id"]

/** Only things that are really on the shelf, whatever a saved copy says. */
export const inWallet = (b: Pick<WalletBook, "things"> | undefined): Thing[] => THINGS.filter((t) => Array.isArray(b?.things) && b.things.includes(t.id))
export const spent = (b: WalletBook | undefined): number => inWallet(b).reduce((n, t) => n + t.price, 0)
export const cover = (b: WalletBook | undefined): Thing | undefined => inWallet(b).find((t) => t.kind === "cover")

/** What would be in the wallet after taking this. Only one cover fits, so the old one goes back first. */
export function withThing(b: WalletBook, id: ThingId): ThingId[] {
  const thing = THINGS.find((t) => t.id === id)
  const now = inWallet(b)
  if (!thing || now.includes(thing)) return now.map((t) => t.id)
  return [...now.filter((t) => thing.kind !== "cover" || t.kind !== "cover"), thing].map((t) => t.id)
}
