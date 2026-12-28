/**
 * The Raven · Voyage 1 core rules and shared contracts (task 1).
 *
 * Pure, serialisable and framework-free so it ports straight into
 * swarm-space at src/lib/raven/voyage.ts. Nothing here touches storage,
 * the network, peers or a wallet.
 *
 * Ownership for the parallel tracks:
 * - task 2: `finish` brings star clusters (counting in rewards.ts),
 *   `splitGoal` and `chooseCourse` back the "split" and "chooseCourse"
 *   actions, and crew.ts holds dialogue, labels and scene cues.
 * - task 3 (save.ts, useVoyage.ts) persists `Voyage` as-is.
 * - task 4 (cabin) and task 5 (ship log) consume `RavenCabinProps` and
 *   `RavenPanelProps` and dispatch `VoyageAction`.
 */
import { awardMilestones, progress } from "./rewards"
import { catalogueQuest, questsFor, questsIn, type CatalogueQuest } from "./questCatalogue"
import { answerPace, earnsStar, type GentleSpan, type PaceBook } from "./pace"
import { answerBack, bringBack, setAside, tieGoal, type BackChoice, type SetAside } from "./longRun"
import { COMPANY_GOAL, changeCompany, countsForStar, type CompanyBook, type CompanyChange } from "./company"
import { changeCare, friendDays, tripsHeard, type CareBook, type CareChange } from "./care"
import { placeKnown } from "./careLines"
import { changeIntro, type IntroBook, type IntroChange } from "./intro"
import { changePaths, type PathBook, type PathChange } from "./paths"
import { changeDoubloons, type DoubloonBook, type DoubloonChange } from "./doubloons"
import { changeEpisodes, type EpisodeBook, type EpisodeChange } from "./episodes"
import { changeFriends, type FriendBook, type FriendChange } from "./friends"
import { changeStories, type Draft, type StoryChange } from "./stories"
import { changeSailings, harderOpen, routeFor, type Sailing, type SailingChange } from "./sailings"
import { changeSickBay, type SickBayBook, type SickBayChange } from "./sickBay"
import { formConstellations, hangLantern, nameConstellation, sendLight, stowLantern, type Lantern, type SkyEntry } from "./sky"

export const VOYAGE_VERSION = 1 as const

/** A local calendar day, "YYYY-MM-DD", from the member's own clock (never the Brain sky clock). */
export type LocalDay = string

export type GoalId = "bed" | "wash" | "galley" | "work" | "greeting" | (string & {})

/** Change the size or shape of a task. `null` is the default version. */
export type Route = "smaller" | "alt" | "stretch"

/**
 * How hard a goal was, on stars from before 24 December 2026. People now choose
 * a star's colour for reasons of their own, so nothing new is ranked and old
 * stars keep theirs.
 */
export type Rank = 1 | 2 | 3

export const rankLabel = (rank: Rank) => ["Easy now", "Takes effort", "Hard for me now"][rank - 1]

export interface Goal {
  id: GoalId
  /** Player's own wording, if they edited it. Falls back to the default label. */
  label?: string
  route?: Route | null
  /** The star the player gives it, for reasons they keep to themselves. Green until they choose. Carries from day to day. */
  star?: StarColour
  /** From older saves. No longer read. */
  rank?: Rank
  /** Step ids when a goal is split into small jobs (task 2). Finishing every step completes the parent once. */
  steps?: string[]
  /** Once a week instead of every day: one completion counts for the whole Monday-to-Sunday week. */
  every?: "week"
  /** Only on these days of the week, Monday 0 to Sunday 6. */
  on?: number[]
  /** A one-off. It leaves the list the morning after it's done. */
  once?: true
  /** The part of the day the player likes to do it in. Only sorts the list: nothing is ever late. */
  when?: DayPart
  /** Something the player already does, which this goal comes after: "I put the kettle on". */
  after?: string
}

export type DayPart = "morning" | "afternoon" | "evening"
export const DAY_PARTS: readonly DayPart[] = ["morning", "afternoon", "evening"]

/** Every day, once a week on any day, once and done, or on chosen days (Monday 0 to Sunday 6). */
export type Repeat = "day" | "week" | "once" | readonly number[]

/** One completed scheduled occurrence of a goal. `occurrence` is unique: `${day}:${goal}`. */
export interface Completion {
  occurrence: string
  goal: GoalId
  day: LocalDay
  /** Set only on saves from before star ranks replaced "Mark Gold". Those stars stay gold. */
  gold: boolean
  route: Route | null
  /** From older saves: the star rank the goal had that day. */
  rank?: Rank
}

