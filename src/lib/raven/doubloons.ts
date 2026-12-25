/**
 * The Raven · dubbloons, the pirate treasure of the self-care app.
 *
 * bobdub, 24 December 2026: “pirate treasure is an important part of the raven
 * game - finding them on journeys buying things with them and giving them to
 * others”. They stay inside the game: not SWARM, not Raven Gems, not the
 * bobdubbloon token, and never worth money.
 *
 * Spelled “dubbloons” since 25 December 2026, to go with bobdubbloon on MintMe.
 * The code and the save keep the old spelling, so older saves still open.
 *
 * - Found: Bob brings some home from every journey, the same for everybody.
 *   Worked out from the save, so journeys made before dubbloons count too, and
 *   nothing found can be lost or farmed. Harder voyages bring more (sailings.ts).
 * - Spent: on things for the cabin. Each is bought once and kept. Nothing sells
 *   out, goes up in price or is only here today.
 * - Given: to the crew, or to a real person as a code the player sends
 *   themselves. The app sends nothing and the code carries no name.
 *
 * A code can't be checked against a server, so somebody who read this file
 * could make one up. They would gain a hat for a cabin only they can see.
 */
import { deathInvited, type LocalDay, type Voyage } from "./voyage"
import { PLACE_TRIPS, adventure } from "./careLines"
import type { Line } from "./crew"
import { sailingsFind } from "./sailings"
import type { CrewId } from "./talk"

/** What Bob brings back from a journey, and from one to a place in the show. */
export const JOURNEY_FIND = 5
export const PLACE_FIND = 10
/** Under a place's keepsake, the first time its job is done. */
export const KEEPSAKE_FIND = 10

export const CREW_GIFTS = [1, 5] as const
export const FRIEND_GIFTS = [5, 10, 20] as const

export interface DoubloonBook {
  /** Things bought, with what was paid, so a later price change never alters a purse. */
  bought?: Array<{ id: string; paid: number; day: LocalDay }>
  /** Dubbloons given to each crew member, in all. */
  crew?: Partial<Record<CrewId, number>>
  /** Codes made for friends. */
  sent?: Array<{ code: string; day: LocalDay }>
  /** Codes opened from friends. */
  opened?: Array<{ code: string; day: LocalDay }>
}

export type DoubloonChange =
  | { do: "buy"; id: string }
  | { do: "giveCrew"; crew: CrewId; amount: number }
  | { do: "wrap"; code: string }
  | { do: "open"; code: string }

export interface Ware {
  id: string
  icon: string
  name: string
  about: string
  price: number
  /** What somebody says when it comes aboard. */
  line: Line
}

const w = (id: string, icon: string, price: number, name: string, about: string, speaker: string, text: string): Ware => ({ id, icon, price, name, about, line: { speaker, text } })

/** In the order they stand in the cabin. Add new ones at the end. */
export const WARES: readonly Ware[] = [
  w("flag", "🏴‍☠️", 10, "A pirate flag", "Black, with a skull that looks pleased to see you.", "Mike", "Dude, the skull’s smiling. I’d board that."),
  w("lantern", "🏮", 10, "A red lantern", "For finding the other slipper.", "Dan", "It doesn’t chase the dark off. They just sit together."),
  w("hat", "🎩", 15, "A hat that has captained before", "It leans slightly to port.", "Captain Otto", "It knows the way. Follow its advice, not its angle."),
  w("bottle", "🍾", 15, "A ship in a bottle", "The ship inside also has a bottle.", "Robert", "I looked in with the orb. There’s someone in there with an orb. We waved."),
  w("parrot", "🦜", 20, "A parrot that only says “hmm”", "It’s a very good listener.", "Bob", "We had a long talk. I said hmm as well."),
  w("anchor", "⚓", 20, "An anchor for paperwork", "Nothing under it has ever blown away, or been read.", "Lord Edworthy", "At last. My list has stopped following me."),
  w("barrel", "🛢️", 25, "A barrel of calm sea", "Put your ear to it. Nothing is happening in there.", "Storyella", "oooooooooo"),
  w("telescope", "🔭", 25, "A telescope for near things", "It makes the kettle look extremely important.", "Roger", "The kettle is one metre away. I am now able to confirm this in detail."),
  w("cannon", "🎉", 30, "A very small cannon", "It only fires confetti, and only if asked.", "Botty", "WEAPON CLASS: PARTY. I HAVE WRITTEN SAFE ON IT."),
  w("throne", "🪑", 40, "The captain’s other chair", "Bob will be in it.", "Bob", "Thank you for my chair."),
]

