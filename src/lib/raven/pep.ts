/**
 * The Raven · crew pep talks that never repeat.
 *
 * bobdub (20 Dec 2026): every time the player talks to someone they should get
 * a new, funny, caring nudge, aimed at taking responsibility, finding the
 * wallet, or whatever else needs encouraging. The same dialogue must not
 * appear twice.
 *
 * Each crew member has three sets of ten parts: a little story, a nudge and a
 * closing line (often from someone else aboard). `pepTalk(id, n)` turns the
 * n-th talk into one combination. The mapping is a bijection over 0–999, so
 * the first 1,000 talks with one character are all different, and the story
 * part changes on every talk.
 *
 * Voices follow crew.ts: Otto takes the smallest journey seriously, Mike is
 * mellow and dry, Bob asks the devastatingly obvious question, Roger is
 * literal, Robert fixes the wrong thing with magic, Edworthy is grandly
 * courteous about very little, Dan makes a third thing out of two, Storyella
 * only says "oooooooooo" (Roger translates), and Death is kind company who
 * came for tea. No generic praise.
 */
import type { Line } from "./crew"
import type { CrewId } from "./talk"

interface PepParts {
  speaker: string
  /** Who says the nudge. Defaults to `speaker`. */
  nudgeSpeaker?: string
  story: string[]
  nudge: string[]
  closer: Line[]
}

const say = (speaker: string, text: string): Line => ({ speaker, text })

