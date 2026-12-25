/**
 * The Raven · Dude, Where's My Wallet?: the sums and the made-up situations
 * behind the token, trading and purse activities. Words and numbers only; the
 * screens are RavenWalletToken, RavenWalletTrade and RavenWalletPurse.
 *
 * - Every balance here is a sample. Each activity starts from the same one, and
 *   nothing won or lost is kept.
 * - Trading uses Botty's beans, so no practice price can be mistaken for the
 *   price of a real token.
 * - What launching a Creator Token costs, and how fast its supply opens, are left
 *   out: Swarm Space's papers and source disagree (docs/wallet-learning.md).
 */
import type { Line } from "./crew"

const line = (speaker: string, text: string): Line => ({ speaker, text })

// ── Your Creator Token ─────────────────────────────────────────────────

export interface OwnToken {
  name: string
  symbol: string
  /** Stands in for one letter, so nobody takes it for a real one. */
  picture?: PictureId
}

/** bobdub, 26 December 2026: "for the practice tokens you can replace a letter with a emoji or picture". */
export const PICTURES = [
  { id: "moon", name: "Moon", picture: "🌙" },
  { id: "star", name: "Star", picture: "⭐" },
  { id: "mushroom", name: "Mushroom", picture: "🍄" },
  { id: "fish", name: "Fish", picture: "🐟" },
  { id: "bell", name: "Bell", picture: "🔔" },
] as const
export type PictureId = (typeof PICTURES)[number]["id"]
/** How a token is written: its first vowel after the first letter gives way to the picture, or else its second letter. */
export function ticker(t: Pick<OwnToken, "symbol" | "picture">): string {
  const p = PICTURES.find((x) => x.id === t.picture)
  if (!p || t.symbol.length < 2) return t.symbol
  const at = Math.max(t.symbol.slice(1).search(/[AEIOU]/), 0) + 1
  return t.symbol.slice(0, at) + p.picture + t.symbol.slice(at + 1)
}

export const NAME_MAX = 30
/** Three to five letters, as in Swarm Space. */
export const tidySymbol = (s: string): string => s.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 5)
export const isToken = (t: unknown): t is OwnToken => {
  const x = t as OwnToken | null
  return !!x && typeof x.name === "string" && !!x.name.trim() && x.name.length <= NAME_MAX && typeof x.symbol === "string" && /^[A-Z]{3,5}$/.test(x.symbol) && (x.picture === undefined || PICTURES.some((p) => p.id === x.picture))
}
/** The papers and the source agree on these three. */
export const SUPPLY = { most: 10_000, open: 4_000, yours: 100 } as const

/** Dan's pairs. The player makes the third thing. */
export const PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["a kettle that has stopped singing", "a moth on the porthole"],
  ["one red slipper", "the sound of rain on a hull"],
  ["a map with the middle missing", "warm bread"],
  ["somebody else’s umbrella", "a very slow comet"],
]

export const PROMISES: ReadonlyArray<{ id: string; label: string; ask: string }> = [
  { id: "poem", label: "A two-line poem", ask: "Two lines, if you would. I am told they need not rhyme." },
  { id: "joke", label: "A terrible joke", ask: "I have come for the joke. I was promised terrible." },
  { id: "hat", label: "A compliment for a hat", ask: "This is the hat. Take your time." },
]
export const HOW_MANY = [1, 5, 50] as const

// ── Trading ────────────────────────────────────────────────────────────

/** Half a percent, each way. */
export const FEE = 0.005
export const afterFee = (n: number): number => n * (1 - FEE)
/** `trips` there and back, with the price changing by `rise` while you hold beans. */
export const thereAndBack = (n: number, trips = 1, rise = 0): number => {
  let left = n
  for (let i = 0; i < trips; i++) left = afterFee(afterFee(left) * (1 + rise))
  return left
}
/** Up to four decimals, and no more than it needs. */
export const show = (n: number): string => String(Math.round(n * 10_000) / 10_000)

export interface Stall {
  /** What each day's visitor would pay at most. Null is a day with no visitor. */
  visitors: ReadonlyArray<number | null>
}
/** The second stall never has a buyer, whatever the price. */
export const STALLS: readonly Stall[] = [{ visitors: [null, 3, 2, null, 4, 3] }, { visitors: [null, 0, null, 0, null, 0] }]

export type Move = "hold" | "sell" | "buy"
export interface Pocket {
  beans: number
  tokens: number
}
export const START: Pocket = { beans: 50, tokens: 5 }
/** The first number is the price on day one. Each week ends on day eight's price, so there are seven choices. */
export const WEEKS: ReadonlyArray<readonly number[]> = [
  [10, 12, 15, 19, 14, 9, 6, 7],
  [10, 9, 11, 10, 13, 12, 15, 16],
  [10, 8, 7, 9, 6, 5, 8, 9],
]
export const TIP_DAY = 3
export const worth = (p: Pocket, price: number): number => p.beans + p.tokens * price
export const move = (p: Pocket, m: Move, price: number): Pocket =>
  m === "sell" ? { beans: p.beans + p.tokens * price, tokens: 0 } : m === "buy" ? { beans: 0, tokens: p.tokens + p.beans / price } : p