export type StarColour = "green" | "silver" | "gold"

/** In the order they are offered. None is worth more than another. */
export const STAR_CHOICES: readonly StarColour[] = ["gold", "silver", "green"]

export interface Star {
  /** Unique source: an occurrence id, a step key (`${occurrence}:${step}`) or `milestone:${n}`. */
  source: string
  colour: StarColour
  /** Parent occurrence the star belongs to, or null for milestone stars. */
  occurrence: string | null
  /** How hard the player said the goal was when it was earned. Missing when unranked. */
  rank?: Rank
}

/**
 * How a star looks: the colour the player chose, or a cluster. Clusters were
 * called Silver Stars at first, so every save holds them as silver with no goal.
 */
export type StarLook = StarColour | "cluster"
export const lookOf = (s: Pick<Star, "colour" | "occurrence">): StarLook => (s.occurrence ? s.colour : "cluster")

export type Course = "tavern" | "flower"

export interface Voyage {
  version: typeof VOYAGE_VERSION
  day: LocalDay
  goals: Goal[]
  /** The player's main goal for the voyage, e.g. "Start my day". Changeable any time. */
  mainGoal: string
  completed: Completion[]
  /** Finished step keys for split goals: `${occurrence}:${step}`. */
  steps: string[]
  stars: Star[]
  course: Course | null
  /**
   * Voyage 2: the first day its chapter is open. Set to the morning after the
   * course is chosen; "Set off now" brings it forward. Missing on saves from
   * before Voyage 2, which are open straight away.
   */
  setOffDay?: LocalDay
  /** Voyage 2: the other heading, offered once the first chapter's finale is reached. */
  laterCourse?: Course
  /** Voyage 2: the brass key has opened the chest in the control room, and the star book is out. */
  chestOpen?: boolean
  /** Voyage 2: the day the star book's last page was turned, which ends the voyage. */
  lastPage?: LocalDay
  /** When the player has kept the pace gentle, oldest first. The last span has no `to` while it is on. */
  gentle?: GentleSpan[]
  /** From when the crew ask before the pace rises, and what the player said (pace.ts). Added the first morning after the rule arrived. */
  pace?: PaceBook
  /** Goals off the list but kept: resting, or second nature by now (longRun.ts). Oldest first. */
  aside?: SetAside[]
  /** The last day the player chose how to come back after a break (longRun.ts). */
  back?: LocalDay
  /** What the player called their own goals that have left the list, so the log can still name them. */
  past?: Record<string, string>
  /** The player's own constellations, oldest first (sky.ts). */
  sky?: SkyEntry[]
  /** Lights other people sent, oldest first: small lanterns in the cabin. */
  lanterns?: Lantern[]
  /** Voyage 3: today's signal, company kept and stars from friends (company.ts). */
  company?: CompanyBook
  /** The self-care app: Bob, check-ins, reflections, friendships and Ember (care.ts). */
  care?: CareBook
  /** The Sick Bay: the player's own health notes (sickBay.ts). Nothing else in the game reads them. */
  sickBay?: SickBayBook
  /** Which of the two paths are on, and Join the crew's lessons (paths.ts). */
  paths?: PathBook
  /** Captain Otto is still introducing the crew (intro.ts). Missing means everybody has been met. */
  intro?: IntroBook
  /** The self-care app: dubbloons spent and given (doubloons.ts). What was found is worked out, not kept. */
  doubloons?: DoubloonBook
  /** The self-care app: harder versions of the voyages, and journeys with the crew (sailings.ts). */
  sailings?: Sailing[]
  /** The self-care app: buddies, notes, presents and voyages together (friends.ts). */
  friends?: FriendBook
  /** Ticket stubs from the quizzes that go with episodes (episodes.ts). */
  episodes?: EpisodeBook
  /** The self-care app: stories the player is writing (stories.ts). */
  stories?: Draft[]
}

/** Ship rooms you can walk to once Voyage 2 begins. Their quests belong to no chapter. */
export type ShipRoom = "bridge" | "galley"

