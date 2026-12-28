/**
 * The Raven · a copy of a voyage, as a file the player keeps.
 *
 * The save lives only in one browser, and browsers can clear it. A copy holds
 * everything in the save, written pages and Sick Bay notes included, so it is
 * always locked with a phrase (bobdub, 24 December 2026: "Keep backups private
 * and encrypted"). Only the date it was made can be read without the phrase.
 * It is made and opened on the player's device, offline too; nothing is sent.
 *
 * A file can come from anywhere, so its shape is checked before it is opened.
 * Parts this version doesn't know are kept, so a newer copy loses nothing.
 */
import { caredDays } from "./care"
import { isLesson } from "./lessons"
import { isLocked, lock, unlock, type Locked } from "./lockbox"
import { VOYAGE_VERSION, localDay, type Voyage } from "./voyage"
import { isActivity } from "./wallet"

const APP = "the-raven"
const FORMAT = 1
/** Far bigger than years of daily use. */
export const MAX_COPY_BYTES = 20_000_000

interface CopyFile {
  app: typeof APP
  format: number
  /** When it was made, as an ISO date and time. */
  saved: string
  locked: Locked
}

export interface Copy {
  saved: Date
  voyage: Voyage
}

export type Opened =
  | { is: "copy"; copy: Copy }
  | { is: "locked" }
  | { is: "wrong-phrase" }
  | { is: "not-a-copy" }
  | { is: "newer" }

export const copyName = (now: Date): string => {
  const p = (n: number) => String(n).padStart(2, "0")
  return `my-voyage-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}.json`
}

export async function makeCopy(voyage: Voyage, now: Date, phrase: string): Promise<string> {
  const file: CopyFile = { app: APP, format: FORMAT, saved: now.toISOString(), locked: await lock(JSON.stringify(voyage), phrase) }
  return JSON.stringify(file)
}

type Obj = Record<string, unknown>
const obj = (x: unknown): x is Obj => !!x && typeof x === "object" && !Array.isArray(x)
const str = (x: unknown): x is string => typeof x === "string"
const day = (x: unknown) => str(x) && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(`${x}T12:00:00Z`))
const maybe = (x: unknown, ok: (x: unknown) => boolean) => x === undefined || ok(x)
const list = (ok: (x: unknown) => boolean) => (x: unknown) => Array.isArray(x) && x.every(ok)
/** An object whose named parts are all right. Parts not named are let through. */
const shape = (parts: Record<string, (x: unknown) => boolean>) => (x: unknown) => obj(x) && Object.entries(parts).every(([k, ok]) => ok(x[k]))
const opt = (ok: (x: unknown) => boolean) => (x: unknown) => maybe(x, ok)
const colour = (x: unknown) => x === "green" || x === "silver" || x === "gold"
const rank = opt((x) => x === 1 || x === 2 || x === 3)
const route = (x: unknown) => x === undefined || x === null || x === "smaller" || x === "alt" || x === "stretch"
const course = (x: unknown) => x === "tavern" || x === "flower"
const bool = (x: unknown) => typeof x === "boolean"
const num = (x: unknown) => typeof x === "number" && Number.isFinite(x)
const count0 = (x: unknown) => Number.isSafeInteger(x) && (x as number) >= 0

const price = (x: unknown) => num(x) && (x as number) >= 0
/** Loose, so a kind of parcel from a newer version is kept. */
const parcel = shape({ i: str, p: str, n: str, k: str, x: opt(str), a: opt(list(str)) })
const letter = { day, s: num, parcel }

const said = shape({ speaker: str, text: str })

const goal = shape({ id: str, label: opt(str), route, rank, star: opt(colour), steps: opt(list(str)), every: opt((x) => x === "week"), on: opt(list((x) => Number.isInteger(x) && (x as number) >= 0 && (x as number) <= 6)), once: opt(bool), when: opt((x) => x === "morning" || x === "afternoon" || x === "evening"), after: opt(str) })

