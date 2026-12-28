/**
 * The Raven · friends: buddying up, notes, presents and voyages together.
 *
 * bobdub, 25 December 2026: “there should also be a way to buddy up and give
 * support - not seeing each other live - but being able to get notes and send
 * encouragement or love or strength - a whole range of emotional support
 * actually - and lots of gratitude - so it should be third party but contact”.
 *
 * The Raven has no server and no accounts, so the app never sends anything.
 * It wraps a note, a present or a voyage as a parcel: a link the player sends
 * their friend however they normally talk. The friend's own app opens it.
 *
 * - A parcel holds only what is in `Parcel`: the name the player chose, what
 *   they wrote, and an id the two of them share. No goals, stars or check-ins.
 *   A constellation goes as a name and one of the shapes in sharedSky.ts, and
 *   nothing that says what its stars were for.
 * - The part of the link with the parcel in it comes after a “#”, which a
 *   browser never sends to a website. It isn't locked: whoever has the message
 *   can read it, and the app says so.
 * - Each friendship has its own id, so two friends comparing messages learn
 *   nothing about each other. One made with friend codes (friendCode.ts) has
 *   both codes in its id, and a code says nothing but which app it belongs to.
 * - Achievements go as ids the friend's app looks up (achievements.ts), and a
 *   like sends the same ids back. Likes show who, and never a total, and
 *   nobody is told what hasn't been liked.
 * - Nothing is counted, and no star or dubbloon comes from sending a note.
 *   Being kind isn't a job, and nobody is told who hasn't written back.
 * - A present is paid for in full by whoever sends it, so presents never make
 *   more treasure than Bob brought home.
 */
import { achievementOf, myAchievements } from "./achievements"
import { owns, purse, stock, wareOf } from "./doubloons"
import { caredDays } from "./care"
import { isCode, pairId } from "./friendCode"
import { ASK_KINDS, NOTE_KINDS, PAIR_VOYAGES } from "./friendLines"
import { isOttosName, sharedShape } from "./sharedSky"
import { MAX_SKY_NAME } from "./sky"
import type { LocalDay, Voyage } from "./voyage"
import { unwrapData, wrapData } from "./wrap"

export const MAX_TEXT = 500
export const MAX_NAME = 30
export const MAX_BUDDIES = 50

/** Achievements shown or liked at once. It keeps the link short enough to send anywhere. */
export const MAX_SHOWN = 12

/** Different days of looking after yourself. */
export const TOGETHER_DAYS = [5, 10, 20] as const

interface Base {
  /** This parcel's own id, so it opens once. */
  i: string
  /** The friendship it belongs to. Both friends hold the same id. */
  p: string
  /** What the sender calls themselves. */
  n: string
}
interface Together {
  /** The shared voyage's id. */
  t: string
  /** Where to: the place in PAIR_VOYAGES. */
  w: number
  d: number
}
/** One thing sent from a friend to a friend. The short names keep the link short. */
export type Parcel = Base &
  (
    | { k: "hello" }
    | { k: "note"; h: string; x: string }
    | { k: "ask"; h: string; x?: string }
    | { k: "gift"; w: string; x?: string }
    /** A constellation: its name for this friend, and one of SHARED_SHAPES. */
    | { k: "sky"; c: string; s: string; x?: string }
    /** Achievements, by their ids in achievements.ts. */
    | { k: "proud"; a: string[]; x?: string }
    /** The ones the sender likes, out of what they were shown. */
    | { k: "like"; a: string[] }
    /** Will you come? */
    | ({ k: "sail" } & Together)
    /** I'm coming. */
    | ({ k: "aboard" } & Together)
    /** I've done my days. */
    | ({ k: "home" } & Together)
  )
export type ParcelKind = Parcel["k"]

export interface Buddy {
  id: string
  name: string
  day: LocalDay
}

export interface Sent {
  day: LocalDay
  /** Counts up through everything sent and received, so a day's letters stay in order. */
  s: number
  parcel: Parcel
  /** What a present cost, so a later price change never alters a purse. */
  paid?: number
}
export interface Had {
  day: LocalDay
  s: number
  parcel: Parcel
  /** A present the player already had, changed for its dubbloons. */
  worth?: number
}