/** Every player action, as a discriminated union on `type`. */
export type VoyageAction =
  | { type: "finish"; id: string }
  | { type: "edit"; id: GoalId; label: string }
  | { type: "reorder"; id: GoalId; to: number }
  | { type: "split"; id: GoalId; steps: string[] }
  | { type: "replace"; id: GoalId; route: Route | null }
  | { type: "defer"; id: GoalId }
  | { type: "star"; id: GoalId; colour: StarColour }
  | { type: "setMainGoal"; text: string }
  | { type: "chooseCourse"; course: Course }
  | { type: "add"; /** One goal, or several with one on each line. */ label: string; every?: Repeat; when?: DayPart }
  | { type: "repeat"; id: GoalId; every: Repeat }
  | { type: "when"; id: GoalId; when: DayPart | null }
  | { type: "keepGentle"; on: boolean }
  | { type: "pace"; yes: boolean }
  | { type: "after"; id: GoalId; after: string | null }
  | { type: "aside"; id: GoalId; why: SetAside["why"] }
  | { type: "bringBack"; /** One goal, or every resting one. */ id: GoalId | "resting" }
  | { type: "back"; choice: BackChoice }
  | { type: "remove"; id: GoalId }
  | { type: "setOff" }
  | { type: "acceptQuest"; id: GoalId }
  | { type: "chooseLaterCourse"; course: Course }
  | { type: "openChest" }
  | { type: "turnLastPage" }
  | { type: "nameConstellation"; until: string; name: string; legend?: string }
  | { type: "sendLight"; until: string; to: string; line: string }
  | { type: "hangLantern"; lantern: Lantern }
  | { type: "stowLantern"; id: string }
  | { type: "company"; change: CompanyChange }
  | { type: "care"; change: CareChange }
  | { type: "sickBay"; change: SickBayChange }
  | { type: "paths"; change: PathChange }
  | { type: "intro"; change: IntroChange }
  | { type: "doubloons"; change: DoubloonChange }
  | { type: "sailings"; change: SailingChange }
  | { type: "friends"; change: FriendChange }
  | { type: "episodes"; change: EpisodeChange }
  | { type: "stories"; change: StoryChange }

/** Shared props for the HTML ship log (task 5). */
export interface RavenPanelProps {
  voyage: Voyage
  onAction: (action: VoyageAction) => void
}

/** Shared props for the 3D cabin (task 4). */
export interface RavenCabinProps {
  voyage: Voyage
}

export const DEFAULT_MAIN_GOAL = "Start my day"

export const DEFAULT_GOALS: ReadonlyArray<{ id: GoalId; label: string } & Record<Route, string>> = [
  { id: "bed", label: "Get out of bed", smaller: "Sit up and put one foot on the floor", alt: "Roll to the edge and stretch first", stretch: "Get up and open the blind" },
  { id: "wash", label: "Shower and put on clean clothes", smaller: "Wash your face and change your top", alt: "Have a bath or a wipe-down instead", stretch: "Shower, clean clothes and brush your hair" },
  { id: "galley", label: "Clean the kitchen", smaller: "Wash one cup", alt: "Clear one surface", stretch: "Clean the kitchen and take out the rubbish" },
  { id: "work", label: "Start work", smaller: "Open the thing you need to work on", alt: "Do ten minutes of any useful task", stretch: "Finish the first task on your list" },
  { id: "greeting", label: "Send a greeting", smaller: "Count a greeting you already sent today", alt: "Quiet alternative: think of someone kindly", stretch: "Greet someone you haven’t spoken to in a while" },
]

const defaultsFor = (id: GoalId) => DEFAULT_GOALS.find((g) => g.id === id)

/** The text a player sees for a goal, honouring their edit and chosen route. */
export function labelFor(goal: Goal): string {
  if (goal.label) return goal.label
  const d = defaultsFor(goal.id) ?? catalogueQuest(goal.id)
  if (!d) return String(goal.id)
  return goal.route ? d[goal.route] : d.label
}

/** Hour (local time) when a new voyage day begins. Before it, it is still yesterday. */
export const DAY_STARTS_AT = 4

/**
 * The voyage day for a Date, in the device's own time zone. A day runs from
 * 4 am to 4 am, so a late night still counts as the day it started.
 */
export function localDay(date: Date): LocalDay {
  const d = new Date(date.getTime())
  if (d.getHours() < DAY_STARTS_AT) d.setDate(d.getDate() - 1)
  const p = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export const occurrenceId = (day: LocalDay, goal: GoalId) => `${day}:${goal}`

/** The Monday that starts the day's week. */
export function weekStart(day: LocalDay): LocalDay {
  const t = Date.parse(`${day}T12:00:00Z`)
  return new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * 86_400_000).toISOString().slice(0, 10)
}

const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s)

