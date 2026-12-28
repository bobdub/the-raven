/**
 * The Raven · what the crew says and shows in response to the player.
 *
 * Pure functions over two voyages (before and after an action) or over one
 * voyage and a thing the player looked at. The ship log and the 3D cabin both
 * call these, so a tick in either place produces the same scene.
 */
import type { Skin } from "./skins"
import { asset } from "./asset"
import { doubloonsFound } from "./doubloons"
import { lowToday } from "./care"
import { newTreasure } from "./treasures"
import {
  COURSES,
  COURSE_EPILOGUE,
  COURSE_OFFER,
  DISCOVERIES,
  FIRST_REWARD_LINES,
  
  LATER_REWARD_LINES,
  MILESTONE_LINES,
  everDone,
  doneLines,
  resultFor,
  slippers,
  stepLines,
  type CrewPrefs,
  type Line,
  DEFAULT_PREFS,
} from "./crew"
import { progress } from "./rewards"
import { PACE, PACE_RISE_LINES, paceLine, paceOn, paceRoseSinceLastJob } from "./pace"
import { CHAPTERS, finaleLines, openingLines, progressText } from "./chapters"
import { catalogueQuest } from "./questCatalogue"
import { CHEST, LAST_PAGE } from "./rooms"
import { FORMING_LINES, constellations, huntHint, namedLine } from "./constellations"
import { COMPANY_DONE, COMPANY_GOAL, COMPANY_LABEL } from "./company"
import { crewmateName } from "./lights"
import { BACK_LINES, PACE_NOT_NOW, PACE_YES, SEND_OFFS } from "./goalLines"
import { secondNature } from "./longRun"
import { CHEST_ART } from "./chestArt"
import { allKnown } from "./intro"
import { overheard, speaksAt } from "./talkative"
import { chapterOpen, cluesFound, CLUES_TO_FINALE, labelFor, lookOf, type Course, type GoalId, type LocalDay, type StarLook, type Voyage } from "./voyage"

export interface Scene {
  /** Short heading, e.g. "Get out of bed · logged". */
  title: string
  /** Dialogue in order. Empty when dialogue is off. */
  lines: Line[]
  /** Something from the next room, when the crew never stop talking. */
  overheard?: Line[]
  /** Plain description of what changed aboard. Always present. */
  result: string
  /** Stars that landed with this action, in order. */
  stars: StarLook[]
  /** The goal just finished, so its star can be chosen beside it. */
  goal?: GoalId
  /** True when this action brought a star cluster and its practice reward. */
  reward: boolean
  /** An illustrated panel from the art pack for big moments. */
  art?: SceneArt
}

export interface SceneArt {
  /** Still image. Also the video poster, and what shows when motion is off. */
  src: string
  alt: string
  /** Optional silent looping clip, H.264 MP4, 640×360. Plays only when motion is allowed. */
  video?: string
}

export const SCENE_ART = {
  boarding: { src: asset("/raven/scenes/boarding-ramp.webp"), alt: "The Raven landed at night, her boarding ramp down, with Mike, Bob the Green Cat and Captain Otto beneath the hooked prow." },
  milestone: { src: asset("/raven/scenes/bridge-crew.webp"), alt: "Mike, Bob the Green Cat and Captain Otto at the controls of The Raven under amber stars." },
  tavern: { src: asset("/raven/scenes/tavern-hearth.webp"), alt: "Inside The Green Cat & Red Dragon: timber tables, a stone hearth with a roaring fire and a dragon skull above it." },
  flower: { src: asset("/raven/scenes/flower-song.webp"), alt: "Dan, the masked bee shaman with monarch wings, dancing in a field of roses under a flowering tree." },
  token: { src: asset("/raven/ship/mtcg.webp"), video: asset("/raven/ship/mtcg.mp4"), alt: "The Raven sailing through space with a glowing MTCG token emblem on her hull." },
  morning: { src: asset("/raven/ship/vortex-flight.webp"), video: asset("/raven/ship/vortex-flight.mp4"), alt: "The Raven flying out of a swirling golden and violet vortex among drifting rocks." },
  homecoming: { src: asset("/raven/ship/cruise.webp"), video: asset("/raven/ship/cruise.mp4"), alt: "The Raven cruising quietly through a field of stars, her windows lit amber." },
} satisfies Record<string, SceneArt>

