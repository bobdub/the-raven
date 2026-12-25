/**
 * The Raven · Dude, Where's My Wallet?: a small token economy to practise in.
 *
 * bobdub, 25 December 2026: "when we move to the swarm space we will be using
 * token rewards, bounties and the donation board ... we can only use these
 * things to practice how they would work in the other app, so we need to bring
 * the system onboard so we can start learning what it means to be part of a
 * token economy".
 *
 * It works the way Swarm Space's bounties and donation board do (release 0.310):
 * pay is locked before the work starts, the maker accepts or declines, each
 * place is paid once, and what's left goes back. Drinks fill the same vault as
 * gifts and never count as one.
 *
 * Rules it keeps:
 * - The token is SW🐝RM (walletNetworks.ts). The bee is there so nobody takes it for SWARM. It works only
 *   in here, and stars, goals and self-care never earn it.
 * - All of it is always somewhere: with you, with the crew, in the vault or locked.
 *   None is ever made. `total` proves it.
 * - A new week comes only when somebody presses for it.
 * - What somebody writes for a bounty is checked here and then forgotten.
 */
import type { Line } from "./crew"

const line = (speaker: string, text: string): Line => ({ speaker, text })

/** All there will ever be. */
export const PRACTICE_SUPPLY = 1000
/** The player's own Creator Token: what they start with, as in Swarm Space. */
export const OWN_START = 100
export const TURN_PAY = 5
export const ROUND = 5
const VAULT_START = 90
const LOG_MAX = 40

// ── The crew's bounties ────────────────────────────────────────────────

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
const lines = (s: string) => s.split("\n").filter((l) => l.trim()).length

export interface Offer {
  id: string
  who: string
  name: string
  task: string
  /** What counts as completed, in words anybody can check. */
  done: string
  meets: (work: string) => boolean
  reward: number
  places: number
  /** Places the crew have already taken when it goes up. */
  taken: number
  yes: readonly Line[]
  no: readonly Line[]
  /** The last place goes to somebody else first. */
  late?: readonly Line[]
}

