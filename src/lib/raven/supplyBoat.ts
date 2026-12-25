/**
 * The Raven · the supply boat: something new for the cabin shop every month,
 * for as long as somebody is aboard.
 *
 * bobdub, 25 December 2026: “people could be using the app for 2 or more years
 * - so they need an ongoing involvement not something that is over and done
 * with”. The first boat comes with the first dubbloons, then one every 30
 * days. They come whether or not anybody is there to see them, and what they
 * bring stays for good, so an absence misses nothing. After the two years
 * written here, the same things come again in finer editions.
 *
 * All Proposed, for bobdub to approve (docs/dwmw-canon.md).
 */
import { lines } from "./bobStories"
import type { Line } from "./crew"

export interface Cargo {
  icon: string
  name: string
  about: string
  price: number
  /** When the boat comes in. */
  scene: string
  /** When it's bought. */
  bought: string
}
const c = (icon: string, price: number, name: string, about: string, scene: string, bought: string): Cargo => ({ icon, price, name, about, scene, bought })

export const CARGO: readonly Cargo[] = [
  c("🫖", 60, "A teapot with two spouts", "For pouring in company, or in a hurry.", "Roger: A boat is alongside. It appears to be mostly teapot. || Death: I’ll get the door.", "Death: One for you and one for whoever turns up."),
  c("🎸", 70, "A guitar with one good string", "The other five are thinking about it.", "Mike: They’ve sent a guitar. || Captain Otto: How many strings? || Mike: Enough.", "Captain Otto: One string, played honestly, is an orchestra that has made up its mind."),
  c("🧸", 60, "A bear who has seen things", "He isn’t going to talk about it.", "Bob: There’s a bear in the box. || Lord Edworthy: Alive? || Bob: He’s deciding.", "Bob: He’s had my towel. I’ve let him."),
  c("🕰️", 80, "A clock that’s always nearly teatime", "Correct once a day, and hopeful for the rest.", "Roger: The new clock is wrong. || Death: By how much? || Roger: By one cup.", "Death: That’s the best time. It hasn’t happened yet, and it’s about to."),
  c("🪴", 70, "A plant that leans in", "It isn’t reading over your shoulder. It’s just interested.", "Dan: Somebody’s sent a plant. || Roger: It is growing towards the conversation. || Dan: Then don’t stop.", "Dan: Say good morning to it. It’s been working on a reply."),
  c("🧶", 60, "A ball of wool with no end", "Robert has looked. There isn’t one.", "Robert: I’ve been unwinding it since breakfast. || Mike: Dude. Where’s it all going? || Robert: Behind me.", "Bob: I’ve got hold of a bit. I don’t know which bit. Nobody does."),
  c("🎁", 90, "A hatbox with a smaller one inside", "And so on, down to a thimble.", "Lord Edworthy: At last, some proper cargo. || Bob: There’s another one in it. || Lord Edworthy: One for each mood.", "Lord Edworthy: Try the third hat. It says “available, but only just”."),
  c("📻", 90, "A radio that gets yesterday", "The news is much calmer when you know how it went.", "Roger: The radio is receiving yesterday. || Mike: Anything good? || Roger: We were on it. We had soup.", "Roger: I have checked its forecast against my records. It has never been wrong."),
  c("🐙", 80, "A brass octopus", "Holds eight things. Won’t say which.", "Captain Otto: What does it do? || Roger: It has eight of our spoons. || Captain Otto: A quartermaster, then.", "Mike: It’s got my other slipper. No, wait. It’s got a different other slipper."),
  c("🪆", 90, "A doll with everybody in it", "The smallest one is asleep.", "Bob: There’s a lady in the lady. || Robert: There always is. || Bob: The last one’s a cat.", "Bob: I’m the middle. All of them said so."),
  c("🧿", 80, "A glass eye that minds its own business", "Looks slightly to the left of you.", "Robert: It sees all. || Mike: It’s facing the wall, dude. || Robert: It sees all of the wall.", "Robert: The orb is a little jealous. They’ve been put on different shelves."),
  c("🎠", 120, "One horse off a carousel", "Still going round, in its own time.", "Bob: The horse says it’s been everywhere. || Roger: It has been in a circle. || Bob: It’s been everywhere on the circle.", "Captain Otto: A steed. It knows one road, and it has never been late."),
  c("🗿", 90, "A very small ancient head", "It has opinions about the lamp.", "Lord Edworthy: He looks displeased. || Dan: He looks like someone who’s listened for a thousand years. || Lord Edworthy: Yes. That.", "Lord Edworthy: I have introduced myself twice. I believe we’re getting on."),
  c("🛎️", 80, "A bell for ringing yourself up", "Press it and somebody comes. It’s you.", "Botty: SERVICE BELL ACQUIRED. I SHALL PRESS IT. (presses it) I HAVE ARRIVED. || Mike: Good service. || Botty: FIVE STARS.", "Botty: I HAVE BEEN CALLED FORTY TIMES. EACH TIME IT WAS IMPORTANT. IT WAS ME."),
  c("🪕", 100, "A banjo, mostly for the look of it", "Captain Otto has promised.", "Captain Otto: A banjo. || Mike: You said only for the look of it. || Captain Otto: It’s looking at me.", "Captain Otto: I shall hang it up. I shall hang it up after this one."),
  c("🦉", 100, "An owl who asks the wrong question", "Instead of “who”, it says “when”.", "Roger: The owl has asked me when. || Bob: When what? || Roger: That is exactly what I said.", "Robert: It’s a perfectly good question. I’ve been answering “soon”."),
  c("🧊", 90, "An ice cube from a famous winter", "Hasn’t melted. Doesn’t want to discuss it.", "Mike: Who sends one ice cube? || Roger: The label says “the last one”. || Mike: Okay. Respect.", "Mike: It’s staying out of my drink. I’m staying out of its business."),
  c("🎻", 110, "A violin that’s good at the sad part", "It’s also fine at the bit after.", "Dan: Wood, and a horse’s tail, and somebody missing somebody. || Storyella: oooooooooo || Roger: Translation: “play it again, she wasn’t ready”.", "Dan: Leave the case open. It likes to hear how the day went."),
  c("🪭", 90, "A fan that used to belong to a breeze", "Opens with a small sigh.", "Lord Edworthy: Exquisite. One flutter means “perhaps”. || Bob: What’s two? || Lord Edworthy: “It’s warm in here.”", "Lord Edworthy: I have practised. Roger believes I am signalling a ship."),
  c("🔮", 120, "A second-hand crystal ball", "Shows the previous owner’s future. He’s fine.", "Robert: Somebody else’s orb. || Mike: What’s it showing? || Robert: A man buying a hat. He’s thrilled with it.", "Robert: He’s wearing the hat now. I don’t know why I’m so pleased for him."),
  c("🗝️", 100, "A key to somewhere friendly", "No address. It gets warm when you’re close.", "Bob: It’s warm. || Roger: You are sitting on it. || Bob: So I’m close.", "Captain Otto: Most doors are friendly. They only look stern because they’re shut."),
  c("🦚", 130, "A peacock’s second-best feather", "He’s wearing the best one.", "Lord Edworthy: Only the second-best? || Dan: He wrote a note. It says he’s sorry, and to come and see the other one. || Lord Edworthy: Then all is forgiven.", "Storyella: oooooooooo"),
  c("🪞", 120, "A mirror that’s pleased to see you", "It was like that when it arrived.", "Mike: It smiled first. || Robert: That isn’t how mirrors work. || Mike: Tell it that. Look at its little face.", "Mike: I’m gonna walk past it a normal amount. (walks past it)"),
  c("🎂", 150, "A cake for two years aboard", "Somebody has already had the corner.", "Roger: Two years. The boat has brought a cake. || Death: I’ll cut it. || Bob: There’s a bit gone. || Roger: There is always a bit gone.", "Bob: I saved you the piece I was standing on."),
]

