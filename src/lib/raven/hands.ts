/**
 * The Raven · what a few of the crew will let you hold (RavenHands.tsx).
 * The words are Claude's, waiting for bobdub (docs/dwmw-canon.md). Dan's
 * Flower-Song, Robert's puzzles and Otto's bass are established.
 */
import type { Line } from "./crew"

type Thing = readonly [icon: string, name: string]

/** Pictures for Dan's Flower-Song, a trayful at a time. Any two on a tray can go together. */
export const DAN_THINGS: readonly (readonly Thing[])[] = [
  [["🦋", "a moth"], ["🫖", "a teapot"], ["🌙", "the moon"], ["🧦", "a wet sock"], ["🔔", "a small bell"], ["🥄", "a teaspoon"]],
  [["🌧️", "the rain"], ["🪜", "a ladder"], ["🍞", "warm bread"], ["🐝", "a bee"], ["🗝️", "an old key"], ["🪟", "a window"]],
  [["🍂", "a dry leaf"], ["🚌", "a night bus"], ["🧂", "some salt"], ["🎈", "a balloon"], ["🪨", "a stone"], ["🕯️", "a candle"]],
]

/** A bass, tuned an octave up so a phone's speaker can manage it. */
export const STRINGS = [
  { note: "E", name: "Lowest", hz: 82.41, thick: 7 },
  { note: "A", name: "Second", hz: 110, thick: 5 },
  { note: "D", name: "Third", hz: 146.83, thick: 4 },
  { note: "G", name: "Highest", hz: 196, thick: 2 },
] as const

/** Once all four have been played, in any order. */
export const BASS_LINE: Line = { speaker: "Captain Otto", text: "That’s all four of them awake. Play them in any order you like. The sea does." }