export interface TogetherSail extends Together {
  /** The friendship. */
  p: string
  /** The day the player set out. Missing while they haven't answered. */
  day?: LocalDay
  theirs?: "aboard" | "done"
  /** The player has done their days, and wrapped the word for their friend. */
  told?: boolean
  /** The day both were done. */
  home?: LocalDay
}

export interface FriendBook {
  me?: string
  /** The player's own friend code. It stays the same for good. */
  code?: string
  buddies?: Buddy[]
  out?: Sent[]
  in?: Had[]
  sails?: TogetherSail[]
}

export type FriendChange =
  | { do: "me"; name: string }
  /** Take a friend code. Only the first one is kept. */
  | { do: "code"; code: string }
  | { do: "add"; id: string; name: string }
  /** Add somebody by their friend code. The player needs one of their own first. */
  | { do: "addCode"; code: string; name: string }
  | { do: "rename"; id: string; name: string }
  | { do: "drop"; id: string }
  | { do: "send"; parcel: Parcel }
  /** `add` when the sender isn't a buddy yet and the player wants them to be. */
  | { do: "open"; parcel: Parcel; add?: true }
  /** Throw away the words of something sent or received, or a constellation. */
  | { do: "forget"; i: string }
  | { do: "leave"; t: string }

const bookOf = (v: Voyage): FriendBook => v.friends ?? {}

// ── Tidying what people write, and what arrives ────────────────────────

/** Drops control characters and the ones that turn text backwards. Emoji and every alphabet stay. */
const clean = (s: string, max: number, lines = false) =>
  [...s.replace(/\r\n?/g, "\n").replace(lines ? /[^\P{Cc}\n]|[\u202A-\u202E\u2066-\u2069]/gu : /\p{Cc}|[\u202A-\u202E\u2066-\u2069]/gu, " ").trim()].slice(0, max).join("").trim()
export const cleanName = (s: string) => clean(s, MAX_NAME)
export const cleanSkyName = (s: string) => clean(s, MAX_SKY_NAME)
export const cleanText = (s: string) => clean(s, MAX_TEXT, true)

const ID = /^[a-z0-9]{8,24}$/
const str = (x: unknown): x is string => typeof x === "string"
/** Each one once, and only those this version knows. */
const readyShown = (x: unknown): string[] => (Array.isArray(x) ? [...new Set(x.slice(0, MAX_SHOWN).filter(str))].filter((a) => achievementOf(a)) : [])

/** A parcel with only the parts it should have, or null. Anything might be in a link, so nothing is taken on trust. */
export function readyParcel(x: unknown): Parcel | null {
  if (!x || typeof x !== "object") return null
  const o = x as Record<string, unknown>
  if (![o.i, o.p, o.n].every(str) || !ID.test(o.i as string) || !ID.test(o.p as string)) return null
  const base = { i: o.i as string, p: o.p as string, n: cleanName(o.n as string) }
  if (!base.n) return null
  const words = str(o.x) ? cleanText(o.x) : ""
  const maybe = words ? { x: words } : {}
  switch (o.k) {
    case "hello":
      return { ...base, k: "hello" }
    case "note":
      return words && NOTE_KINDS.some((n) => n.id === o.h) ? { ...base, k: "note", h: o.h as string, x: words } : null
    case "ask":
      return ASK_KINDS.some((a) => a.id === o.h) ? { ...base, k: "ask", h: o.h as string, ...maybe } : null
    case "gift":
      return str(o.w) && wareOf(o.w) ? { ...base, k: "gift", w: o.w, ...maybe } : null
    case "sky": {
      const c = str(o.c) ? cleanSkyName(o.c) : ""
      return c && str(o.s) && sharedShape(o.s) ? { ...base, k: "sky", c, s: o.s, ...maybe } : null
    }
    case "proud": {
      const a = readyShown(o.a)
      return a.length ? { ...base, k: "proud", a, ...maybe } : null
    }
    case "like": {
      const a = readyShown(o.a)
      return a.length ? { ...base, k: "like", a } : null
    }
    case "sail":
    case "aboard":
    case "home":
      return str(o.t) && ID.test(o.t) && Number.isInteger(o.w) && !!PAIR_VOYAGES[o.w as number] && (TOGETHER_DAYS as readonly unknown[]).includes(o.d)
        ? { ...base, k: o.k, t: o.t, w: o.w as number, d: o.d as number }
        : null
    default:
      return null
  }
}