const voyageShape = shape({
  version: (x) => x === VOYAGE_VERSION,
  day,
  mainGoal: str,
  goals: list(goal),
  aside: opt(list(shape({ goal, day, why: (x) => x === "rest" || x === "done" }))),
  back: opt(day),
  pace: opt(shape({ from: day, said: opt(list(shape({ day, yes: bool }))) })),
  past: opt((x) => obj(x) && Object.values(x).every(str)),
  completed: list(shape({ occurrence: str, goal: str, day, route, rank })),
  steps: list(str),
  stars: list(shape({ source: str, colour, occurrence: (x) => x === null || str(x), rank })),
  course: (x) => x === null || course(x),
  setOffDay: opt(day),
  laterCourse: opt(course),
  chestOpen: opt(bool),
  lastPage: opt(day),
  gentle: opt(list(shape({ from: day, to: opt(day) }))),
  sky: opt(list(shape({ until: str, day, name: opt(str), legend: opt(str), light: opt(shape({ to: str, day, line: str })) }))),
  lanterns: opt(list(shape({ id: str, from: str, line: str, day }))),
  company: opt(shape({ signal: opt(shape({ day })), log: list(shape({ id: str, who: str, day })), stars: list(shape({ id: str, name: str, line: str, day })), sent: list(shape({ to: str, day })), blocked: list(str) })),
  care: opt(
    shape({
      moods: opt(list(shape({ id: str, day, mood: (x) => num(x) && [1, 2, 3, 4, 5].includes(x as number) }))),
      reflections: opt(list(shape({ id: str, day, prompt: str, text: str }))),
      breathed: opt(list(day)),
      days: opt(list(day)),
      friends: opt((x) => obj(x) && Object.values(x).every(shape({ days: num, last: day }))),
      trips: opt(list(shape({ day, back: num }))),
      ember: opt(shape({ days: count0, last: day, did: list(str), counts: (x) => obj(x) && Object.values(x).every(count0), grown: opt(list(shape({ day, nature: opt(str) }))) })),
    }),
  ),
  sickBay: opt(
    shape({
      entries: list((x) => shape({ id: str, date: day, time: str })(x) && ((x as Obj).kind === "reading" ? shape({ what: str, value: str, unit: str })(x) : (x as Obj).kind === "note" && shape({ text: str, bother: opt(num) })(x))),
      reminders: list(shape({ id: str, text: str, date: day, time: str, repeat: (x) => x === "once" || x === "day" || x === "week", seen: opt(str), who: opt(str) })),
      people: opt(list(shape({ id: str, name: str, role: str, phone: str, note: str }))),
    }),
  ),
  doubloons: opt(
    shape({
      bought: opt(list(shape({ id: str, paid: (x) => num(x) && (x as number) >= 0, day }))),
      crew: opt((x) => obj(x) && Object.values(x).every((n) => num(n) && (n as number) >= 0)),
      away: opt(list(str)),
      boat: opt((x) => Number.isSafeInteger(x) && (x as number) >= 0),
      sent: opt(list(shape({ code: str, day }))),
      opened: opt(list(shape({ code: str, day }))),
    }),
  ),
  sailings: opt(
    list(shape({ voyage: str, level: (x) => Number.isSafeInteger(x) && (x as number) >= 1, day, from: (x) => Number.isSafeInteger(x) && (x as number) >= 0, plan: opt(shape({ snag: str, move: str })), home: opt(day), resting: opt(bool), kept: opt(list(shape({ day, bigger: bool }))) })),
  ),
  friends: opt(
    shape({
      me: opt(str),
      code: opt(str),
      buddies: opt(list(shape({ id: str, name: str, day }))),
      out: opt(list(shape({ ...letter, paid: opt(price) }))),
      in: opt(list(shape({ ...letter, worth: opt(price) }))),
      sails: opt(list(shape({ t: str, p: str, w: (x) => Number.isSafeInteger(x) && (x as number) >= 0, d: (x) => Number.isSafeInteger(x) && (x as number) > 0, day: opt(day), theirs: opt((x) => x === "aboard" || x === "done"), told: opt(bool), home: opt(day) }))),
    }),
  ),
  intro: opt(shape({ from: day, had: list(str), last: opt(day) })),
  episodes: opt(shape({ stubs: opt(list(str)) })),
  stories: opt(list(shape({ id: str, day, title: str, about: opt(str), guests: opt(list(str)), scenes: list(shape({ place: str, lines: list(said), choices: opt(list(shape({ label: str, line: said }))) })) }))),
  paths: opt(shape({ voyage: opt(bool), crew: opt(bool), wallet: opt(bool), purse: opt(shape({ address: str, done: list(str), cards: opt(list(str)), lost: opt(bool), token: opt(shape({ name: str, symbol: str })), things: opt(list(str)), tavern: opt(obj) })), lessons: opt(list(str)), box: opt(shape({ day, locked: isLocked })), visit: opt(shape({ practised: opt(bool), went: opt(str) })), community: opt(list(str)), helper: opt(shape({ done: opt(list(str)), up: opt(list(str)) })) })),
})

