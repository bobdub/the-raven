/**
 * The Raven · words for care.ts: Bob, the mood check-in, breathing, questions
 * to write about, Bob's adventures, what friends tell you, and Ember.
 *
 * Same writing rules as crew.ts. Bob is she, asks the obvious question and
 * never gives advice she couldn't follow herself. Nobody diagnoses, cheers a
 * low mood away or says "great job".
 */
import { asset } from "./asset"
import { HAPPENINGS, RETURNS, SETTING_OFF, lines } from "./bobStories"
import type { Line } from "./crew"
import type { Mood } from "./care"
import type { CrewId } from "./talk"

const bob = (text: string): Line => ({ speaker: "Bob", text })
const line = (speaker: string, text: string): Line => ({ speaker, text })

// ── Bob's welcome ──────────────────────────────────────────────────────

export const WELCOME = {
  hello: [
    bob("(gets up off her towel and comes over to look at you)"),
    bob("Hello. I’m Bob. I live here. Do you live here now?"),
    bob("This is your cabin. That’s your bunk. The towel’s mine."),
    bob("You don’t have to do anything yet. I’m going to go and lie down."),
  ],
  settle: [bob("Shall we just stop for a minute first? I’m lying down already. I’m very good at it."), bob("I breathe in. Then I breathe out. That’s the whole trick.")],
  mood: [bob("How are you?"), bob("There isn’t a right answer. I asked the kettle, and it just got hot.")],
  crew: [bob("These are the others. They’re nice. One of them is a bit on fire."), bob("You can talk to them whenever you like. Or just wave.")],
  round: [
    bob("That’s everything, I think. There’s a list, but it can’t chase you. It hasn’t got legs."),
    bob("If you go away for a while, I’ll be here. I’ll probably be asleep."),
  ],
} satisfies Record<string, Line[]>

// ── Mood ───────────────────────────────────────────────────────────────

/** Plain words for adults, and no pictures (bobdub, 26 December 2026). */
export const MOODS: ReadonlyArray<{ mood: Mood; label: string }> = [
  { mood: 1, label: "Rough" },
  { mood: 2, label: "Low" },
  { mood: 3, label: "So-so" },
  { mood: 4, label: "Good" },
  { mood: 5, label: "Great" },
]

const MOOD_LINES: Record<Mood, Line[][]> = {
  1: [
    [bob("(gets off the towel)"), line("Mike", "She never gets off the towel."), bob("They can have this end.")],
    [bob("I’m going to sit here."), line("Roger", "For how long?"), bob("I haven’t brought anything else to do.")],
  ],
  2: [
    [bob("Move over a bit."), line("Roger", "There is one chair."), bob("That’s why.")],
    [line("Mike", "I can be quiet, dude."), line("Roger", "You are humming."), line("Mike", "That’s just the lava.")],
  ],
  3: [
    [bob("Is that the one in the middle?"), line("Roger", "It is."), bob("I like the middle. It’s where the warm bit is.")],
    [bob("That’s most days."), line("Roger", "Fifty-one per cent of them."), bob("I said most.")],
  ],
  4: [
    [bob("Good. Is there any left?"), line("Roger", "It is not a food."), bob("I’ll wait.")],
    [bob("Can I sit in it?"), line("Roger", "It is a mood, Bob."), bob("(sits in it)")],
  ],
  5: [
    [bob("Was that you, or was it lunch?"), line("Mike", "Could be both, dude."), bob("It’s usually lunch.")],
    [line("Roger", "I have put the good news on every screen."), bob("That’s my paw."), line("Roger", "It is good news.")],
  ],
}

/** What happens aboard at the n-th check-in. */
export const moodLines = (mood: Mood, n: number): readonly Line[] => MOOD_LINES[mood][n % MOOD_LINES[mood].length]

