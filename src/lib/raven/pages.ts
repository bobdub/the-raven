/**
 * The Raven · the self-care app's pages, the menu bar at the top, and where to find things.
 *
 * The bar never has more than five buttons. The paths somebody chose come
 * first, and whatever doesn't fit is on the More page. Everything folded away
 * or not reached yet is in FINDS, so there is one place to look for it all.
 */
import { likesHad, shownHad, skiesHad } from "./friends"
import { emberState } from "./care"
import { introduced, introducing, pageOpen, type IntroId } from "./intro"
import { doubloonsShown } from "./doubloons"
import { treasures } from "./treasures"
import { pathOn, type Path } from "./paths"
import { progress } from "./rewards"
import { journeyStates, sailingStates, timelinesOpen } from "./sailings"
import type { Voyage } from "./voyage"

export type Page = "today" | "care" | "friends" | "join" | "wallet" | "crew" | "stars" | "you" | "more"

export interface PageInfo {
  id: Page
  label: string
  icon: string
  /** What's there, for the More page. */
  about: string
  /** Pages with a path show only while that path is on. The others are for everyone. */
  path?: Path
  title?: string
}

/** In the order they take places in the bar. */
export const PAGES: readonly PageInfo[] = [
  { id: "today", label: "Today", icon: "☀", about: "Your list, and Bob", path: "voyage" },
  { id: "care", label: "Care", icon: "♥", about: "How you are, breathing and writing", path: "voyage" },
  { id: "join", label: "Join", icon: "⚑", about: "Joining Swarm Space, by yourself or with a friend", path: "crew", title: "Join the crew" },
  { id: "wallet", label: "Wallet", icon: "◈", about: "A practice wallet, and things to do with it", path: "wallet", title: "Dude, Where’s My Wallet?" },
  { id: "crew", label: "Crew", icon: "☕", about: "People to talk to, and their show to watch" },
  { id: "stars", label: "Stars", icon: "★", about: "Everything you’ve done, your treasures and your sea chest", path: "voyage" },
  { id: "friends", label: "Friends", icon: "✉", about: "Notes, presents and voyages with people you know" },
  { id: "you", label: "You", icon: "⚙", about: "Your paths, settings, reminders and saved copies" },
]

export const MORE: PageInfo = { id: "more", label: "More", icon: "☰", about: "Everything else" }

const BAR = 5

/** Every page the player's paths have, whether or not Otto has got to it. */
export const pagesFor = (v: Pick<Voyage, "paths">): PageInfo[] => PAGES.filter((p) => !p.path || pathOn(v, p.path))

/**
 * The buttons in the bar, and the pages that wait behind More when they don't all fit.
 * `here` is the page on show, which has its button even if somebody got there before Otto did.
 */
export function barFor(v: Voyage, here?: Page): { bar: PageInfo[]; behind: PageInfo[] } {
  const mine = pagesFor(v).filter((p) => p.id === here || pageOpen(v, p.id))
  return mine.length <= BAR ? { bar: mine, behind: [] } : { bar: [...mine.slice(0, BAR - 1), MORE], behind: mine.slice(BAR - 1) }
}

/** The parts of a page that stay folded until somebody opens them. */
export type TuckId = "start" | "harder" | "ship" | "journeys" | "watch" | "stories" | "jobs" | "charts"

export interface Find {
  label: string
  page: Exclude<Page, "more">
  /** The id of the heading to land on. */
  at: string
  /** The fold it's in, if it's in one. */
  tuck?: TuckId
  /** For things that arrive along the way. `until` says how. */
  ready?: (v: Voyage) => boolean
  until?: string
  /** For things on a page everybody has that belong to one path. */
  path?: Path
  /** Comes with this introduction, for somebody Otto is still showing round. */
  intro?: IntroId
}

