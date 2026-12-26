/**
 * The Raven · Join the crew: the guide to joining the Swarm Space community
 * (RavenCommunity.tsx). It works for somebody who knows nobody there, and
 * beside the first visit with a friend in lessons.ts.
 *
 * bobdub, 26 December 2026: “we want to make it so that we have a guide to
 * joining the swarm community on swarm-space”.
 *
 * Every step was tried at Swarm Space release 0.331 on 26 December 2026
 * (docs/plan/swarm-space-steps.md). Try them again when its screens change.
 *
 * Same rules as the lessons: any step can be skipped, none is scored, and none
 * earns anything. Asterisks mark the words on Swarm Space's own buttons.
 */
import type { Line } from "./crew"
import { SWARM_SPACE } from "./lessons"

const say = (speaker: string, text: string): Line => ({ speaker, text })

/** Opens the sign-up form, then the shared feed. The front page's own button leads into the 3D world instead. */
export const SIGN_UP = `${SWARM_SPACE}auth?signup=1&redirect=%2Fexplore`
export const EXPLORE = `${SWARM_SPACE}explore`

export const COMMUNITY_LINES: readonly Line[] = [
  say("Captain Otto", "There’s a whole harbour of people in there."),
  say("Roger", "I have counted them. The number changed while I was counting."),
  say("Bob", "That’s how you know it’s people."),
]

export const JOINED_LINES: readonly Line[] = [
  say("Roger", "You are on their list, and they are on yours."),
  say("Bob", "(walks across both lists)"),
  say("Roger", "Bob is now on both lists."),
]

export interface CommunityStep {
  id: string
  title: string
  about: string
  says: readonly string[]
  /** Words to copy, for anyone who'd like a start. */
  words?: readonly string[]
  link?: { label: string; href: string }
}

export const COMMUNITY = [
  {
    id: "account",
    title: "Make your account",
    about: "A name, a password and the terms.",
    says: [
      "Use the browser you’ll keep using, because your account lives inside it. The link below opens the form in a new tab.",
      "Choose a username and a display name. Everyone can see both, and neither has to be your real name.",
      "Choose a long password you don’t use anywhere else, and keep it somewhere safe. Nobody can reset it.",
      "Leave *Swarm Mesh* chosen, because it finds people for you. It also mines SWARM while the page is open, which uses some of your device’s power. To stop that, open the menu, then *Node*, and press *Pause* beside Mining.",
      "Scroll to the end of the terms, tick both boxes and press *Accept & Create Account*. You’ll land on *Explore*.",
    ],
    link: { label: "Open the Swarm Space sign-up form", href: SIGN_UP },
  },
  {
    id: "key",
    title: "Save your way back in",
    about: "Two minutes now, in case you lose this device.",
    says: [
      "Open the menu, then *Settings*, then *Security*.",
      "Copy your *Recovery Link* and press *Download identity .md*. Keep them somewhere other than this device, and don’t send them to anyone.",
      "The names under the link are people whose devices hold a locked copy of your account. They can’t open it without your password. If there are no names yet, nobody was online. Look again another day.",
    ],
  },
  {
    id: "look",
    title: "Have a look round",
    about: "Looking is joining in too.",
    says: [
      "Open the menu, then *Explore*. Give it half a minute to find people.",
      "*Most Recent* has everybody’s posts. *People* shows who’s connected now, and *Projects* is where people make things together.",
      "If it’s empty, nobody is online with you at the moment. You haven’t done anything wrong. Try another time of day, or arrange to meet a friend there.",
    ],
    link: { label: "Open Explore", href: EXPLORE },
  },
  {
    id: "hello",
    title: "Say hello",
    about: "One comment or one post is plenty.",
    says: [
      "The easiest start is a comment on something you liked. Press the speech bubble under a post, write, then press *Post*.",
      "To write one of your own, press the pen at the top, then *Publish*. Your post reaches people who are online, usually within seconds. If nobody has it yet, reload the page and keep it open for a while.",
      "Everyone can read posts and comments. They’re copied to other people’s devices, so they can’t be fully taken back.",
      "The first comment may come from *Ξ Imagination*. That’s Swarm Space’s own program, not a person. People may not be online until another day.",
    ],
    words: ["Hello! I’m new here. What are you all making at the moment?", "Hi everyone. I’m mostly looking round today. What should I see first?"],
  },
  {
    id: "project",
    title: "Find your people",
    about: "Join a project, and follow somebody.",
    says: [
      "Under *Explore*, then *Projects*, open one that sounds like you and press *Join*. You can press *Leave* whenever you want.",
      "Each project has its own chat. Open the menu, then *Chat*, and choose the project. *Brain Chat · Global* beside it is the one everybody can read.",
      "To follow somebody, press their name under *People*, then *Entangle*. That’s Swarm Space’s word for it.",
      "For a private word, open *Chat*, then *Peers*, and choose their name. You both need to be online.",
    ],
  },
  {
    id: "back",
    title: "Come back when you like",
    about: "Replies, blocking, and the next new person.",
    says: [
      "The bell at the top shows what’s happened since. There’s no hurry to answer anybody.",
      "If somebody is unpleasant, press the three dots on their post, then *Block User*. Their posts are gone the next time you open the page. You don’t need a reason.",
      "You never need to buy, send or lend anything to belong. Never give anyone your password or your recovery link, however friendly they are.",
      "Soon somebody will be newer than you. Answering their first hello is a good way to be part of it.",
    ],
  },
] as const satisfies readonly CommunityStep[]

export type CommunityId = (typeof COMMUNITY)[number]["id"]

export const isCommunityStep = (id: unknown): id is CommunityId => COMMUNITY.some((s) => s.id === id)