/** Somebody to sit with after a Rough or Low check-in. Nobody asks for anything, and Death only comes when invited. */
export const COMPANY: ReadonlyArray<readonly Line[]> = [
  [bob("(gets into your lap)"), line("Roger", "Is there a plan?"), bob("This is it.")],
  [line("Mike", "I brought a blanket."), line("Roger", "That is the chart."), line("Mike", "It’s a warm chart.")],
  [line("Lord Edworthy", "I have come to do nothing with you."), line("Roger", "He has brought notes."), line("Lord Edworthy", "One likes to do it properly.")],
  [line("Dan", "(sits down with a jar)"), line("Mike", "What’s in the jar?"), line("Dan", "Quiet. I’ve left the lid off.")],
  [line("Captain Otto", "I shall sit here and say nothing."), bob("You’ve said that twice."), line("Captain Otto", "(says nothing, quite loudly)")],
  [line("Robert", "I’ve dimmed the stars a bit."), line("Roger", "You have dimmed the corridor."), line("Robert", "Somebody’ll be glad of it.")],
  [line("Botty", "I HAVE SWITCHED TO QUIET MODE."), bob("You’re still shouting."), line("Botty", "(one small light) there. i found it.")],
  [line("Roger", "Nobody else is expected."), bob("Who’s that knocking?"), line("Roger", "That is Mike. He is already in.")],
]

/** Shown with the two lowest moods. Points at real people and never guesses at a reason. */
export const LOW_MOOD_HELP = "Bob is good company, but she’s a made-up cat. If this feels like too much to carry, open “Talk to a real person” on this page."

// ── Breathing ──────────────────────────────────────────────────────────

export type BreathPhase = "in" | "hold" | "out"

export interface BreathExercise {
  id: string
  name: string
  about: string
  phases: ReadonlyArray<{ phase: BreathPhase; seconds: number }>
}

/** The even count of five follows the NHS's breathing exercise for stress. */
export const BREATHS: readonly BreathExercise[] = [
  { id: "tide", name: "The tide", about: "In for 5, out for 5. A gentle place to start.", phases: [{ phase: "in", seconds: 5 }, { phase: "out", seconds: 5 }] },
  { id: "long", name: "The long way out", about: "In for 4, out for 6. For winding down.", phases: [{ phase: "in", seconds: 4 }, { phase: "out", seconds: 6 }] },
  {
    id: "box",
    name: "Four walls",
    about: "In, hold, out, hold, 4 each. Skip this one if holding your breath isn’t comfortable.",
    phases: [{ phase: "in", seconds: 4 }, { phase: "hold", seconds: 4 }, { phase: "out", seconds: 4 }, { phase: "hold", seconds: 4 }],
  },
]

export const BREATH_WORDS: Record<BreathPhase, string> = { in: "Breathe in", hold: "Hold", out: "Breathe out" }

export const BREATH_ADVICE = "Breathe gently and don’t force it. If you feel dizzy or uncomfortable, stop and breathe normally. If you have a breathing or heart condition, ask a doctor first."

export const BREATH_DONE: readonly Line[] = [
  bob("I did it too. I’ve been doing it all day, actually."),
  bob("(has fallen asleep, breathing in for five and out for five)"),
  bob("That was nice. Did you notice it’s free?"),
]

/** Where a breathing exercise is, `elapsed` whole seconds in. */
export function breathAt(x: BreathExercise, elapsed: number): { phase: BreathPhase; index: number; left: number; seconds: number } {
  const round = x.phases.reduce((n, p) => n + p.seconds, 0)
  let t = elapsed % round
  for (let index = 0; index < x.phases.length; index++) {
    const { phase, seconds } = x.phases[index]
    if (t < seconds) return { phase, index, left: seconds - t, seconds }
    t -= seconds
  }
  return { ...x.phases[0], index: 0, left: x.phases[0].seconds }
}

// ── Questions to write about ───────────────────────────────────────────