export const FINDS: readonly Find[] = [
  { label: "Your list", page: "today", at: "raven-next" },
  { label: "Goals off the list", page: "today", at: "raven-aside", ready: (v) => !!v.aside?.length, until: "after you’ve let a goal rest" },
  { label: "Two easy ways to start", page: "today", at: "raven-where", tuck: "start", intro: "robert" },
  { label: "Bob", page: "today", at: "raven-bob", intro: "bob" },
  { label: "Ember", page: "today", at: "raven-ember", ready: (v) => emberState(v).stage !== "none", until: "after a few of Bob’s adventures", intro: "bob" },
  { label: "Look around the ship", page: "today", at: "raven-look", tuck: "ship", intro: "roger" },
  { label: "Harder voyages", page: "today", at: "raven-sailings", tuck: "harder", ready: (v) => sailingStates(v).length > 0, until: "after you’ve finished a voyage once", intro: "voyages" },
  { label: "Say how you are", page: "care", at: "raven-mood" },
  { label: "Breathe", page: "care", at: "raven-breathe" },
  { label: "Write something down", page: "care", at: "raven-write", intro: "dan" },
  { label: "The Sick Bay: your people’s numbers, appointments and reminders", page: "you", at: "raven-sick" },
  { label: "Join the Swarm community, step by step", page: "join", at: "raven-community" },
  { label: "A first visit to Swarm Space", page: "join", at: "raven-visit" },
  { label: "Practise the visit with the crew", page: "join", at: "raven-practise" },
  { label: "A guide for the friend who hosts", page: "join", at: "raven-host" },
  { label: "After your first visit", page: "join", at: "raven-after" },
  { label: "Swarm Space lessons", page: "join", at: "raven-lessons" },
  { label: "Help somebody new, or ask for a helper", page: "join", at: "raven-helpers" },
  { label: "Your practice wallet", page: "wallet", at: "raven-purse" },
  { label: "Things to do with a wallet", page: "wallet", at: "raven-doing" },
  { label: "Practice bounties, token rewards and the donation board", page: "wallet", at: "raven-tavern-board" },
  { label: "Write to the crew", page: "crew", at: "raven-chat" },
  { label: "Talk to the crew", page: "crew", at: "raven-talk" },
  { label: "Journeys with the crew", page: "crew", at: "raven-journeys", tuck: "journeys", ready: (v) => journeyStates(v).length > 0, until: "once you’ve talked to one of the crew", path: "voyage", intro: "voyages" },
  { label: "Other timelines", page: "crew", at: "raven-timelines", tuck: "journeys", ready: timelinesOpen, until: "after your first journey home with the crew", path: "voyage", intro: "voyages" },
  { label: "Videos to watch", page: "crew", at: "raven-creators", tuck: "watch", intro: "storyella" },
  { label: "Episode quests and quizzes", page: "crew", at: "raven-after-episodes", tuck: "watch", intro: "storyella" },
  { label: "Read or write a crew story", page: "crew", at: "raven-stories", tuck: "stories", intro: "storyella" },
  { label: "The crew’s jobs and stories", page: "crew", at: "raven-aboard", tuck: "jobs", path: "voyage", intro: "voyages" },
  { label: "Look back", page: "stars", at: "raven-lookback", ready: (v) => v.completed.length > 0, until: "after your first star" },
  { label: "Your treasure shelf", page: "stars", at: "raven-treasures", ready: (v) => treasures(v).length > 0, until: "after a couple of days" },
  { label: "Your sea chest and the shop", page: "stars", at: "raven-doubloons", ready: doubloonsShown, until: "after Bob’s first adventure" },
  { label: "Your star chart", page: "stars", at: "raven-chart", tuck: "charts" },
  { label: "Your marks", page: "stars", at: "raven-sigils", tuck: "charts" },
  { label: "Your sky", page: "stars", at: "raven-sky", tuck: "charts", ready: (v) => progress(v).milestones > 0 || !!v.lanterns?.length, until: "after your first star cluster" },
  { label: "Buddies, notes and presents", page: "friends", at: "raven-buddies" },
  { label: "Your friend code", page: "friends", at: "raven-code" },
  { label: "Achievements your friends have shown you", page: "friends", at: "raven-their-things", ready: (v) => shownHad(v).length > 0, until: "after a friend shows you one" },
  { label: "Your achievements that friends have liked", page: "friends", at: "raven-likes", ready: (v) => likesHad(v).length > 0, until: "after a friend likes one" },
  { label: "Constellations your friends have shown you", page: "friends", at: "raven-their-sky", ready: (v) => skiesHad(v).length > 0, until: "after a friend shows you one" },
  { label: "Your paths", page: "you", at: "raven-paths", intro: "swarm" },
  { label: "Settings", page: "you", at: "raven-settings" },
  { label: "How the ship looks (also Mood lights, at the top)", page: "you", at: "raven-skins" },
  { label: "How much the crew talk", page: "you", at: "raven-talkative" },
  { label: "A reminder in your calendar", page: "you", at: "raven-calendar", intro: "edworthy" },
  { label: "Save or open a copy", page: "you", at: "raven-backup" },
]

/** Everything on the paths somebody has, that they have been shown. */
export const findsFor = (v: Voyage): Find[] =>
  FINDS.filter((f) => [f.path, PAGES.find((p) => p.id === f.page)!.path].every((p) => !p || pathOn(v, p)) && (!introducing(v) || (pageOpen(v, f.page) && (!f.intro || introduced(v, f.intro)))))
