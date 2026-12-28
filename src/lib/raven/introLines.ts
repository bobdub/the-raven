/**
 * The Raven · what everybody says while Captain Otto shows somebody round.
 * New for The Raven, in the way the crew talk (docs/dwmw-canon.md). The rules
 * are in intro.ts.
 */
import type { Line } from "./crew"
import type { Mood } from "./care"
import type { IntroId } from "./intro"
import type { Page, TuckId } from "./pages"
import type { Path } from "./paths"

const line = (speaker: string, text: string): Line => ({ speaker, text })
const otto = (text: string) => line("Captain Otto", text)
const bob = (text: string) => line("Bob", text)
const roger = (text: string) => line("Roger", text)

/** Bob hands over to Otto, on the first visit. */
export const HANDOVER: readonly Line[] = [
  bob("This is Otto. He does the people. I do the towel."),
  otto("Welcome aboard. I have prepared a few words."),
  bob("He’s got eleven pages."),
  otto("(puts ten of them away) You have a bunk, a list with one thing showing, and me. The rest of the ship will keep."),
]

export interface Intro {
  title: string
  lines: readonly Line[]
  /** What has been added, in plain words. */
  adds: string
  yes: string
  /** A path to add, if they'd like it. Turning it down is for good: the You page has it whenever they change their mind. */
  offer?: { path: Path; ask: string; no: string }
  /** Where it is: the page, the fold it's in and the heading to land on. */
  at: { page: Exclude<Page, "more">; at?: string; tuck?: TuckId }
}

export const INTROS: Record<IntroId, Intro> = {
  stars: {
    title: "The door with the stars on it",
    lines: [otto("This is your door. Every time you finish something, a star goes on it."), bob("What if it fills up?"), otto("Then we shall need another door."), bob("(looks at the other doors)")],
    adds: "Stars is in the menu now. It keeps everything you’ve done.",
    yes: "Show me the door",
    at: { page: "stars" },
  },
  bob: {
    title: "Bob would like a word",
    lines: [bob("I go out sometimes."), otto("Where?"), bob("Out."), otto("I have asked her for a chart. She gave me a leaf.")],
    adds: "Bob is on the Today page now. After three small things in a day she fancies an adventure, and comes home with a story.",
    yes: "Hello again, Bob",
    at: { page: "today", at: "raven-bob" },
  },
  mike: {
    title: "This is Mike",
    lines: [otto("This is Mike. He has lost his wallet."), line("Mike", "I haven’t lost it, dude. I just don’t know where it is."), bob("He’s a bit on fire."), line("Mike", "It’s only the edges.")],
    adds: "Mike is on the Crew page now, with Bob and Captain Otto. You can talk or write to any of them.",
    yes: "Hello, Mike",
    at: { page: "crew", at: "raven-talk" },
  },
  roger: {
    title: "This is Roger",
    lines: [otto("And this is Roger."), roger("Good day. I am the ship."), bob("Where do you look when you talk to him?"), roger("Most people choose a lamp.")],
    adds: "Roger is on the Crew page. “Around the ship” is on your first page, for looking about whenever you like.",
    yes: "Hello, Roger",
    at: { page: "crew", at: "raven-talk" },
  },
  dan: {
    title: "This is Dan",
    lines: [otto("Dan is our poet."), line("Dan", "Give me two things."), bob("A captain. And a door."), line("Dan", "(writes it down) He’s been standing in it all morning, letting the light past.")],
    adds: "Dan is on the Crew page. There’s somewhere to write on the Care page now, and only you can read it.",
    yes: "Hello, Dan",
    at: { page: "care", at: "raven-write" },
  },
  friends: {
    title: "The post",
    lines: [otto("We have a letterbox. It is for people you know, from before the ship."), bob("I posted a mouse."), otto("To whom?"), bob("It didn’t say.")],
    adds: "Friends is in the menu now, for notes and presents with people you know. Nothing goes anywhere unless you send it yourself.",
    yes: "Show me the post",
    at: { page: "friends", at: "raven-buddies" },
  },
  edworthy: {
    title: "This is Lord Edworthy",
    lines: [otto("May I present Lord Edworthy."), line("Lord Edworthy", "Charmed. I have written you a letter of welcome. I am on the second comma."), bob("When’s it finished?"), line("Lord Edworthy", "I have put a reminder in the diary to ask myself that.")],
    adds: "Lord Edworthy is on the Crew page. A reminder for your own calendar is on the You page, if you’d like one.",
    yes: "Hello, Lord Edworthy",
    at: { page: "you", at: "raven-calendar" },
  },
  robert: {
    title: "This is Robert",
    lines: [otto("Robert is our wizard."), line("Robert", "I cast something to make a good first impression."), roger("The galley is now upstairs."), line("Robert", "Well. It’s made an impression.")],
    adds: "Robert is on the Crew page. “Not sure where to start?” is on Today, with two easy ways into most things.",
    yes: "Hello, Robert",
    at: { page: "crew", at: "raven-talk" },
  },
  storyella: {
    title: "This is Storyella",
    lines: [otto("This is Storyella. She is a fairy, from Storyland."), line("Storyella", "oooooooooo"), roger("She says hello. There was more, but it was mostly colours."), bob("I liked the orange bit.")],
    adds: "Storyella is on the Crew page, with something to watch and stories to read or write.",
    yes: "Hello, Storyella",
    at: { page: "crew", at: "raven-talk" },
  },
  botty: {
    title: "This is Botty",
    lines: [otto("This is Botty. He trades."), line("Botty", "I HAVE NEVER LOST A WALLET."), line("Mike", "Have you ever had one?"), line("Botty", "THAT IS HOW IT IS DONE.")],
    adds: "Botty is on the Crew page now.",
    yes: "Hello, Botty",
    offer: { path: "wallet", ask: "He also has a practice wallet to learn with. Nothing in it is real. Would you like it in your menu?", no: "Just Botty, thanks" },
    at: { page: "crew", at: "raven-talk" },
  },
  death: {
    title: "The empty chair",
    lines: [otto("That chair is Death’s. He is excellent company, and he waits to be asked."), bob("He makes tea."), otto("He watched a tutorial."), roger("It is four minutes long. He was three weeks.")],
    adds: "Death isn’t here. If you’d ever like tea with him, the invitation is on the Crew page. He never comes without one.",
    yes: "Good to know",
    at: { page: "crew", at: "raven-talk" },
  },
  voyages: {
    title: "The big map",
    lines: [otto("(unrolls a map across the whole table) I have been saving this."), line("Mike", "That’s the tablecloth, dude."), otto("It is a map of where we have eaten."), bob("I’ve been there. And there.")],
    adds: "The crew’s jobs, their stories and journeys to go on with them are on the Crew page now. They’re all optional.",
    yes: "Show me the map",
    at: { page: "crew", at: "raven-aboard", tuck: "jobs" },
  },
  swarm: {
    title: "The other harbour",
    lines: [otto("There is another harbour, called Swarm Space. Real people keep their ships there."), bob("Are these not real people?"), roger("I have checked the crew list. It is mostly us."), otto("That is everyone, then, and everything. I had ten more pages. You seem to have managed without.")],
    adds: "That’s the last introduction. Everything aboard is open now.",
    yes: "Thank you, Captain",
    offer: { path: "crew", ask: "There are lessons for joining Swarm Space, by yourself or with a friend. Would you like them in your menu?", no: "No lessons, thanks" },
    at: { page: "you", at: "raven-paths" },
  },
}