export function startVoyage(day: LocalDay): Voyage {
  if (!isDay(day)) throw new Error(`invalid day: ${day}`)
  return {
    version: VOYAGE_VERSION,
    day,
    goals: DEFAULT_GOALS.map(({ id }) => ({ id })),
    mainGoal: DEFAULT_MAIN_GOAL,
    completed: [],
    steps: [],
    stars: [],
    course: null,
  }
}

/** Done for the day, or for a weekly goal, on any day of that week. */
export function isComplete(v: Voyage, goal: GoalId, day: LocalDay = v.day): boolean {
  if (v.goals.find((g) => g.id === goal)?.every === "week") {
    const week = weekStart(day)
    return v.completed.some((c) => c.goal === goal && weekStart(c.day) === week)
  }
  const occ = occurrenceId(day, goal)
  return v.completed.some((c) => c.occurrence === occ)
}

/** Is this step of a split goal logged today, or for a weekly goal, on any day this week? */
export function isStepDone(v: Voyage, goal: Goal, step: string): boolean {
  if (goal.every !== "week") return v.steps.includes(`${occurrenceId(v.day, goal.id)}:${step}`)
  const week = weekStart(v.day)
  return v.steps.some((k) => k.slice(11) === `${goal.id}:${step}` && weekStart(k.slice(0, 10)) === week)
}

/** The goal a step id or goal id belongs to. */
export function goalFor(v: Voyage, id: string): Goal | undefined {
  return v.goals.find((g) => g.id === id || (g.steps ?? []).includes(id))
}

/** Record a goal's occurrence for today and add any star cluster, and so any constellation, it brings. */
function complete(v: Voyage, goal: Goal, stars: Star[], steps: string[]): Voyage {
  const occurrence = occurrenceId(v.day, goal.id)
  const completion: Completion = { occurrence, goal: goal.id, day: v.day, gold: false, route: goal.route ?? null }
  return formConstellations(awardMilestones({ ...v, steps, stars, completed: [...v.completed, completion] }))
}

const goalStar = (goal: Goal, source: string, occurrence: string): Star => ({ source, colour: goal.star ?? "green", occurrence })

/** Add the finished goal's own star, unless its steps have already brought theirs. */
const parentStar = (v: Voyage, goal: Goal, stars: Star[], occurrence: string): Star[] =>
  earnsStar(v, goal, false) ? [...stars, goalStar(goal, occurrence, occurrence)] : stars

const allStepsDone = (v: Voyage, goal: Goal, steps: string[]) => steps.length > 0 && steps.every((s) => isStepDone(v, goal, s))

/**
 * Tick a goal (or one step of a split goal) for today's occurrence.
 * Every finished goal earns the star its player chose for it. At the gentler
 * paces (pace.ts) each step of a split goal earns one too.
 * The parent occurrence counts once towards milestones however many steps
 * it has.
 * Idempotent: a double tap or a replayed action returns the same voyage object.
 */
export function finish(v: Voyage, id: string): Voyage {
  const goal = goalFor(v, id)
  if (!goal || isComplete(v, goal.id)) return v
  const occurrence = occurrenceId(v.day, goal.id)
  const steps = goal.steps ?? []

  if (steps.length) {
    if (id === goal.id) return v // a split goal is finished through its steps
    const key = `${occurrence}:${id}`
    if (isStepDone(v, goal, id)) return v
    const nextSteps = [...v.steps, key]
    const stars: Star[] = earnsStar(v, goal, true) ? [...v.stars, goalStar(goal, key, occurrence)] : v.stars
    if (!allStepsDone({ ...v, steps: nextSteps }, goal, steps)) return { ...v, steps: nextSteps, stars }
    return complete(v, goal, parentStar(v, goal, stars, occurrence), nextSteps)
  }

  return complete(v, goal, parentStar(v, goal, v.stars, occurrence), v.steps)
}

/**
 * Break a goal into small jobs. Each step can earn its own star; finishing
 * every step completes the parent once. An empty list joins the goal back up.
 *
 * Unchanged when the goal is already done today, or when a step id clashes
 * with a goal id or another goal's step. Steps already logged today keep
 * their stars, and if every remaining step is already logged the parent
 * completes straight away.
 */
