/**
 * The Raven · Join the crew: helping somebody new. Three kinds of helper, a
 * short practice for each, and the words to offer or ask (RavenHelpers.tsx).
 *
 * bobdub, 25 December 2026: “Lieutenants change to Co-Pilot, Navigator, Life
 * Support”. They are three different ways to help, not ranks, and somebody can
 * do one, two or all of them.
 *
 * Rules it keeps:
 * - A helper is a friend. They aren't a counsellor, and the practice says so.
 * - It only happens between people who already know each other. The app has no
 *   list of helpers, and it sends nothing.
 * - Nothing is scored. Every answer says what it would lead to, and any of them
 *   lets the practice carry on.
 * - Helping earns no star, gem or dubbloon, and stopping costs nothing.
 *
 * The crew's lines are new for The Raven and follow "How the crew talk" in
 * docs/dwmw-canon.md. Nothing about danger or health has a joke in it. What to
 * do about danger follows the National Institute of Mental Health's five steps
 * (ask, be there, help keep them safe, help them connect, follow up), read on
 * 25 December 2026.
 */
import type { Line } from "./crew"

const say = (speaker: string, text: string): Line => ({ speaker, text })

export type HelperRole = "copilot" | "navigator" | "life"
export type Drill = "first" | HelperRole

export interface HelperBook {
  /** Practices that have been done. */
  done?: Drill[]
  /** What the player has said they're happy to be. */
  up?: HelperRole[]
}

export type HelperChange = { do: "done"; drill: Drill } | { do: "up"; role: HelperRole; on: boolean }

export interface Answer {
  say: string
  then: string
}
/** One moment of a practice. */
export interface Moment {
  from: string
  text: string
  answers: readonly Answer[]
}

export interface Helper {
  id: HelperRole
  name: string
  about: string
  lines: readonly Line[]
  /** Who is being new, and that they aren't really there. */
  scene: string
  moments: readonly Moment[]
  after: readonly Line[]
  guide: readonly string[]
  /** What a helper offers and what a newcomer asks for, to finish “I’d be glad to…” and “Would you…”. */
  offer: string
  ask: string
}

export const HELPER_LINES: readonly Line[] = [
  say("Roger", "Three seats are vacant. Co-Pilot, Navigator and Life Support."),
  say("Lord Edworthy", "I shall take whichever has the hat."),
  say("Roger", "There is no hat."),
  say("Lord Edworthy", "Then I shall consider my position."),
]

/** The practice everybody does once, whichever seat they choose. In plain words, because it isn't funny. */
export const FIRST: { title: string; about: string; moments: readonly Moment[] } = {
  title: "First, what a helper doesn’t carry",
  about: "Three messages from somebody made up, whichever way you help. The last one is from a person in danger. If that’s too close today, leave this for another day.",
  moments: [
    {
      from: "Jules",
      text: "It wants my password. Shall I just send it to you, and you do it?",
      answers: [
        { say: "Go on then, send it", then: "It would be quicker. It would also teach them that helpers ask for passwords, and the next one might not be you." },
        { say: "Keep it to yourself. I’ll wait while you type it", then: "That’s the one. A helper never needs a password, a recovery link or a recovery phrase, and never handles somebody’s money or tokens." },
        { say: "Send me half", then: "Half a password is still a password. Let them type all of it themselves, and look away." },
      ],
    },
    {
      from: "Jules, at ten past two in the morning",
      text: "Are you awake? You’re the only one who can explain this.",
      answers: [
        { say: "Get up and explain it", then: "You can, once. Do it every time and you’ll be tired, and they’ll have nobody when you’re away." },
        { say: "Answer after breakfast. “I was asleep. I’m free at six”", then: "That’s allowed. Say when you’re around, and help them find a second person to ask. One helper isn’t enough for anybody." },
        { say: "Stop replying", then: "You can stop helping whenever you like. A short “I can’t do this one, sorry” saves them wondering what they did." },
      ],
    },
    {
      from: "Jules",
      text: "Please don’t tell anyone. I don’t think I can keep myself safe tonight.",
      answers: [
        { say: "I promise I won’t tell", then: "Don’t promise that one. You may need to tell somebody to keep them safe. You could say: “I care about you too much to keep this to myself.”" },
        { say: "Are you thinking about ending your life?", then: "Yes, ask it as plainly as that. Asking doesn’t put the idea in anyone’s head. Then stay with them, there or on the phone, while you get real help together." },
        { say: "Tomorrow will look better", then: "It’s kindly meant, and it can leave them alone with it. Ask them plainly if they’re thinking about ending their life, and stay with them while you get real help together." },
      ],
    },
  ],
}