export const PROMPTS: readonly Line[] = [
  bob("What was the warmest place you were in today?"),
  line("Mike", "What’s one thing you can put down till tomorrow, dude?"),
  line("Dan", "Name two things you saw. What do they make when you put them together?"),
  line("Captain Otto", "What small distance did you travel today? Log it properly."),
  line("Robert", "If one job could shrink to the size of a teaspoon, which would you pick?"),
  line("Lord Edworthy", "To whom would you write a letter, if you never had to send it? You may begin here."),
  line("Roger", "Please record one thing that worked. It need not be impressive."),
  line("Death", "Who or what are you glad to have known? Take your time. I have the kettle on."),
  bob("What do you wish somebody had asked you today?"),
  line("Botty", "PLEASE LABEL TODAY. ONE LABEL ONLY. THEN EXPLAIN THE LABEL."),
  line("Mike", "What felt heavy today? You don’t have to fix it. Just point at it."),
  line("Captain Otto", "What did you steer round today? It belongs in the log as much as what you hit."),
  line("Robert", "What did you expect to go wrong that then didn’t? I keep a list. It’s my longest."),
  line("Lord Edworthy", "What would you put in an advertisement for today? Two lines. Be honest about the plumbing."),
  bob("What did you want to say to somebody, and then you didn’t?"),
  line("Roger", "Please record a sound from today. I collect them. Describe it badly if necessary."),
  line("Dan", "What’s growing that you didn’t plant?"),
  line("Death", "What would you keep from this week, if you could only keep one thing? It can be small. They usually are."),
  line("Mike", "What’s held together with tape right now? Is the tape fine?"),
  line("Botty", "LIST TODAY’S ASSETS. A WARM DRINK QUALIFIES. SO DOES A CHAIR."),
  bob("Where would you go if you didn’t have to tell anybody?"),
  line("Captain Otto", "What do you know now that you didn’t a year ago? Write it to the person who didn’t."),
  line("Robert", "What’s a question you’ve stopped asking? Has it stopped asking you?"),
  line("Lord Edworthy", "Who was courteous to you lately? Set down exactly what they did."),
  line("Roger", "Something has changed since this time last month. What is the evidence?"),
  line("Death", "What are you putting off because it matters? You needn’t do it here. You can just say its name."),
]

// ── Bob's adventures ───────────────────────────────────────────────────

export interface Adventure {
  title: string
  lines: readonly Line[]
  /** Set when it happens somewhere from the show. */
  place?: Place
}

/**
 * A real DWMW place. Hearing Bob's story opens one small optional job, and the
 * first time it's done Bob's keepsake from there goes on the cabin shelf. The
 * episode is named so nobody mixes nights up, but watching it is never asked
 * for or counted. The scene is the show's; what Bob did there is new, and
 * waits for bobdub's approval (docs/dwmw-canon.md).
 */
export interface Place {
  name: string
  from: string
  quest: string
  icon: string
  keepsake: string
  /** Drawn for this app by scripts/art/draw-places.cjs. */
  art: { src: string; alt: string }
}

const picture = (name: string, alt: string) => ({ src: asset(`raven/places/${name}.webp`), alt })