export function splitGoal(v: Voyage, id: GoalId, steps: string[]): Voyage {
  const goal = v.goals.find((g) => g.id === id)
  if (!goal || isComplete(v, id)) return v
  const clean = [...new Set(steps.map((s) => s.trim()).filter(Boolean))]
  const taken = new Set(v.goals.flatMap((g) => [g.id, ...(g.id === id ? [] : g.steps ?? [])]))
  if (clean.some((s) => taken.has(s))) return v
  if (clean.join("\n") === (goal.steps ?? []).join("\n")) return v
  const { steps: _old, ...rest } = goal
  const next: Goal = clean.length ? { ...rest, steps: clean } : rest
  const split = { ...v, goals: v.goals.map((g) => (g.id === id ? next : g)) }
  const occurrence = occurrenceId(v.day, id)
  return allStepsDone(split, next, clean) ? complete(split, next, parentStar(split, next, v.stars, occurrence), v.steps) : split
}

/**
 * Captain Otto's choice after the first star cluster: follow the paw prints to
 * the tavern, or ask Dan to plant the flower. Only offered once a milestone is
 * reached, and set once per save so the chosen story persists.
 */
export function chooseCourse(v: Voyage, course: Course): Voyage {
  if (v.course || progress(v).milestones < 1) return v
  if (course !== "tavern" && course !== "flower") return v
  return { ...v, course, setOffDay: nextDay(v.day) }
}

/** The calendar day after `day`. */
export function nextDay(day: LocalDay): LocalDay {
  const d = new Date(Date.parse(`${day}T12:00:00Z`) + 86_400_000)
  return d.toISOString().slice(0, 10)
}

// ── Voyage 2 · Life aboard The Raven ────────────────────────────────────

/** Clues (or blooms) a chapter needs before its finale. Every further quest still adds one. */
export const CLUES_TO_FINALE = 3

/** Voyage 2 has begun: a course is set and its morning has come (or the player set off early). */
export function voyage2Open(v: Voyage, day: LocalDay = v.day): boolean {
  if (!v.course) return false
  return v.setOffDay === undefined || day >= v.setOffDay
}

/** A chapter is open: the first course once Voyage 2 begins, or the later course once chosen. */
export function chapterOpen(v: Voyage, chapter: Course, day: LocalDay = v.day): boolean {
  if (chapter === v.laterCourse) return true
  return chapter === v.course && voyage2Open(v, day)
}

/**
 * The chapter's quests completed at least once, in the order they were first
 * completed. Clues are discoveries, so they stay found for good, even if the
 * quest is later taken off the list.
 */
export function cluesFound(v: Voyage, chapter: Course): GoalId[] {
  const ids = new Set(questsFor(chapter).map((q) => q.id))
  const found: GoalId[] = []
  for (const c of v.completed) if (ids.has(c.goal) && !found.includes(c.goal)) found.push(c.goal)
  return found
}

export const finaleReached = (v: Voyage, chapter: Course): boolean => cluesFound(v, chapter).length >= CLUES_TO_FINALE

/**
 * The control room and the galley open with Voyage 2, whichever course was
 * chosen, so every player has somewhere to go aboard.
 */
export const roomOpen = (v: Voyage, day: LocalDay = v.day): boolean => voyage2Open(v, day)

/** A ship room's quests completed at least once, in the order first completed. Kept for good. */
export function roomFinds(v: Voyage, room: ShipRoom): GoalId[] {
  const ids = new Set(questsIn(room).map((q) => q.id))
  const found: GoalId[] = []
  for (const c of v.completed) if (ids.has(c.goal) && !found.includes(c.goal)) found.push(c.goal)
  return found
}

/** The brass key from under the tavern floorboard: found at the tavern chapter's finale. */
export const hasBrassKey = (v: Voyage): boolean => finaleReached(v, "tavern")

/**
 * Open the chest in the control room with the brass key. Needs the key and
 * the room; set once, for good. Inside is the star book.
 */
export function openChest(v: Voyage): Voyage {
  if (v.chestOpen || !roomOpen(v) || !hasBrassKey(v)) return v
  return { ...v, chestOpen: true }
}

/** The star book's last page is stuck down. Dan's pressed petal, from the garden, is what lifts it. */
export const canTurnLastPage = (v: Voyage): boolean => !!v.chestOpen && !v.lastPage && finaleReached(v, "flower")

/** Turn the last page, once. It ends Voyage 2 and brings no star. */
export const turnLastPage = (v: Voyage): Voyage => (canTurnLastPage(v) ? { ...v, lastPage: v.day } : v)

/** "Set off now": open Voyage 2 today instead of tomorrow morning. */
export function setOff(v: Voyage): Voyage {
  if (!v.course || v.setOffDay === undefined || v.day >= v.setOffDay) return v
  return { ...v, setOffDay: v.day }
}