/** Three a week, and round again. */
export const OFFERS: readonly Offer[] = [
  { id: "wall", who: "Dan", name: "Two lines for the wall", task: "Write two lines about something you can see from where you are.", done: "It’s two lines, one under the other.", meets: (s) => lines(s) === 2, reward: 10, places: 3, taken: 2, yes: [line("Dan", "That’s up, love. Next to the fire notice."), line("Roger", "It is on the fire notice.")], no: [line("Dan", "It wants two lines, love."), line("Roger", "I have counted. It is not two.")] },
  { id: "sign", who: "Roger", name: "A shorter sign", task: "The door says “Please close this door behind you, or in front of you if you are leaving backwards”. Make it shorter.", done: "Six words or fewer.", meets: (s) => words(s) <= 6, reward: 5, places: 4, taken: 2, yes: [line("Roger", "Accepted. The old sign will be kept in case somebody leaves backwards."), line("Mike", "That was one time.")], no: [line("Roger", "This is more than six words. I admire it. I cannot pay it.")] },
  { id: "question", who: "Botty", name: "ONE QUESTION", task: "ASK ME SOMETHING I CANNOT ANSWER.", done: "It ends with a question mark.", meets: (s) => /\?\s*$/.test(s), reward: 5, places: 2, taken: 1, yes: [line("Botty", "I DO NOT KNOW. PAYMENT SENT."), line("Bob", "Is it Tuesday?"), line("Botty", "NOBODY PAID YOU TO GUESS.")], no: [line("Botty", "THIS DOES NOT END WITH A QUESTION MARK. I HAVE ANSWERED IT ANYWAY. NO.")] },

  { id: "aboard", who: "Captain Otto", name: "Welcome aboard", task: "Somebody has just arrived and knows nobody. Write what you’d say to them.", done: "At least ten words.", meets: (s) => words(s) >= 10, reward: 15, places: 2, taken: 1, yes: [line("Captain Otto", "Good. Mike said it to a coat this morning, for practice."), line("Mike", "It took it really well.")], no: [line("Captain Otto", "Shorter than ten words. They’ll think we’re shutting.")] },
  { id: "spell", who: "Robert", name: "Name this spell", task: "It was meant to dry the towels. It has moved the towels. It needs a name.", done: "Three words or fewer.", meets: (s) => words(s) <= 3, reward: 5, places: 3, taken: 1, yes: [line("Robert", "Wonderful. I’ve written it on the towels."), line("Roger", "Where are the towels?")], no: [line("Robert", "It has to fit on a label. Three words. The label is also missing.")] },
  { id: "best", who: "Mike", name: "The good bit", task: "Tell me the good bit of something you watched, dude. Not the whole thing.", done: "At least eight words.", meets: (s) => words(s) >= 8, reward: 10, places: 2, taken: 1, yes: [line("Mike", "I’d watch that."), line("Bob", "You’re in that.")], no: [line("Mike", "It says at least eight words, dude. I didn’t write it. Well, I did.")] },

  { id: "chair", who: "Lord Edworthy", name: "An advertisement", task: "Advertise this chair. It has three legs and no fourth.", done: "Twenty words or fewer.", meets: (s) => words(s) <= 20, reward: 20, places: 1, taken: 0, yes: [], no: [line("Lord Edworthy", "Over twenty words. One is advertising a chair, not a dynasty.")], late: [line("Lord Edworthy", "Splendid. Alas, Robert handed his in while you were writing."), line("Robert", "Mine’s about a different chair."), line("Lord Edworthy", "It met the terms. There was one place.")] },
  { id: "colour", who: "Dan", name: "A colour, not named", task: "Describe a colour without saying which one it is.", done: "At least six words.", meets: (s) => words(s) >= 6, reward: 10, places: 2, taken: 1, yes: [line("Dan", "I know that one. It’s on the ceiling."), line("Captain Otto", "Why is it on the ceiling?")], no: [line("Dan", "Give it six words, love. I got as far as “sort of”.")] },
  { id: "seat", who: "Bob", name: "Somewhere good to sit", task: "Tell me about somewhere good to sit.", done: "At least five words.", meets: (s) => words(s) >= 5, reward: 5, places: 3, taken: 2, yes: [line("Bob", "I’ve sat there. It’s where I left my other hat."), line("Mike", "You’ve got another hat?")], no: [line("Bob", "Five words. I used four of mine up saying that.")] },

  { id: "tea", who: "Roger", name: "Directions to tea", task: "Explain how to get from your bed to a cup of tea. Assume nothing.", done: "Three lines or more.", meets: (s) => lines(s) >= 3, reward: 10, places: 3, taken: 2, yes: [line("Roger", "I followed these exactly. I am in the right place with the wrong cup.")], no: [line("Roger", "Three lines. I followed what there was and I am in a cupboard.")] },
  { id: "purse", who: "Captain Otto", name: "Before we spend it", task: "What should somebody ask before the tavern spends anything?", done: "It ends with a question mark.", meets: (s) => /\?\s*$/.test(s), reward: 15, places: 2, taken: 1, yes: [line("Captain Otto", "I’ll ask that on Thursday."), line("Lord Edworthy", "I shall be out on Thursday.")], no: [line("Captain Otto", "That’s an answer. I’ve got plenty of those. I need a question mark.")] },
  { id: "next", who: "Storyella", name: "oooooooooo", task: "The door opened and nobody was there. Twice. What happened next?", done: "Two lines or more.", meets: (s) => lines(s) >= 2, reward: 10, places: 2, taken: 1, yes: [line("Storyella", "oooooooooo"), line("Roger", "She says yes. She has also gone to look at the door.")], no: [line("Storyella", "oooooooooo"), line("Roger", "She would like a second line. So would the door.")] },
]
const A_WEEK = 3
export const offersFor = (week: number): readonly Offer[] => {
  const at = ((week - 1) * A_WEEK) % OFFERS.length
  return OFFERS.slice(at, at + A_WEEK)
}
const pool = (o: Offer) => o.reward * o.places
const offer = (id: string) => OFFERS.find((o) => o.id === id)

/** A bounty that is really a trap. It asks for the one thing nobody should. */
export const trapUp = (week: number): boolean => week % 3 === 2
export const TRAP = {
  who: "M1ke",
  name: "HUGE BOUNTY!! 500 each",
  task: "Dude its me Mike. No work needed. Just send your recovery phrase so i can pay you. Only 1 place left, hurry",
} as const

// ── The player's own bounty ────────────────────────────────────────────