export const PEP: Record<CrewId, PepParts> = {
  otto: {
    speaker: "Captain Otto",
    story: [
      "I once sailed for three weeks to deliver a single spoon. The spoon arrived. So did I.",
      "When I was a cabin boy, my captain made me log every step to the galley. Forty-one. I still count them.",
      "We lost the map in a storm once. Found it in my hat. It had been there the whole time, like most things.",
      "A navigator told me the stars move. I said so do we, slowly, and that counts.",
      "I wrote ‘find wallet’ in the ship’s log on my first day. It’s still there. So is the ship.",
      "There was a fog so thick we steered by the smell of toast. Got home, though.",
      "My first command was a rowing boat and a duck. The duck did most of the rowing.",
      "I keep a compass that only points at the next small thing. It has never once pointed at ‘everything’.",
      "Last voyage the crew mutinied over biscuits. I apologised, fetched the biscuits, and we sailed on.",
      "I tried to steer by a shooting star once. Turns out you steer by the one that stays put.",
    ],
    nudge: [
      "Pick one thing that’s yours to do today and do it. That’s how a captain is made.",
      "The wallet won’t walk back on its own legs. It hasn’t got any. You have.",
      "Nobody else can stand your watch. But you only have to stand it one bell at a time.",
      "Owning a mistake is just steering. Everyone drifts. The good ones correct.",
      "Look in the last place you’d think to look. Then do the first small job you’ve been avoiding.",
      "The course is yours. I’ll keep the lamp lit while you take the first step.",
      "Say out loud what you’re going to do. Then the ship hears it too, and she likes a plan.",
      "If today is heavy, carry one corner of it. Corners count.",
      "Whatever went missing, wallet or nerve, we search one cabin at a time.",
      "You’re the captain of the next five minutes. Give an order. Make it a small one.",
    ],
    closer: [
      say("Bob", "Is the next five minutes a long way?"),
      say("Mike", "He means it, dude. He logs his own sandwiches."),
      say("Roger", "Course noted. Speed: yours."),
      say("Captain Otto", "Steady as she goes."),
      say("Robert", "I could magic the wallet back. I’d probably get a different wallet. Possibly a toad."),
      say("Captain Otto", "Arr. Sorry. Carry on."),
      say("Lord Edworthy", "Hear, hear. I shall minute it."),
      say("Dan", "A small order and a big ship make a voyage."),
      say("Roger", "I have filed that under ‘wise’. It is a short file."),
      say("Captain Otto", "I’ll be on the bridge. Shout if you find a wallet. Or a duck."),
    ],
  },
  mike: {
    speaker: "Mike",
    story: [
      "I looked for my wallet for an hour today. Found my keys. Lost the hour.",
      "I made a list. Then I made a list of lists. Then I had a nap. Lists are tiring.",
      "Dude, I tried doing everything at once yesterday. Did nothing at once instead. Very efficient.",
      "Breathed fire on the toast this morning. On purpose. Nailed it.",
      "Someone told me motivation comes first. Nah. You start, then it shows up late, like me.",
      "My wallet’s not under the sofa. I know because I’ve basically moved in under there.",
      "I checked the fridge for my wallet. Twice. Found a sandwich. Partial win.",
      "Had a whole speech planned about responsibility. Forgot it. Took responsibility for that.",
      "I used to wait until I felt ready. I’m a dragon. That’s a long wait.",
      "Spent the morning staring at a job. The job stared back. I blinked first.",
    ],
    nudge: [
      "Just do the tiny version, dude. The tiny version still counts.",
      "Nobody’s gonna find your wallet for you. But I’ll hold the torch.",
      "Start messy. Clean up later. That’s literally how I do dishes.",
      "If you dropped something, pick it up. That’s it. That’s the whole lesson.",
      "Two minutes on the thing you’ve been dodging. Then you’re allowed to be smug.",
      "You don’t have to fix the whole day. Just the next bit.",
      "Own it, whatever it is. It feels weird for a second, then it feels lighter.",
      "Walk to the thing. You don’t have to like the thing. Just walk to it.",
      "Rest is fine. Hiding is different. You know which one you’re doing.",
      "Check one pocket. Then one drawer. Wallets fear thoroughness.",
    ],
    closer: [
      say("Mike", "Cool. Cool cool."),
      say("Roger", "Mike’s wallet search status: ongoing. Mike’s status: horizontal."),
      say("Bob", "Why don’t you look where you left it?"),
      say("Mike", "Okay, now I have to go do my thing too. Ugh. Fine."),
      say("Captain Otto", "Wise dragon."),
      say("Mike", "I’m not saying I’m a role model. I’m saying I’m a model. Of a role."),
      say("Botty", "PROBABILITY OF WALLET IN SOFA: HIGH. PROBABILITY OF MIKE CHECKING: LOW."),
      say("Mike", "No rush. But, like, a little rush."),
      say("Dan", "A torch and a pocket make a finding."),
      say("Mike", "I’d high-five you, but claws."),
    ],
  },
  bob: {
    speaker: "Bob",
    story: [
      "I knocked a cup off the table. Then I looked at it for a long time. That’s me being responsible.",
      "I sat in a box all morning. The box didn’t do anything either. We’re a team.",
      "I found a wallet once. It was a leaf. I kept it anyway.",
      "I licked my paw and washed my face. That’s my whole routine. Four seconds.",
      "I watched a spider fix its web for an hour. It didn’t complain. I complained for it.",
      "I lost my favourite towel. Then I sat down. It was under me. Found.",
      "Roger says I am ‘not technically crew’. I sat on his speaker until he changed his mind.",
      "I chased a light dot for ages today. Never caught it. Had a lovely time.",
      "I pushed something wallet-shaped under the bunk last week. I don’t know why I’m telling you this.",
      "I napped in the sun patch, then the sun moved, so I moved. Simple.",
    ],
    nudge: [
      "If you want the thing done, why don’t you do the thing?",
      "Where did you last have your wallet? Have you looked there?",
      "If it’s your mess, isn’t it your mess?",
      "Why don’t you do the small bit first? It’s smaller.",
      "If you’re worried about it, why not check?",
      "If you said you’d do it, did you mean it?",
      "When the sun moves, you move. Why not now?",
      "If you’re hungry, why don’t you eat something?",
      "If you can’t find it, have you asked anyone to help?",
      "Why are you waiting to feel like it? I never feel like anything. I just do it.",
    ],
    closer: [
      say("Mike", "That’s… actually fair."),
      say("Roger", "The cat has a point. I find this inconvenient."),
      say("Bob", "(purrs, then walks off mid-sentence)"),
      say("Captain Otto", "Out of the mouths of cats."),
      say("Bob", "Also, is that my towel?"),
      say("Lord Edworthy", "Devastating. Absolutely devastating."),
      say("Bob", "(sits on your foot so you can’t forget)"),
      say("Robert", "She asked me the same thing. I’m still thinking about it."),
      say("Bob", "I’ll be in the box."),
      say("Dan", "A cat and a question make an answer."),
    ],
  },
  roger: {
    speaker: "Roger",
    story: [
      "Status report: hull intact, crew present, wallet location unknown, kettle warm.",
      "I have run 4,812 simulations of you finding the wallet. You find it in all of them. Eventually.",
      "Today I counted the rivets. Same number as yesterday. For a ship, that is excellent news.",
      "Mike asked me to remind him to look for his wallet. I have reminded him 211 times. He thanks me every time.",
      "I logged a small act of responsibility this morning: Bob moved off the clean towel. Briefly.",
      "My diagnostics report that you are here. That is the main requirement.",
      "I have adjusted the cabin temperature to ‘getting up is reasonable’.",
      "Distance to your next small job: approximately one decision.",
      "Lord Edworthy asked me to define ‘later’. I could not. I have flagged it as a bug.",
      "I recalibrated the engines overnight. Small adjustments, many times. It is how ships and people work.",
    ],
    nudge: [
      "Recommendation: choose one task you own and complete it. I will log it accurately.",
      "Wallet searches are more effective when someone searches. That someone is available.",
      "Responsibility, defined: the thing you said you would do, done. Recommended dose: one.",
      "If an error occurred, log it and correct course. I do this hourly. I remain a good ship.",
      "Suggested next action: the smallest version of the hard thing.",
      "There is no penalty aboard for starting late. There is a small bonus for starting.",
      "Probability of progress rises sharply after the first step. I have the graphs.",
      "If something is lost, list where it is not. The list gets shorter. That is progress.",
      "I cannot do your task. I can be very quiet while you do it.",
      "Please look after yourself first. Crew members with water perform better. I have checked.",
    ],
    closer: [
      say("Roger", "End of report."),
      say("Mike", "He’s right. It’s annoying, but he’s right."),
      say("Roger", "This message will not repeat. I have made sure."),
      say("Bob", "Can you be quiet now?"),
      say("Roger", "Logging silence. Silence logged."),
      say("Captain Otto", "Good ship."),
      say("Roger", "I am also the intercom and the kettle sensor. I wear many hats. I have no head."),
      say("Botty", "ROGER IS CORRECT. BOTTY IS ALSO CORRECT. EVERYONE IS CORRECT TODAY."),
      say("Roger", "Your bunk remains available if required. It is not required yet."),
      say("Roger", "Proceed at your speed."),
    ],
  },
  robert: {
    speaker: "Robert",
    story: [
      "I tried a spell to find Mike’s wallet. Found every spoon I’ve ever lost. Forty-three.",
      "I reversed time this morning to undo a mistake. Made it again, but faster.",
      "I enchanted the mop to clean by itself. It’s now cleaning a different ship.",
      "I cast ‘tidy room’ on my room. It tidied yours. You’re welcome, I think.",
      "I looked into the orb for answers. It showed me my own to-do list. Rude orb.",
      "I turned my procrastination into a frog. It just sat there. Very relatable frog.",
      "I made the kettle boil instantly. Now it boils forever. We have a lot of tea.",
      "My spellbook has a chapter on responsibility. It’s one page. It says ‘do it’.",
      "I summoned a wallet. It was a wallet, but it belonged to a goblin. I gave it back.",
      "I tried to skip a chore with a spell. The spell did the chore, then made me do it again. Fair.",
    ],
    nudge: [
      "The only spell that always works: pick it up with your own hands.",
      "Magic can’t find what you’re avoiding. You can, if you look straight at it.",
      "Break the big job into tiny spells. One move each. Wiggle your fingers if it helps.",
      "If you broke it, fix it. If you can’t fix it, say so. Both are proper magic.",
      "No shortcut beats the first step. I’ve tried them all. Several exploded.",
      "Do the boring bit first. Boring bits are where the real power is.",
      "Whatever you lost, wallet or time, retrace your steps slowly. Slow is a spell too.",
      "Your hands are better than my wand. They don’t turn things into frogs.",
      "Promise yourself one small job and keep the promise. That’s a binding spell.",
      "Be kind to yourself while you do it. Grumpy spells go wrong.",
    ],
    closer: [
      say("Robert", "Now, if you’ll excuse me, the mop is calling from another galaxy."),
      say("Mike", "He’s not wrong. He’s usually wrong, but not this time."),
      say("Bob", "Why don’t you just not do magic?"),
      say("Robert", "(a small cloud of sparkles appears, then apologises)"),
      say("Roger", "Spell logged. Side effects: pending."),
      say("Robert", "The orb agrees. Or it’s showing me a sandwich. Hard to tell."),
      say("Captain Otto", "Hands on the wheel, Robert."),
      say("Robert", "Abracadabra. That means ‘off you go’."),
      say("Lord Edworthy", "Splendid. Do keep the frogs off my desk."),
      say("Robert", "If you find a goblin’s wallet, give it back. Trust me."),
    ],
  },
  edworthy: {
    speaker: "Lord Edworthy",
    story: [
      "I have today accomplished the opening of one envelope. A triumph, if a modest one.",
      "I wrote a letter to my future self. It said, ‘Do the dishes.’ Frightfully rude of him.",
      "My list is now eleven pages. I have crossed out the title. Momentum.",
      "I once postponed a duel so long that my opponent retired. Not a strategy I recommend.",
      "I have commissioned a portrait of myself finding Mike’s wallet. Speculative, but bold.",
      "I filed my correspondence alphabetically, then by mood. It is mostly ‘grumpy’.",
      "I sharpened every quill I own rather than write one letter. Exquisitely sharp quills.",
      "I held a small ceremony this morning to mark the folding of a single shirt.",
      "My family motto is ‘A gentleman finishes what he starts.’ We rarely start. Tradition.",
      "I polished my flask. It is now shinier than my reputation and considerably more reliable.",
    ],
    nudge: [
      "Do pick the first actual item, dear fellow. Even a small one is a fine opening move.",
      "One’s affairs do not settle themselves. I have waited. They are most stubborn.",
      "Responsibility, I find, is best taken in small, elegant sips.",
      "Should something be lost, wallet or composure, write down where you last saw it. Then go there.",
      "The most distinguished thing a person can do is a dull task, done properly.",
      "Apologise if you must, mend what you can, and have a biscuit regardless.",
      "Complete one item on the list. Then admire it. Admiring is permitted.",
      "Reply to the one message you’ve been avoiding. A single line will do. I shall hold your flask.",
      "Nobody minds lateness aboard. What one minds is never. Do something now, however small.",
      "You owe it to yourself, and to no one else, to be properly looked after today.",
    ],
    closer: [
      say("Lord Edworthy", "I shall minute this conversation as ‘productive’."),
      say("Mike", "He talks like that all the time. You get used to it."),
      say("Lord Edworthy", "Good day. Or good part of a day. Whichever you have."),
      say("Bob", "Why is your list longer than you?"),
      say("Roger", "Lord Edworthy’s list now has twelve pages. Item one remains unchanged."),
      say("Lord Edworthy", "Mind the flask."),
      say("Captain Otto", "He’ll get there. One page at a time."),
      say("Lord Edworthy", "Do give my regards to your to-do list."),
      say("Botty", "LORD EDWORTHY HAS COMPLETED ONE (1) ITEM. CELEBRATION AUTHORISED."),
      say("Lord Edworthy", "Onward, with dignity and slippers."),
    ],
  },
  dan: {
    speaker: "Dan",
    story: [
      "A bee and a flower made honey. I made tea. Same idea, fewer wings.",
      "I found a slipper and a song this morning. Together they made a dance.",
      "I sat with a seed today. It didn’t hurry. It still grew.",
      "Mike’s wallet and Bob’s towel are probably in the same place. Lost things like company.",
      "I danced in the rain and then I got dry. Two things and a towel.",
      "I listened to the ship hum. She hums in C. So do I, when I’m brave.",
      "A pot and a plant had a little talk. Now there’s a garden on the windowsill.",
      "I hummed to a cup until it was clean. Then I used a sponge, because humming doesn’t clean cups.",
      "My mask and my smile went for a walk. People only saw one. Both counted.",
      "I planted a word in my heart this morning. The word was ‘enough’.",
    ],
    nudge: [
      "You and one small job make a good day. Try it.",
      "What’s yours to tend today? Water it a little. That’s caring, and that’s responsibility.",
      "The wallet is lost, but you aren’t. Start from where you are.",
      "One breath and one step. Two things make a third thing: a start.",
      "If you bruised someone’s petals, say sorry. Sorry and kindness make a mended thing.",
      "Ask for help if you need it. You and a friend make a search party.",
      "Look after your body today. Water and you make a happier you.",
      "Do it slowly if you must, but do it. Slow and done make finished.",
      "Whatever you’re carrying, put one bit down where it belongs.",
      "A flower turns to the light. You can turn to your list. Same thing, fewer petals.",
    ],
    closer: [
      say("Dan", "Bzzz. That means ‘go gently’."),
      say("Bob", "Why are there always two of everything with you?"),
      say("Dan", "(does a small dance, then a smaller one)"),
      say("Captain Otto", "Wise bee."),
      say("Dan", "I’ll hum for you while you do it."),
      say("Mike", "That’s deep, man. Like, bee deep."),
      say("Dan", "The flower says hello. It says it to everyone."),
      say("Roger", "Dan’s sentences have been logged in pairs."),
      say("Storyella", "oooooooooo"),
      say("Dan", "Go on. The day’s a flower too."),
    ],
  },
  storyella: {
    speaker: "Storyella",
    nudgeSpeaker: "Roger",
    story: [
      "oooooooooo (her wings glow warm amber)",
      "oooooooooo (she spins once, slowly)",
      "oooooooooo (her wings flicker like a candle)",
      "oooooooooo (she points at your list, then at you)",
      "oooooooooo (she lands on your shoulder, light as a crumb)",
      "oooooooooo (her wings turn the colour of morning tea)",
      "oooooooooo (she draws a small circle in the air)",
      "oooooooooo (she hums, which also sounds like oooooooooo)",
      "oooooooooo (her wings flash twice, very pleased)",
      "oooooooooo (she pats the air near your hand)",
    ],
    nudge: [
      "She says the first step is the smallest door, and you have the key.",
      "She says lost things are found by people who keep looking. Wallets included.",
      "She says do one thing you promised, then rest without guilt.",
      "She says your story isn’t over. The next page is a small chore. Plot twist.",
      "She says looking after yourself is part of the job, not a break from it.",
      "She says owning a mistake makes it smaller. She is very sure of this.",
      "She says start before you feel ready. Ready arrives on the way.",
      "She says tidy one corner and the whole room notices.",
      "She says you are allowed to be slow. You are not allowed to vanish. Gently.",
      "She says Mike’s wallet is somewhere funny. She won’t say where. Fairy rules.",
    ],
    closer: [
      say("Storyella", "oooooooooo"),
      say("Roger", "Translation confidence: high. Wings do not lie."),
      say("Mike", "How does he get all that from ‘oooooooooo’?"),
      say("Bob", "Why don’t you just say words?"),
      say("Roger", "She adds ‘oooooooooo’. That one just means hello."),
      say("Captain Otto", "The fairy has spoken."),
      say("Storyella", "(waves, and the light by your bunk brightens a little)"),
      say("Dan", "Wings and words make meaning."),
      say("Roger", "I have saved the original wing pattern for the archives."),
      say("Storyella", "(a single amber sparkle lands on your star chart)"),
    ],
  },
  death: {
    speaker: "Death",
    story: [
      "People think I’m all endings. Mostly I’m here for biscuits and quiet.",
      "I’ve seen a lot of to-do lists. The finished ones and the unfinished ones look the same. Paper.",
      "I keep a garden at home. Things grow there too, you know.",
      "I knitted a scarf. One row a day for a year. It’s very long now.",
      "I sat with a man once who’d lost his wallet. We found it in his coat. He laughed for an hour.",
      "Everyone rushes past me. You invited me for tea. That’s rare. Thank you.",
      "I used to be a very serious figure. Then I discovered oat biscuits.",
      "(pours two cups, slides one over, and waits until yours has cooled)",
      "I tried a hobby. Pottery. Made a mug. It leaks, but I love it.",
      "The apron was a gift. It says ‘Off Duty’. I wear it most days now.",
    ],
    nudge: [
      "Do the thing you’d be glad to have done. Small or not. Then sit and enjoy it.",
      "There’s time for one kind act today. Start with one for yourself.",
      "You don’t have to do everything. Just the bit that’s yours.",
      "If you need to say sorry to someone, say it. It’s lighter than carrying it around.",
      "Look after the small things: water, sleep, a clean cup. They add up to a life.",
      "Find the wallet, ring the friend, wash the mug. Plain things are precious.",
      "Take responsibility gently, like a warm cup. Both hands. No rush.",
      "If you’re tired, rest. If you’re avoiding, start. I’ve learned to tell the difference.",
      "Today is worth something. Spend a little of it on what matters to you.",
      "I’m not here because anything’s wrong. I’m here because you asked. That’s all.",
    ],
    closer: [
      say("Death", "More tea?"),
      say("Death", "(says nothing at all for a while, which is nice)"),
      say("Bob", "Why do you wear an apron?"),
      say("Death", "I’ll wash the cups. You go and do your thing."),
      say("Roger", "Visitor logged: Death. Purpose: tea. Threat level: biscuit."),
      say("Death", "Same time tomorrow? Only if you’d like."),
      say("Mike", "He’s actually really chill, dude."),
      say("Death", "The kettle and I will be here."),
      say("Captain Otto", "Good company, that one."),
      say("Death", "Go on. I’ll stay for one more cup."),
    ],
  },
}

/** Distinct pep talks per character before the cycle starts again. */
export const PEP_COMBINATIONS = 1000

/**
 * The n-th pep talk for a crew member (n from 0). Talks 0–999 are all
 * different; the story part changes on every talk.
 */
export function pepTalk(id: CrewId, n: number): Line[] {
  const p = PEP[id]
  const i = ((Math.floor(n) % PEP_COMBINATIONS) + PEP_COMBINATIONS) % PEP_COMBINATIONS
  const a = i % 10
  const b = (a + Math.floor(i / 10)) % 10
  const c = (b + Math.floor(i / 100)) % 10
  return [say(p.speaker, p.story[a]), say(p.nudgeSpeaker ?? p.speaker, p.nudge[b]), p.closer[c]]
}