export const ADVENTURES: readonly Adventure[] = [
  {
    title: "The corridor",
    lines: [bob("I went to the end of the corridor. There’s another corridor."), line("Roger", "That is the same corridor. She turned round."), bob("It looked different from that side.")],
  },
  {
    title: "Something warm",
    lines: [
      bob("I found a warm rock behind the engines. I sat on it for a bit. Then it moved."),
      line("Roger", "It is not a rock. It is an egg."),
      bob("I brought it home. Is that all right? I think it likes it when you look after yourself. It goes a bit blue."),
    ],
  },
  {
    title: "The door on the island",
    lines: [
      bob("I went to Pirate Bay. The cube door’s still there. Somebody’s key was in the sand, and there was an axe, having a rest."),
      line("Captain Otto", "We tried the key. We tried the axe. We then tried our heads, though not on purpose."),
      bob("I just sat with it. It’s quite a nice door when nobody’s hitting it."),
    ],
    place: { name: "Pirate Bay", from: "Roleplay Adventures, episode 8: the cube door", quest: "q-place-pirate-bay", icon: "🗝️", keepsake: "The key that didn’t fit", art: picture("pirate-bay", "Bob sitting on a small island at sunset, looking at a stone cube with a wooden door in it. An axe leans in the sand, with a big brass key beside her.") },
  },
  {
    title: "The moon that hummed",
    lines: [bob("There’s a small moon that hums. I hummed back."), line("Dan", "What did it say?"), bob("Mostly hmm.")],
  },
  {
    title: "Five of me",
    lines: [
      bob("There were five black pools, and they were all mirrors. I looked in every one. I was in all of them."),
      line("Dan", "Five of you, and still water. I wonder what they made between them."),
      bob("A lot of quiet. And one jellyfish."),
    ],
    place: { name: "The Five Pools", from: "Roleplay Adventures, episode 4: the five black mirror pools", quest: "q-place-five-pools", icon: "🪞", keepsake: "A black pebble that shows the sky", art: picture("five-pools", "Bob beside five black pools full of stars, under a glowing jellyfish. There is a shut chest, and a bright shard by each pool.") },
  },
  {
    title: "Lost property",
    lines: [bob("I went to the lost property. It was full of left gloves."), line("Mike", "Any wallets?"), bob("One. It was asleep. I didn’t like to wake it.")],
  },
  {
    title: "Red ones and green ones",
    lines: [
      bob("I went where the trees are candlesticks. Some were red and some were green. I liked the ones with shade."),
      line("Botty", "I WAS THE SKY THERE. BRIEFLY. THERE WERE STARS GOING ROUND ME."),
      bob("You waved. I swapped a leaf for a leaf. It felt fair."),
    ],
    place: { name: "The Trading Dimension", from: "Botty Learns Trading: the vortex and the candlestick trees", quest: "q-place-trading", icon: "🕯️", keepsake: "A leaf off a candlestick tree", art: picture("trading", "Bob among red and green candlestick trees. Botty’s face fills the sky, with stars going round it.") },
  },
  {
    title: "The queue",
    lines: [bob("I joined a queue. It was a very good queue. Everybody was patient."), line("Lord Edworthy", "What was it for?"), bob("Nobody knew. We all went home feeling calm.")],
  },
  {
    title: "Everybody talking",
    lines: [
      bob("I went in through the phone. Everybody was talking and there wasn’t anybody there."),
      line("Death", "The Dead Internet Dimension. I only went in for a tea tutorial. I was there some time."),
      bob("I put my paw on it and it went dark. Then I could hear the kettle."),
    ],
    place: { name: "The Dead Internet Dimension", from: "the show’s world guide: where Death gets stuck", quest: "q-place-dead-internet", icon: "🔕", keepsake: "A bell with nothing to say", art: picture("dead-internet", "Bob in the dark, with lit screens and empty speech bubbles hanging everywhere. One phone has gone dark beside her, and a kettle is steaming next to two cups.") },
  },
  {
    title: "Tea with somebody tall",
    lines: [bob("I met Death by the kettle. He’d made a cup for me. I can’t hold cups."), line("Death", "I held it. It wasn’t a bother."), bob("It was the right temperature, though.")],
  },
  {
    title: "Halfway up the volcano",
    lines: [
      bob("I went to Mythtropica. There’s a volcano, and it’s made of imagination. I got halfway and had a think."),
      line("Robert", "And what did you imagine?"),
      bob("The other half. Then I came home."),
    ],
    place: { name: "Mythtropica", from: "Mythtropica: The Volcano of Imagination", quest: "q-place-mythtropica", icon: "🌋", keepsake: "A very small volcano", art: picture("mythtropica", "Bob halfway up the path round a volcano. A paper boat, a small house and some clouds float over the top.") },
  },
  {
    title: "A garden with no floor",
    lines: [bob("There’s a garden where everything grows sideways. I had to lie down to see it properly."), line("Captain Otto", "Did you get up again?"), bob("Eventually. There was no rush. The flowers were lying down too.")],
  },
  {
    title: "The very small shop",
    lines: [bob("I found a shop the size of a shoe. It sells one thing a day."), line("Robert", "What was today’s?"), bob("A nap. I’d already got one.")],
  },
  {
    title: "The star that was tired",
    lines: [bob("One of the stars had gone dim. I asked if it was broken. It said it was resting."), line("Roger", "It is back at full brightness. I have not logged the gap."), bob("Good.")],
  },
  {
    title: "The other side of the rain",
    lines: [bob("I walked through some rain to see where it stopped."), line("Storyella", "oooooooooo"), bob("It just stopped. There wasn’t a sign or anything.")],
  },
]

/** The adventures that went somewhere from the show, in the order Bob goes. */
export const PLACE_TRIPS = ADVENTURES.filter((a): a is Adventure & { place: Place } => !!a.place)

/** After the first fifteen, every fifth trip goes back to one of the places above. */
const RETURN_EVERY = 5

/** The n-th adventure (from 0). After the ones above, a new one every time she goes out, without end. */
export function adventure(n: number): Adventure {
  if (n < ADVENTURES.length) return ADVENTURES[n]
  const m = n - ADVENTURES.length
  const back = Math.floor(m / RETURN_EVERY)
  if (m % RETURN_EVERY === RETURN_EVERY - 1) {
    const at = back % PLACE_TRIPS.length
    const again = RETURNS[at][Math.floor(back / PLACE_TRIPS.length) % RETURNS[at].length]
    return { title: again.title, lines: lines(again.scene), place: PLACE_TRIPS[at].place }
  }
  const k = m - back
  const { title, scene } = HAPPENINGS[k % HAPPENINGS.length]
  // Twenty return visits, so those come round after a hundred.
  // Both lists are walked in order, 29 and 84 long. They share no factor, so a pair only meets again after years.
  return { title, lines: [bob(SETTING_OFF[k % SETTING_OFF.length]), ...lines(scene)] }
}

