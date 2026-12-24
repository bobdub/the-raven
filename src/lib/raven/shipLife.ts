/**
 * The Raven · life aboard: what the crew are up to while you're here.
 *
 * Small scenes that happen whether or not anything gets done. Looking earns
 * nothing, asks for nothing and isn't kept, so company never has to be worked
 * for. The scenes are proposed, not DWMW history (docs/dwmw-canon.md). Death is
 * in none of them, because he only comes when invited.
 */
import type { Line } from "./crew"

export type PartOfDay = "morning" | "day" | "evening" | "night"

export interface ShipScene {
  part: PartOfDay
  /** Where it's happening, as in “In the galley”. */
  where: string
  /** What you'd see, in plain words. */
  sight: string
  lines: readonly Line[]
}

const s = (part: PartOfDay, where: string, sight: string, ...lines: Array<[string, string]>): ShipScene => ({
  part,
  where,
  sight,
  lines: lines.map(([speaker, text]) => ({ speaker, text })),
})

export const SHIP_LIFE: readonly ShipScene[] = [
  s("morning", "In the galley", "Robert is holding a slice of toast at arm’s length. It is humming.", ["Robert", "It’s only warm. It’s warm in B flat."], ["Captain Otto", "Leave it be. I can use that."]),
  s("morning", "In the control room", "Every screen is showing the same small green paw.", ["Roger", "Good morning. The ship is being flown by a cat, who is asleep. Our course has not changed."], ["Bob", "I’m not steering. I’m on it."]),
  s("morning", "In the corridor", "Mike is looking at a cupboard door that’s hanging by one hinge.", ["Mike", "That’s gonna fall, dude."], ["Lord Edworthy", "When?"], ["Mike", "(The door falls.) Like, soon."]),
  s("morning", "By the window", "Dan is letting the light through a jam jar.", ["Dan", "A jar and a sunrise. I don’t know what to call it yet, so I’m letting it stay."]),
  s("day", "At the long table", "Lord Edworthy has unrolled a poster. It covers the table, two chairs and Bob.", ["Lord Edworthy", "It says that we exist. I felt we should start there."], ["Bob", "(from underneath) It’s nice under here."]),
  s("day", "In the control room", "Botty is explaining a chart to an empty chair.", ["Botty", "AND THAT IS WHY IT WENT UP. ANY QUESTIONS? NO? EXCELLENT CLASS."], ["Roger", "The chair has a question. It is a squeak. I have passed it on."]),
  s("day", "In the galley", "Six cups are out, and nobody can say whose the sixth one is.", ["Mike", "Maybe it’s, like, a spare."], ["Robert", "The orb says it’s Thursday’s."]),
  s("day", "On the stairs", "Storyella is flying slow circles round a dead lightbulb. It comes on.", ["Storyella", "oooooooooo"], ["Roger", "She says it only wanted to be asked. The fuse report disagrees."]),
  s("evening", "By the hearth in the tavern", "Captain Otto is playing four notes on his bass, over and over, very quietly.", ["Captain Otto", "There’s a fifth one. I’m in no hurry to meet it."], ["Dan", "I can hear where it’s going to be."]),
  s("evening", "In the cabin corridor", "Bob is sitting outside a closed door. It isn’t locked.", ["Roger", "You are able to push it."], ["Bob", "I know. I like it as a door at the moment."]),
  s("evening", "In the tavern", "Robert’s orb is on the bar, showing a smaller bar with a smaller orb on it.", ["Robert", "I’ve looked eleven orbs down. It’s bars all the way."], ["Mike", "Is anybody serving in any of them?"]),
  s("evening", "At the long table", "The crew are playing a board game. There is no board.", ["Lord Edworthy", "I believe I am winning."], ["Mike", "Dude, we haven’t started."], ["Bob", "I have."]),
  s("night", "In the control room", "The lights are down to amber. Captain Otto is at the window with two cups.", ["Captain Otto", "One’s for whoever turns up. Nobody has to."]),
  s("night", "Somewhere in the walls", "The engines are turning over slowly, like something asleep.", ["Roger", "(very quietly) All crew present. All kettles off. I am only saying it because I like how it sounds."]),
  s("night", "In the galley", "The only light is from two round teal eyes at counter height.", ["Botty", "(whispering, in small letters) i am charging. i am also guarding the biscuits. so far there have been no biscuits stolen except by me."]),
  s("night", "By the porthole", "Bob and Storyella are watching a star that isn’t doing anything.", ["Bob", "It’s good, isn’t it?"], ["Storyella", "oooooooooo (very softly)"]),
]

export const partOfDay = (hour: number): PartOfDay => (hour >= 5 && hour < 11 ? "morning" : hour >= 11 && hour < 17 ? "day" : hour >= 17 && hour < 22 ? "evening" : "night")

/** The n-th look at this time of day, starting somewhere different each day. */
export function shipScene(day: string, hour: number, n = 0): ShipScene {
  const now = SHIP_LIFE.filter((x) => x.part === partOfDay(hour))
  const start = Math.floor(Date.parse(`${day}T12:00:00Z`) / 86_400_000) || 0
  return now[(start + n) % now.length]
}