/** The picture you arrive to without 3D: the same meadow, in the skin the person has chosen. */
export const arrivalArt = (skin: Skin): SceneArt =>
  skin.id === "lamplight" ? SCENE_ART.boarding : { src: asset(`/raven/scenes/arrive-${skin.id}.webp`), alt: `The Raven hovering over a dock beside the sea, ${skin.meadow.words}, with a beam of light down to a beacon.` }

/** Voyage 2: the scene when a chapter opens, the morning after the course is chosen. */
export function chapterOpeningScene(course: Course, prefs: CrewPrefs = DEFAULT_PREFS): Scene {
  const c = CHAPTERS[course]
  return { title: c.title, lines: openingLines(course, prefs), result: c.openingResult, stars: [], reward: false, art: SCENE_ART[course] }
}

const speak = (lines: Line[], prefs: CrewPrefs) => (prefs.dialogue ? lines : [])

const timesDone = (v: Voyage, goal: GoalId) => v.completed.filter((c) => c.goal === goal).length

/**
 * The scene for whatever changed between `before` and `after`: a finished
 * goal or step, a milestone, a course. Null when nothing visible changed
 * (a reorder, an edit, a new star, a double tap).
 *
 * `standalone` is for the self-care app: the same stars and stories, with
 * treasures instead of practice tokens and no mention of Swarm Space.
 */
