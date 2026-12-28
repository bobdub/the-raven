/**
 * The Raven · how much the crew talk (a user's suggestion, passed on by bobdub, 28 December 2026).
 *
 * Four levels. They only change what the crew say by themselves. Whatever
 * somebody asks for (a talk, a chat, a story, a lesson, a journey) comes in
 * full at every level, and so does anything somebody needs to read. The answer
 * to a message that sounds like danger and the helpline box never look here.
 *
 * An exchange is told whole or not at all, because its last line does the work.
 * The scenes for “Never stop” are new for The Raven (docs/dwmw-canon.md).
 */
import type { CrewPrefs, Line } from "./crew"

export type Talkative = "asked" | "few" | "chatty" | "nonstop"

export const TALKATIVE: ReadonlyArray<{ id: Talkative; label: string; about: string }> = [
  { id: "asked", label: "Only if I ask", about: "The crew wait until you talk to them. The page still says what happened, in plain words." },
  { id: "few", label: "A few words", about: "One short exchange when you do something, and nothing in between." },
  { id: "chatty", label: "Chatty", about: "They react, introduce things and ask after the next job." },
  { id: "nonstop", label: "Never stop", about: "All of that, and you overhear them getting on with things too." },
]

/** Older preferences only had dialogue on or off, and off still wins. */
export const talkativeOf = (p: Pick<CrewPrefs, "dialogue" | "talk">): Talkative => (p.dialogue ? (p.talk ?? "chatty") : "asked")

export const talkativePrefs = (level: Talkative): Pick<CrewPrefs, "dialogue" | "talk"> =>
  level === "asked" ? { dialogue: false } : { dialogue: true, talk: level }

/** True when the crew are at least this talkative. */
export const speaksAt = (p: Pick<CrewPrefs, "dialogue" | "talk">, least: Talkative): boolean => {
  const rank = (t: Talkative) => TALKATIVE.findIndex((x) => x.id === t)
  return rank(talkativeOf(p)) >= rank(least)
}

const o = (...lines: Array<[string, string]>): readonly Line[] => lines.map(([speaker, text]) => ({ speaker, text }))