/** Whether Bob has told the story that opens a place's job, after `heard` stories. */
export const placeKnown = (quest: string, heard: number): boolean => {
  const at = ADVENTURES.findIndex((a) => a.place?.quest === quest)
  return at >= 0 && heard > at
}

export const BOB_HOME: readonly string[] = [
  "(is on the towel)",
  "I’m guarding the bunk. From the bunk.",
  "Did you want this button? I’m on it.",
  "Is it later yet? I was told there’d be a later.",
  "(blinks at you slowly, which is a whole sentence in cat)",
]

// ── What friends tell you ──────────────────────────────────────────────

export const FRIEND_SECRETS: Record<CrewId, Line> = {
  otto: line("Captain Otto", "Some nights I leave the heading blank and sit with the stars. It’s the nearest thing I have to praying. Or to parking."),
  mike: line("Mike", "I always spot the thing that’s about to fall off. Sometimes I let it. If it’s ever about to fall on you, I’ll say, dude."),
  bob: bob("I don’t need the towel. I just like to be where you’re going to be."),
  roger: line("Roger", "When it is quiet I replay the sound of everyone at breakfast. It has no navigational value."),
  robert: line("Robert", "I ask the orb things I already know. It’s good to have company while you work up to them."),
  edworthy: line("Lord Edworthy", "I have never finished a list. I have, however, had a great many good mornings while writing them."),
  dan: line("Dan", "I never know what the third thing will be either. I hold two things close together, and I wait."),
  storyella: line("Storyella", "oooooooooo (Roger’s log: “She says she has been watching you being kind when nobody was looking. She was looking.”)"),
  botty: line("Botty", "(eyes on their lowest setting) i write safe on things because i would like them to be. it works more often than you would think."),
  death: line("Death", "I still play that tea tutorial sometimes. I know how to make tea. I just like the company."),
}