/** Said first when the player has already walked up to somebody aboard. */
export const ALREADY_MET: Line = otto("I’m told you two have met. I had a speech.")

/** Otto on the days in between, a new one each day. */
export const OTTO_DAYS: ReadonlyArray<readonly Line[]> = [
  [otto("I have set a course for the kettle."), bob("We’re already there."), otto("A flawless voyage.")],
  [otto("I looked in on the anchor. It hasn’t moved."), bob("Is that good?"), otto("It is the best anchor I have known.")],
  [otto("(is looking through a telescope)"), bob("That’s my ear."), otto("A fine one. Very near.")],
  [otto("I pressed a button this morning."), bob("What did it do?"), otto("We shall know by supper.")],
  [otto("I have dug for treasure in the plant pot."), bob("What did you find?"), otto("The plant.")],
  [otto("The ship made a noise in the night."), bob("That was me."), otto("Then she is running well.")],
  [otto("I have landed us."), bob("We hit something."), otto("Gently, and on purpose, and it was the ground.")],
  [otto("I tuned the bass."), bob("It’s got three strings."), otto("Then I tuned it by a quarter less than usual.")],
]

/** What Otto says about each of the first five things, until the crew who usually do have been met. */
export const OTTO_ASKS: Record<string, readonly Line[]> = {
  bed: [otto("Every great voyage has a first step. This one is about a foot long."), bob("I’ll keep the bunk warm.")],
  wash: [otto("There is a clean towel."), bob("(is lying on it)"), otto("There was a clean towel.")],
  galley: [otto("The kitchen is in revolt."), bob("It’s a cup."), otto("That is how they start.")],
  work: [otto("I find the first plank is the heaviest."), bob("Is it?"), otto("No. They all weigh the same. I weighed them.")],
  greeting: [otto("One hello, to any ship you like."), bob("(waves at the kettle)"), otto("An old friend.")],
}

/** When something is finished, until the usual crew have been met. */
export const OTTO_DONES: ReadonlyArray<readonly Line[]> = [
  [otto("I have written that down."), bob("Where?"), otto("On ten pages I had spare.")],
  [otto("(rings the ship’s bell)"), bob("That’s a saucepan."), otto("It has never sounded better.")],
  [bob("Did you do that?"), otto("They did."), bob("I was asleep. I’ll take your word for it.")],
  [otto("Land!"), bob("That’s the door."), otto("With another star on it.")],
  [otto("I salute you."), bob("You’ve got a biscuit in that hand."), otto("I salute you both.")],
]

/** After a check-in, from the two people met so far. */
export const FIRST_MOODS: Record<Mood, readonly Line[]> = {
  1: [bob("(gets off the towel)"), otto("(moves the chair a little nearer, and says nothing about it)"), bob("They can have this end.")],
  2: [otto("I shall be over here, polishing the anchor."), bob("It’s already shiny."), otto("Then it won’t take my mind off anything.")],
  3: [bob("Is that the one in the middle?"), otto("It is."), bob("I like the middle. It’s where the warm bit is.")],
  4: [bob("Good. Is there any left?"), otto("I don’t believe you can eat it."), bob("I’ll wait.")],
  5: [otto("Then I shall raise a flag."), bob("That’s my towel."), otto("It has never flown better.")],
}

/** Somebody to sit with on a Rough or Low day, from the two people met so far. */
export const FIRST_COMPANY: ReadonlyArray<readonly Line[]> = [
  [bob("(gets into your lap)"), otto("Is there a plan?"), bob("This is it.")],
  [otto("I shall sit here and say nothing."), bob("You’ve said that twice."), otto("(says nothing, quite loudly)")],
  [otto("(puts a cup down beside you)"), bob("It’s empty."), otto("It is warm, though.")],
]
