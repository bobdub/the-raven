/**
 * The Raven · achievements a friend can be shown, and can like.
 *
 * bobdub, 28 December 2026: “so the you can like each other's achievements on
 * the app”. The parcels that carry them are in friends.ts.
 *
 * An achievement travels as a short id, and the friend's app looks up the name.
 * So nothing can say which goals it took, on what days, or what a star was for.
 * Constellations have their own way of being shown, in sharedSky.ts.
 *
 * Ids are in people's messages and saves, so never change what one means.
 */
import { emberState } from "./care"
import { STAGES, emberNow } from "./ember"
import { afterEpisode, stubsOf, whereOnShelf } from "./episodes"
import { PAIR_VOYAGES } from "./friendLines"
import { LESSONS, isLesson } from "./lessons"
import { pathOn } from "./paths"
import { isSailingId, prizes, routeOf, storyOf } from "./sailings"
import { treasureAt, treasures } from "./treasures"
import type { Voyage } from "./voyage"
import { ACTIVITIES, isActivity } from "./wallet"

export interface Achievement {
  id: string
  icon: string
  name: string
  /** What kind of thing it is, in a few words. */
  kind: string
}

/** Far past what anybody could reach, so a made-up link can't ask for something enormous. */
const MOST = 9999

/** What an id stands for, or null if this version doesn't know it. The id may have come from anybody. */
export function achievementOf(id: string): Achievement | null {
  const m = /^([a-z]+)\.([A-Za-z0-9_-]{1,40})(?:\.(\d{1,4}))?$/.exec(id)
  if (!m) return null
  const [, kind, what, level] = m
  if ((kind === "prize") !== (level !== undefined)) return null
  const n = /^(0|[1-9]\d{0,3})$/.test(what) ? Number(what) : -1
  switch (kind) {
    case "treasure": {
      if (n < 0 || n > MOST) return null
      const { icon, name } = treasureAt(n)
      return { id, icon, name, kind: "A treasure" }
    }
    case "prize": {
      const at = Number(level)
      if (!isSailingId(what) || String(at) !== level || at < (routeOf(what).trip ? 1 : 2)) return null
      const { icon, name } = storyOf(what, at).prize
      return { id, icon, name, kind: `Brought home from ${routeOf(what).name}` }
    }
    case "pair": {
      const to = PAIR_VOYAGES[n]
      return to ? { id, icon: to.icon, name: to.prize, kind: `Brought home with a friend from ${to.name}` } : null
    }
    case "ember":
      return n > 0 && STAGES[n] ? { id, icon: "🐉", name: `Ember, ${STAGES[n].name.toLowerCase()}`, kind: "Grown up a little" } : null
    case "stub": {
      return afterEpisode(what) ? { id, icon: "🎟️", name: whereOnShelf(what).title, kind: "A ticket stub, from the quiz after an episode" } : null
    }
    case "flag": {
      const lesson = LESSONS.find((l) => l.id === what)
      return lesson ? { id, icon: "⚑\uFE0E", name: lesson.title, kind: "A signal flag" } : null
    }
    case "trophy": {
      const done = ACTIVITIES.find((a) => a.id === what)
      return done ? { id, icon: "🏆", name: done.trophy, kind: "A practice wallet trophy" } : null
    }
    default:
      return null
  }
}

/** Everything the player could show a friend, newest first within each kind. A path that's switched off keeps its own to itself. */
export function myAchievements(v: Voyage): Achievement[] {
  const ids: string[] = []
  if (pathOn(v, "voyage")) {
    ids.push(...prizes(v).map((s) => `prize.${s.voyage}.${s.level}`).reverse())
    ids.push(...[...new Set((v.friends?.sails ?? []).filter((s) => s.home).map((s) => `pair.${s.w}`))].reverse())
    const { stage } = emberNow(v)
    if (emberState(v).stage === "hatched" && stage > 0) ids.push(`ember.${stage}`)
    ids.push(...treasures(v).map((_, i) => `treasure.${i}`).reverse())
  }
  ids.push(...stubsOf(v).map((e) => `stub.${e.videoId}`).reverse())
  if (pathOn(v, "crew")) ids.push(...(v.paths?.lessons ?? []).filter(isLesson).map((l) => `flag.${l}`).reverse())
  if (pathOn(v, "wallet")) ids.push(...(v.paths?.purse?.done ?? []).filter(isActivity).map((a) => `trophy.${a}`).reverse())
  return ids.flatMap((id) => achievementOf(id) ?? [])
}