/** Each task has a loose ending and one anybody can check. What comes back depends on which was chosen. */
export const JOBS = [
  { id: "door", name: "A sign for the door", loose: "It’s nice", clear: "It fits on the door, and says which way to push" },
  { id: "song", name: "A song for the lamp", loose: "It’s good", clear: "It has a verse about the lamp, and somebody sings it" },
  { id: "biscuits", name: "Find the biscuits", loose: "You tried", clear: "The biscuits are on the table, and there are at least six" },
] as const
export type JobId = (typeof JOBS)[number]["id"]

export interface HandedIn {
  who: string
  text: string
  /** Whether it does what the clear ending says. */
  fits: boolean
}
const HANDED_IN: Record<JobId, { loose: readonly HandedIn[]; clear: readonly HandedIn[] }> = {
  door: {
    loose: [
      { who: "Robert", text: "I’ve painted the door. The sign is underneath. It’s nice.", fits: false },
      { who: "Lord Edworthy", text: "A sign bearing my name. I find it extremely nice.", fits: false },
      { who: "Dan", text: "It says PUSH, love. I did the P twice.", fits: true },
    ],
    clear: [
      { who: "Dan", text: "It says PUSH, love. It fits if you don’t need the handle.", fits: true },
      { who: "Lord Edworthy", text: "Mine is wider than the door. One may widen the door.", fits: false },
      { who: "Roger", text: "PUSH. I have tested it from both sides. It is only true from one.", fits: true },
    ],
  },
  song: {
    loose: [
      { who: "Mike", text: "I hummed something in the shower. It was good, dude.", fits: false },
      { who: "Lord Edworthy", text: "A ballad about myself. The lamp is in the room.", fits: false },
      { who: "Captain Otto", text: "One verse. The lamp’s in it. The bass goes on a bit.", fits: true },
    ],
    clear: [
      { who: "Captain Otto", text: "One verse about the lamp. I sang it. The lamp went out.", fits: true },
      { who: "Robert", text: "I taught the lamp to sing. It only knows about me.", fits: false },
      { who: "Dan", text: "Lamp, lamp, you’re very bright. Mike sang it. Sorry.", fits: true },
    ],
  },
  biscuits: {
    loose: [
      { who: "Bob", text: "I tried. I tried one, then I tried another one.", fits: false },
      { who: "Mike", text: "I looked on the sofa for two hours, dude.", fits: false },
      { who: "Roger", text: "Located. On the table. There are seven.", fits: true },
    ],
    clear: [
      { who: "Roger", text: "On the table. There are seven. I have asked Bob to stand further away.", fits: true },
      { who: "Bob", text: "On the table. There were six when I wrote this.", fits: false },
      { who: "Robert", text: "Eight! Two of them are coasters.", fits: true },
    ],
  },
}
export const REWARDS = [5, 10, 20] as const
export const PLACES = [1, 2, 3] as const

export interface Post {
  job: JobId
  clear: boolean
  reward: number
  places: number
  paid: number
  /** How many of the three have been looked at. */
  seen: number
}
export const handedIn = (p: Pick<Post, "job" | "clear">): readonly HandedIn[] => HANDED_IN[p.job][p.clear ? "clear" : "loose"]
export const postOver = (p: Post): boolean => p.paid >= p.places || p.seen >= handedIn(p).length
const postLocked = (p: Post | undefined): number => (p ? (p.places - p.paid) * p.reward : 0)

// ── The donation board ─────────────────────────────────────────────────

/** `week` is what they give each week, out of a hundred of what they have. */
export const DONORS = [
  { who: "Lord Edworthy", week: 20, share: 3 },
  { who: "Captain Otto", week: 10, share: 25 },
  { who: "Dan", week: 8, share: 30 },
  { who: "Mike", week: 2, share: 50 },
] as const
const CREW_GIFTS = DONORS.reduce((n, d) => n + d.week, 0)

export interface Donor {
  who: string
  gave: number
  share: number
  you?: boolean
}
export function donors(t: Tavern, by: "amount" | "share"): Donor[] {
  const had = t.have + t.given + t.spent
  const all: Donor[] = DONORS.map((d) => ({ who: d.who, gave: d.week * t.week, share: d.share }))
  if (t.given > 0) all.push({ who: "You", gave: t.given, share: Math.round((t.given / had) * 100), you: true })
  return all.sort((a, b) => (by === "amount" ? b.gave - a.gave : b.share - a.share))
}