export function responseFor(before: Voyage, after: Voyage, prefs: CrewPrefs = DEFAULT_PREFS, standalone = false): Scene | null {
  if (before === after) return null
  // Sets, because after two busy years there are thousands of each.
  const hadStars = new Set(before.stars.map((s) => s.source))
  const hadDone = new Set(before.completed.map((c) => c.occurrence))
  const newStars = after.stars.filter((s) => !hadStars.has(s.source))
  const newDone = after.completed.filter((c) => !hadDone.has(c.occurrence))
  // One exchange to an entry. A story is what the player opened or chose, so it's told at every level that talks.
  const said: Array<{ lines: Line[]; story: boolean }> = []
  const tell = (lines: Line[], story = false) => {
    if (lines.length) said.push({ lines, story })
  }
  const results: string[] = []
  let title = ""

  if (newDone.length) {
    const c = newDone[0]
    const goal = after.goals.find((g) => g.id === c.goal)
    const company = c.goal === COMPANY_GOAL
    title = `${company ? COMPANY_LABEL : goal ? labelFor(goal) : String(c.goal)} · logged`
    if (company) tell(speak([...COMPANY_DONE[(timesDone(after, c.goal) - 1) % COMPANY_DONE.length]], prefs))
    else tell(doneLines(c.goal, prefs, timesDone(after, c.goal)))
    results.push(company ? "Today’s Company star lands on the chart. It’s yours whatever the answer." : resultFor(c.goal))
    const pace = paceOn(after)
    const nudge = c.goal === COMPANY_GOAL ? null : paceLine(pace.tier, after.completed.length - 1)
    if (nudge) tell(speak([nudge], prefs))
    const was = slippers(before)
    const now = slippers(after)
    if (c.goal === "bed" && !everDone(before, "bed")) tell(speak(DISCOVERIES.firstSlipper, prefs))
    if (c.goal === "work" && !everDone(before, "work")) {
      tell(speak(DISCOVERIES.secondSlipper, prefs))
      if (now.found === 2 && was.found < 2) results.push("Both slippers have been found.")
    }
    if (now.flower && !was.flower) {
      tell(speak(DISCOVERIES.flower, prefs))
      if (c.goal !== "greeting") results.push("Dan’s flower has found its slipper.")
    }
  } else if (after.steps.length > before.steps.length) {
    const key = after.steps.find((k) => !before.steps.includes(k))!
    const goalId = key.slice(11).split(":")[0] // "YYYY-MM-DD:goal:step"
    title = `${key.slice(12 + goalId.length)} · one step`
    tell(stepLines(goalId, prefs))
    results.push(
      newStars.length
        ? "One small job done. Its star lands on the chart."
        : "One small job done and logged. At this pace, the star lands when every step is finished.",
    )
  }

  const reached = progress(after).milestones > progress(before).milestones
  if (reached) {
    const n = progress(after).milestones
    tell(speak(MILESTONE_LINES, prefs))
    if (!standalone) tell(speak(n === 1 ? FIRST_REWARD_LINES : LATER_REWARD_LINES[(n - 2) % LATER_REWARD_LINES.length], prefs))
    results.push(standalone ? "Your stars have drawn together, and a cluster joins the chart." : "A star cluster joins the chart. Practice reward · 1 demo token · no value.")
    if (after.course === null) tell(speak(COURSE_OFFER, prefs))
  }

  // On a low day it waits on the shelf without anybody making a thing of it.
  const treasure = standalone && (newDone.length || !lowToday(after)) ? newTreasure(before, after) : undefined
  if (treasure) {
    if (!title) title = "Something has turned up"
    tell(speak([treasure.found], prefs))
    results.push(`A treasure has turned up for your shelf: ${treasure.name.charAt(0).toLowerCase()}${treasure.name.slice(1)}.`)
  }

  // ── The player's own sky ──
  const sky = constellations(after)
  const formed = sky.slice(before.sky?.length ?? 0)
  if (formed.length) {
    const c = formed[formed.length - 1]
    const clusters = c.stars.filter((s) => lookOf(s) === "cluster").length
    tell(speak([...FORMING_LINES[(c.number - 1) % FORMING_LINES.length]], prefs))
    results.push(`Your last ${clusters} star clusters have joined into a constellation of your own, to remind you of the effort and the intention in them. It hangs in the control room window, and the cabin door starts a fresh chart. Every star is still yours, under “Your sky”.`)
  }
  const named = sky.find((c) => c.name && before.sky?.some((b) => b.until === c.until && !b.name))
  if (named) {
    title = named.title
    tell(speak([namedLine(named.title), ...named.told.story, ...(standalone ? [] : [huntHint(named).line])], prefs), true)
    results.push(`${named.title} is in your sky.${standalone ? "" : ` Its hint for the star hunt in Swarm Space: look for ${huntHint(named).figure}.`}`)
  }
  const lit = after.sky?.find((e) => e.light && before.sky?.some((b) => b.until === e.until && !b.light))
  if (lit?.light) {
    title = "A light, passed on"
    tell(speak([{ speaker: "Roger", text: "One lantern has left the ship. I have not asked where it is going. I would like that noted." }], prefs), true)
    results.push(`A small lantern is on its way to ${crewmateName(lit.light.to)}’s cabin with your line on it. That’s all it says.`)
  }
  const hung = after.lanterns?.find((l) => !before.lanterns?.some((b) => b.id === l.id))
  if (hung) {
    title = `A light from ${hung.from}`
    results.push(`There’s a small lantern in your cabin. The line on it reads: “${hung.line}” No reply is needed.`)
  }

  const friendly = after.company?.stars.find((s) => !before.company?.stars.some((b) => b.id === s.id))
  if (friendly) {
    title = `A star from ${friendly.name}`
    results.push(friendly.line ? `${friendly.name} sent you a star. “${friendly.line}” No reply is needed.` : `${friendly.name} sent you a star. No reply is needed.`)
  }

  if (after.course && !before.course) {
    const option = COURSES[after.course]
    title = option.label
    tell(speak(option.chosen, prefs), true)
    results.push(option.result, COURSE_EPILOGUE)
  }

  // ── Goals over the years: the pace, a way back, and what has become second nature ──
  const answer = after.pace?.said?.at(-1)
  if (answer && (after.pace?.said?.length ?? 0) > (before.pace?.said?.length ?? 0)) {
    title = answer.yes ? "A new pace, from tomorrow" : "Not now"
    tell(speak([...(answer.yes ? PACE_YES : PACE_NOT_NOW)], prefs), true)
    results.push(answer.yes ? "Today stays as it is. If things get harder, the pace eases by itself." : "Everything stays as it is. Captain Otto won’t ask again for at least a month.")
  }
  const hadAside = new Set(before.aside)
  const aside = (after.aside ?? []).filter((a) => !hadAside.has(a))
  if (after.back && after.back !== before.back) {
    title = "Back aboard"
    tell(speak([...BACK_LINES], prefs), true)
    results.push(
      !after.goals.length
        ? "An empty list, for whatever you’d like on it. The old goals are resting, and any of them can come back."
        : aside.length
          ? `${after.goals.length === 1 ? "One thing" : `${after.goals.length} things`} on the list. The rest are resting, and any of them can come back.`
          : "Your list is just as you left it.",
    )
  } else if (aside.length && aside[0].why === "done") {
    title = `${labelFor(aside[0].goal)} · second nature`
    tell(speak([...SEND_OFFS[(secondNature(after).length - 1) % SEND_OFFS.length]], prefs), true)
    results.push(`You’ve done it ${timesDone(after, aside[0].goal.id)} times, and it doesn’t need the list any more. Every star stays yours. If you’d like it back, it’s under “Off the list”.`)
  }

  // ── Voyage 2 ──
  const newChapters = (["tavern", "flower"] as const).filter((c) => chapterOpen(after, c) && !chapterOpen(before, c))
  const newQuests = after.goals.filter((g) => catalogueQuest(g.id) && !before.goals.some((b) => b.id === g.id))
  let chapterArt: SceneArt | undefined
  if (newChapters.length) {
    const c = newChapters[0]
    const opening = chapterOpeningScene(c, prefs)
    title = opening.title
    if (after.laterCourse === c && !before.laterCourse && before.course) tell(speak(CHAPTERS[before.course].other.lines, prefs), true)
    tell(opening.lines, true)
    results.push(opening.result)
    chapterArt = opening.art
  } else if (newQuests.length && !newDone.length) {
    const q = catalogueQuest(newQuests[0].id)!
    title = `${q.label} · on your list`
    tell(speak(q.accept, prefs), true)
    results.push(`Added to the end of today’s list. ${q.giver} will be glad of it whenever you get to it.`)
  }
  for (const c of ["tavern", "flower"] as const) {
    const was = cluesFound(before, c).length
    const now = cluesFound(after, c).length
    if (now <= was) continue
    results.push(progressText(CHAPTERS[c], now))
    if (now >= CLUES_TO_FINALE && was < CLUES_TO_FINALE) {
      title = c === "tavern" ? "The floorboard" : "The porthole garden"
      tell(finaleLines(c, prefs), true)
      results.push(CHAPTERS[c].finaleResult)
      chapterArt = SCENE_ART[c]
    }
  }

  // ── Ship rooms: Botty's chest in the control room ──
  if (after.chestOpen && !before.chestOpen) {
    title = "Botty’s chest"
    tell(speak(CHEST.opening, prefs), true)
    results.push(CHEST.openingResult)
    chapterArt = CHEST_ART.open
  }

  if (after.lastPage && !before.lastPage) {
    title = LAST_PAGE.title
    tell(speak(LAST_PAGE.lines, prefs), true)
    results.push(LAST_PAGE.result)
    chapterArt = SCENE_ART.milestone
  }

  // A keepsake from one of the show's places has some of a pirate's change under it.
  const under = newDone.length ? doubloonsFound(after) - doubloonsFound(before) : 0
  if (standalone && under > 0) results.push(`There were ${under} dubbloons under it. They’re in your sea chest.`)

  if (!title && !results.length) return null
  // With only a few words, the crew say one thing: the story if there is one, or else the first reaction.
  const stories = said.filter((x) => x.story)
  const heard = speaksAt(prefs, "chatty") ? said : stories.length ? stories : said.slice(0, 1)
  // Nobody chatters over a story, or on a day somebody has said is hard.
  const more = speaksAt(prefs, "nonstop") && !stories.length && !lowToday(after) && (newDone.length > 0 || after.steps.length > before.steps.length)
  // Nobody is overheard before they've been introduced.
  const next = more ? overheard(after.completed.length + after.steps.length, (lines) => allKnown(after, lines)) : []
  // The first practice token gets the MTCG flight; later star clusters keep the bridge crew.
  const firstToken = !standalone && reached && progress(after).milestones === 1
  const art = chapterArt ?? (after.course && !before.course ? SCENE_ART[after.course] : undefined) ?? (firstToken ? SCENE_ART.token : reached ? SCENE_ART.milestone : undefined)
  return {
    title: title || "Ship’s log",
    lines: heard.flatMap((x) => x.lines),
    ...(next.length ? { overheard: next } : {}),
    result: results.join(" "),
    stars: newStars.map(lookOf),
    reward: reached,
    ...(newDone.length && newDone[0].goal !== COMPANY_GOAL ? { goal: newDone[0].goal } : {}),
    ...(art ? { art } : {}),
  }
}

