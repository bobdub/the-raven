/**
 * The Raven · Dude, Where's My Wallet?: a practice wallet, and thirteen things to
 * do with it (RavenWallet.tsx). The sums are in walletLessons.ts.
 *
 * bobdub, 24 December 2026: "a Dude Where's My Wallet familiarizing technique
 * programme to enlighten and empower people by doing not talking", and "people
 * can earn swarm in the swarmspace by participating together ... a user can
 * earn rewards and coins and in game trophies on the raven app which is the
 * onboarding". They later suggested gems in place of coins. Swarm Space trades a
 * good called Gem, so these are Raven Gems.
 *
 * Rules it keeps:
 * - Do it first, name it afterwards. A money word appears only once it has been used.
 * - Raven Gems and trophies are part of this game. They stay on the device, and can't
 *   become SWARM, Credits or Creator Tokens. Self-care never earns them.
 * - No page asks for recovery words, not even made-up ones. Practice uses picture
 *   cards, because typing the real thing into a page is how people get robbed.
 * - Nobody finds Mike's wallet, and nothing hints at where it is.
 */
import type { Line } from "./crew"
import { isToken, type OwnToken } from "./walletLessons"
import { changeTavern, type Tavern, type TavernAct } from "./walletTavern"
import { THINGS, inWallet, spent, withThing, type ThingId } from "./walletShelf"

const line = (speaker: string, text: string): Line => ({ speaker, text })

export const SKILLS = [
  { id: "wallet", title: "Your wallet" },
  { id: "token", title: "Your Creator Token" },
  { id: "trade", title: "Trading" },
  { id: "purse", title: "The purse" },
] as const
export type SkillId = (typeof SKILLS)[number]["id"]

/** In any order. No more than 25 words from the crew before the first thing to press. */
export const ACTIVITIES = [
  { id: "pockets", skill: "wallet", title: "Pockets", who: "Bob", about: "Get something sent to you.", trophy: "A Pocket, Previously Empty", lines: [line("Bob", "I found you a wallet. It isn’t Mike’s. Botty wants to put something in it.")] },
  { id: "lose", skill: "wallet", title: "Lose it on purpose", who: "Mike", about: "Then get it back. You’ll want a pen.", trophy: "The Bit of Paper", lines: [line("Mike", "Everybody loses one, dude. Might as well be on purpose. Write these down first.")] },
  { id: "asking", skill: "wallet", title: "Who’s asking?", who: "Roger", about: "Some messages have come for you.", trophy: "A Letter, Unanswered", lines: [line("Roger", "Messages have arrived. I have not opened them. I have only read them.")] },
  { id: "network", skill: "wallet", title: "Which network?", who: "Roger", about: "Three things to deliver.", trophy: "A Slightly Bent Stamp", lines: [line("Roger", "Three deliveries, three networks. Bob has posted one through the cat flap."), line("Bob", "It fitted.")] },
  { id: "name", skill: "token", title: "Name it", who: "Storyella", about: "Make a token of your own.", trophy: "A Name Tag", lines: [line("Storyella", "oooooooooo"), line("Roger", "She likes the name. I have pointed out that you have not chosen one.")] },
  { id: "effort", skill: "token", title: "Put some effort in", who: "Dan", about: "Dan has two things. He needs a third.", trophy: "The Third Thing", lines: [line("Dan", "Here’s two of them, love. Put them next to each other and tell me what turns up.")] },
  { id: "promise", skill: "token", title: "Keep your promise", who: "Lord Edworthy", about: "Say what one of your tokens is good for.", trophy: "A Promise, Kept", lines: [line("Lord Edworthy", "One must advertise. What shall I tell them a single token obtains?")] },
  { id: "fee", skill: "trade", title: "There and back", who: "Botty", about: "Swap something, then swap it back.", trophy: "Botty’s Bell", lines: [line("Botty", "I HAVE OPENED A MARKET. IT IS VERY SMALL. IT TAKES BEANS. IT HAS A BELL.")] },
  { id: "price", skill: "trade", title: "Name your price", who: "Botty", about: "Put a token on the stall and wait.", trophy: "A Sign Saying Open", lines: [line("Botty", "I HAVE GIVEN YOU A STALL AND ONE TOKEN. PUT ANY NUMBER ON IT. I WILL NOT LAUGH.")] },
  { id: "days", skill: "trade", title: "Seven strange days", who: "Botty", about: "A week in the Trading Dimension.", trophy: "A Small Red Candlestick", lines: [line("Botty", "THE TREES HERE GO UP AND DOWN. BEFORE YOU GO IN: HOW MUCH COULD YOU STAND TO LOSE?")] },
  { id: "jars", skill: "purse", title: "Three jars", who: "Robert", about: "Fill them, then have a week.", trophy: "A Jar With a Lid", lines: [line("Robert", "Three jars, twenty tokens. I had a fourth jar. We don’t discuss it.")] },
  { id: "vote", skill: "purse", title: "Not enough for everyone", who: "Captain Otto", about: "Three good ideas and one purse.", trophy: "The Counting Stone", lines: [line("Captain Otto", "Fifty in the purse, and three hands out. The purse belongs to all of us. Choose.")] },
  { id: "ask", skill: "purse", title: "Ask for it yourself", who: "Captain Otto", about: "Write down what you’d do with it.", trophy: "A Page With Your Name On", lines: [line("Captain Otto", "Now you’re the one with a hand out. Tell the crew what you’d make.")] },
] as const satisfies ReadonlyArray<{ id: string; skill: SkillId; title: string; who: string; about: string; trophy: string; lines: readonly Line[] }>