/** Death only ever comes by invitation, so his job waits until he has been asked to tea. */
export const deathInvited = (v: Voyage): boolean => friendDays(v, "death") > 0

/** Whether a crew job can be taken on now. The trails are open from the first day, and a place’s job once Bob has told her story. */
export function questOpen(v: Voyage, q: CatalogueQuest): boolean {
  if (q.room === "trail") return q.giverId !== "death" || deathInvited(v)
  if (q.room === "journey") return friendDays(v, q.giverId) > 0
  if (q.room === "timeline") return harderOpen(v, routeFor(q.id)!.id)
  if (q.room === "episode") return true
  if (q.room === "place") return placeKnown(q.id, tripsHeard(v))
  return q.chapter ? chapterOpen(v, q.chapter) : roomOpen(v)
}

/**
 * Add a crew member's quest to the end of the list. It becomes an ordinary
 * goal, so every route, split, rank and star rule applies.
 */
export function acceptQuest(v: Voyage, id: GoalId): Voyage {
  const q = catalogueQuest(id)
  if (!q || !questOpen(v, q)) return v
  if (v.goals.some((g) => g.id === id) || v.goals.length >= MAX_GOALS) return v
  // A quest from an episode is a one-off, so trying all of them doesn't leave eighteen on every day's list.
  return { ...v, goals: [...v.goals, q.room === "episode" ? { id, once: true } : { id }] }
}

/** After the first chapter's finale, take the other heading as well. Set once. */
export function chooseLaterCourse(v: Voyage, course: Course): Voyage {
  if (!v.course || v.laterCourse || course === v.course) return v
  if (course !== "tavern" && course !== "flower") return v
  if (!voyage2Open(v) || !finaleReached(v, v.course)) return v
  return { ...v, laterCourse: course }
}

/**
 * The first goal in the player's order still open today, or null when the day
 * is logged. Weekly goals are never "next": they wait for a day that suits. A
 * goal for other days of the week isn't either.
 */
export function nextGoal(v: Voyage): GoalId | null {
  return v.goals.find((g) => g.every !== "week" && dueOn(g, v.day) && !isComplete(v, g.id))?.id ?? null
}

/**
 * Move to a new local day. Earlier completions stay, nothing becomes overdue,
 * and a backward or repeated clock change is ignored so an old occurrence can
 * never be recreated.
 */
export function rollDay(v: Voyage, day: LocalDay): Voyage {
  if (!isDay(day) || day <= v.day) return v
  // One-offs done on the day that's ending have nothing left to ask. Their stars and their names stay.
  // An earlier day doesn't count, so one taken on again waits until it's done again.
  const kept = v.goals.filter((g) => g.once && v.completed.some((c) => c.goal === g.id && c.day === v.day)).reduce((next, g) => removeGoal(next, g.id), v)
  // Everything logged so far was lived under the old rule, so asking begins the day after it.
  return { ...kept, day, pace: v.pace ?? { from: nextDay(v.day) } }
}