/** What they tell you as the friendship goes on, at 30, 100, 250 and 500 different days. */
export const FRIEND_MORE: Record<CrewId, readonly [string, string, string, string]> = {
  otto: [
    "I practise my speeches on the anchor. It has never once been moved.",
    "When you’re late aboard I walk the deck. For the exercise. The deck is very clean near your door.",
    "I don’t always know the way. I know which way looks like us, and I go there.",
    "I’ve stopped writing “passenger” beside your name. I stopped some time ago. I only thought you’d like to know.",
  ],
  mike: [
    "I fixed your door hinge. You didn’t say it squeaked. It squeaked.",
    "I check your porthole when I do mine. It’s, like, on the way. It isn’t on the way.",
    "I’m not that mellow, dude. I just do the panicking first, on my own, so it’s out of the road.",
    "If the ship went down, I’ve worked out what I’d grab. It’s all people. I’d need more arms.",
  ],
  bob: [
    "I tried everybody’s lap. I made a list. I can’t write, but I know who’s on it.",
    "Sometimes I wake you up by looking at you. I just wanted to see if you were in.",
    "When you’re sad I don’t know what to do, so I get heavier. Does it work?",
    "You were new once. I can’t remember it. I think you’ve always been here and we just hadn’t noticed.",
  ],
  roger: [
    "I have a file called “miscellaneous”. It is all you, saying good morning.",
    "I leave the corridor light on at forty per cent when you are aboard. The manual says zero.",
    "I once rounded up. It was on your behalf. I have not told the instruments.",
    "I was asked what the ship runs on. I gave the technical answer. Then I looked at the breakfast table, and logged a second one.",
  ],
  robert: [
    "I named a spell after you. It doesn’t do much. It makes the room feel as if somebody’s just put the kettle on.",
    "Half of what I do is an accident. I just stand next to it afterwards looking responsible.",
    "I asked the orb to show me something reliable. It showed me you, looking for your shoes.",
    "I had a go at the spell for keeping things exactly as they are. I stopped halfway. You’d all have missed what comes next.",
  ],
  edworthy: [
    "I have moved you from the guest list to the other list. There is no other list. I made one.",
    "I rehearse conversations. In the one with you I am extremely witty. You are, I may say, very generous about it.",
    "This coat is mostly for courage. Underneath it I am a man wondering whether he left the gas on.",
    "I have finished a list. One. It was of people I should be sorry to sail without. I’d be obliged if you didn’t make a fuss.",
  ],
  dan: [
    "I put your name and the word “window” together to see what they’d make. It was a morning.",
    "Some days no third thing comes. I sit with the two. They don’t seem to mind.",
    "There’s a poem with you in it. You’re not the flower. You’re what it leans on.",
    "I used to wait for the song to be finished. Now I think the waiting was the low part, and we’ve been singing it for ages.",
  ],
  storyella: [
    "oooooooooo (Roger’s log: “She says your footsteps have a tune. She has been doing the harmony.”)",
    "oooooooooo (Roger’s log: “She goes round the ship at night and touches each door. Yours twice.”)",
    "oooooooooo (Roger’s log: “I asked what she is made of. She pointed at the breakfast table. I do not think she understood the question.”)",
    "oooooooooo (Roger’s log: “I did not translate this one. She asked me not to. She says you already heard it.”)",
  ],
  botty: [
    "I HAVE CALCULATED YOUR VALUE. THE CALCULATOR IS NOW WARM AND WILL NOT SAY WHY.",
    "I TURN MY VOLUME DOWN OUTSIDE YOUR DOOR. THIS IS NOT IN MY PROGRAMMING. I CHECKED TWICE. LOUDLY. ELSEWHERE.",
    "I WAS OFFERED A TRADE FOR YOUR SEAT AT THE TABLE. I DID NOT ASK HOW MUCH. THIS HAS NEVER HAPPENED BEFORE.",
    "(eyes on their lowest setting) i made a chart of the time you have been here. it only goes along. i find i like it best of all of them.",
  ],
  death: [
    "I bought a third cup. It’s only for when the others are in the wash. That’s what I’ve told the others.",
    "People think I’d like the quiet. I like the sound of someone else finding the biscuits.",
    "I watched the end of the tutorial. She says “and that’s it”, and it isn’t. She hasn’t let it brew.",
    "Everybody asks me about the end. You asked me how my day was. I still think about that.",
  ],
}

// ── Ember ──────────────────────────────────────────────────────────────

/**
 * Ember is the little blue dragon people earn, inspired by the Embers stories
 * by MindsGaming. She is her own character: she is not Mike, was never Mike,
 * and is no relation (bobdub, 24 December 2026). Nothing here adds to her story: the books below tell it.
 */
export const EMBER_HATCHES: readonly Line[] = [
  bob("The rock’s got a face."),
  line("Ember", "(sneezes one small spark, and looks as surprised as you do)"),
  line("Mike", "Dude. That’s a baby dragon. I’m a whole other thing. Hey, little dude."),
  bob("She’s called Ember. I asked her. She glowed at that one."),
]

export const EMBER_LINES: readonly string[] = [
  "(hiccups, and the lamp comes on)",
  "(is asleep on Bob, who is asleep on the towel)",
  "(brings you a warm button, puts it down, and waits)",
  "(tries a roar, which comes out as a kettle)",
  "(follows you to the door and back, twice)",
  "(has found the sun on the floor and is holding it down)",
  "(climbs onto your list and curls up on the part you haven’t done)",
]

/**
 * The Embers saga, read on Wattpad. Links only: no text or cover art is copied.
 * Wattpad marks Embers Brew Mature, so its line says so before anyone opens it.
 */
export const EMBER_BOOKS: { author: string; books: ReadonlyArray<{ title: string; about: string; url: string }> } = {
  author: "MindsGaming",
  books: [
    { title: "Embers Relics", about: "the artifacts and relics of the saga", url: "https://www.wattpad.com/story/393102009-embers-relics" },
    { title: "Embers Adventures", about: "adventure poems, with dragons", url: "https://www.wattpad.com/1501416277-embers-adventures" },
    { title: "Embers Ashes", about: "a collection of poems", url: "https://www.wattpad.com/story/376596018-embers-ashes" },
    { title: "Embers Brew", about: "the philosophy of the saga, in poems about life and death (marked Mature on Wattpad)", url: "https://www.wattpad.com/story/376404865-embers-brew" },
  ],
}
