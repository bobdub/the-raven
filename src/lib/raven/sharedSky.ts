/**
 * The Raven · how a constellation looks from a friend's ship.
 *
 * A constellation's legend is chosen from the part of life most of its stars
 * came from, and every copy of the app holds the same legends. So its real
 * shape, and any name Captain Otto offered, would tell a friend which part
 * that was: The Kettle is always food and drink. Neither may travel.
 *
 * Instead the player picks one of the shapes here, which belong to no part of
 * life and are never used in anybody's own sky, and Captain Otto's names are
 * turned back. Nothing here may depend on which constellation it is for.
 */
import { ALL_LEGENDS, type Legend } from "./legends"

export interface SkyShapeKind extends Pick<Legend, "points" | "lines"> {
  /** In people's messages and saves, so never rename or reuse one. */
  id: string
  /** After "the shape of". */
  name: string
}

/** Seven stars each, like the ones in the window. */
export const SHARED_SHAPES: readonly SkyShapeKind[] = [
  { id: "whale", name: "a whale", points: [[0, 4], [3, 7], [7, 5], [10, 9], [9.5, 3.5], [6, 1.5], [2, 1.5]], lines: [[0, 1, 2, 3, 4, 5, 6, 0]] },
  { id: "cat", name: "a cat", points: [[1, 10], [3.5, 7.5], [6.5, 7.5], [9, 10], [9, 3], [5, 0], [1, 3]], lines: [[0, 1, 2, 3, 4, 5, 6, 0]] },
  { id: "kite", name: "a kite", points: [[5, 10], [8, 7], [5, 3], [2, 7], [6.5, 2], [4, 1], [6, 0]], lines: [[0, 1, 2, 3, 0], [0, 2], [1, 3], [2, 4, 5, 6]] },
  { id: "bell", name: "a bell", points: [[5, 10], [3, 8], [2.5, 4], [0.5, 1], [9.5, 1], [7.5, 4], [7, 8]], lines: [[0, 1, 2, 3, 4, 5, 6, 0]] },
  { id: "crown", name: "a crown", points: [[1, 1], [0, 8], [3, 5], [5, 9.5], [7, 5], [10, 8], [9, 1]], lines: [[0, 1, 2, 3, 4, 5, 6, 0]] },
  { id: "snail", name: "a snail", points: [[0, 0.5], [8, 0.5], [10, 6], [7, 4], [4.5, 7.5], [1.5, 4.5], [4.5, 3.5]], lines: [[0, 1, 2], [1, 3, 4, 5, 6], [5, 0]] },
  { id: "moth", name: "a moth", points: [[5, 2], [5, 7], [0, 9], [1.5, 1], [10, 9], [8.5, 1], [5, 10]], lines: [[0, 1, 2, 3, 0, 5, 4, 1, 6]] },
  { id: "feather", name: "a feather", points: [[0, 0], [2.5, 2.5], [6, 6], [10, 10], [3, 7], [7, 3], [7, 10]], lines: [[0, 1, 2, 3], [1, 4, 6, 3, 5, 1], [4, 2, 5]] },
  { id: "tree", name: "a tree", points: [[5, 0], [5, 3], [1, 3], [9, 3], [2.5, 7], [7.5, 7], [5, 10]], lines: [[0, 1], [2, 1, 3, 5, 6, 4, 2], [4, 5]] },
  { id: "comet", name: "a comet", points: [[10, 9], [8, 10], [6.5, 8], [8.5, 6.5], [0, 6], [1, 1.5], [5.5, 0]], lines: [[0, 1, 2, 3, 0], [1, 4], [2, 5], [3, 6]] },
  { id: "crab", name: "a crab", points: [[2.5, 1], [7.5, 1], [9, 5], [1, 5], [0, 9.5], [10, 9.5], [5, 6.5]], lines: [[0, 1, 2, 6, 3, 0], [3, 4], [2, 5]] },
  { id: "hourglass", name: "an hourglass", points: [[1, 10], [9, 10], [5, 5], [9, 0], [1, 0], [5, 2], [5, 8]], lines: [[0, 1, 2, 3, 4, 2, 0], [6, 2, 5]] },
]

export const sharedShape = (id: string): SkyShapeKind | undefined => SHARED_SHAPES.find((s) => s.id === id)

/** "The Second Kettle", "kettle 12" and "THE KETTLE!" are all one name. */
const plain = (name: string): string =>
  name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{L}\s]/gu, "")
    .trim()
    .replace(/^the\s+/, "")
    .replace(/^(second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\s+/, "")
    .replace(/\s+/g, " ")

const OTTOS = new Set(ALL_LEGENDS.map((l) => plain(l.name)))
/** One of Captain Otto's names, which says which part of life the stars came from. */
export const isOttosName = (name: string): boolean => OTTOS.has(plain(name))