const bookOf = (v: Voyage): DoubloonBook => v.doubloons ?? {}
const total = (ns: number[]) => ns.reduce((a, b) => a + b, 0)

/** What the n-th journey (from 0) brings home. */
export const journeyFind = (n: number): number => (adventure(n).place ? PLACE_FIND : JOURNEY_FIND)

/** Everything found so far: each story heard, each keepsake from a place, and each harder voyage brought home. */
export function doubloonsFound(v: Voyage): number {
  const journeys = (v.care?.trips ?? []).filter((t) => t.heard).map((_, n) => journeyFind(n))
  const keepsakes = PLACE_TRIPS.filter((t) => v.completed.some((c) => c.goal === t.place.quest)).length
  return total(journeys) + keepsakes * KEEPSAKE_FIND + sailingsFind(v)
}

export function purse(v: Voyage): number {
  const b = bookOf(v)
  const amounts = (codes: DoubloonBook["sent"]) => total((codes ?? []).map((c) => readCode(c.code)?.amount ?? 0))
  const out = total((b.bought ?? []).map((x) => x.paid)) + total(Object.values(b.crew ?? {})) + amounts(b.sent)
  return Math.max(0, doubloonsFound(v) + amounts(b.opened) - out)
}

export const owns = (v: Voyage, id: string): boolean => !!bookOf(v).bought?.some((x) => x.id === id)

/** Things bought, in shop order. */
export const cabinThings = (v: Voyage): readonly Ware[] => WARES.filter((x) => owns(v, x.id))

export const givenTo = (v: Voyage, crew: CrewId): number => bookOf(v).crew?.[crew] ?? 0

/** The card waits for the first find, so a new player meets one thing at a time. */
export const doubloonsShown = (v: Voyage): boolean => doubloonsFound(v) > 0 || !!v.doubloons

export function changeDoubloons(v: Voyage, change: DoubloonChange): Voyage {
  const b = bookOf(v)
  const have = purse(v)
  const set = (patch: Partial<DoubloonBook>): Voyage => ({ ...v, doubloons: { ...b, ...patch } })
  switch (change.do) {
    case "buy": {
      const ware = WARES.find((x) => x.id === change.id)
      if (!ware || owns(v, ware.id) || ware.price > have) return v
      return set({ bought: [...(b.bought ?? []), { id: ware.id, paid: ware.price, day: v.day }] })
    }
    case "giveCrew": {
      if (!(CREW_GIFTS as readonly number[]).includes(change.amount) || change.amount > have) return v
      if (!CREW_THANKS[change.crew] || (change.crew === "death" && !deathInvited(v))) return v
      return set({ crew: { ...b.crew, [change.crew]: givenTo(v, change.crew) + change.amount } })
    }
    case "wrap": {
      const gift = readCode(change.code)
      if (!gift || gift.amount > have || b.sent?.some((c) => c.code === gift.code)) return v
      return set({ sent: [...(b.sent ?? []), { code: gift.code, day: v.day }] })
    }
    case "open": {
      const gift = readCode(change.code)
      if (!gift || codeIs(v, gift.code) !== "new") return v
      return set({ opened: [...(b.opened ?? []), { code: gift.code, day: v.day }] })
    }
  }
}