const parse = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/** Read a file's words. Nothing is replaced until the player says so. */
export async function openCopy(text: string, phrase?: string): Promise<Opened> {
  const file = parse(text)
  if (!obj(file) || file.app !== APP || !num(file.format) || !str(file.saved) || Number.isNaN(Date.parse(file.saved))) return { is: "not-a-copy" }
  if ((file.format as number) > FORMAT) return { is: "newer" }
  if (!isLocked(file.locked)) return { is: "not-a-copy" }
  if (!phrase) return { is: "locked" }
  const words = await unlock(file.locked, phrase)
  if (words === null) return { is: "wrong-phrase" }
  const inside = parse(words)
  if (obj(inside) && num(inside.version) && (inside.version as number) > VOYAGE_VERSION) return { is: "newer" }
  if (!voyageShape(inside)) return { is: "not-a-copy" }
  const voyage = inside as unknown as Voyage
  // A copy from a clock that ran ahead would hold the voyage in the future, where a day never turns.
  const today = localDay(new Date())
  return { is: "copy", copy: { saved: new Date(file.saved), voyage: voyage.day > today ? { ...voyage, day: today } : voyage } }
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** What is in a voyage, in a few words. Private pages and health notes are mentioned, never shown. */
export function contents(v: Voyage): string {
  const parts = [count(v.stars.length, "star")]
  if (v.sky?.length) parts.push(count(v.sky.length, "constellation"))
  if (v.care?.reflections?.length) parts.push(count(v.care.reflections.length, "written page"))
  if (v.sickBay?.entries.length) parts.push(count(v.sickBay.entries.length, "Sick Bay note"))
  if (v.sickBay?.people?.length) parts.push(count(v.sickBay.people.length, "person in the Sick Bay", "people in the Sick Bay"))
  const prizes = v.sailings?.filter((s) => s.home).length
  if (prizes) parts.push(count(prizes, "voyage prize"))
  if (v.friends?.buddies?.length) parts.push(count(v.friends.buddies.length, "buddy", "buddies"))
  const stubs = v.episodes?.stubs?.length
  if (stubs) parts.push(count(stubs, "ticket stub"))
  if (v.stories?.length) parts.push(count(v.stories.length, "story you’re writing", "stories you’re writing"))
  const flags = v.paths?.lessons?.filter(isLesson).length
  if (flags) parts.push(count(flags, "signal flag"))
  const trophies = v.paths?.purse?.done.filter(isActivity).length
  if (trophies) parts.push(count(trophies, "wallet trophy", "wallet trophies"))
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`
}

const readDate = (key: string): Date | null => {
  try {
    const t = Date.parse(localStorage.getItem(key) ?? "")
    return Number.isNaN(t) ? null : new Date(t)
  } catch {
    return null
  }
}
const writeDate = (key: string, d: Date): void => {
  try {
    localStorage.setItem(key, d.toISOString())
  } catch {
    // Storage refused: the copy is still saved.
  }
}

const LAST = "raven.copied"

/** The day the last copy was made in this browser, for the player to see and for `copyDue`. */
export const lastCopied = (): Date | null => readDate(LAST)
export const noteCopied = (now: Date): void => writeDate(LAST, now)

const LATER = "raven.copyLater"

/** The day someone said “Not now”, or opened a copy, which means they have one. */
export const lastPutOff = (): Date | null => readDate(LATER)
export const putOffCopy = (now: Date): void => writeDate(LATER, now)

/** Days from the first star before a copy is suggested, and the different days there must be something from. */
export const COPY_AFTER = 7
export const COPY_AFTER_USED = 3
/** Days between suggestions, whether the last one was taken or put off. */
export const COPY_AGAIN = 90

const daysFrom = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000)

/** Whether to suggest saving a copy: after the first week, and then at most once in three months. */
export function copyDue(v: Voyage, copied: Date | null = lastCopied(), later: Date | null = lastPutOff()): boolean {
  const days = caredDays(v)
  if (!v.stars.length || days.length < COPY_AFTER_USED || daysFrom(days[0], v.day) < COPY_AFTER) return false
  // A copy or a “Not now” from before this voyage began was about another one.
  return ![copied, later].some((d) => d && localDay(d) >= days[0] && daysFrom(localDay(d), v.day) < COPY_AGAIN)
}
