/**
 * The Raven · the words for friends: things to say to each other, who brings
 * the post, and what comes home from a voyage two people made together. The
 * rules are in friends.ts. All Proposed.
 *
 * The ready words are the player's own to send, so they are plain and nobody
 * in the crew says them. The crew only carry the post, in the show's style
 * (docs/dwmw-canon.md, “How the crew talk”).
 */
import type { Line } from "./crew"

const say = (speaker: string, text: string): Line => ({ speaker, text })

export interface NoteKind {
  id: string
  icon: string
  name: string
  /** Ready words, for when somebody can’t find their own. */
  words: readonly string[]
  /** Who brings it to the door. */
  post: readonly Line[]
}

/** Every kind of note. Ids are in people’s messages and saves, so never rename or reuse one. */
export const NOTE_KINDS: readonly NoteKind[] = [
  {
    id: "thanks",
    icon: "💛",
    name: "Thank you",
    words: [
      "Thank you for being there. I noticed, even if I didn’t say so.",
      "Thank you for what you did. It made a hard day easier.",
      "Thank you for listening, and for not trying to fix it.",
      "Thank you for making me laugh when I didn’t feel like it.",
      "Thank you for putting up with me lately.",
      "Thank you for asking how I was, and waiting for the real answer.",
      "Thank you for remembering. It meant more than you’d think.",
      "Something you said a while ago has stayed with me. Thank you.",
      "I don’t say it enough: I’m grateful you’re in my life.",
      "Thank you for being exactly who you are.",
      "I was thinking about the good things in my week, and you were one of them.",
      "You did a lot for me and never mentioned it. I know, though. Thank you.",
    ],
    post: [say("Lord Edworthy", "Somebody has said thank you. I’ve checked twice, and it’s for you."), say("Captain Otto", "Put it in the log."), say("Lord Edworthy", "I’ve put it in both logs.")],
  },
  {
    id: "encouragement",
    icon: "🌱",
    name: "Encouragement",
    words: [
      "I know this week is a lot. I’m on your side.",
      "You’ve been at this for a while, and I can see how much you’ve put in.",
      "It doesn’t have to be good. It only has to get started.",
      "I’ve seen you get through worse than this, and you were tired then too.",
      "However far you get today is fine by me.",
      "I think you can do this. If it goes wrong, I’ll still think so.",
    ],
    post: [say("Roger", "Post. It is pointing forwards."), say("Mike", "It’s a letter, dude."), say("Roger", "It was leaning.")],
  },
  {
    id: "love",
    icon: "❤️",
    name: "Love",
    words: [
      "I love you. That’s the whole message.",
      "No reason for this one. I just love you.",
      "You’re one of my favourite people, on good days and on the other ones.",
      "I’m so glad you exist.",
      "You don’t have to do anything to be loved by me. It’s already done.",
      "Sending you a hug. Keep it for when you need it.",
    ],
    post: [say("Bob", "This one’s warm."), say("Lord Edworthy", "You’re sitting on it, Bob."), say("Bob", "It was warm first.")],
  },
  {
    id: "strength",
    icon: "💪",
    name: "Strength",
    words: [
      "You’re carrying a lot. I can’t take it off you, but I can walk next to you.",
      "Have some of my strength today. I’ve got a bit spare.",
      "Being tired of it doesn’t mean you’re bad at it.",
      "You’re allowed to put it down for a while. It’ll keep.",
      "You don’t have to be strong with me.",
      "I know how hard today is going to be. I’m thinking of you the whole way through it.",
    ],
    post: [say("Botty", "LIFTING ONE LETTER. IT IS HEAVIER THAN IT LOOKS."), say("Captain Otto", "Mind the soup."), say("Botty", "THE SOUP HAS BEEN INFORMED.")],
  },
  {
    id: "comfort",
    icon: "🫂",
    name: "Comfort",
    words: [
      "I’m so sorry. I don’t have the right words, so I’m sending these.",
      "You don’t have to be all right about this.",
      "There’s no hurry to feel better. Take as long as it takes.",
      "What happened wasn’t fair, and I’m sorry it happened to you.",
      "I’m sad with you.",
      "Have something warm, and leave the rest until tomorrow.",
    ],
    post: [say("Dan", "(puts it down where you can reach it)"), say("Bob", "I’ll be over here.")],
  },
  {
    id: "here",
    icon: "🪑",
    name: "I’m here",
    words: [
      "I’m around. You don’t have to answer this.",
      "Ring me if you want to talk, or if you want to not talk with somebody.",
      "Thinking of you today. Nothing needed back.",
      "Any time, about anything. I mean that.",
      "I haven’t forgotten what you’ve got going on. I’m still here.",
      "I can come over, or stay on the phone, or just know about it. You pick.",
    ],
    post: [say("Storyella", "oooooooooo"), say("Roger", "She says it has been sitting next to your chair for some time.")],
  },
  {
    id: "hooray",
    icon: "🎉",
    name: "Hooray for you",
    words: [
      "I heard! I’m so pleased for you.",
      "You did it. I know what it took.",
      "I’m proud of you, and I’m telling people.",
      "That was a big deal, even if you’re saying it wasn’t.",
      "Go on, enjoy it for a minute before the next thing.",
      "Small win, large hooray.",
    ],
    post: [say("Botty", "CONFETTI DEPLOYED."), say("Roger", "The envelope was not open yet."), say("Botty", "THE ENVELOPE IS NOW FESTIVE.")],
  },
  {
    id: "hope",
    icon: "🕯️",
    name: "Hope",
    words: [
      "It won’t always be like this. I’ll hold on to that for both of us.",
      "I don’t know how it’ll turn out either. I’m still hopeful.",
      "Something good is allowed to happen to you too.",
      "You don’t have to believe it today. I’ll believe it for you.",
      "I’m looking forward to things with you in them.",
    ],
    post: [say("Robert", "I held it up to the orb. There’s a light on in there."), say("Mike", "That’s the kitchen, dude."), say("Robert", "It’s still on, though.")],
  },
  {
    id: "calm",
    icon: "🌊",
    name: "Calm",
    words: [
      "Nothing about this needs an answer today.",
      "I hope there’s a quiet hour in your day. I’m not going to be the one who fills it.",
      "Breathe out. I’ve got nothing to ask you for.",
      "It can wait. You can too.",
      "Here’s five minutes with nothing in it, from me.",
    ],
    post: [say("Captain Otto", "Quiet, everyone. Post."), say("Mike", "(whispering) Is it asleep?"), say("Captain Otto", "It is now.")],
  },
  {
    id: "laugh",
    icon: "😄",
    name: "A laugh",
    words: [
      "I just remembered that thing we’re not allowed to talk about, and laughed out loud in public.",
      "Today I looked for my glasses for ten minutes. They were on my face. Please feel better about your day.",
      "I walked into a room, forgot why, and stayed. It’s my room now.",
      "This is an official message to say you’re funny. Please don’t let it change you.",
      "I put the milk in the cupboard and the cereal in the fridge. How’s yours going?",
    ],
    post: [say("Mike", "I read the envelope and laughed."), say("Lord Edworthy", "It only has a name on it."), say("Mike", "Yeah. It’s how they wrote it.")],
  },
  {
    id: "miss",
    icon: "🌙",
    name: "Missing you",
    words: [
      "I miss you. It’s been too long.",
      "Something happened today that only you would have found funny. I miss you.",
      "I walked past our place and thought of you.",
      "No news. I just miss your voice.",
      "Can we find a day? I’d really like to see you.",
    ],
    post: [say("Bob", "This has come a long way."), say("Roger", "It came out of a pocket."), say("Bob", "It’s a long way from them, though.")],
  },
  {
    id: "sorry",
    icon: "🕊️",
    name: "Sorry",
    words: [
      "I’m sorry. I was wrong, and I’d like to put it right.",
      "I’m sorry I went quiet. It wasn’t about you.",
      "I’m sorry I wasn’t there when you needed me.",
      "I’ve been thinking about what I said. I’m sorry.",
      "You don’t have to forgive me by any particular day. I’m sorry.",
    ],
    post: [say("Lord Edworthy", "This one knocked before it came in."), say("Captain Otto", "Find it a chair.")],
  },
]

