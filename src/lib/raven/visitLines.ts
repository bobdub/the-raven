/**
 * The Raven · Join the crew: words for the practice visit (RavenPractice.tsx),
 * for after the first real one (RavenAfter.tsx) and for the lesson on groups
 * (RavenGroups.tsx).
 *
 * The crew's lines are Proposed in docs/dwmw-canon.md and follow "How the crew
 * talk" there. What a screen does, and anything about scams, is in the app's
 * own plain words, because nobody jokes about danger.
 *
 * The screens copy Swarm Space release 0.302 (docs/plan/swarm-space-steps.md).
 */
import type { Line } from "./crew"

const say = (speaker: string, text: string): Line => ({ speaker, text })
type Scene = readonly Line[]

// ── The practice visit ─────────────────────────────────────────────────

export type Stop = "link" | "wait" | "in" | "menu" | "chat" | "peers" | "hello" | "leave" | "done"

/** A button that isn't the way to the private chat, and what the real one would do. */
export interface Aside {
  label: string
  happens: string
}

export const STOPS: Readonly<Record<Exclude<Stop, "done">, { title: string; about: string; lines?: Scene; asides?: readonly Aside[] }>> = {
  link: {
    title: "The link",
    about: "Your friend sends their connect link the way you normally talk. Today your friend is Captain Otto.",
    lines: [say("Captain Otto", "I’ve opened it. Here’s my link."), say("Roger", "You have opened a window, Captain."), say("Captain Otto", "There’s a fine breeze in it."), say("Roger", "The other kind of window.")],
  },
  wait: {
    title: "Connecting…",
    about: "Captain Otto doesn’t have his page open yet, so nothing happens. The real one looks like this too. It keeps trying until your friend is there.",
  },
  in: {
    title: "You’re in! Where to next?",
    about: "Type the name you’d like to be seen by and save it. It can be made up. Then open the menu.",
    asides: [
      { label: "Start exploring", happens: "That’s the shared feed, with posts from everybody. It will still be there another day." },
      { label: "Join live chat", happens: "That’s the 3D world, with voices, where anyone may be. It isn’t the way to your friend’s private chat." },
    ],
  },
  menu: {
    title: "The menu",
    about: "Find the chat.",
    asides: [
      { label: "Explore", happens: "The shared feed again. Posts there are for everybody." },
      { label: "Brain", happens: "The 3D world. Go there with your friend, once you’re both ready." },
      { label: "Node", happens: "Numbers about your connection. You never need them to say hello." },
      { label: "Wallet", happens: "It asks a guest to make an account. You don’t need it to say hello." },
      { label: "Apps", happens: "Meetings, a calendar and a few other things. Not needed today." },
      { label: "Settings", happens: "For when you have an account." },
    ],
  },
  chat: {
    title: "Brain Chat · Global",
    about: "This is the first chat you see, and it’s the public one. Your friend is on the other side, under Peers.",
    asides: [{ label: "Say hello here", happens: "Everybody connected would read it. No harm done, but it isn’t private." }],
  },
  peers: {
    title: "Peers",
    about: "This is the private side. It lists whoever you’re connected to, which can be more than your friend. Look for the name.",
    asides: [{ label: "Somebody you don’t know", happens: "They’re connected too. You don’t owe them a hello. Go back and look for your friend’s name." }],
  },
  hello: {
    title: "Captain Otto",
    about: "Only the two of you can read this one. A question is easier to answer than a plain hello.",
  },
  leave: {
    title: "Captain Otto",
    about: "That’s all a first visit needs. Close the page whenever you like. You don’t have to wait for a good moment.",
    lines: [say("Captain Otto", "A message! From across the room!"), say("Bob", "I can see them from here."), say("Captain Otto", "Shh. I’m writing back.")],
  },
}

export const OPENERS: readonly string[] = ["Hello! Did this reach you?", "Hi! What do you usually do here first?"]

/** What comes back, in the chat itself. */
export const REPLY = "It reached me. I have replied with both hands."

export const PRACTISED: Scene = [say("Roger", "The visit is over. I have recorded it as a visit."), say("Mike", "Did anybody say goodbye?"), say("Roger", "It was not on the list.")]

// ── After the first real visit ─────────────────────────────────────────

export const ASK_LINES: Scene = [say("Mike", "So. How was it?"), say("Roger", "You are asking the door, Mike."), say("Mike", "It was the last one to see them, dude.")]

export type Went = "good" | "much" | "missed"
export type NextStep = "again" | "more" | "yours" | "leave" | "welcome"

export const WENT: ReadonlyArray<{ id: Went; label: string; lines: Scene; next: readonly NextStep[] }> = [
  {
    id: "good",
    label: "It was good",
    lines: [say("Captain Otto", "Back aboard, and in one piece."), say("Roger", "I have counted the pieces. One is correct."), say("Bob", "(sniffs a sleeve)"), say("Bob", "Smells like somewhere else.")],
    next: ["again", "yours", "more", "welcome", "leave"],
  },
  {
    id: "much",
    label: "It was a bit much",
    lines: [say("Mike", "(moves a chair over)"), say("Lord Edworthy", "That is my chair."), say("Mike", "Yeah.")],
    next: ["leave", "again"],
  },
  {
    id: "missed",
    label: "We didn’t manage to meet",
    lines: [say("Robert", "I shall have a word with the window."), say("Mike", "It’s a website, dude."), say("Robert", "Then I shall have a longer word.")],
    next: ["again", "leave"],
  },
]

export const isWent = (x: unknown): x is Went => WENT.some((w) => w.id === x)

