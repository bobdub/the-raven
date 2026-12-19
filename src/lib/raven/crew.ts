/**
 * The Raven · crew dialogue, printable labels and scene cues (Voyage 1, task 2).
 *
 * Content only: who gives each quest, what they say, what changes aboard the
 * ship and which visual cue the cabin (task 4) and ship log (task 5) show.
 * Dialogue and motion can each be switched off by the player; every cue still
 * carries a plain-text description so nothing depends on either.
 */
import { MILESTONE_SIZE, PRACTICE_REWARD_LABEL, progress } from "./rewards"
import {
  DEFAULT_GOALS,
  isComplete,
  labelFor,
  type Course,
  type GoalId,
  type Route,
  type Voyage,
} from "./voyage"

export interface Line {
  speaker: string
  text: string
}

/** Player preferences for presentation. Both default to on. */
export interface CrewPrefs {
  dialogue: boolean
  motion: boolean
}

export const DEFAULT_PREFS: CrewPrefs = { dialogue: true, motion: true }

/** Something the cabin or log can show. `id` is stable for renderers; `text` is the accessible description. */
export type CueId =
  | "bunkLight"
  | "slipperUnderBunk"
  | "bobSecondTowel"
  | "dampPawPrints"
  | "galleyHatchOpen"
  | "listRolledUp"
  | "slipperOnDesk"
  | "flowerInSlipper"
  | "silverStar"
  | "pawTrailToTavern"
  | "floweringPorthole"

export interface Cue {
  id: CueId
  text: string
  /** True only when motion is on and the cue has an animation. */
  animate: boolean
}

interface CueDef {
  id: CueId
  text: string
  animated: boolean
}

export interface CrewQuest {
  giver: string
  /** Before the tick: the quest as offered. */
  ask: Line[]
  /** After the parent goal completes. */
  done: Line[]
  /** Plain description of what changed aboard. */
  result: string
  cues: CueDef[]
}

export const CREW: Readonly<Record<"bed" | "wash" | "galley" | "work" | "greeting", CrewQuest>> = {
  bed: {
    giver: "Roger and Mike",
    ask: [{ speaker: "Mike", text: "Dude. The floor is right there. It’s pretty much waiting for you." }],
    done: [
      { speaker: "Roger", text: "One member of the crew has successfully left their bunk." },
      { speaker: "Mike", text: "Dude. How far did they get?" },
      { speaker: "Roger", text: "As far as the floor." },
      { speaker: "Captain Otto", text: "Log the distance." },
    ],
    result: "The bunk light comes on. Under the bunk there is one slipper.",
    cues: [
      { id: "bunkLight", text: "The bunk light is on.", animated: false },
      { id: "slipperUnderBunk", text: "One slipper lies under the bunk.", animated: true },
    ],
  },
  wash: {
    giver: "Bob the Green Cat",
    ask: [{ speaker: "Bob", text: "(is asleep on the only clean towel, and would like it back after you)" }],
    done: [{ speaker: "Bob", text: "(relocates to the second towel with enormous dignity)" }],
    result: "Bob moves to the second towel. There is a trail of damp paw prints.",
    cues: [
      { id: "bobSecondTowel", text: "Bob is curled up on the second towel.", animated: true },
      { id: "dampPawPrints", text: "Damp paw prints cross the floor.", animated: false },
    ],
  },
  galley: {
    giver: "Robert the Wizard",
    ask: [{ speaker: "Robert", text: "The galley hatch is jammed. A spell would do it, but so would a sponge." }],
    done: [
      { speaker: "Robert", text: "Behold! The hatch is free. Ah. I seem to have reversed time slightly. Yesterday’s washing-up says hello." },
      { speaker: "Robert", text: "…There. Gone again." },
    ],
    result: "The galley hatch unjams. Yesterday’s washing-up flickers back for a moment, then vanishes.",
    cues: [{ id: "galleyHatchOpen", text: "The galley hatch is open.", animated: true }],
  },
  work: {
    giver: "Lord Edworthy",
    ask: [{ speaker: "Lord Edworthy", text: "I have prepared a short list of things. It is not short." }],
    done: [{ speaker: "Lord Edworthy", text: "Item four hundred and twelve: … oh. It appears the list has rolled itself up." }],
    result: "Edworthy’s endless list rolls up. The other slipper was on the desk all along.",
    cues: [
      { id: "listRolledUp", text: "Edworthy’s list is rolled up.", animated: true },
      { id: "slipperOnDesk", text: "The other slipper sits on the desk.", animated: false },
    ],
  },
  greeting: {
    giver: "DAn",
    ask: [{ speaker: "DAn", text: "Say hello to someone, any way you like. A quiet hello counts just as much." }],
    done: [{ speaker: "DAn", text: "Ooh. Something’s growing in that slipper." }],
    result: "A flower appears in the slipper.",
    cues: [{ id: "flowerInSlipper", text: "A flower grows in a slipper.", animated: true }],
  },
}

const questFor = (id: GoalId): CrewQuest | undefined => (CREW as Record<string, CrewQuest>)[id]

/** Who gives a goal. Player-added goals fall back to the Captain. */
export const giverFor = (id: GoalId): string => questFor(id)?.giver ?? "Captain Otto"

const speak = (lines: Line[], prefs: CrewPrefs): Line[] => (prefs.dialogue ? lines : [])