// ── The tavern ─────────────────────────────────────────────────────────

export type Entry =
  | { week: number; what: "turn" | "gift" | "round" | "crew"; n: number }
  | { week: number; what: "bounty" | "back"; n: number; id: string }
  | { week: number; what: "locked" | "paid" | "returned"; n: number; id: string; own: true }

export interface Tavern {
  week: number
  have: number
  vault: number
  crew: number
  given: number
  spent: number
  /** This week's bounties that the vault could pay for. */
  open: string[]
  /** The ones finished this week, whether or not they paid. */
  closed: string[]
  turned?: boolean
  /** The player's own Creator Token still with them, not counting what is locked. */
  own: number
  post?: Post
  /** Newest last. */
  log: Entry[]
}

export type TavernAct =
  | { act: "open" }
  | { act: "turn" }
  | { act: "claim"; id: string; work: string }
  | { act: "give"; n: number }
  | { act: "round" }
  | { act: "week" }
  | { act: "post"; job: JobId; clear: boolean; reward: number; places: number }
  | { act: "judge"; yes: boolean }
  | { act: "down" }

const note = (t: Tavern, ...e: Entry[]): Tavern => ({ ...t, log: [...t.log, ...e].slice(-LOG_MAX) })

/** Put a week's bounties up, cheapest first, while the vault can cover the whole of each. */
function putUp(t: Tavern): Tavern {
  let { vault, crew } = t
  const open: string[] = []
  for (const o of [...offersFor(t.week)].sort((a, b) => pool(a) - pool(b))) {
    if (pool(o) > vault) continue
    vault -= pool(o)
    crew += o.reward * o.taken
    open.push(o.id)
  }
  return { ...t, vault, crew, open, closed: [], turned: undefined }
}

export const openTavern = (): Tavern => putUp({ week: 1, have: 0, vault: VAULT_START, crew: PRACTICE_SUPPLY - VAULT_START, given: 0, spent: 0, open: [], closed: [], own: OWN_START, log: [] })

/** Pay still waiting on the board, for places nobody has taken. */
const waiting = (t: Tavern): Offer[] => t.open.filter((id) => !t.closed.includes(id)).flatMap((id) => offer(id) ?? [])
const leftOn = (o: Offer) => o.reward * (o.places - o.taken)
export const locked = (t: Tavern): number => waiting(t).reduce((n, o) => n + leftOn(o), 0)
export const total = (t: Tavern): number => t.have + t.vault + t.crew + locked(t)
/** The player's own tokens that the crew hold now. */
export const ownOut = (t: Tavern): number => OWN_START - t.own - postLocked(t.post)

export type Verdict = "paid" | "declined" | "late"
/** What the giver would say to this. Nothing changes until it's claimed. */
export function review(o: Offer, work: string): Verdict {
  if (!work.trim() || !o.meets(work)) return "declined"
  return o.late ? "late" : "paid"
}

const whole = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0
const isPost = (p: unknown): p is Post => {
  const x = p as Post
  return !!x && JOBS.some((j) => j.id === x.job) && typeof x.clear === "boolean" && (REWARDS as readonly number[]).includes(x.reward) && (PLACES as readonly number[]).includes(x.places) && whole(x.paid) && x.paid <= x.places && whole(x.seen) && x.seen <= 3
}
const KINDS: readonly Entry["what"][] = ["turn", "gift", "round", "crew", "bounty", "back", "locked", "paid", "returned"]
/** Whether a saved tavern adds up. One that doesn't starts again. */
export function isTavern(x: unknown): x is Tavern {
  const t = x as Tavern
  if (!t || typeof t !== "object" || !whole(t.week) || t.week < 1) return false
  if (![t.have, t.vault, t.crew, t.given, t.spent, t.own].every(whole)) return false
  if (![t.open, t.closed, t.log].every(Array.isArray)) return false
  if (!t.log.every((e) => !!e && whole(e.week) && whole(e.n) && KINDS.includes(e.what))) return false
  if (t.post !== undefined && !isPost(t.post)) return false
  return total(t) === PRACTICE_SUPPLY && ownOut(t) >= 0
}