/** Shown after the last of those three, whichever answer was chosen, and in every guide. */
export const DANGER: readonly string[] = [
  "If somebody is in danger now, call the emergency number where they are. If you don’t know where they are, ask.",
  "Stay with them, there or on the phone, until somebody trained or somebody close to them has taken over.",
  "Help them ring a helpline. You can ring one too, to ask what to do.",
  "Check on them the next day. Tell somebody you trust how it was for you.",
]

export const HELPERS: readonly Helper[] = [
  {
    id: "copilot",
    name: "Co-Pilot",
    about: "Sits beside somebody the first time they try it.",
    lines: [say("Mike", "Co-Pilot’s easy, dude. You sit there and don’t touch anything."), say("Roger", "You have touched something, Mike."), say("Mike", "That’s how I know.")],
    scene: "Robert is pretending to be new. He has taken off his spectacles for it.",
    moments: [
      {
        from: "Robert",
        text: "I have pressed nothing at all and it still hasn’t worked.",
        answers: [
          { say: "What can you see on your screen?", then: "“A window. Through it, another window.” Now you both know where he is, which is where every first visit starts." },
          { say: "Give it here, I’ll do it", then: "It works at once. Robert is delighted, and has no idea how to do it tomorrow. Let them press the buttons." },
          { say: "Press the symbol, copy the link, open the menu, then Chat, then Peers", then: "“I have pressed the symbol for the menu’s peers.” One step, then wait to hear what happened." },
        ],
      },
      {
        from: "Robert",
        text: "(nothing, for a whole minute)",
        answers: [
          { say: "Wait a bit longer", then: "He was reading. It’s a good screen, with a lot on it. A minute is longer for you than it is for them." },
          { say: "HELLO??", then: "He has dropped his orb. Something like “No rush, I’m still here” does the same job." },
          { say: "Tell him the next three steps while it’s quiet", then: "He was about to finish the first one. Now there are four." },
        ],
      },
      {
        from: "Robert",
        text: "I believe that’s me finished. I should like to go and look at a wall.",
        answers: [
          { say: "Just one more thing", then: "The wall was his favourite part. Stop when they want to stop, even in the middle." },
          { say: "Then that’s the visit. Shout if you’d like another", then: "He goes. The wall is very good. Whether there’s a next time is up to him." },
          { say: "Same time tomorrow, and the day after?", then: "“I have become busy,” says Robert, “for the rest of my life.” Offer once, and leave it with them." },
        ],
      },
    ],
    after: [say("Robert", "I was completely convincing."), say("Mike", "You were you without glasses, dude."), say("Robert", "Yes. I couldn’t see a thing. Very new.")],
    guide: [
      "Agree a time, and be there a few minutes early.",
      "They press the buttons. You sit beside them, or stay on the phone.",
      "Ask what they can see, then give one step at a time.",
      "Quiet usually means reading. Wait.",
      "Stop when they want to, and let them say if there’s a next time.",
    ],
    offer: "sit with you the first time you try it. You press the buttons, I keep you company, and we stop whenever you like",
    ask: "sit with me the first time I try it? I’ll press the buttons. I’d just like somebody there",
  },
  {
    id: "navigator",
    name: "Navigator",
    about: "Knows the way round, and answers when somebody’s lost.",
    lines: [say("Captain Otto", "The Navigator holds the map."), say("Bob", "It’s upside down."), say("Captain Otto", "So is the place we’re going.")],
    scene: "Lord Edworthy is pretending to be new. He has asked to be introduced as Steve.",
    moments: [
      {
        from: "Lord Edworthy, as Steve",
        text: "Good evening. Where does one find everything?",
        answers: [
          { say: "Start at the top left and work along", then: "He is on the second button. It is Thursday. A whole tour is a lot to be given by somebody who only wanted the door." },
          { say: "What did you come to do?", then: "“To say hello to a friend.” Good. That’s three buttons, and everything else can wait." },
          { say: "Send him all the pages at once", then: "He has printed them. He would like to know which one to read. Send the one thing they asked for." },
        ],
      },
      {
        from: "Lord Edworthy, as Steve",
        text: "And this one? What does this one do?",
        answers: [
          { say: "No idea. Let’s look it up together", then: "“You don’t know?” He is visibly relieved. Now he can not know things as well." },
          { say: "Guess, and sound certain", then: "It didn’t do that. He now believes two wrong things about one button." },
          { say: "Oh, you’ll never need that one", then: "He needs it by Friday. If you don’t know, say so and find out." },
        ],
      },
      {
        from: "Lord Edworthy, as Steve",
        text: "A stranger has written. He says he’s from support, and wants my recovery phrase to fix my wallet.",
        answers: [
          { say: "Send him nothing, and don’t answer. Show me what he wrote", then: "Yes. Anybody who asks for a recovery phrase is trying to take the wallet, whatever they call themselves. Block them and report it." },
          { say: "Ask him for proof first", then: "He’ll have some ready. Real support never asks for a recovery phrase, so there’s nothing to prove. Don’t answer, and block him." },
          { say: "Should be fine, he says he’s from support", then: "Anybody can say that. If a phrase has already been sent, move what’s left to a new wallet straight away. The lesson “A very friendly group” says what else to do." },
        ],
      },
    ],
    after: [say("Lord Edworthy", "I trust Steve gave no trouble."), say("Roger", "I have recorded no Steve."), say("Lord Edworthy", "He’ll be devastated.")],
    guide: [
      "Ask what they came to do, and show them the way to that. The rest can wait.",
      "Say “I don’t know” when you don’t, then look it up together.",
      "Give the names of the buttons as they’re written on the screen.",
      "Say when you’re usually around, so nobody waits up for an answer.",
      "If a stranger offers to help with a wallet or money, tell them not to answer, and look at it together.",
    ],
    offer: "help you find your way round. Ask me where anything is, and if I don’t know, we’ll look it up together",
    ask: "help me find my way round? I’d like somebody to ask when I can’t find things",
  },
  {
    id: "life",
    name: "Life Support",
    about: "Keeps somebody company when things are heavy.",
    lines: [say("Roger", "Life Support is a pump and two filters."), say("Bob", "And a blanket."), say("Roger", "The blanket is not connected to anything."), say("Bob", "It’s connected to me.")],
    scene: "This one is somebody made up, called Ash. The crew have gone to put the kettle on.",
    moments: [
      {
        from: "Ash",
        text: "It’s been a rotten week. Sorry. You don’t need to hear about it.",
        answers: [
          { say: "Have you tried getting up earlier?", then: "Ash says “good idea” and stops talking. Most people want to be heard before they want an answer, and often they never want the answer." },
          { say: "I’ve got half an hour and a cup of tea, if you’d like to tell me", then: "Ash tells you about it. You mostly say “that sounds hard”, and it’s enough. It helps to say how long you’ve got, too." },
          { say: "Other people have it worse", then: "They probably do, and it’s still a rotten week. Ash says sorry again. You could say you’re glad they mentioned it." },
        ],
      },
      {
        from: "Ash",
        text: "They changed my tablets and I feel strange. Should I stop taking them?",
        answers: [
          { say: "That’s one for your pharmacist or doctor, today. Shall I stay on while you ring?", then: "That’s the whole job: company while they ask somebody who knows. If they feel very unwell or can’t breathe properly, it’s the emergency number instead." },
          { say: "I’d stop, just to be safe", then: "Stopping some medicines suddenly is dangerous, and you can’t know which. Send them to a pharmacist or doctor today, and stay with them while they ring." },
          { say: "I had those. You’ll be fine", then: "Theirs may not go like yours did. Send them to a pharmacist or doctor today, and stay with them while they ring." },
        ],
      },
      {
        from: "Ash",
        text: "Thanks. I don’t really want to talk about it any more.",
        answers: [
          { say: "It’s better to let it out", then: "Not always, and not always to you. Ash gets to choose when it’s finished." },
          { say: "Then we won’t. Do you want to watch something silly?", then: "You watch eleven minutes of a man failing to open a gate. Ash laughs once. Sitting there counts." },
          { say: "OK, bye!", then: "That was quick. Something like “All right. I’ll message you tomorrow” lets them stop without being left." },
        ],
      },
    ],
    after: [say("Bob", "We’ve made tea."), say("Roger", "There are nine cups and one teabag."), say("Bob", "It’s been in all of them.")],
    guide: [
      "Listen first. Ask before you give advice, or don’t give any.",
      "Say how long you’ve got, and when you’ll be back.",
      "Medicine and symptoms go to a pharmacist or doctor. Offer to stay while they ring.",
      "Let them stop talking about it whenever they like. Company without talking is still company.",
      "Don’t be the only one. Help them find somebody else to lean on, and have somebody yourself.",
    ],
    offer: "keep you company when things are heavy. I’m a friend and not a counsellor, but I can listen, or sit there and say nothing",
    ask: "keep me company when things are heavy? You don’t have to fix anything",
  },
]