export interface AskKind {
  id: string
  name: string
  /** What the friend is told, after the player’s name. */
  told: string
  /** The note to offer them first. */
  reply: string
}

/** Things to ask a friend for. */
export const ASK_KINDS: readonly AskKind[] = [
  { id: "encouragement", name: "Some encouragement", told: "could do with some encouragement.", reply: "encouragement" },
  { id: "listen", name: "Somebody to listen", told: "would like somebody to listen. No advice needed.", reply: "here" },
  { id: "strength", name: "Some strength", told: "has something hard to get through, and could use some strength.", reply: "strength" },
  { id: "love", name: "To feel loved", told: "could do with some love today.", reply: "love" },
  { id: "laugh", name: "A laugh", told: "needs a laugh.", reply: "laugh" },
  { id: "call", name: "A call or a visit", told: "would like a call or a visit, when you can.", reply: "here" },
  { id: "know", name: "Nothing. I want you to know", told: "doesn’t need anything done. They just want you to know.", reply: "comfort" },
]

/** Who brings everything that isn’t a note. */
export const POST: Record<"hello" | "ask" | "gift" | "sky" | "proud" | "like" | "sail" | "aboard" | "home", readonly Line[]> = {
  hello: [say("Captain Otto", "Somebody wants to come alongside."), say("Bob", "Have they got a chair?"), say("Captain Otto", "They’ve got a name. We’ll find the chair.")],
  ask: [say("Roger", "A signal. From a friend, by name."), say("Dan", "(moves the lamp nearer to the letter)")],
  gift: [say("Mike", "There’s a parcel. I shook it."), say("Roger", "It has stopped rattling."), say("Mike", "Yeah, it did that.")],
  sky: [say("Roger", "There is a shape in the window. It is not one of ours."), say("Bob", "It’s got a name on it."), say("Roger", "It also has a nose print on it."), say("Bob", "That one’s ours.")],
  proud: [say("Lord Edworthy", "It has come with its own small plinth."), say("Mike", "That’s the box, dude."), say("Lord Edworthy", "Then it is a very good box.")],
  like: [say("Botty", "ONE THUMB RECEIVED. IT IS UP."), say("Roger", "I have logged it as a thumb."), say("Bob", "Whose is it?"), say("Roger", "It did not say it wanted returning.")],
  sail: [say("Captain Otto", "Two ships, one heading."), say("Lord Edworthy", "Who is following whom?"), say("Captain Otto", "Exactly.")],
  aboard: [say("Roger", "There is a second ship on the chart."), say("Bob", "It’s waving."), say("Roger", "It is a ship."), say("Bob", "I waved back.")],
  home: [say("Botty", "OTHER SHIP REPORTS: DONE."), say("Mike", "Already? I’m still looking for the map."), say("Botty", "YOU ARE WEARING IT.")],
}

