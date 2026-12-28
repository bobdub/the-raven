/**
 * The Raven · meeting the crew a little at a time.
 *
 * bobdub, 28 December 2026: "perhaps we are starting with too much information
 * down the side of the app - perhaps we start off with being greeted by bob and
 * then she introduces you to Otto and he takes care of you and slowly over the
 * next two to four week he introduces you to the rest of the crew and other
 * tasks".
 *
 * Pure rules over `voyage.intro`. The words are in introLines.ts.
 *
 * Rules it keeps:
 * - A voyage without `intro` has everything, so nobody who was here before
 *   loses a thing. It goes away again when Otto has finished.
 * - At most one introduction a day. None is ever late or missed: after time
 *   away the next one is simply next, and they never pile up.
 * - Nothing is locked. Everything can be had at once, on the first day or any
 *   other, and walking up to somebody aboard counts as meeting them.
 * - Care, the saved copy and the helpline box are there from the first minute.
 */
import { changeCare, friendDays } from "./care"
import type { Line } from "./crew"
import { pathOn, shipPage, type Path } from "./paths"
import type { CrewId } from "./talk"
import type { LocalDay, Voyage } from "./voyage"

/** In the order Otto gets to them, and how many days after coming aboard. */
export const INTRO_STEPS = [
  { id: "stars", on: 1, path: "voyage" },
  { id: "bob", on: 2, path: "voyage" },
  { id: "mike", on: 4 },
  { id: "roger", on: 6 },
  { id: "dan", on: 8 },
  { id: "friends", on: 10 },
  { id: "edworthy", on: 12 },
  { id: "robert", on: 14 },
  { id: "storyella", on: 16 },
  { id: "botty", on: 18 },
  { id: "death", on: 20 },
  { id: "voyages", on: 22, path: "voyage" },
  { id: "swarm", on: 24 },
] as const satisfies ReadonlyArray<{ id: string; on: number; /** Belongs to a path, so it waits while that path is off. */ path?: Path }>

export type IntroId = (typeof INTRO_STEPS)[number]["id"]

export interface IntroBook {
  /** The day the player came aboard. */
  from: LocalDay
  /** Who and what Otto has introduced. */
  had: IntroId[]
  /** The last day he introduced something, or was told “Not today”. */
  last?: LocalDay
}

export type IntroChange =
  | { do: "start" }
  | { do: "meet"; id: IntroId }
  | { do: "notToday" }
  /** Everybody and everything, now. */
  | { do: "everything" }

/** Bob and Otto are there from the start. */
const FIRST: readonly CrewId[] = ["bob", "otto"]
/** Introduced in person. Death isn't: he is mentioned, and comes only when invited. */
const IN_PERSON: readonly IntroId[] = ["mike", "roger", "dan", "edworthy", "robert", "storyella", "botty"]

const daysBetween = (a: LocalDay, b: LocalDay) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000)

/** Otto is still showing them round. */
export const introducing = (v: Voyage): boolean => !!v.intro

const left = (v: Voyage) => INTRO_STEPS.filter((s) => !v.intro?.had.includes(s.id) && (!("path" in s) || pathOn(v, s.path)))

/** What Otto would like to introduce today, if anything. */
export function introDue(v: Voyage): IntroId | null {
  if (!v.intro || (v.intro.last && v.intro.last >= v.day)) return null
  const next = left(v)[0]
  return next && daysBetween(v.intro.from, v.day) >= next.on ? next.id : null
}

/** Whether something is part of the app yet. */
export const introduced = (v: Voyage, id: IntroId): boolean => !v.intro || v.intro.had.includes(id)

/** Somebody the player has met, from Otto or by walking up to them. */
export const knows = (v: Voyage, crew: CrewId): boolean => !v.intro || FIRST.includes(crew) || v.intro.had.some((id) => id === crew) || friendDays(v, crew) > 0

const CREW: readonly CrewId[] = ["otto", "mike", "bob", "death", "storyella", "roger", "robert", "edworthy", "dan", "botty"]
const SPEAKS: Record<string, CrewId> = { "Captain Otto": "otto", Otto: "otto", Mike: "mike", Bob: "bob", Death: "death", Storyella: "storyella", Roger: "roger", Robert: "robert", "Robert the Wizard": "robert", "Lord Edworthy": "edworthy", Dan: "dan", Botty: "botty" }

/** True when everybody speaking has been met. */
export const allKnown = (v: Voyage, lines: readonly Line[]): boolean => !v.intro || lines.every((l) => !SPEAKS[l.speaker] || knows(v, SPEAKS[l.speaker]))

/** A page is in the menu once it has been introduced. The first page, Care and You always are. */
export function pageOpen(v: Voyage, page: string): boolean {
  if (!v.intro || page === shipPage(v)) return true
  if (page === "stars") return introduced(v, "stars")
  if (page === "friends") return introduced(v, "friends") || !!v.friends
  if (page === "crew") return CREW.some((c) => !FIRST.includes(c) && knows(v, c))
  return true
}

export function changeIntro(v: Voyage, change: IntroChange): Voyage {
  if (change.do === "start") return v.intro ? v : { ...v, intro: { from: v.day, had: [] } }
  if (!v.intro) return v
  switch (change.do) {
    case "notToday":
      return introDue(v) ? { ...v, intro: { ...v.intro, last: v.day } } : v
    case "everything":
      return done(v)
    case "meet": {
      if (introDue(v) !== change.id) return v
      const met = IN_PERSON.includes(change.id) ? changeCare(v, { do: "talk", crew: change.id as CrewId }) : v
      const next: Voyage = { ...met, intro: { ...v.intro, had: [...v.intro.had, change.id], last: v.day } }
      return left(next).length ? next : done(next)
    }
  }
}

function done(v: Voyage): Voyage {
  const { intro: _over, ...rest } = v
  return rest
}
