/**
 * The Raven · treasures, for the self-care app.
 *
 * bobdub's direction (24 December 2026): “maybe we just use stars and treasure
 * items in this game”. The crew turn one up on a day somebody has looked after
 * themselves. It follows the number of different days, not how much was done
 * in them, so twenty small jobs a day bring no more than one hard one. Worked
 * out from the save on every read, so nothing extra is kept and none can be
 * lost or farmed.
 *
 * Treasures have no price and can't be bought, sold or missed. They come
 * further apart as time goes on and never stop: about 44 in the first two
 * years of days.
 */
import type { Line } from "./crew"
import { caredDays } from "./care"
import { DAY_RULE_FROM, silverDays } from "./rewards"
import type { Voyage } from "./voyage"

export interface Treasure {
  id: string
  name: string
  icon: string
  /** What it is, shown on the shelf. */
  about: string
  /** Who turned it up, and what they said. */
  found: Line
}

const t = (id: string, icon: string, name: string, about: string, speaker: string, text: string): Treasure => ({ id, icon, name, about, found: { speaker, text } })

/** In the order they turn up. Add new ones at the end, so nobody's shelf changes. */
export const TREASURES: readonly Treasure[] = [
  t("teaspoon", "🥄", "The forty-fourth teaspoon", "Robert thought he had found them all.", "Robert", "It was up my sleeve. I have questions for the sleeve."),
  t("button", "🔘", "A button from no known coat", "It fits every buttonhole slightly wrong.", "Mike", "Dude, it was in the sofa. There’s a whole world in there."),
  t("feather", "🪶", "A black feather", "The Raven is made of metal. Nobody has explained this.", "Roger", "It is not mine. I have checked. I would like it kept anyway."),
  t("map", "🗺️", "Half a map", "The half that says “You are here”.", "Captain Otto", "The useful half, if you ask me."),
  t("sock", "🧦", "One warm sock", "Fresh from a towel pile.", "Bob", "I kept it warm for you. I was also asleep on it."),
  t("pollen", "🍯", "A jar of amber pollen", "It glows a little when the room goes quiet.", "Dan", "I was carrying it to a flower. The flower said to bring it here."),
  t("letter", "✉️", "A letter that needed no reply", "Sealed in wax, opened, and completely fine.", "Lord Edworthy", "I feared it for three weeks. It was a leaflet about gutters."),
  t("teacup", "☕", "A small black teacup", "Always the right temperature.", "Death", "I have two. You might like the other one."),
  t("shell", "🐚", "A shell with a tavern in it", "Hold it to your ear and somebody orders soup.", "Bob", "It was on the bar. The bar can still hear itself."),
  t("receipt", "🧾", "A receipt for one sunset", "Paid in full, by nobody.", "Botty", "PRICE: ZERO. VALUE: DOES NOT FIT IN COLUMN."),
  t("compass", "🧭", "A compass that points to the kettle", "North is over there somewhere too.", "Captain Otto", "I have steered by worse."),
  t("bell", "🔔", "A very quiet bell", "It rings only if you’d like it to.", "Storyella", "oooooooooo"),
  t("pebble", "🪨", "A pebble that was once a mountain", "It says it prefers the travelling.", "Robert", "I reversed time on it and got a much bigger problem."),
  t("lamp", "🪔", "The lamp from the first cabin", "Someone left it lit for whoever came next.", "Roger", "It has been on the shelf since before my records begin. Now it is on yours."),
  // 15 to 44 last about two years of days. See `treasureGap`.
  t("thimble", "🪡", "A needle that lost its haystack", "It’s glad of the change.", "Robert", "I was looking for something else. I always am. It’s how I find everything."),
  t("ticket", "🎟️", "A ticket for the return journey", "No date on it. Valid.", "Roger", "I have checked. There is no way to use it up."),
  t("spectacles", "👓", "Spectacles for looking at Tuesdays", "Tuesdays look much better than people say.", "Lord Edworthy", "I wore them on a Wednesday. I shan’t do that again."),
  t("skittle", "🎳", "The skittle that didn’t fall", "The others all speak highly of it.", "Mike", "Dude, it was just standing there. In all that."),
  t("acorn", "🌰", "An acorn with plans", "Large ones. It won’t be hurried.", "Dan", "A small brown thing and a hundred years. I put it where it can see out."),
  t("cork", "🍾", "A cork from a party nobody remembers", "Everybody agrees it was good.", "Captain Otto", "I have the cork. I don’t have the story."),
  t("chalk", "🖍️", "The last inch of a red crayon", "The best inch. It’s been everywhere.", "Bob", "I licked it. It’s not as red as it looks."),
  t("snowflake", "❄️", "Two identical snowflakes", "Not supposed to exist. They’ve asked us to be discreet.", "Roger", "I have logged one of them."),
  t("bookmark", "🔖", "A bookmark from an unwritten book", "It’s at a good bit.", "Death", "I didn’t read ahead. It wouldn’t be fair to the others."),
  t("dice", "🎲", "A die that only rolls fours", "Fair, in its way.", "Botty", "FULLY PREDICTABLE. I HAVE PUT EVERYTHING ON FOUR. NOBODY WILL PLAY WITH ME."),
  t("whistle", "🪈", "A flute that knows one tune", "It’s “just popping out”.", "Storyella", "oooooooooo"),
  t("stamp", "📮", "A stamp from a country with one person in it", "She does her own portrait.", "Lord Edworthy", "I have written to Her Majesty. She replied by return, being also the postman."),
  t("hinge", "🚪", "A hinge from a door that opened", "Most of them do.", "Mike", "It’s not broken. It’s retired."),
  t("anchorcharm", "🧷", "The safety pin that held it all together", "Nobody knew until now.", "Roger", "I have replaced it. The replacement needed eleven bolts."),
  t("yoyo", "🪀", "A yo-yo that comes back later", "Sometimes the next day.", "Robert", "I threw it on Monday. We’re all being very calm about it."),
  t("marble", "🔵", "A marble with a small sea in it", "Tide’s in.", "Captain Otto", "I looked for an hour. There’s a ship. She’s doing well."),
  t("candle", "🕯️", "A candle that’s been burning at one end", "Sensibly.", "Death", "Forty years, it says on the bottom. It looks very well on it."),
  t("crumb", "🍪", "The crumb that got away", "From everybody, for a week.", "Bob", "I know where it was. I was letting it have a run."),
  t("tuningfork", "🎼", "A tuning fork that’s nearly right", "Which is right enough to dance to.", "Dan", "It isn’t out of tune. It’s in tune with something that isn’t here yet."),
  t("medal", "🏅", "A medal for turning up", "Worn thin with use.", "Captain Otto", "The only one I’ve ever seen given to everybody who deserved it."),
  t("fossil", "🦕", "A fossil of something shy", "It’s facing away.", "Robert", "I could bring it back. It would rather I didn’t. We’ve discussed it."),
  t("telegram", "📜", "A telegram that says “never mind”", "It arrived just in time.", "Lord Edworthy", "Two words, and I slept like a child."),
  t("magnifier", "🔍", "A magnifying glass for good news", "It was there. It was just small.", "Roger", "Findings attached. There are more than I had recorded."),
  t("spareheart", "💫", "A compass that’s given up on north", "It points at whoever’s laughing.", "Mike", "It’s been going round and round since dinner."),
  t("firstpage", "📄", "The first page of the ship’s log", "It says: “Well, here goes.”", "Roger", "It is before my records. The handwriting is confident, and there is jam on it."),
  t("islandsand", "⏳", "Sand from an hour well spent", "All of it’s there.", "Dan", "An hour, and somebody who wasn’t counting."),
  t("wishbone", "🦴", "A wishbone nobody would pull", "They each wanted the other to have it.", "Bob", "I only buried it a bit."),
  t("lens", "🎞️", "One frame from the middle of a film", "Nothing is happening. Everybody’s in it.", "Death", "It’s my favourite part. You can tell they thought there’d be plenty more of it."),
  t("thread", "🧵", "The end of the thread", "The one everybody loses.", "Robert", "It was on my sleeve. That’s two things now. I’m going to need another sleeve."),
  t("star", "🌠", "A fallen star, perfectly all right", "It says it was only sitting down.", "Captain Otto", "Leave the window open. If it wants to go back up, it knows the way."),
]