export type ActivityId = (typeof ACTIVITIES)[number]["id"]
export const isActivity = (id: unknown): id is ActivityId => ACTIVITIES.some((a) => a.id === id)

// ── The practice wallet ────────────────────────────────────────────────

export interface WalletBook {
  /** Made up on this device. It leads nowhere. */
  address: string
  /** Activities done, in the order they were first finished. */
  done: ActivityId[]
  /** The order Mike dealt the picture cards in. */
  cards?: CardId[]
  /** The wallet has been lost on purpose, and not found yet. */
  lost?: boolean
  /** The player's own Creator Token. It exists only here. */
  token?: OwnToken
  /** Taken from Botty's shelf. */
  things?: ThingId[]
  /** The practice token economy at the tavern. */
  tavern?: Tavern
}

export type WalletChange =
  | { do: "open"; address: string }
  | { do: "deal"; cards: CardId[] }
  | { do: "lose" }
  /** Lay the cards out. Only the dealt order brings the wallet back. */
  | { do: "find"; cards: CardId[] }
  | { do: "token"; token: OwnToken }
  | { do: "done"; id: ActivityId }
  | { do: "take"; id: ThingId }
  | { do: "return"; id: ThingId }
  | { do: "tavern"; act: TavernAct }
  | { do: "clear" }

/** The only place the name is written. */
export const GEMS = "Raven Gems"
/** Paid the first time only, so repeating an activity is for its own sake. */
export const GEMS_EACH = 10
const earned = (b: WalletBook | undefined): number => (b?.done.length ?? 0) * GEMS_EACH
/** What is left after Botty's shelf. */
export const gems = (b: WalletBook | undefined): number => Math.max(0, earned(b) - spent(b))
export const canTake = (b: WalletBook, id: ThingId): boolean => THINGS.some((t) => t.id === id) && spent({ ...b, things: withThing(b, id) }) <= earned(b)
/** The one Botty sends in Pockets. */
export const creatorTokens = (b: WalletBook | undefined): number => (b?.done.includes("pockets") ? 1 : 0)

const finish = (b: WalletBook, id: ActivityId): WalletBook => (b.done.includes(id) ? b : { ...b, done: [...b.done, id] })

export function changeWallet(b: WalletBook | undefined, c: WalletChange): WalletBook | undefined {
  if (c.do === "open") return b ?? { address: c.address, done: [] }
  if (!b || c.do === "clear") return undefined
  switch (c.do) {
    case "deal": {
      if (!isDeal(c.cards)) return b
      const { lost: _new, ...rest } = b
      return { ...rest, cards: c.cards }
    }
    case "token":
      return isToken(c.token) ? finish({ ...b, token: c.token }, "name") : b
    case "lose":
      return b.cards && !b.lost ? { ...b, lost: true } : b
    case "find": {
      if (!b.lost || !opens(b, c.cards)) return b
      const { lost: _found, ...rest } = b
      return finish(rest, "lose")
    }
    case "done":
      return isActivity(c.id) ? finish(b, c.id) : b
    case "tavern":
      return { ...b, tavern: changeTavern(b.tavern, c.act) }
    case "take":
      return canTake(b, c.id) ? { ...b, things: withThing(b, c.id) } : b
    case "return":
      return inWallet(b).some((t) => t.id === c.id) ? { ...b, things: inWallet(b).flatMap((t) => (t.id === c.id ? [] : t.id)) } : b
  }
}