/** After the two years above. The boats bring the same things again, in these. */
export const EDITIONS = [
  { name: "in gold", colour: "#ffcf4a" },
  { name: "in starlight", colour: "#9fd0ff" },
  { name: "in green glass", colour: "#6fe39a" },
  { name: "in moonstone", colour: "#d9c8ff" },
] as const

const LATER = [
  "Roger: A boat is alongside. I recognise the knock. || Bob: They’ve done it again, but shinier.",
  "Captain Otto: They’ve sent the good one this time. || Mike: What was wrong with the other one? || Captain Otto: Nothing. That’s why they made another.",
  "Lord Edworthy: Ah. The special edition. || Botty: SAME OBJECT. MORE OBJECT.",
  "Dan: The old one and the new one, side by side. || Roger: They are comparing notes.",
]

export const BOAT_DAYS = 30

export interface Boat extends Omit<Cargo, "scene"> {
  /** 1 for the first. */
  n: number
  scene: Line[]
  /** The finer edition's colour, from the third year. */
  edition?: string
}

/** What the n-th boat brings, from 1, without end. */
export function boat(n: number): Boat {
  const at = (n - 1) % CARGO.length
  const round = Math.floor((n - 1) / CARGO.length)
  const { scene, ...cargo } = CARGO[at]
  if (!round) return { ...cargo, n, scene: lines(scene) }
  const edition = EDITIONS[(round - 1) % EDITIONS.length]
  const again = Math.floor((round - 1) / EDITIONS.length)
  return { ...cargo, n, name: `${cargo.name}, ${edition.name}${again ? `, number ${again + 1}` : ""}`, price: cargo.price + 100 * Math.min(round, 4), scene: lines(LATER[(n - 1) % LATER.length]), edition: edition.colour }
}