/** Monday 0 to Sunday 6. */
export const weekday = (day: LocalDay): number => (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7

/** Whether a goal is on the list that day. */
export const dueOn = (g: Goal, day: LocalDay): boolean => !g.on?.length || g.on.includes(weekday(day))

const mapGoal = (v: Voyage, id: GoalId, fn: (g: Goal) => Goal): Voyage => {
  if (!v.goals.some((g) => g.id === id)) return v
  return { ...v, goals: v.goals.map((g) => (g.id === id ? fn(g) : g)) }
}

export function editGoal(v: Voyage, id: GoalId, label: string): Voyage {
  const text = label.trim()
  return mapGoal(v, id, ({ label: _old, ...g }) => (text ? { ...g, label: text } : g))
}

/** Move a goal to a new index. Past completions are keyed by goal id, so they are kept. */
export function reorderGoal(v: Voyage, id: GoalId, to: number): Voyage {
  const from = v.goals.findIndex((g) => g.id === id)
  if (from < 0) return v
  const target = Math.max(0, Math.min(v.goals.length - 1, Math.trunc(to)))
  if (target === from) return v
  const goals = [...v.goals]
  const [g] = goals.splice(from, 1)
  goals.splice(target, 0, g)
  return { ...v, goals }
}

/** "Later": move the goal to the end of the list. No penalty, nothing overdue. */
export function deferGoal(v: Voyage, id: GoalId): Voyage {
  return reorderGoal(v, id, v.goals.length - 1)
}

/** "Make it smaller", "Another route", "Give me a stretch", or back to default with null. */
export function replaceRoute(v: Voyage, id: GoalId, route: Route | null): Voyage {
  if (isComplete(v, id)) return v
  return mapGoal(v, id, (g) => ({ ...g, route }))
}

/**
 * Choose a goal's star. Allowed at any time. Whatever the goal has already
 * earned today (this week, for a weekly goal) changes too; earlier days keep
 * the star they were given. All three count the same, so it never changes how
 * many stars there are, any count or any reward.
 */
export function starGoal(v: Voyage, id: GoalId, colour: StarColour): Voyage {
  const goal = v.goals.find((g) => g.id === id)
  if (!goal || !STAR_CHOICES.includes(colour)) return v
  const current = (occurrence: string | null) => {
    if (occurrence?.slice(11) !== id) return false
    const day = occurrence.slice(0, 10)
    return day === v.day || (goal.every === "week" && weekStart(day) === weekStart(v.day))
  }
  if ((goal.star ?? "green") === colour && v.stars.every((s) => !current(s.occurrence) || s.colour === colour)) return v
  return {
    ...v,
    goals: v.goals.map((g) => (g.id === id ? { ...g, star: colour } : g)),
    stars: v.stars.map((s) => (current(s.occurrence) ? { ...s, colour } : s)),
  }
}

/** Room for a long daily list, the weekly jobs and a few from the crew. */
export const MAX_GOALS = 60

const repeats = (every: Repeat | undefined): Pick<Goal, "every" | "on" | "once"> => {
  if (every === "week") return { every }
  if (every === "once") return { once: true }
  if (!Array.isArray(every)) return {}
  const on = [...new Set(every as number[])].filter((n) => Number.isInteger(n) && n >= 0 && n <= 6).sort()
  return on.length && on.length < 7 ? { on } : {}
}

/**
 * Add the player's own goals to the end of the list, one for each line. Ids are `own-1`, `own-2`…
 * and never reused, so a removed goal's past stars can never be claimed again.
 */
export function addGoal(v: Voyage, label: string, every?: Repeat, when?: DayPart): Voyage {
  const texts = label.split("\n").map((t) => t.trim().slice(0, 80)).filter(Boolean).slice(0, Math.max(0, MAX_GOALS - v.goals.length))
  if (!texts.length) return v
  const used = [...v.goals.map((g) => g.id), ...(v.aside ?? []).map((a) => a.goal.id), ...v.completed.map((c) => c.goal)]
  const n = used.reduce((max, id) => {
    const m = /^own-(\d+)$/.exec(String(id))
    return m ? Math.max(max, Number(m[1])) : max
  }, 0)
  return { ...v, goals: [...v.goals, ...texts.map((text, i): Goal => ({ id: `own-${n + 1 + i}`, label: text, ...repeats(every), ...(when && { when }) }))] }
}

/** How often a goal comes round. */
export const repeatOf = (g: Goal): Repeat => (g.once ? "once" : g.every ?? (g.on?.length ? g.on : "day"))

/** Put a goal in a part of the day, or take it out of one. */
export function placeGoal(v: Voyage, id: GoalId, when: DayPart | null): Voyage {
  const goal = v.goals.find((g) => g.id === id)
  if (!goal || (goal.when ?? null) === when) return v
  return mapGoal(v, id, ({ when: _old, ...g }) => (when ? { ...g, when } : g))
}

/**
 * Change how often a goal comes round: weekly, daily again, some days or once. Not while it is already logged for the
 * day or week, so switching back and forth can't log one job twice.
 */
export function repeatGoal(v: Voyage, id: GoalId, every: Repeat): Voyage {
  const goal = v.goals.find((g) => g.id === id)
  if (!goal || isComplete(v, id) || String(repeatOf(goal)) === String(every)) return v
  return mapGoal(v, id, ({ every: _every, on: _on, once: _once, ...g }) => ({ ...g, ...repeats(every) }))
}

/**
 * Hold the crew's pace at its gentlest, or let it follow the log again.
 * On takes effect today. Off takes effect tomorrow, so nothing gets harder in
 * the middle of a day and star clusters already reached never change.
 */
export function keepGentle(v: Voyage, on: boolean): Voyage {
  const spans = v.gentle ?? []
  const last = spans[spans.length - 1]
  if (on === gentleOn(v)) return v
  if (!on) return { ...v, gentle: [...spans.slice(0, -1), { ...last, to: v.day }] }
  // Asking for gentle takes back a yes given earlier the same day.
  if (v.pace?.said?.some((a) => a.yes && a.day === v.day)) return keepGentle({ ...v, pace: { ...v.pace, said: v.pace.said.filter((a) => a.day !== v.day) } }, on)
  if (last?.to === v.day) return { ...v, gentle: [...spans.slice(0, -1), { from: last.from }] }
  return { ...v, gentle: [...spans, { from: v.day }] }
}

/** The switch is on: the pace stays gentle until the player turns it off. */
export const gentleOn = (v: Pick<Voyage, "gentle">): boolean => {
  const last = v.gentle?.[v.gentle.length - 1]
  return !!last && !last.to
}

/** Take a goal off the list. Stars and completions already earned stay on the chart. */
export function removeGoal(v: Voyage, id: GoalId): Voyage {
  const goal = v.goals.find((g) => g.id === id)
  if (!goal) return v
  const named = goal.label && v.completed.some((c) => c.goal === id)
  return { ...v, goals: v.goals.filter((g) => g.id !== id), ...(named && { past: { ...v.past, [id]: goal.label! } }) }
}

export function setMainGoal(v: Voyage, text: string): Voyage {
  const mainGoal = text.trim().slice(0, 80) || DEFAULT_MAIN_GOAL
  return mainGoal === v.mainGoal ? v : { ...v, mainGoal }
}

/**
 * Record a change to company. The first thing that counts each day (asking,
 * offering, or answering either way) logs one Company goal with its Green
 * Star, whatever the pace. Everything after it that day is just company.
 */
export function companyChange(v: Voyage, change: CompanyChange): Voyage {
  const next = changeCompany(v, change)
  const occurrence = occurrenceId(v.day, COMPANY_GOAL)
  if (!countsForStar(v, next, change) || next.completed.some((c) => c.occurrence === occurrence)) return next
  const goal: Goal = { id: COMPANY_GOAL }
  return complete(next, goal, [...next.stars, goalStar(goal, occurrence, occurrence)], next.steps)
}

/** Single entry point for UI dispatch. Usable directly as a React reducer. */
export function applyAction(v: Voyage, a: VoyageAction): Voyage {
  switch (a.type) {
    case "finish": return finish(v, a.id)
    case "edit": return editGoal(v, a.id, a.label)
    case "reorder": return reorderGoal(v, a.id, a.to)
    case "replace": return replaceRoute(v, a.id, a.route)
    case "defer": return deferGoal(v, a.id)
    case "star": return starGoal(v, a.id, a.colour)
    case "setMainGoal": return setMainGoal(v, a.text)
    case "split": return splitGoal(v, a.id, a.steps)
    case "chooseCourse": return chooseCourse(v, a.course)
    case "add": return addGoal(v, a.label, a.every, a.when)
    case "repeat": return repeatGoal(v, a.id, a.every)
    case "when": return placeGoal(v, a.id, a.when)
    case "keepGentle": return keepGentle(v, a.on)
    case "pace": return answerPace(v, a.yes)
    case "after": return tieGoal(v, a.id, a.after)
    case "aside": return setAside(v, a.id, a.why)
    case "bringBack": return bringBack(v, a.id)
    case "back": return answerBack(v, a.choice)
    case "remove": return removeGoal(v, a.id)
    case "setOff": return setOff(v)
    case "acceptQuest": return acceptQuest(v, a.id)
    case "chooseLaterCourse": return chooseLaterCourse(v, a.course)
    case "openChest": return openChest(v)
    case "turnLastPage": return turnLastPage(v)
    case "nameConstellation": return nameConstellation(v, a.until, a.name, a.legend)
    case "sendLight": return sendLight(v, a.until, a.to, a.line)
    case "hangLantern": return hangLantern(v, a.lantern)
    case "stowLantern": return stowLantern(v, a.id)
    case "company": return companyChange(v, a.change)
    case "care": return changeCare(v, a.change)
    case "sickBay": return changeSickBay(v, a.change)
    case "paths": return changePaths(v, a.change)
    case "intro": return changeIntro(v, a.change)
    case "doubloons": return changeDoubloons(v, a.change)
    case "sailings": return changeSailings(v, a.change)
    case "friends": return changeFriends(v, a.change)
    case "episodes": return changeEpisodes(v, a.change)
    case "stories": return changeStories(v, a.change)
  }
}