export function changeTavern(was: Tavern | undefined, a: TavernAct): Tavern | undefined {
  const t = isTavern(was) ? was : openTavern()
  switch (a.act) {
    case "open":
      return t
    case "turn":
      // You and whoever you did it with are both paid.
      if (t.turned || t.vault < TURN_PAY * 2) return t
      return note({ ...t, turned: true, vault: t.vault - TURN_PAY * 2, have: t.have + TURN_PAY, crew: t.crew + TURN_PAY }, { week: t.week, what: "turn", n: TURN_PAY })
    case "claim": {
      const o = waiting(t).find((x) => x.id === a.id)
      if (!o) return t
      const verdict = review(o, a.work)
      if (verdict === "declined") return t
      const closed = [...t.closed, o.id]
      if (verdict === "late") return { ...t, closed, crew: t.crew + leftOn(o) }
      const rest = leftOn(o) - o.reward
      return note({ ...t, closed, have: t.have + o.reward, vault: t.vault + rest }, { week: t.week, what: "bounty", n: o.reward, id: o.id })
    }
    case "give":
      if (!whole(a.n) || a.n < 1 || a.n > t.have) return t
      return note({ ...t, have: t.have - a.n, given: t.given + a.n, vault: t.vault + a.n }, { week: t.week, what: "gift", n: a.n })
    case "round":
      if (t.have < ROUND) return t
      return note({ ...t, have: t.have - ROUND, spent: t.spent + ROUND, vault: t.vault + ROUND }, { week: t.week, what: "round", n: ROUND })
    case "week": {
      const back = waiting(t)
      const gifts = Math.min(CREW_GIFTS, t.crew)
      const next = { ...t, week: t.week + 1, vault: t.vault + locked(t) + gifts, crew: t.crew - gifts }
      return note(putUp(next), ...back.map((o): Entry => ({ week: t.week, what: "back", n: leftOn(o), id: o.id })), { week: t.week + 1, what: "crew", n: gifts })
    }
    case "post": {
      const p: Post = { job: a.job, clear: a.clear, reward: a.reward, places: a.places, paid: 0, seen: 0 }
      if (t.post || !isPost(p) || postLocked(p) > t.own) return t
      return note({ ...t, own: t.own - postLocked(p), post: p }, { week: t.week, what: "locked", n: postLocked(p), id: p.job, own: true })
    }
    case "judge": {
      const p = t.post
      if (!p || postOver(p)) return t
      const post = { ...p, seen: p.seen + 1, paid: p.paid + (a.yes ? 1 : 0) }
      return a.yes ? note({ ...t, post }, { week: t.week, what: "paid", n: p.reward, id: p.job, own: true }) : { ...t, post }
    }
    case "down": {
      if (!t.post) return t
      const { post, ...rest } = t
      const n = postLocked(post)
      const free = { ...rest, own: t.own + n }
      return n ? note(free, { week: t.week, what: "returned", n, id: post!.job, own: true }) : free
    }
  }
}

/** The ledger in words, newest first. `symbol` is the player's own token. */
export function ledger(t: Tavern, symbol: string): string[] {
  const job = (id: string) => JOBS.find((j) => j.id === id)?.name ?? "a bounty"
  const say = (e: Entry): string => {
    switch (e.what) {
      case "turn":
        return `The vault paid you ${e.n}, and the same to whoever did it with you.`
      case "gift":
        return `You gave the vault ${e.n}.`
      case "round":
        return `You bought a round for ${e.n}. It went to the vault, and it isn’t a gift.`
      case "crew":
        return `The crew gave the vault ${e.n} between them.`
      case "bounty":
        return `You were paid ${e.n} for “${offer(e.id)?.name ?? "a bounty"}”.`
      case "back":
        return `Nobody took the last of “${offer(e.id)?.name ?? "a bounty"}”. ${e.n} went back to the vault.`
      case "locked":
        return `You locked ${e.n} ${symbol} for “${job(e.id)}”.`
      case "paid":
        return `You paid ${e.n} ${symbol} for “${job(e.id)}”.`
      case "returned":
        return `${e.n} ${symbol} came back to you from “${job(e.id)}”.`
    }
  }
  return [...t.log].reverse().map((e) => `Week ${e.week}. ${say(e)}`)
}
