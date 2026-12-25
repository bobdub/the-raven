/**
 * The Raven · Join the crew: words for the eight lessons and the first visit
 * to Swarm Space (RavenJoin.tsx).
 *
 * The facts about Swarm Space were tried with two browsers at release
 * 0.302 on 25 December 2026 (docs/plan/swarm-space-steps.md). Check them again
 * when its screens change.
 *
 * Same writing rules as crew.ts. No lesson is a test: nothing is scored, every
 * answer gets a reply, and none earns a star.
 */
import type { Line } from "./crew"

const line = (speaker: string, text: string): Line => ({ speaker, text })

export const LESSONS = [
  {
    id: "log",
    title: "Keep your own log",
    who: "Roger",
    about: "Save a copy, then check that it opens.",
    lines: [line("Roger", "Your log is kept on this device. I have looked for a second one. There is not a second one."), line("Roger", "I recommend a second one.")],
    why: "Swarm Space works the same way. No company keeps your things for you, so a copy is yours to make.",
  },
  {
    id: "box",
    title: "Lock the box",
    who: "Botty",
    about: "Choose a phrase, and find out what happens if you forget it.",
    lines: [line("Botty", "I HAVE BROUGHT A SMALL BOX. IT HAS A LOCK. I DO NOT HAVE A SPARE KEY. I HAVE CHECKED TWICE.")],
    why: "In Swarm Space nobody can reset your password. A phrase you can keep matters more than a clever one.",
  },
  {
    id: "letters",
    title: "Who can read this?",
    who: "Lord Edworthy",
    about: "Sort six letters: only you, one friend, or everyone.",
    lines: [line("Lord Edworthy", "Six letters, and not one of them addressed. Might I prevail upon you to say who will be reading each?")],
    why: "Before you press Send, it’s worth knowing which door the words go out of.",
  },
  {
    id: "no",
    title: "Not today",
    who: "Mike",
    about: "Practise saying no, muting, blocking and leaving.",
    lines: [line("Mike", "Somebody you don’t know is about to be a bit much, dude. It’s only practice. Pick whichever feels easiest.")],
    why: "All four are always allowed, and none of them needs a reason.",
  },
  {
    id: "hail",
    title: "Hail one friend",
    who: "Captain Otto",
    about: "Write to someone you know and agree a time.",
    lines: [line("Captain Otto", "Never sail into a strange harbour alone. Pick one friend who already knows the way in."), line("Captain Otto", "Then agree the hour. Half of all navigation is both turning up.")],
    why: "In Swarm Space both of you have to be there at once for a message to arrive.",
  },
  {
    id: "trouble",
    title: "When it doesn’t work",
    who: "Robert",
    about: "Four things to try, in order.",
    lines: [line("Robert", "I once fixed a door by apologising to the window. These four are more reliable. Do them in order.")],
    why: "A connection that fails is ordinary. It doesn’t mean you did something wrong.",
  },
  {
    id: "look",
    title: "Look, don’t buy",
    who: "Bob",
    about: "Meet a practice wallet, and leave it where it is.",
    lines: [line("Bob", "There’s a practice wallet in there. It isn’t Mike’s. I sat on it. Nothing happened.")],
    why: "In Swarm Space people earn SWARM by taking part, and creators earn Creator Tokens by putting effort into the community. You can visit, talk and make friends without touching either.",
  },
  {
    id: "groups",
    title: "A very friendly group",
    who: "Dan",
    about: "Spot a group that isn’t what it seems, and what to do if you’ve been caught.",
    lines: [line("Dan", "A door left open. Behind it, two hundred smiles."), line("Roger", "I have looked at the floor. There is one pair of shoes.")],
    why: "Most groups are only people. You can ask, you can wait, and you can leave any of them without saying why.",
  },
] as const satisfies ReadonlyArray<{ id: string; title: string; who: string; about: string; lines: readonly Line[]; why: string }>

export type LessonId = (typeof LESSONS)[number]["id"]

export const isLesson = (id: unknown): id is LessonId => LESSONS.some((l) => l.id === id)

/** Bob's question on the first visit. */
export const CHOOSE_LINES: readonly Line[] = [line("Bob", "What would you like to do here?"), line("Bob", "You can do one, or a few, or just have a sniff round. I mostly sniff.")]

export const JOIN_LINES: readonly Line[] = [line("Captain Otto", "Swarm Space is where friends meet. These are the bits worth knowing before you step ashore. Any order. Skip what you like.")]

// ── Lord Edworthy's letters ────────────────────────────────────────────

export type Reader = "me" | "friend" | "everyone"
export const READERS: ReadonlyArray<{ reader: Reader; label: string }> = [
  { reader: "me", label: "Only me" },
  { reader: "friend", label: "One friend" },
  { reader: "everyone", label: "Everyone" },
]

export const LETTERS: ReadonlyArray<{ id: string; text: string; reader: Reader; because: string }> = [
  { id: "page", text: "A page you wrote here, under Care", reader: "me", because: "It stays in this browser. The crew can’t read it either." },
  { id: "hello", text: "“Hello!” in the first chat Swarm Space shows you", reader: "everyone", because: "That one is Brain Chat · Global. Everybody connected can read it." },
  { id: "peers", text: "“Hello!” to your friend, under Chat and then Peers", reader: "friend", because: "Peers is the private side. It goes to that one person." },
  { id: "new", text: "A new project, just as Swarm Space makes it", reader: "everyone", because: "New projects start with Public Project switched on." },
  { id: "two", text: "A project with Public Project off and one friend added", reader: "friend", because: "Only the people the owner adds can open it." },
  { id: "post", text: "A post on the shared feed", reader: "everyone", because: "Posts are copied to other people’s devices, so they can’t be fully taken back." },
]

