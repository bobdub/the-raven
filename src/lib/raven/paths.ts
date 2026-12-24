/**
 * The Raven · the two paths through the app, and the adults-only check.
 *
 * bobdub, 24 December 2026: "the self care and the onboarding are separate
 * issues and a user can choose one or both - they run together but seperately",
 * and "its adults only swarm space is part of it all we can call it my voyage
 * and join the crew".
 *
 * - My voyage: looking after yourself (Today, Care, Stars).
 * - Join the crew: learning to use Swarm Space with friends (RavenJoin.tsx).
 *
 * Rules it keeps:
 * - Neither path waits for, rewards or pushes the other. Nothing here reads a
 *   star, a goal or a check-in, and a lesson earns none.
 * - Switching a path off hides its pages and deletes nothing.
 */
import { isLocked, type Locked } from "./lockbox"
import { isLesson, type LessonId } from "./lessons"
import type { LocalDay, Voyage } from "./voyage"

export type Path = "voyage" | "crew"

export const PATHS: ReadonlyArray<{ path: Path; name: string; about: string }> = [
  { path: "voyage", name: "My voyage", about: "Look after yourself, one small thing at a time." },
  { path: "crew", name: "Join the crew", about: "Learn to use Swarm Space with a friend." },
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
  /** Lessons whose flag is up, in the order they were finished. */
  lessons?: LessonId[]
  box?: BottyBox
}

export type PathChange =
  | { do: "set"; path: Path; on: boolean }
  | { do: "lesson"; id: LessonId }
  | { do: "box"; box: BottyBox | null }

export const pathOn = (v: Pick<Voyage, "paths">, path: Path): boolean => v.paths?.[path] ?? path === "voyage"

export const lessonDone = (v: Pick<Voyage, "paths">, id: LessonId): boolean => !!v.paths?.lessons?.includes(id)

/** The page with the 3D room and its doors: the first one the player's paths have. */
export const shipPage = (v: Pick<Voyage, "paths">): "today" | "join" | "crew" => (pathOn(v, "voyage") ? "today" : pathOn(v, "crew") ? "join" : "crew")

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

/** The path used last, so the app opens there when both are on. */
export function lastPath(): Path {
  try {
    return localStorage.getItem(LAST) === "crew" ? "crew" : "voyage"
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