/** What the same choices come to in a week. */
export const playWeek = (week: readonly number[], moves: readonly Move[]): number => worth(moves.reduce((p, m, day) => move(p, m, week[day]), START), week[moves.length])
export const LIMITS = [10, 25, 50] as const

// ── The purse ──────────────────────────────────────────────────────────

export type JarId = "spend" | "keep" | "share"
export type Jars = Record<JarId, number>
export const JARS: ReadonlyArray<{ id: JarId; label: string }> = [
  { id: "spend", label: "Spending" },
  { id: "keep", label: "Keeping" },
  { id: "share", label: "Sharing" },
]
export const JAR_TOTAL = 20
export interface Cost {
  day: number
  what: string
  amount: number
  from: JarId
}
/** Nobody is told about these first. That's the point. */
export const JAR_WEEKS: ReadonlyArray<readonly Cost[]> = [
  [
    { day: 1, what: "Tea and biscuits", amount: 4, from: "spend" },
    { day: 4, what: "The kettle breaks", amount: 7, from: "keep" },
    { day: 6, what: "A collection for a friend", amount: 3, from: "share" },
  ],
  [
    { day: 2, what: "A new pen, and then the same pen again", amount: 3, from: "spend" },
    { day: 4, what: "Robert’s spell fixes the wrong door", amount: 9, from: "keep" },
    { day: 7, what: "Somebody’s birthday", amount: 2, from: "share" },
  ],
]
export interface Paid extends Cost {
  /** What each jar gave. A cost starts at its own jar, then empties the others. */
  took: Partial<Jars>
  short: number
}
export function runWeek(jars: Jars, costs: readonly Cost[]): { paid: Paid[]; left: Jars } {
  const left = { ...jars }
  const paid = costs.map((c) => {
    let owed = c.amount
    const took: Partial<Jars> = {}
    // Sharing isn't raided for the kettle, nor keeping for a collection you can skip.
    const order: JarId[] = c.from === "share" ? ["share"] : c.from === "keep" ? ["keep", "spend", "share"] : ["spend", "keep", "share"]
    for (const jar of order) {
      const n = Math.min(owed, left[jar])
      if (n > 0) took[jar] = n
      left[jar] -= n
      owed -= n
    }
    return { ...c, took, short: owed }
  })
  return { paid, left }
}

export type AskId = "dan" | "robert" | "edworthy"
export const PURSE = 50
export const ASKS: ReadonlyArray<{ id: AskId; who: string; what: string; amount: number }> = [
  { id: "dan", who: "Dan", what: "A wall where anybody can hang a poem", amount: 30 },
  { id: "robert", who: "Robert", what: "Mending the lamp he mended", amount: 30 },
  { id: "edworthy", who: "Lord Edworthy", what: "A large advertisement for the ship", amount: 30 },
]
export const YOUR_TOKENS = 10
export const VOTERS: ReadonlyArray<{ who: string; votes: AskId; tokens: number }> = [
  { who: "Bob", votes: "dan", tokens: 2 },
  { who: "Mike", votes: "dan", tokens: 3 },
  { who: "Storyella", votes: "dan", tokens: 1 },
  { who: "Dan", votes: "dan", tokens: 4 },
  { who: "Roger", votes: "robert", tokens: 5 },
  { who: "Robert", votes: "robert", tokens: 6 },
  { who: "Lord Edworthy", votes: "edworthy", tokens: 60 },
]
export function tally(yours: AskId, by: "head" | "tokens"): { counts: Record<AskId, number>; winner: AskId } {
  const counts: Record<AskId, number> = { dan: 0, robert: 0, edworthy: 0 }
  for (const v of [...VOTERS, { votes: yours, tokens: YOUR_TOKENS }]) counts[v.votes] += by === "head" ? 1 : v.tokens
  return { counts, winner: ASKS.reduce((a, b) => (counts[b.id] > counts[a.id] ? b : a)).id }
}

export interface Proposal {
  what: string
  who: string
  good: string
  amount: string
}
/** One awkward question. The first that applies is asked. */
export function awkward(p: Proposal): Line {
  const n = Number(p.amount)
  if (n > PURSE) return line("Roger", `There are ${PURSE} in the purse. You have asked for ${n}. I have checked both numbers.`)
  if (/\b(good|nice|great|best|amazing|people like|everyone likes)\b/i.test(p.good)) return line("Bob", "How would I know? If I was looking at it, and I’m a cat?")
  if (/\b(every(one|body)|all|people)\b/i.test(p.who)) return line("Mike", "Everybody’s a lot of people, dude. Who’s first?")
  return line("Lord Edworthy", "And if it should cost less than you expect, where does the remainder go? I ask from experience.")
}
export const proposalText = (p: Proposal): string =>
  [`What I’ll make or do: ${p.what.trim()}`, `Who it helps: ${p.who.trim()}`, `How you’ll know it’s done well: ${p.good.trim()}`, `What I’m asking for: ${Number(p.amount)}`].join("\n")