/** What drifts in from the next room. */
export const OVERHEARD: ReadonlyArray<readonly Line[]> = [
  o(["Mike", "Who put a chair on the table?"], ["Bob", "I needed to be higher."], ["Mike", "You’re under it."]),
  o(["Roger", "The galley clock is four minutes fast."], ["Robert", "I’ve fixed it."], ["Roger", "It is now Tuesday."]),
  o(["Lord Edworthy", "I have written to complain about the soup."], ["Mike", "You made the soup."], ["Lord Edworthy", "I expect a very civil reply."]),
  o(["Captain Otto", "Land!"], ["Roger", "That is a crumb on the window."], ["Captain Otto", "Then we’ve nearly reached it."]),
  o(["Botty", "I HAVE ALPHABETISED THE SPOONS."], ["Bob", "They’re all called spoon."], ["Botty", "IT WAS VERY QUICK."]),
  o(["Dan", "There’s a bee in the corridor."], ["Mike", "What’s it doing?"], ["Dan", "Corridor things."]),
  o(["Robert", "Has anybody seen my spectacles?"], ["Bob", "You’re looking through them."], ["Robert", "Then I’ve seen them. Good."]),
  o(["Storyella", "oooooooooo"], ["Roger", "She says the ladder is upside down."], ["Mike", "How can you tell?"]),
  o(["Bob", "I’ve been guarding this box."], ["Mike", "What’s in it?"], ["Bob", "Me, mostly."]),
  o(["Roger", "Somebody has left the airlock light on."], ["Mike", "I’ll get it."], ["Roger", "That was the corridor. Now it is both."]),
  o(["Lord Edworthy", "One ought to knock before entering a cupboard."], ["Bob", "I did."], ["Lord Edworthy", "I was still deciding."]),
  o(["Captain Otto", "Who’s steering?"], ["Mike", "I thought you were."], ["Bob", "It’s going really well."]),
  o(["Botty", "MY FORECAST FOR TODAY WAS CORRECT."], ["Roger", "Your forecast was ‘today’."], ["Botty", "AND HERE IT IS."]),
  o(["Dan", "I’ve written a poem about the kettle."], ["Captain Otto", "Let’s have it."], ["Dan", "It hasn’t boiled yet."]),
  o(["Mike", "This door’s sticking."], ["Robert", "I’ve oiled it."], ["Mike", "With what?"], ["Robert", "Marmalade."]),
  o(["Roger", "There are nine towels aboard."], ["Bob", "Eight."], ["Roger", "Why eight?"], ["Bob", "One of them’s mine now."]),
  o(["Lord Edworthy", "I’ve finished my list."], ["Mike", "Dude, it’s blank."], ["Lord Edworthy", "I began at the end."]),
  o(["Captain Otto", "I’ve found an old map."], ["Roger", "That is a tea towel."], ["Captain Otto", "It says Cornwall. We’ll start there."]),
  o(["Bob", "What’s this button?"], ["Roger", "It turns off the light above the button."], ["Bob", "I can’t find it now."]),
  o(["Botty", "I HAVE BOUGHT THE DIP."], ["Robert", "Is there anything to go in it?"], ["Botty", "I WILL CHECK THE MARKET FOR CRISPS."]),
  o(["Mike", "Something’s rattling."], ["Roger", "I have checked every panel."], ["Bob", "It stops when I stop shaking it."]),
  o(["Dan", "The plant’s leaning."], ["Mike", "Towards the window?"], ["Dan", "Towards the gossip."]),
  o(["Robert", "The orb says somebody’s at the door."], ["Mike", "Which door?"], ["Robert", "It’s showing me a door. I’ll keep looking."]),
  o(["Storyella", "oooooooooo"], ["Bob", "I agree."], ["Roger", "I had not translated it."], ["Bob", "I know."]),
  o(["Lord Edworthy", "Might I borrow a ladder?"], ["Mike", "What for?"], ["Lord Edworthy", "I’ve put the other ladder somewhere high."]),
  o(["Roger", "The temperature is perfect."], ["Bob", "I’m on the thermometer."], ["Roger", "The temperature is cat."]),
  o(["Captain Otto", "We sail at dawn."], ["Mike", "We’re in space."], ["Captain Otto", "Then we’ve all day."]),
  o(["Botty", "PLEASE HOLD. YOUR CUP OF TEA IS IMPORTANT TO US."], ["Mike", "I’m standing right here."], ["Botty", "YOU ARE FIRST IN THE QUEUE."]),
  o(["Mike", "I fixed the wobbly table."], ["Roger", "It is level. The floor now slopes."], ["Mike", "Yeah, that’s next."]),
  o(["Bob", "Where does the lift go?"], ["Roger", "We do not have a lift."], ["Bob", "I was in there for ages."]),
  o(["Robert", "I’ve taught the broom to sweep."], ["Lord Edworthy", "Where is it?"], ["Robert", "It wanted to see other floors."]),
  o(["Dan", "I left a flower in your boot, Captain."], ["Captain Otto", "I know. I’m walking round it."]),
  o(["Roger", "Who has been writing in my log?"], ["Bob", "What does it say?"], ["Roger", "‘Paw.’"], ["Bob", "Could be anybody."]),
  o(["Lord Edworthy", "I have designed us an advertisement."], ["Mike", "It just says ‘Hello’."], ["Lord Edworthy", "I didn’t wish to give everything away."]),
  o(["Mike", "There’s one biscuit left."], ["Botty", "I PROPOSE AN AUCTION."], ["Bob", "(with her mouth full) What’s an auction?"]),
  o(["Captain Otto", "This rope’s got no end."], ["Mike", "Try the other side."], ["Captain Otto", "Ah. That’s where they put it."]),
  o(["Robert", "I’ve made the soup invisible."], ["Mike", "Why?"], ["Robert", "I was aiming for hot."]),
  o(["Bob", "Is this chair taken?"], ["Roger", "Nobody is sitting in it."], ["Bob", "I’ll take it, then. Can somebody get the door?"]),
  o(["Storyella", "oooooooooo"], ["Roger", "She says good evening."], ["Lord Edworthy", "It’s morning."], ["Roger", "She says it is a long story."]),
  o(["Dan", "I counted the stars."], ["Roger", "How many?"], ["Dan", "One, lots of times."]),
  o(["Mike", "Did anybody order a crate of left gloves?"], ["Lord Edworthy", "I ordered pairs."], ["Mike", "It says ‘one of two’, dude."]),
  o(["Botty", "I AM IN STEALTH MODE."], ["Mike", "I can hear you."], ["Botty", "BUT CAN YOU SEE ME?"], ["Mike", "Yeah."]),
  o(["Roger", "The kettle has been on for an hour."], ["Captain Otto", "On what?"], ["Roger", "On the piano."]),
  o(["Lord Edworthy", "I shall take the stairs."], ["Bob", "Where to?"], ["Lord Edworthy", "The galley. They’d look well by the stove."]),
  o(["Robert", "Nobody touch the blue bottle."], ["Bob", "Which one’s blue?"], ["Robert", "They all are, since somebody touched it."]),
  o(["Captain Otto", "I’ve tuned the bass."], ["Roger", "To what?"], ["Captain Otto", "The fridge."]),
  o(["Dan", "The moth and I have reached an agreement."], ["Mike", "What did you get?"], ["Dan", "The dark half of the lamp."]),
  o(["Bob", "I did the washing-up."], ["Mike", "The plates are still dirty."], ["Bob", "They’re up, though."]),
]

/** The n-th thing to overhear, from the exchanges that `ok` lets through. All of them come round before any comes back. */
export function overheard(n: number, ok: (lines: readonly Line[]) => boolean = () => true): Line[] {
  const list = OVERHEARD.filter(ok)
  return list.length ? [...list[Math.abs(Math.floor(n)) % list.length]] : []
}