/** The first thing a new crew member sees: no questionnaire, just the cabin. */
export function openingScene(prefs: CrewPrefs = DEFAULT_PREFS): Scene {
  return {
    title: "Your cabin aboard The Raven",
    lines: speak(
      [
        { speaker: "Roger", text: "Good morning. You are in your bunk. I have checked." },
        { speaker: "Mike", text: "Dude. No rush. Whenever you’re ready." },
      ],
      prefs,
    ),
    result: "The ship is in orbit. Bob the Green Cat is asleep on the only clean towel. The bunk is very comfortable.",
    stars: [],
    reward: false,
    art: SCENE_ART.boarding,
  }
}

const daysBetween = (a: LocalDay, b: LocalDay) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000)

/**
 * What Roger says when a player comes back. Nothing is ever overdue, and a
 * long absence earns a welcome, never a summary of what was missed.
 * Null on a first visit.
 */
export function welcomeScene(v: Voyage, today: LocalDay, prefs: CrewPrefs = DEFAULT_PREFS): Scene | null {
  if (!v.completed.length) return null
  // Day 2: the first visit after Voyage 2 opens begins with its chapter, until a quest is taken on.
  const day = today > v.day ? today : v.day
  for (const c of [v.course, v.laterCourse]) {
    if (c && chapterOpen(v, c, day) && !v.goals.some((g) => catalogueQuest(g.id)?.chapter === c) && !cluesFound(v, c).length) {
      return chapterOpeningScene(c, prefs)
    }
  }
  const last = v.completed.reduce((d, c) => (c.day > d ? c.day : d), v.completed[0].day)
  const away = Math.max(0, daysBetween(last, today))
  const stars = v.stars.length
  const result = `Your ${stars} ${stars === 1 ? "star is" : "stars are"} still ${v.sky?.length ? "here" : "on the chart"}.`
  const rose = paceRoseSinceLastJob(v, today)
  if (rose && rose > 1) {
    const rules = PACE[rose]
    return {
      title: `New pace: ${rules.name}`,
      lines: speak([...PACE_RISE_LINES[rose as Exclude<typeof rose, 1>]], prefs),
      result: `${result} The new pace starts today. ${rules.summary} If things get harder, the pace eases by itself.`,
      stars: [],
      reward: false,
      art: SCENE_ART.milestone,
    }
  }
  if (away === 0) {
    return {
      title: "Back aboard",
      lines: speak([{ speaker: "Roger", text: "Welcome back aboard. Everything is where you left it, including Bob." }], prefs),
      result,
      stars: [],
      reward: false,
    }
  }
  if (away < 7) {
    return {
      title: "A new morning",
      lines: speak(
        [
          { speaker: "Roger", text: "Good morning. Nothing is overdue. I checked twice." },
          { speaker: "Mike", text: "He did. It was weird." },
        ],
        prefs,
      ),
      result: `${result} Today’s list is fresh.`,
      stars: [],
      reward: false,
      art: SCENE_ART.morning,
    }
  }
  return {
    title: "Welcome back",
    lines: speak(
      [
        { speaker: "Roger", text: `Welcome back. You were away ${away} days. The ship carried on, and your bunk is exactly where you left it.` },
        { speaker: "Captain Otto", text: "Good to have you aboard. Same as always." },
      ],
      prefs,
    ),
    result: `${result} Nothing was lost while you were away. Today’s list is fresh.`,
    stars: [],
    reward: false,
    art: SCENE_ART.homecoming,
  }
}