// ── Codes for friends ──────────────────────────────────────────────────

/** No 0, 1, I, L or O, so a code can be read out loud. */
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
const RANDOM = 6

/** One more letter that catches a mistyped code. */
function checkLetter(amount: number, letters: string): string {
  let n = amount
  for (const c of letters) n = (n * 7 + LETTERS.indexOf(c) + 1) % 997
  return LETTERS[n % LETTERS.length]
}

/** A new code. The amount and some random letters; nothing about the player. */
export function newCode(amount: number, random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const letters = [...random(RANDOM)].map((n) => LETTERS[n % LETTERS.length]).join("")
  return `RAVEN-${amount}-${letters}${checkLetter(amount, letters)}`
}

/** Finds a code in whatever was pasted, a whole message included. Null when there isn't a whole one. */
export function readCode(text: string): { code: string; amount: number } | null {
  const m = /RAVEN[\s-]*(\d{1,2})\s*-\s*([A-Z2-9]{7})(?![A-Z0-9])/.exec(text.toUpperCase())
  if (!m) return null
  const amount = Number(m[1])
  if (!(FRIEND_GIFTS as readonly number[]).includes(amount)) return null
  if ([...m[2]].some((c) => !LETTERS.includes(c)) || checkLetter(amount, m[2].slice(0, RANDOM)) !== m[2][RANDOM]) return null
  return { code: `RAVEN-${amount}-${m[2]}`, amount }
}

export function codeIs(v: Voyage, code: string): "new" | "mine" | "opened" {
  const b = bookOf(v)
  if (b.sent?.some((c) => c.code === code)) return "mine"
  return b.opened?.some((c) => c.code === code) ? "opened" : "new"
}

/** What the player pastes to a friend. */
export const giftMessage = (code: string): string => {
  const gift = readCode(code)!
  return `I’ve sent you ${gift.amount} dubbloons from The Raven. They’re treasure in a game, not money. In the app, open Stars, then “Give some away”, and type in this code: ${gift.code}`
}

// ── What the crew do with theirs ───────────────────────────────────────

export const CREW_THANKS: Record<CrewId, readonly [string, string]> = {
  otto: ["Treasure. I shall bury it somewhere sensible, and draw a map I can’t read.", "You keep handing the captain gold. That is either loyalty or a very slow mutiny."],
  mike: ["Dude. For me? I’m gonna put it somewhere safe and then, like, never see it again.", "I still had the last one. It was in my shoe. This one’s going in the other shoe."],
  bob: ["It’s warm on one side. I’ll sit on it and do the other.", "I’ve got a little pile now. It isn’t comfortable. I like it."],
  roger: ["I have no pockets. I have logged it as a very small moon.", "Moons aboard: increasing. Tides in the galley: still acceptable."],
  robert: ["I’ll see what’s on the other side of it. (Turns it over.) Oh. That’s clever.", "I showed it to the orb. The orb showed me this exact coin, but smug."],
  edworthy: ["You are very kind. I shall write a receipt. I shall then worry about the receipt.", "Another? I had only just finished thanking you for the first one."],
  dan: ["A coin and an open hand. I don’t know yet what they make.", "I left the last one on a windowsill. It’s been collecting mornings."],
  storyella: ["oooooooooo (Roger: “She has hung it where the light gets in.”)", "oooooooooo (Roger: “There is now a second one. They are chiming.”)"],
  botty: ["ONE DUBBLOON RECEIVED. OPENING VAULT. VAULT IS A BISCUIT TIN. CLOSING VAULT.", "VAULT CONTENTS: DUBBLOONS, CRUMBS. BOTH ARE UP."],
  death: ["That’s thoughtful. I can’t take it with me either. I’ll keep it by the kettle.", "The other one is still by the kettle. Now they have company."],
}

export const crewThanks = (v: Voyage, crew: CrewId): string => CREW_THANKS[crew][givenTo(v, crew) ? 1 : 0]