/** Asterisks mark the words on Swarm Space's own buttons, as in lessons.ts. */
export const NEXT: Readonly<Record<NextStep, { title: string; says: readonly string[] }>> = {
  again: {
    title: "Go again",
    says: ["Same friend, same private chat. The second time is mostly the first time without the looking for buttons.", "Agree a day now, while you’re both thinking of it."],
  },
  yours: { title: "Make it yours", says: ["An account, a way back in, and a private place for the two of you. Do this on another day."] },
  more: {
    title: "Meet one more person",
    says: [
      "Ask your friend to bring one person they like and trust. Three is plenty.",
      "It’s best if each of you has an account. Your friend makes a private project and invites you both from *Members*. It gets a chat of its own, under *Chat*, then *Projects*.",
      "You can listen more than you talk. That’s still being there.",
    ],
  },
  leave: {
    title: "Leave it there",
    says: ["Then that’s the visit, and it counts as one. There’s nothing to cancel.", "Your friend’s device may still have the messages you sent. If you’d like them gone, ask."],
  },
  welcome: {
    title: "Welcome the next person",
    says: ["For later, once you know your way around. Somebody will be as new as you were, and it helps when a person they know answers the first hello.", "Use the guide called “For the friend who hosts”. “Helping somebody new”, further down this page, has a short practice."],
  },
}

export const againMessage = (went: Went, when: string): string =>
  `${went === "missed" ? "Sorry we missed each other on Swarm Space." : "Thanks for having me on Swarm Space."} Shall we ${went === "missed" ? "try" : "go"} again ${when.trim() || "at a time that suits you"}? Open it and stay on the page, and I’ll use your connect link.`

// ── A very friendly group ──────────────────────────────────────────────

export type Seems = "fine" | "off"

export const SEEMS: ReadonlyArray<{ id: Seems; label: string }> = [
  { id: "fine", label: "Seems fine" },
  { id: "off", label: "Something’s off" },
]

/** Things seen in a made-up group. Every answer gets the same plain reason, and nothing is counted. */
export const GROUP: ReadonlyArray<{ id: string; from: string; says: readonly string[]; is: Seems; because: string }> = [
  {
    id: "added",
    from: "Golden Friends, 214 members",
    says: ["You’ve been added to this group."],
    is: "off",
    because: "Nobody asked you first. You can leave without a word, and most apps let you choose who may add you to groups.",
  },
  {
    id: "stories",
    from: "Golden Friends",
    says: ["Goldie: Up 40% this week!! Thank you Coach Dex", "Hal: Same! It paid for my holiday", "Wren: I was nervous too. Best thing I ever did"],
    is: "off",
    because: "One person can write all three. Happy stories, pictures and big member numbers can be made up, and nobody can promise what you’ll earn.",
  },
  {
    id: "name",
    from: "A project’s chat",
    says: ["Sam: How do I change the name people see?", "Jo: Settings, then Account. Shout if it hides from you"],
    is: "fine",
    because: "An ordinary question, answered where everybody can see it. Nobody wants money, a password or a hurry.",
  },
  {
    id: "away",
    from: "Coach Dex, only to you",
    says: ["The group is too busy to help you properly. Message me on my other app and we’ll set you up tonight."],
    is: "off",
    because: "It takes you away from anyone who might say “hang on”. A real helper can answer where others can see, and tomorrow is soon enough.",
  },
  {
    id: "back",
    from: "Recovery Desk, only to you",
    says: ["We heard you lost money in a group. We can get it back. There’s a small fee, payable first."],
    is: "off",
    because: "People who have been caught are often asked again, by somebody who promises the money back. Never pay to get money back.",
  },
]

export const GROUP_SIGNS: readonly string[] = [
  "Does anybody ever disagree, or have a dull week?",
  "Can you ask a question in front of everybody and get a straight answer?",
  "Would it matter if you took a week to decide?",
  "Has somebody you know in person met any of them?",
]

export const CAUGHT: { says: string; steps: readonly string[] } = {
  says: "This happens to careful people. Those who do it have had a lot of practice, and what they did is theirs to answer for. Acting soon helps, and it’s still worth doing if it was a while ago.",
  steps: [
    "Stop replying, and pay nothing more. That includes a fee to leave, or to get your money back.",
    "Tell your bank, card company, payment app or token exchange straight away. Ask if they can stop it or reverse it. They can’t always.",
    "Change any password you shared, everywhere you use it. If you shared a wallet’s recovery phrase, move what’s left to a new wallet.",
    "Keep the messages, and report it. Tell somebody you trust, so you aren’t sorting it out alone.",
  ],
}

/** Official places to report a scam, read on 25 December 2026. */
export const REPORT: ReadonlyArray<{ where: string; name: string; href: string }> = [
  { where: "New Zealand", name: "Consumer Protection", href: "https://www.consumerprotection.govt.nz/general-help/scamwatch/scammed-take-action/" },
  { where: "Australia", name: "Scamwatch", href: "https://www.scamwatch.gov.au/stop-check-protect/what-to-do-if-youve-been-scammed" },
  { where: "United Kingdom", name: "Report Fraud", href: "https://www.reportfraud.police.uk/" },
  { where: "United States", name: "Federal Trade Commission", href: "https://consumer.ftc.gov/articles/what-do-if-you-were-scammed" },
  { where: "Canada", name: "Canadian Anti-Fraud Centre", href: "https://antifraudcentre-centreantifraude.ca/scams-fraudes/victim-victime-eng.htm" },
]
