/**
 * The Raven · the DWMW places Bob has been to, and what she brought home.
 *
 * Worked out from the save, so nothing new is stored: a place is known once
 * its story has been heard, and its keepsake is found the first time its job
 * is done. Stories and places are in careLines.ts, jobs in questCatalogue.ts.
 */
import { tripsHeard } from "./care"
import { PLACE_TRIPS, placeKnown, type Adventure, type Place } from "./careLines"
import { catalogueQuest, type CatalogueQuest } from "./questCatalogue"
import { CREW_JOURNEYS, OTHER_TIMELINES, prizeGrade, prizes, routeFor, routeOf, storyOf, type SailingId, type VoyageRoute } from "./sailings"
import type { Voyage } from "./voyage"

export interface PlaceState {
  trip: Adventure
  place: Place
  quest: CatalogueQuest
  accepted: boolean
  /** Its keepsake is on the shelf. */
  found: boolean
}

/** The places Bob has told this player about, in the order she went. */
export const placesKnown = (v: Voyage): PlaceState[] =>
  PLACE_TRIPS.filter((t) => placeKnown(t.place.quest, tripsHeard(v))).map((trip) => ({
    trip,
    place: trip.place,
    quest: catalogueQuest(trip.place.quest)!,
    accepted: v.goals.some((g) => g.id === trip.place.quest),
    found: keepsakeFound(v, trip.place),
  }))

export const keepsakeFound = (v: Voyage, place: Place): boolean => v.completed.some((c) => c.goal === place.quest)

/** Every place's keepsake, and whether it's been found, for the top of the cabin shelf. */
export const keepsakes = (v: Voyage): Array<{ place: Place; found: boolean }> => PLACE_TRIPS.map(({ place }) => ({ place, found: keepsakeFound(v, place) }))

/**
 * What stands along the top of the cabin shelf: each place's keepsake in its
 * own spot, then the two chapters. A prize from a harder voyage takes the
 * keepsake's place, bigger and in more colours.
 */
export function shelfTop(v: Voyage): Array<{ icon: string | null; prize?: { colours: readonly string[]; grade: number } }> {
  const won = prizes(v)
  const spot = (id: SailingId, icon: string | null) => {
    const best = won.find((s) => s.voyage === id)
    return best ? { icon: storyOf(id, best.level).prize.icon, prize: { colours: routeOf(id).colours, grade: prizeGrade(best.level) } } : { icon }
  }
  return [...keepsakes(v).map(({ place, found }) => spot(routeFor(place.quest)!.id, found ? place.icon : null)), spot("tavern", null), spot("flower", null)]
}

type OnLedge = { icon: string; name: string; prize: { colours: readonly string[]; grade: number } }

/** The best prize from each journey with the crew, for the ledge over the bunk. An empty place is null. */
export const crewLedge = (v: Voyage): Array<OnLedge | null> => bestFrom(v, CREW_JOURNEYS)
/** The same from each other timeline, for the ledge over the desk. */
export const timelineLedge = (v: Voyage): Array<OnLedge | null> => bestFrom(v, OTHER_TIMELINES)

function bestFrom(v: Voyage, routes: readonly VoyageRoute[]): Array<OnLedge | null> {
  const won = prizes(v)
  return routes.map(({ id, colours }) => {
    const best = won.find((s) => s.voyage === id)
    return best ? { ...storyOf(id, best.level).prize, prize: { colours, grade: prizeGrade(best.level) } } : null
  })
}