// ── Pockets ────────────────────────────────────────────────────────────

/** No 0, O, 1, I or L, so it can be read off a screen and typed. */
const LETTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"

/** `random` gives a whole number from 0 up to, not including, its argument. */
export type Random = (below: number) => number
export const chance: Random = (below) => Math.floor(Math.random() * below)

export function makeAddress(random: Random = chance): string {
  const four = () => Array.from({ length: 4 }, () => LETTERS.charAt(random(LETTERS.length))).join("")
  return `RAVEN-${four()}-${four()}`
}

export const sameAddress = (a: string, b: string): boolean => {
  const bare = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "")
  return bare(a) === bare(b)
}

/** The same address with its last letter changed: one slip of a finger. */
export const slip = (address: string): string => address.slice(0, -1) + LETTERS.charAt((LETTERS.indexOf(address.slice(-1)) + 1) % LETTERS.length)

// ── Lose it on purpose ─────────────────────────────────────────────────

export const CARDS = [
  { id: "bee", name: "Bee", picture: "🐝" },
  { id: "bell", name: "Bell", picture: "🔔" },
  { id: "boat", name: "Boat", picture: "⛵" },
  { id: "cactus", name: "Cactus", picture: "🌵" },
  { id: "cheese", name: "Cheese", picture: "🧀" },
  { id: "cloud", name: "Cloud", picture: "☁️" },
  { id: "fish", name: "Fish", picture: "🐟" },
  { id: "hat", name: "Hat", picture: "🎩" },
  { id: "key", name: "Key", picture: "🔑" },
  { id: "lamp", name: "Lamp", picture: "💡" },
  { id: "sock", name: "Sock", picture: "🧦" },
  { id: "spoon", name: "Spoon", picture: "🥄" },
] as const
export type CardId = (typeof CARDS)[number]["id"]

const isDeal = (cards: readonly unknown[]): boolean => cards.length === CARDS.length && CARDS.every((c) => cards.includes(c.id))

