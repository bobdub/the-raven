/**
 * The Raven · the paths through the app, and the adults-only check.
 *
 * bobdub, 24 December 2026: "the self care and the onboarding are separate
 * issues and a user can choose one or both - they run together but seperately",
 * and "its adults only swarm space is part of it all we can call it my voyage
 * and join the crew".
 *
 * - My voyage: looking after yourself (Today, Care, Stars).
 * - Join the crew: learning to use Swarm Space with friends (RavenJoin.tsx).
 * - Dude, Where's My Wallet?: learning about money with a practice wallet (RavenWallet.tsx).
 *
 * Rules it keeps:
 * - No path waits for, rewards or pushes another. Nothing here reads a
 *   star, a goal or a check-in, and a lesson earns none.
 * - Switching a path off hides its pages and deletes nothing.
 */
import { isLocked, type Locked } from "./lockbox"
import { isLesson, type LessonId } from "./lessons"
import { isCommunityStep, type CommunityId } from "./community"
import type { LocalDay, Voyage } from "./voyage"
import { isWent, type Went } from "./visitLines"
import { changeHelpers, type HelperBook, type HelperChange } from "./helpers"
import { changeWallet, type WalletBook, type WalletChange } from "./wallet"

export type Path = "voyage" | "crew" | "wallet"

export const PATHS: ReadonlyArray<{ path: Path; name: string; about: string }> = [
  { path: "voyage", name: "My voyage", about: "Look after yourself, one small thing at a time." },
  { path: "crew", name: "Join the crew", about: "Learn to use Swarm Space with a friend." },
  { path: "wallet", name: "Dude, Where’s My Wallet?", about: "Learn about money by handling a wallet." },
]

/** Botty's box: a practice note, locked with a practice phrase. */
export interface BottyBox {
  day: LocalDay
  locked: Locked
}

export interface PathBook {
  /** My voyage. Missing means on, so everyone who was here before the paths keeps everything. */
  voyage?: boolean
  /** Join the crew. Missing means off. */
  crew?: boolean
  /** Dude, Where's My Wallet?. Missing means off. */
  wallet?: boolean
  /** Lessons whose flag is up, in the order they were finished. */
  lessons?: LessonId[]
  box?: BottyBox
  /** The practice visit has been done, and how the first real one went. Neither unlocks anything. */
  visit?: { practised?: true; went?: Went }
  /** Steps ticked in the guide to the Swarm community. They only keep somebody's place. */
  community?: CommunityId[]
  /** Helping somebody new: the practices done, and the patches being worn. */
  helper?: HelperBook
  /** The practice wallet, its gems and its trophies. */
  purse?: WalletBook
}

export type PathChange =
  | { do: "set"; path: Path; on: boolean }
  | { do: "lesson"; id: LessonId }
  | { do: "box"; box: BottyBox | null }
  | { do: "practised" }
  | { do: "went"; went: Went }
  | { do: "community"; id: CommunityId; on: boolean }
  | { do: "helper"; change: HelperChange }
  | { do: "wallet"; change: WalletChange }

export const pathOn = (v: Pick<Voyage, "paths">, path: Path): boolean => v.paths?.[path] ?? path === "voyage"

export const lessonDone = (v: Pick<Voyage, "paths">, id: LessonId): boolean => !!v.paths?.lessons?.includes(id)

/** The page with the 3D room and its doors: the first one the player's paths have. */
export const shipPage = (v: Pick<Voyage, "paths">): "today" | "join" | "wallet" | "crew" =>
  pathOn(v, "voyage") ? "today" : pathOn(v, "crew") ? "join" : pathOn(v, "wallet") ? "wallet" : "crew"

export function changePaths(v: Voyage, c: PathChange): Voyage {
  const book = v.paths ?? {}
  switch (c.do) {
    case "set":
      return pathOn(v, c.path) === c.on ? v : { ...v, paths: { ...book, [c.path]: c.on } }
    case "lesson":
      return !isLesson(c.id) || lessonDone(v, c.id) ? v : { ...v, paths: { ...book, lessons: [...(book.lessons ?? []), c.id] } }
    case "box": {
      if (c.box) return isLocked(c.box.locked) ? { ...v, paths: { ...book, box: c.box } } : v
      if (!book.box) return v
      const { box: _gone, ...rest } = book
      return { ...v, paths: rest }
    }
    case "practised":
      return book.visit?.practised ? v : { ...v, paths: { ...book, visit: { ...book.visit, practised: true } } }
    case "went":
      return !isWent(c.went) || book.visit?.went === c.went ? v : { ...v, paths: { ...book, visit: { ...book.visit, went: c.went } } }
    case "community": {
      const had = book.community ?? []
      if (!isCommunityStep(c.id) || had.includes(c.id) === c.on) return v
      return { ...v, paths: { ...book, community: c.on ? [...had, c.id] : had.filter((id) => id !== c.id) } }
    }
    case "helper": {
      const helper = changeHelpers(book.helper, c.change)
      return helper === book.helper ? v : { ...v, paths: { ...book, helper } }
    }
    case "wallet": {
      const purse = changeWallet(book.purse, c.change)
      if (purse === book.purse) return v
      const { purse: _old, ...rest } = book
      return { ...v, paths: purse ? { ...rest, purse } : rest }
    }
  }
}

// ── Kept in this browser, not in the save ──────────────────────────────

const ADULT = "raven.adult"
const LAST = "raven.path"
let adult = false

/** Someone has said on this device that they are 18 or over. No date of birth is asked for or kept. */
export function isAdult(): boolean {
  try {
    return adult || localStorage.getItem(ADULT) === "yes"
  } catch {
    return adult
  }
}

export function confirmAdult(): void {
  adult = true
  try {
    localStorage.setItem(ADULT, "yes")
  } catch {
    // Storage refused: it is asked again next time.
  }
}

/** Test helper. */
export function resetAdult(): void {
  adult = false
}

/** The path used last, so the app opens there when more than one is on. */
export function lastPath(): Path {
  try {
    const last = localStorage.getItem(LAST)
    return last === "crew" || last === "wallet" ? last : "voyage"
  } catch {
    return "voyage"
  }
}

export function rememberPath(path: Path): void {
  try {
    localStorage.setItem(LAST, path)
  } catch {
    // Storage refused: it opens on My voyage.
  }
}