/** What the crew says before the tick. Empty when dialogue is off. */
export function askLines(id: GoalId, prefs: CrewPrefs = DEFAULT_PREFS): Line[] {
  return speak(questFor(id)?.ask ?? [], prefs)
}

/** What the crew says when a goal completes. Empty when dialogue is off. */
export function doneLines(id: GoalId, prefs: CrewPrefs = DEFAULT_PREFS): Line[] {
  return speak(questFor(id)?.done ?? [], prefs)
}

/** What a step of a split goal earns. Empty when dialogue is off. */
export function stepLines(id: GoalId, prefs: CrewPrefs = DEFAULT_PREFS): Line[] {
  const speaker = giverFor(id).split(" ")[0]
  return speak([{ speaker, text: "One step done. The rest can wait or come now, your call." }], prefs)
}

/** Plain description of what changed aboard. Always available, whatever the preferences. */
export const resultFor = (id: GoalId): string => questFor(id)?.result ?? "Logged. A Green Star lands on the chart."

/** Labels for the five choices every task offers. */
export const ROUTE_CHOICES: ReadonlyArray<{ action: Route | "later" | "done"; label: string }> = [
  { action: "smaller", label: "Make it smaller" },
  { action: "alt", label: "Another route" },
  { action: "stretch", label: "Give me a stretch" },
  { action: "later", label: "Later" },
  { action: "done", label: "Done" },
]

/** The smaller, alternative and stretch wording for a default goal, if it has one. */
export function routeOptions(id: GoalId): Record<Route, string> | null {
  const d = DEFAULT_GOALS.find((g) => g.id === id)
  return d ? { smaller: d.smaller, alt: d.alt, stretch: d.stretch } : null
}

/** A printable morning list: one line per goal in the player's order, steps indented. */
export function printableList(v: Voyage): string[] {
  const out = [v.intention]
  for (const g of v.goals) {
    const tick = isComplete(v, g.id) ? "[x]" : "[ ]"
    out.push(`${tick} ${labelFor(g)} · ${giverFor(g.id)}`)
    for (const s of g.steps ?? []) {
      const done = isComplete(v, g.id) || v.steps.includes(`${v.day}:${g.id}:${s}`)
      out.push(`    ${done ? "[x]" : "[ ]"} ${s}`)
    }
  }
  return out
}

export const MILESTONE_LINES: Line[] = [
  { speaker: "Captain Otto", text: `${MILESTONE_SIZE} goals logged. A Silver Star for the chart. Where do we go next?` },
]

export const COURSE_OFFER: Line[] = [{ speaker: "Captain Otto", text: "Two ways on from here. Pick one. Neither costs a thing." }]

export interface CourseOption {
  course: Course
  label: string
  detail: string
  chosen: Line[]
  result: string
  cue: CueDef
}

export const COURSES: Readonly<Record<Course, CourseOption>> = {
  tavern: {
    course: "tavern",
    label: "Follow the paw prints",
    detail: "to The Green Cat & Red Dragon",
    chosen: [{ speaker: "Captain Otto", text: "Paw prints it is. Helm, follow the cat." }],
    result: "A trail of green paw prints now leads out of your cabin towards the tavern.",
    cue: { id: "pawTrailToTavern", text: "Green paw prints lead out of the cabin towards the tavern.", animated: false },
  },
  flower: {
    course: "flower",
    label: "Ask DAn to plant the flower",
    detail: "in the porthole",
    chosen: [{ speaker: "Captain Otto", text: "DAn, plant it. Gently." }],
    result: "The porthole bursts into flower.",
    cue: { id: "floweringPorthole", text: "Flowers ring the porthole.", animated: true },
  },
}

/** Shown once the course is set. The mystery carries on into the next voyage. */
export const COURSE_EPILOGUE = "This sets the heading for The Raven’s next voyage. The wallet is still missing."

/** Lines for choosing a course. Empty when dialogue is off. */
export function courseLines(course: Course, prefs: CrewPrefs = DEFAULT_PREFS): Line[] {
  return speak(COURSES[course].chosen, prefs)
}

/** The course choice is open: a milestone is reached and no course is set yet. */
export const courseOffered = (v: Voyage): boolean => v.course === null && progress(v).milestones >= 1

export { PRACTICE_REWARD_LABEL }

const toCue = (d: CueDef, prefs: CrewPrefs): Cue => ({ id: d.id, text: d.text, animate: prefs.motion && d.animated })

/**
 * Everything the cabin should show right now, in a stable order. Today's
 * completed goals give their cues (the cabin is fresh each morning, with no
 * mess or penalty for yesterday), Silver Stars stay on the chart and the
 * chosen course persists.
 */
export function sceneCues(v: Voyage, prefs: CrewPrefs = DEFAULT_PREFS): Cue[] {
  const cues: Cue[] = []
  for (const id of ["bed", "wash", "galley", "work", "greeting"] as const) {
    if (isComplete(v, id)) cues.push(...CREW[id].cues.map((d) => toCue(d, prefs)))
  }
  if (progress(v).milestones > 0) cues.push(toCue({ id: "silverStar", text: "A Silver Star shines on the cabin chart.", animated: true }, prefs))
  if (v.course) cues.push(toCue(COURSES[v.course].cue, prefs))
  return cues
}