// ── Mike's practice chat ───────────────────────────────────────────────

export const STRANGER = "Heyyy, come on voice. Right now. Why aren’t you answering??"

export const NOES: ReadonlyArray<{ id: string; label: string; happens: string; where: string; line: Line }> = [
  { id: "say", label: "Say “Not today.”", happens: "You said no. That’s a whole sentence.", where: "Works anywhere. You don’t owe a second message.", line: line("Mike", "See? The ship’s still here and everything.") },
  { id: "mute", label: "Mute them", happens: "They’re still talking. You just can’t hear it.", where: "In Swarm Space’s Brain Chat, press their name, then Mute. It hides them on your device.", line: line("Mike", "Like closing a door quietly, dude.") },
  { id: "block", label: "Block them", happens: "They can’t reach you any more.", where: "In Swarm Space’s Brain Chat, press their name, then Block. It cuts them off from you altogether.", line: line("Mike", "You’re allowed. You don’t need a really good reason. You don’t need a reason.") },
  { id: "leave", label: "Close the page", happens: "You’ve gone. Nobody gets a say in that.", where: "Closing Swarm Space ends the visit. Come back another day, or don’t.", line: line("Mike", "My favourite. Eleven out of ten.") },
]

// ── Captain Otto's message ─────────────────────────────────────────────

export const hailMessage = (name: string, when: string): string =>
  `Hi${name.trim() ? ` ${name.trim()}` : ""}! I’d like to try Swarm Space with you. Could you open it ${when.trim() || "at a time that suits you"}, press the connection symbol at the top, copy your connect link and send it to me here? We both need to be online at the same time. It should take about 20 minutes.`

// ── Robert's four things ───────────────────────────────────────────────

export const FIXES: ReadonlyArray<{ try: string; how: string }> = [
  { try: "Are you both online?", how: "Your friend needs Swarm Space open on their screen, not just installed or in another tab. Ask them. Until they are, your page says it’s connecting and keeps trying." },
  { try: "Reload the page", how: "Both of you. Then wait about half a minute." },
  { try: "Ask for a fresh link", how: "Your friend copies the connect link again and sends it to you. Each of their devices has a different one, so it must come from the device they’re using now." },
  { try: "Phone them", how: "Have the chat you wanted to have. Try the computer another day." },
]

// ── Going ashore ───────────────────────────────────────────────────────

/** A step's bold words are the ones on Swarm Space's own buttons, between asterisks. */
export const FIRST_VISIT: readonly string[] = [
  "Be online at the same time. Your friend opens Swarm Space, presses the connection symbol at the top and copies the *connect link*. They keep the page open on their screen.",
  "They send it to you the way they normally message. Open it, and wait for *You’re in!*",
  "Type the name you’d like to be seen by, and press *Save*. It doesn’t have to be your real name.",
  "Leave *Start exploring* and *Join live chat* for another day. Open the menu at the top, then *Chat*, then *Peers*, and choose your friend by name. The first chat you see is the public one, so go past it.",
  "Say hello. That’s the whole visit. Close the page when you’re done.",
]

export const MAKE_IT_YOURS: readonly string[] = [
  "Open your friend’s connect link. In the menu, press *Click to create an account*. Use a long password you don’t use anywhere else, because nobody can reset it. Both network choices connected to other people when we tried them, *Offline Mode* too.",
  "While your friend is online, open *Settings*, then *Security*. Your friend’s name should be there, holding a locked copy of your account. If it isn’t, open their connect link again.",
  "On the same page, copy your *Recovery Link* and press *Download identity .md*. Keep them somewhere other than this device, and don’t send them to anyone.",
  "Test it while your friend is online: open your recovery link in a different browser. The *Recovery Passphrase* it asks for is your account password, unless you’ve set a separate one.",
  "Ask your friend to make a project, switch *Public Project* off, and invite you from *Members*. You’ll find it under *Explore*, then *Projects*.",
]

/** For the friend who is already there. The newcomer can copy it and send it along. */
export const HOST_GUIDE: readonly string[] = [
  "Be there first. Open Swarm Space a few minutes early and keep it on your screen, not in another tab.",
  "Press the connection symbol at the top, copy the *connect link* and send it only to them. Anyone who opens it connects to you.",
  "They don’t need an account. Look under *Chat*, then *Peers*. They may show up as Guest until they save a name. If you locked your wallet, unlock it first, because private messages wait for it.",
  "Say hello first, and answer quickly. A new person can’t tell a slow reply from no reply.",
  "Stay in the private chat this time. The 3D world, voices and other people can wait for another day.",
  "Don’t bring up tokens, wallets or prices. Never ask for a password, a recovery link or a phrase, and tell them that nobody else should.",
  "Twenty minutes is plenty. Let them leave when they like, ask once if they’d like to go again, and leave it with them.",
]

export const hostGuideText = (): string => ["Showing somebody Swarm Space for the first time:", ...HOST_GUIDE.map((s, i) => `${i + 1}. ${s.replaceAll("*", "")}`)].join("\n")

export const SHARED_SHIP: readonly string[] = [
  "It’s in a public village, with voice chat. You don’t have to switch your microphone on.",
  "Hunger, air and power run down there, and you can turn into a ghost. Food always brings you back.",
  "Tasks there pay Swarm Space Credits. Here, nothing runs out and nothing is paid.",
]

export const SWARM_SPACE = "https://swarm-space.lovable.app/"