export interface PairVoyage {
  name: string
  /** What comes home. Each friend gets one of the two. */
  icon: string
  prize: string
  about: string
  line: Line
}

/** Where two people can go. The place in this list is in messages and saves, so add new ones at the end. */
export const PAIR_VOYAGES: readonly PairVoyage[] = [
  { name: "Round the harbour", icon: "☕", prize: "One of two mugs", about: "They’re chipped in the same place.", line: say("Lord Edworthy", "I found the two chips. They fit each other.") },
  { name: "To the lighthouse and back", icon: "🕯️", prize: "Half a candle", about: "It was cut down the middle. Both halves light.", line: say("Robert", "Technically it’s two candles now. Nobody tell the candle.") },
  { name: "The island with two deckchairs", icon: "⛱️", prize: "One of two deckchairs", about: "It leans towards the other one.", line: say("Bob", "I’ve tried it. It’s facing somebody.") },
  { name: "Follow that whale", icon: "🐋", prize: "One of two carved whales", about: "Put them together and they look the same way.", line: say("Mike", "Dude, we followed a whale and it was following us.") },
  { name: "Under the long bridge", icon: "🔔", prize: "One of two bells", about: "Nobody can prove that the other one rings too.", line: say("Roger", "I rang it. I am now waiting for evidence.") },
  { name: "The night crossing", icon: "🌙", prize: "Half a moon", about: "The other half is up on your friend’s side.", line: say("Storyella", "oooooooooo") },
  { name: "Where the post comes from", icon: "📮", prize: "One of two very small postboxes", about: "Your friend has the one it goes to.", line: say("Botty", "POSTED ONE BISCUIT. AWAITING BISCUIT.") },
  { name: "The orchard on the rocks", icon: "🍐", prize: "One of a pair of brass pears", about: "They’re not for eating. There’s a small dent.", line: say("Captain Otto", "The dent was there when I bit it.") },
  { name: "The wrong turning", icon: "🧭", prize: "One of two compasses", about: "They point at each other, and at nothing else.", line: say("Captain Otto", "We went the wrong way in perfect formation.") },
  { name: "The market that floats", icon: "🧦", prize: "One odd sock", about: "Your friend has the other one.", line: say("Roger", "I have filed them together. They are in different places. It is a good system.") },
  { name: "As far as the ice", icon: "🧤", prize: "One warm glove", about: "The other is on your friend’s hand, or their shelf.", line: say("Dan", "One hand warm, and somewhere else, the other one.") },
  { name: "The long way home", icon: "🗝️", prize: "One of two keys", about: "They open the same door. Nobody has found the door.", line: say("Mike", "What if it’s, like, a really small door? What if we stepped over it?") },
]
