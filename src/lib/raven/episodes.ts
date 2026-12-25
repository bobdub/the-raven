/**
 * The Raven · after an episode: quests, quizzes and ticket stubs.
 *
 * bobdub, 25 December 2026: “a little quiz that is funny and teaches something”.
 * Rules:
 * - Watching still earns nothing, and nobody is asked whether they watched
 *   (screenings.ts says why). Every quest and quiz is open to everyone from
 *   the first visit.
 * - A quest goes on the list like any other job. It earns its star for being
 *   done, the same as brushing your teeth.
 * - A quiz keeps no score and can't be failed. Finishing one leaves a ticket
 *   stub, which can't become anything else.
 */
import { AFTER_EPISODES, type AfterEpisode } from "./episodeLines"
import { PROGRAMMES, type Programme, type Shelf } from "./creators"
import { pathOn } from "./paths"
import type { Voyage } from "./voyage"

/** Kept in the save. Missing on every save from before this. */
export interface EpisodeBook {
  /** Video ids whose quiz has been finished, in that order. */
  stubs?: string[]
}

export type EpisodeChange = { do: "stub"; episode: string }

export const afterEpisode = (videoId: string): AfterEpisode | undefined => AFTER_EPISODES.find((e) => e.videoId === videoId)

export function changeEpisodes(v: Voyage, c: EpisodeChange): Voyage {
  const stubs = v.episodes?.stubs ?? []
  if (!afterEpisode(c.episode) || stubs.includes(c.episode)) return v
  return { ...v, episodes: { ...v.episodes, stubs: [...stubs, c.episode] } }
}

/** The stubs somebody has. One from a newer version is kept in the save and left out here. */
export const stubsOf = (v: Pick<Voyage, "episodes">): AfterEpisode[] => (v.episodes?.stubs ?? []).flatMap((id) => afterEpisode(id) ?? [])

/** Where a video is on the shelves, so it can be named and played. */
export function whereOnShelf(videoId: string): { shelf: Shelf; programme: Programme; from: number; title: string } {
  for (const { shelf, programme } of PROGRAMMES) {
    const from = programme.videos.findIndex((x) => x.videoId === videoId)
    if (from >= 0) return { shelf, programme, from, title: programme.videos[from].title }
  }
  throw new Error(`not on a shelf: ${videoId}`)
}

/** Jobs go on the list, and the list belongs to My voyage. */
export const questStanding = (v: Voyage, e: AfterEpisode): "no-list" | "on-list" | "done" | "open" =>
  v.goals.some((g) => g.id === e.quest.id) && pathOn(v, "voyage") ? "on-list" : v.completed.some((c) => c.goal === e.quest.id) ? "done" : pathOn(v, "voyage") ? "open" : "no-list"