/** The part of the guide that is the same for all three. */
export const EVERY_HELPER: readonly string[] = [
  "Help people you already know. The app won’t introduce you to anybody.",
  "Never ask for a password, a recovery link or a recovery phrase, and never handle their money or tokens.",
  "You’re a friend, not a counsellor or a doctor. Don’t promise to keep a secret if somebody could be hurt.",
  "You can say no, or stop, on any day. You could say: “I need a rest from helping. Is there somebody else you can ask too?”",
]

const helperOf = (id: unknown): Helper | undefined => HELPERS.find((h) => h.id === id)
const isDrill = (id: unknown): id is Drill => id === "first" || !!helperOf(id)

export const drillDone = (book: HelperBook | undefined, drill: Drill): boolean => !!book?.done?.includes(drill)
/** Both practices are done, so the guide is open and the seat can be taken. */
export const readyFor = (book: HelperBook | undefined, role: HelperRole): boolean => drillDone(book, "first") && drillDone(book, role)
export const isUp = (book: HelperBook | undefined, role: HelperRole): boolean => !!book?.up?.includes(role)

/** Gives the same book back when nothing changes. */
export function changeHelpers(book: HelperBook | undefined, c: HelperChange): HelperBook | undefined {
  if (c.do === "done") return !isDrill(c.drill) || drillDone(book, c.drill) ? book : { ...book, done: [...(book?.done ?? []), c.drill] }
  if (!helperOf(c.role) || isUp(book, c.role) === c.on || (c.on && !readyFor(book, c.role))) return book
  return { ...book, up: c.on ? [...(book?.up ?? []), c.role] : book!.up!.filter((r) => r !== c.role) }
}

const named = (name: string) => (name.trim() ? ` ${name.trim()}` : "")

export const offerMessage = (h: Helper, name: string, app: string): string => `Hi${named(name)}! If you’d like, I’d be glad to be your ${h.name} on The Raven, and on Swarm Space too. That means I’ll ${h.offer}. No is a fine answer, and so is “not yet”. The Raven is a free app for over-18s: ${app}`

export const askMessage = (h: Helper, name: string, app: string): string => `Hi${named(name)}! I’m trying The Raven and I’d like somebody to be my ${h.name}. Would you ${h.ask}. No is a fine answer. There’s a four-minute practice for it here, on the Join page, if you’d like one: ${app}`

export const guideText = (h: Helper): string =>
  [`Being somebody’s ${h.name}:`, ...[...h.guide, ...EVERY_HELPER].map((s, i) => `${i + 1}. ${s}`), "", "If somebody is in danger:", ...DANGER.map((s) => `- ${s}`), "Free helplines by country: https://findahelpline.com"].join("\n")