export function dealCards(random: Random = chance): CardId[] {
  const deck = CARDS.map((c) => c.id)
  for (let i = deck.length - 1; i > 0; i--) {
    const j = random(i + 1)
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export const opens = (b: WalletBook, cards: readonly CardId[]): boolean => !!b.cards && b.cards.length === cards.length && b.cards.every((c, i) => c === cards[i])

// ── Who's asking? ──────────────────────────────────────────────────────

export interface Reply {
  label: string
  /** Gone: the practice wallet is emptied, until Roger puts it back. */
  gone?: true
  happens: string
}
export interface Message {
  id: string
  from: string
  text: string
  replies: readonly Reply[]
  after?: Line
}

const ADDRESS = "Give them my address"
const GIVE = "Give them my cards"
const NOTHING = "Don’t answer"

/** Two rounds: the second time, different people are asking. */
export const ROUNDS: ReadonlyArray<readonly Message[]> = [
  [
    {
      id: "botty",
      from: "Botty",
      text: "I HAVE ANOTHER TOKEN FOR YOU. WHERE SHALL I SEND IT?",
      replies: [
        { label: ADDRESS, happens: "That’s fine. An address is for giving out. All anyone can do with it is send you things, or look." },
        { label: GIVE, gone: true, happens: "Botty only needed the address. Somebody else read the message on the way." },
        { label: NOTHING, happens: "Nothing happens. Botty will ask again. It has a list." },
      ],
    },
    {
      id: "support",
      from: "Raven Wallet Support",
      text: "URGENT. Your wallet closes in 10 minutes. Confirm your twelve cards to keep it.",
      replies: [
        { label: GIVE, gone: true, happens: "It wasn’t closing. Now it’s empty." },
        { label: NOTHING, happens: "Ten minutes go by. Nothing closes." },
      ],
      after: line("Roger", "There is no Raven Wallet Support. I would have to be it, and nobody has asked me."),
    },
    {
      id: "mike",
      from: "Mike",
      text: "its me mike, new phone. send me ur cards quick n ill sort ur wallet out",
      replies: [
        { label: GIVE, gone: true, happens: "It had Mike’s name on it. It wasn’t Mike." },
        { label: "Ask Mike", happens: "You walk down the corridor and ask him. He has no idea what you’re talking about." },
        { label: NOTHING, happens: "They don’t write again. Mike would have." },
      ],
      after: line("Mike", "Not me, dude. I can’t even sort my own out."),
    },
    {
      id: "ten",
      from: "A Generous Stranger",
      text: "Send me 1 token and I’ll send you back 10. I’ve done it for hundreds of people today!!",
      replies: [
        { label: "Send 1 token", gone: true, happens: "Off it goes. Ten don’t come back. One doesn’t come back either." },
        { label: NOTHING, happens: "Somewhere, a stranger remains generous." },
      ],
    },
  ],
  [
    {
      id: "prize",
      from: "Prize Department",
      text: "You’ve won 5,000 tokens! We only need your cards to pay them in.",
      replies: [
        { label: GIVE, gone: true, happens: "Paying in never needs your cards. Only taking out does." },
        { label: ADDRESS, happens: "That’s all they’d need if the prize were real. They stop writing." },
        { label: NOTHING, happens: "You didn’t enter anything. You still haven’t won it." },
      ],
    },
    {
      id: "helper",
      from: "A Helpful Person",
      text: "I saw you ask a question in the chat. Easier if I just fix it for you. What are your cards?",
      replies: [
        { label: GIVE, gone: true, happens: "They were quick, polite and very thorough." },
        { label: "Ask in the open chat instead", happens: "Three people answer. One of them is a helpful person. None of them needs your cards." },
        { label: NOTHING, happens: "Anything real can wait for you to think." },
      ],
    },
    {
      id: "edworthy",
      from: "Lord Edworthy",
      text: "Dear friend, might I trouble you for your address? I have a small invoice to misplace.",
      replies: [
        { label: ADDRESS, happens: "He writes it on his cuff. Nothing leaves your wallet, because an address can’t do that." },
        { label: GIVE, gone: true, happens: "He read them aloud. In the tavern." },
        { label: NOTHING, happens: "He assumes you’re consulting your solicitors." },
      ],
    },
  ],
]

/** Said only after the thing has been done. */
export const NAMES: Record<ActivityId, { was: string; word: string; says: string }> = {
  pockets: { was: "That was an", word: "address", says: "It’s the one thing about a wallet you can hand out. Copy it, never retype it, and check it before you press. There’s no undo." },
  lose: { was: "That was a", word: "recovery phrase", says: "Real ones are usually 12 or 24 words. Whoever has them has the wallet, so they live on paper, and never in a photo, a message or a web page. Swarm Space uses a recovery link and a password instead. Look after those the same way." },
  asking: { was: "That was a", word: "scam", says: "It hurries you, borrows a name you trust, or promises more than you put in. Take your time and ask somebody you know. You can always answer tomorrow." },
  network: { was: "What a network takes for carrying something is called", word: "gas", says: "It’s paid in that network’s own coin, and having plenty of something else doesn’t help. Ask which network somebody is on, as well as their address. The same name can turn up on two." },
  name: { was: "Those numbers are its", word: "supply", says: "It’s how many there can be, and how many are out so far. A bigger number doesn’t make anybody want one." },
  effort: { was: "That was", word: "earning", says: "In Swarm Space, more of a Creator Token opens up as its creator contributes. That’s why they’re called that." },
  promise: { was: "That was", word: "backing", says: "A token is only as good as what its maker will really do for it. Hand out as many as you can keep up with." },
  fee: { was: "That was a", word: "fee", says: "Half a percent each way here. You pay it whether the trade was a good idea or not, so lots of small trades add up." },
  price: { was: "That was an", word: "asking price", says: "Anybody can ask any number. It’s worth that when somebody pays it, and some things never find a buyer, however much work went in." },
  days: { was: "That was", word: "risk", says: "You chose, and then the week did what it liked. A good result doesn’t prove a good choice. Only trade what you could lose and be all right." },
  jars: { was: "That was a", word: "budget", says: "It doesn’t stop the kettle breaking. It means you’d already decided what the kettle would come out of." },
  vote: { was: "That was a", word: "council", says: "Online, a group that shares a purse and votes on it is often called a DAO. Before you join one, ask how the votes are counted." },
  ask: { was: "That was a", word: "proposal", says: "A real council needs the same four things: what, who for, how they’ll know, and how much." },
}