// ── The link ───────────────────────────────────────────────────────────

const ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789"
/** For parcels, friendships and shared voyages. */
export const newId = (random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string => [...random(12)].map((n) => ALPHABET[n % ALPHABET.length]).join("")

const MARK = "RVN"

export const wrapParcel = (parcel: Parcel): string => wrapData(MARK, parcel)

export type Unwrapped = { is: "parcel"; parcel: Parcel } | { is: "none" } | { is: "broken" } | { is: "newer" }

/** Finds a parcel in whatever was pasted, a whole message included. */
export function unwrapParcel(text: string): Unwrapped {
  const found = unwrapData(MARK, text)
  if (found.is !== "data") return found
  const parcel = readyParcel(found.data)
  // The words arrived whole, so what can't be read is something this version hasn't met.
  return parcel ? { is: "parcel", parcel } : { is: "newer" }
}

export const parcelLink = (parcel: Parcel, app: string): string => `${app.replace(/[?#].*$/, "")}#${wrapParcel(parcel)}`

/** What the player sends. The words of a note stay inside, so opening it is still a surprise. An ask is plain, so it can be read at a glance. */
export function parcelMessage(parcel: Parcel, app: string): string {
  const link = parcelLink(parcel, app)
  const again = "If you already have The Raven and the link opens somewhere else, copy this whole message and paste it on your Friends page."
  const { n } = parcel
  switch (parcel.k) {
    case "hello":
      return `It’s ${n}. I use The Raven, a free app for looking after yourself, and I’d like us to be buddies in it. We could send each other notes and small presents. There’s no account to make, and it’s for over-18s. This opens it:\n${link}\n\n${again}`
    case "note":
      return `${n} has written you a note. It’s in The Raven:\n${link}\n\n${again}`
    case "ask":
      return `${n} ${ASK_KINDS.find((a) => a.id === parcel.h)!.told} You can answer however you like, or from The Raven:\n${link}\n\n${again}`
    case "gift":
      return `${n} has sent you a present for your cabin in The Raven:\n${link}\n\n${again}`
    case "sky":
      return `${n} has shown you one of the constellations in their sky. It’s in The Raven:\n${link}\n\n${again}`
    case "proud":
      return `${n} has something to show you in The Raven:\n${link}\n\n${again}`
    case "like":
      return `${n} liked what you showed them in The Raven:\n${link}\n\n${again}`
    case "sail":
      return `${n} would like you to come on a voyage in The Raven. You each look after yourselves on ${parcel.d} different days, and there’s a prize in two halves:\n${link}\n\n${again}`
    case "aboard":
      return `${n} is coming on the voyage. Open this in The Raven:\n${link}\n\n${again}`
    case "home":
      return `${n} has finished their half of the voyage. Open this in The Raven:\n${link}\n\n${again}`
  }
}

// ── What is in the book ────────────────────────────────────────────────

export const myName = (v: Voyage): string => bookOf(v).me ?? ""
export const myCode = (v: Voyage): string => bookOf(v).code ?? ""
export const buddies = (v: Voyage): readonly Buddy[] => bookOf(v).buddies ?? []
export const buddyOf = (v: Voyage, id: string): Buddy | undefined => buddies(v).find((b) => b.id === id)
/** The player's own name for a friend, or the one on the parcel if they have since gone. */
export const senderName = (v: Voyage, parcel: Parcel): string => buddyOf(v, parcel.p)?.name ?? parcel.n

export const parcelIs = (v: Voyage, parcel: Parcel): "new" | "mine" | "opened" =>
  bookOf(v).out?.some((s) => s.parcel.i === parcel.i) ? "mine" : bookOf(v).in?.some((s) => s.parcel.i === parcel.i) ? "opened" : "new"

export interface Letter {
  day: LocalDay
  s: number
  mine: boolean
  parcel: Parcel
}
/** Everything between the player and a friend, newest first. */
export function lettersWith(v: Voyage, id: string): Letter[] {
  const from = (list: readonly (Sent | Had)[] | undefined, mine: boolean) => (list ?? []).filter((x) => x.parcel.p === id).map(({ day, s, parcel }) => ({ day, s, mine, parcel }))
  return [...from(bookOf(v).out, true), ...from(bookOf(v).in, false)].sort((a, b) => b.s - a.s)
}

/** The friend has sent something, so the player knows their app has the friendship too. */
export const heardFrom = (v: Voyage, id: string): boolean => !!bookOf(v).in?.some((s) => s.parcel.p === id)

export type Note = Had & { parcel: Extract<Parcel, { k: "note" }> }
/** Every note friends have written, newest first. */
export const notesHad = (v: Voyage): Note[] => (bookOf(v).in ?? []).filter((s): s is Note => s.parcel.k === "note").reverse()

export type ShownSky = Had & { parcel: Extract<Parcel, { k: "sky" }> }
/** Constellations friends have shown the player, newest first. */
export const skiesHad = (v: Voyage): ShownSky[] => (bookOf(v).in ?? []).filter((s): s is ShownSky => s.parcel.k === "sky" && !!sharedShape(s.parcel.s)).reverse()

export type Shown = Had & { parcel: Extract<Parcel, { k: "proud" }> }
/** Achievements friends have shown the player, newest first. */
export const shownHad = (v: Voyage): Shown[] => (bookOf(v).in ?? []).filter((s): s is Shown => s.parcel.k === "proud").reverse()

const idsIn = (list: readonly (Sent | Had)[] | undefined, friend: string, k: "proud" | "like"): Set<string> =>
  new Set((list ?? []).flatMap(({ parcel }) => (parcel.p === friend && parcel.k === k ? parcel.a : [])))
/** What the player has shown a friend, and which of the friend's they have liked. */
export const shownTo = (v: Voyage, friend: string): Set<string> => idsIn(bookOf(v).out, friend, "proud")
export const likedOf = (v: Voyage, friend: string): Set<string> => idsIn(bookOf(v).out, friend, "like")

/** The player's own achievements that friends have liked, and who. The latest first. */
export function likesHad(v: Voyage): { id: string; by: string[] }[] {
  const found = new Map<string, string[]>()
  for (const { parcel } of [...(bookOf(v).in ?? [])].reverse()) {
    if (parcel.k !== "like") continue
    const name = senderName(v, parcel)
    for (const id of parcel.a) {
      const by = found.get(id) ?? []
      if (!by.includes(name)) found.set(id, [...by, name])
    }
  }
  return [...found].map(([id, by]) => ({ id, by }))
}

/** Dubbloons spent on presents, and had for presents the player already owned. */
export const presentsPaid = (v: Voyage): number => (bookOf(v).out ?? []).reduce((n, s) => n + (s.paid ?? 0), 0)
export const presentsWorth = (v: Voyage): number => (bookOf(v).in ?? []).reduce((n, s) => n + (s.worth ?? 0), 0)

/** Presents that are in the cabin: what, and who from. */
export const presents = (v: Voyage): { id: string; from: string }[] =>
  (bookOf(v).in ?? []).flatMap((s) => (s.parcel.k === "gift" && s.worth === undefined ? [{ id: s.parcel.w, from: senderName(v, s.parcel) }] : []))

// ── Voyages together ───────────────────────────────────────────────────

export const sails = (v: Voyage): readonly TogetherSail[] => bookOf(v).sails ?? []
/** Days the player looked after themselves since setting out, however small the thing was. */
export const sailDays = (v: Voyage, s: TogetherSail): number => (s.day ? Math.min(s.d, caredDays(v).filter((d) => d >= s.day! && d <= v.day).length) : 0)
export const myHalfDone = (v: Voyage, s: TogetherSail): boolean => !!s.day && (!!s.told || sailDays(v, s) >= s.d)
/** The ones that aren't home yet. The player asks for one at a time, but two friends can ask each other on the same day. */
export const sailsWith = (v: Voyage, id: string): TogetherSail[] => sails(v).filter((s) => s.p === id && !s.home)

/** Every prize that came home, with who it was brought home with. */
export function pairPrizes(v: Voyage): { w: number; with: string[] }[] {
  const found = new Map<number, string[]>()
  for (const s of sails(v)) {
    if (!s.home || !PAIR_VOYAGES[s.w]) continue
    const name = buddyOf(v, s.p)?.name ?? "a friend"
    const names = found.get(s.w) ?? []
    found.set(s.w, names.includes(name) ? names : [...names, name])
  }
  return [...found].map(([w, names]) => ({ w, with: names }))
}

// ── Changes ────────────────────────────────────────────────────────────

const nextCount = (b: FriendBook): number => [...(b.out ?? []), ...(b.in ?? [])].reduce((n, x) => Math.max(n, x.s), 0) + 1

const bringHome = (s: TogetherSail, day: LocalDay): TogetherSail => (s.told && s.theirs === "done" && !s.home ? { ...s, home: day } : s)

export function changeFriends(v: Voyage, c: FriendChange): Voyage {
  const b = bookOf(v)
  const set = (patch: Partial<FriendBook>): Voyage => ({ ...v, friends: { ...b, ...patch } })
  switch (c.do) {
    case "me": {
      const me = cleanName(c.name)
      return me && me !== b.me ? set({ me }) : v
    }
    case "code":
      return isCode(c.code) && !b.code ? set({ code: c.code }) : v
    case "addCode":
      return b.code && isCode(c.code) && c.code !== b.code ? changeFriends(v, { do: "add", id: pairId(b.code, c.code), name: c.name }) : v
    case "add": {
      const name = cleanName(c.name)
      if (!name || !ID.test(c.id) || buddyOf(v, c.id) || buddies(v).length >= MAX_BUDDIES) return v
      return set({ buddies: [...buddies(v), { id: c.id, name, day: v.day }] })
    }
    case "rename": {
      const name = cleanName(c.name)
      const buddy = buddyOf(v, c.id)
      return name && buddy && buddy.name !== name ? set({ buddies: buddies(v).map((x) => (x === buddy ? { ...x, name } : x)) }) : v
    }
    case "drop": {
      if (!buddyOf(v, c.id)) return v
      // Their words go. Presents, prizes and what was paid stay, so nothing leaves the cabin or the chest.
      const keep = <T extends Sent | Had>(list: T[] | undefined): T[] => (list ?? []).filter((s) => s.parcel.p !== c.id || s.parcel.k === "gift").map((s) => (s.parcel.p === c.id ? wordless(s) : s))
      return set({ buddies: buddies(v).filter((x) => x.id !== c.id), out: keep(b.out), in: keep(b.in), sails: sails(v).filter((s) => s.p !== c.id || s.home) })
    }
    case "send":
      return send(v, c.parcel)
    case "open":
      return open(v, c.parcel, !!c.add)
    case "forget": {
      const gone = <T extends Sent | Had>(list: T[] | undefined): T[] => (list ?? []).flatMap((s) => (s.parcel.i !== c.i ? [s] : s.parcel.k === "gift" ? [wordless(s)] : []))
      return [...(b.out ?? []), ...(b.in ?? [])].some((s) => s.parcel.i === c.i) ? set({ out: gone(b.out), in: gone(b.in) }) : v
    }
    case "leave":
      return sails(v).some((s) => s.t === c.t && !s.home) ? set({ sails: sails(v).filter((s) => s.t !== c.t) }) : v
  }
}

function wordless<T extends Sent | Had>(s: T): T {
  const { x: _gone, ...parcel } = s.parcel as Parcel & { x?: string }
  return { ...s, parcel }
}

/** Keep what was wrapped, and pay for it if it's a present. Sending it is up to the player. */
function send(v: Voyage, raw: Parcel): Voyage {
  const parcel = readyParcel(raw)
  if (!parcel || !buddyOf(v, parcel.p) || parcelIs(v, parcel) !== "new") return v
  const b = bookOf(v)
  const wrapped = (more: Partial<Sent> = {}, patch: Partial<FriendBook> = {}): Voyage => ({ ...v, friends: { ...b, ...patch, out: [...(b.out ?? []), { day: v.day, s: nextCount(b), parcel, ...more }] } })
  switch (parcel.k) {
    case "gift": {
      const ware = wareOf(parcel.w)!
      return stock(v).some((x) => x.id === ware.id && !x.pair) && ware.price <= purse(v) ? wrapped({ paid: ware.price }) : v
    }
    case "sky":
      return v.sky?.length && !isOttosName(parcel.c) ? wrapped() : v
    case "proud": {
      const mine = new Set(myAchievements(v).map((x) => x.id))
      return parcel.a.every((id) => mine.has(id)) ? wrapped() : v
    }
    case "like": {
      const theirs = idsIn(b.in, parcel.p, "proud")
      return parcel.a.every((id) => theirs.has(id)) ? wrapped() : v
    }
    case "sail": {
      if (sailsWith(v, parcel.p).length || sails(v).some((s) => s.t === parcel.t)) return v
      return wrapped({}, { sails: [...sails(v), { t: parcel.t, p: parcel.p, w: parcel.w, d: parcel.d, day: v.day }] })
    }
    case "aboard":
    case "home": {
      const mine = sails(v).find((s) => s.t === parcel.t && s.p === parcel.p && !s.home)
      if (!mine || (parcel.k === "aboard" ? !!mine.day : !!mine.told || !myHalfDone(v, mine))) return v
      const next = parcel.k === "aboard" ? { ...mine, day: v.day } : bringHome({ ...mine, told: true }, v.day)
      return wrapped({}, { sails: sails(v).map((s) => (s === mine ? next : s)) })
    }
    default:
      return wrapped()
  }
}

function open(v: Voyage, raw: Parcel, add: boolean): Voyage {
  const parcel = readyParcel(raw)
  if (!parcel || parcelIs(v, parcel) !== "new") return v
  const known = buddyOf(v, parcel.p) ? v : add ? changeFriends(v, { do: "add", id: parcel.p, name: parcel.n }) : v
  if (!buddyOf(known, parcel.p)) return v
  const b = bookOf(known)
  const had: Had = { day: v.day, s: nextCount(b), parcel, ...(parcel.k === "gift" && owns(v, parcel.w) && { worth: wareOf(parcel.w)!.price }) }
  const next: Voyage = { ...known, friends: { ...b, in: [...(b.in ?? []), had] } }
  if (parcel.k !== "sail" && parcel.k !== "aboard" && parcel.k !== "home") return next
  const theirs = parcel.k === "home" ? "done" : "aboard"
  const mine = sails(known).find((s) => s.t === parcel.t)
  // Their word can arrive before their invitation, or after the player started again. It is an invitation too.
  if (!mine) return { ...next, friends: { ...next.friends, sails: [...sails(known), { t: parcel.t, p: parcel.p, w: parcel.w, d: parcel.d, theirs }] } }
  if (mine.p !== parcel.p || mine.theirs === "done") return next
  return { ...next, friends: { ...next.friends, sails: sails(known).map((s) => (s === mine ? bringHome({ ...s, theirs }, v.day) : s)) } }
}

// ── A parcel that came in by link ──────────────────────────────────────

const WAITING = "raven.parcel"
let waiting: string | null = null
const watchers = new Set<() => void>()
export const watchParcel = (fn: () => void) => {
  watchers.add(fn)
  return () => void watchers.delete(fn)
}

/** Take a parcel out of the address bar, and keep it until the player is aboard. Kept in this tab only. */
export function catchParcel(): boolean {
  if (typeof location === "undefined" || !/^#RVN\d+\./.test(location.hash)) return false
  waiting = location.hash.slice(1)
  try {
    sessionStorage.setItem(WAITING, waiting)
  } catch {
    // Storage refused: it is remembered until the page closes.
  }
  history.replaceState(history.state, "", location.pathname + location.search)
  watchers.forEach((fn) => fn())
  return true
}

export function waitingParcel(): string | null {
  try {
    return waiting ?? sessionStorage.getItem(WAITING)
  } catch {
    return waiting
  }
}

export function clearParcel(): void {
  waiting = null
  try {
    sessionStorage.removeItem(WAITING)
  } catch {
    // Storage refused: there was nothing to clear.
  }
  watchers.forEach((fn) => fn())
}