/** Before the day rule, every star cluster brought one of the first 14. Those stay found. */
const FIRST_SHELF = 14
/** Different days before the n-th treasure, from 1, turns up: two for the first, then a day longer each time, and never more than three weeks. */
export const treasureGap = (n: number): number => Math.min(n + 1, 21)

/** How many treasures so many days have brought, on top of any found already. There is always another one. */
export function treasureCount(days: number, already = 0): number {
  let n = already
  for (let left = days - treasureGap(n + 1); left >= 0; left -= treasureGap(n + 1)) n++
  return n
}

const ORDINAL = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`

/** The n-th treasure, from 0. When the list above runs out, Robert goes on finding teaspoons. */
export function treasureAt(n: number): Treasure {
  if (n < TREASURES.length) return TREASURES[n]
  const spoon = 45 + n - TREASURES.length
  return t(`teaspoon-${spoon}`, "🥄", `The ${ORDINAL(spoon)} teaspoon`, "Robert really did think that was all of them.", "Robert", "I’ve stopped asking the sleeve.")
}

/** Every treasure so far, oldest first. */
export function treasures(v: Voyage): readonly Treasure[] {
  const already = Math.min(FIRST_SHELF, silverDays(v).filter((d) => d < DAY_RULE_FROM).length)
  const days = caredDays(v).filter((d) => d >= DAY_RULE_FROM).length
  return Array.from({ length: treasureCount(days, already) }, (_, i) => treasureAt(i))
}

/** What turned up between two moments, if anything did. */
export function newTreasure(before: Voyage, after: Voyage): Treasure | undefined {
  const found = treasures(after)
  return found.length > treasures(before).length ? found.at(-1) : undefined
}

/** Places on the cabin shelf. When they are full, the newest treasures take over from the oldest, a place at a time. */
export const SHELF_PLACES = FIRST_SHELF
export function onShelf(found: readonly Treasure[]): Array<Treasure | null> {
  return Array.from({ length: SHELF_PLACES }, (_, i) => found.filter((_, n) => n % SHELF_PLACES === i).at(-1) ?? null)
}
