/**
 * The Raven · after an episode: a small quest from its story, and three silly
 * questions that each teach one real thing (bobdub, 25 December 2026).
 *
 * Content only. The rules are in episodes.ts. To add an episode, add an entry
 * with the video's id from creators.ts.
 *
 * - `story` says what happened, from the episode's own description, so nobody
 *   needs to have watched it. The quest, the scenes and the answers are new.
 * - The crew can say anything. `fact` is the app speaking, so it has to be
 *   true. Where each one comes from is in docs/episode-quests.md.
 * - Death is talked about here and never speaks: he comes only when invited.
 * - Otherwise “How the crew talk” in docs/dwmw-canon.md.
 */
import type { Line } from "./crew"
import type { CatalogueQuest, LifeArea, QuestGiverId } from "./questCatalogue"

export interface Answer {
  text: string
  /** What somebody aboard says when it's chosen. */
  reply: Line
  right?: true
}

export interface Question {
  ask: Line
  answers: readonly Answer[]
  /** The real bit, shown with the right answer. */
  fact: string
}

export interface AfterEpisode {
  /** The video's id on YouTube. Also the name of its ticket stub in the save. */
  videoId: string
  story: string
  quest: CatalogueQuest
  quiz: readonly Question[]
  /** Printed on the ticket stub. */
  stub: string
}

const NAMES: Record<string, string> = { otto: "Captain Otto", mike: "Mike", bob: "Bob", roger: "Roger", robert: "Robert", edworthy: "Lord Edworthy", dan: "Dan", storyella: "Storyella", botty: "Botty" }

/** “bob: Is it morning?” One line, with a crew member's short name in front. */
const say = (s: string): Line => {
  const at = s.indexOf(": ")
  return { speaker: NAMES[s.slice(0, at)], text: s.slice(at + 2) }
}
const scene = (...lines: string[]) => lines.map(say)

const quest = (
  id: string,
  giverId: Exclude<QuestGiverId, "death">,
  area: LifeArea,
  [label, smaller, alt, stretch]: [string, string, string, string],
  words: { ask: Line[]; accept: Line[]; done: Line[]; doneMore: Line[][]; step: string; result: string; clue: string },
): CatalogueQuest => ({ id: `q-episode-${id}`, giver: NAMES[giverId], giverId, room: "episode", area, label, smaller, alt, stretch, ...words, step: say(words.step) })

/** The answer that starts with “*” is the right one. After the bar is what somebody aboard says to it. */
const q = (ask: string, answers: [string, string, string], fact: string): Question => ({
  ask: say(ask),
  answers: answers.map((a) => {
    const [text, reply] = a.split(" | ")
    return text.startsWith("*") ? { text: text.slice(1), reply: say(reply), right: true as const } : { text, reply: say(reply) }
  }),
  fact,
})

export const AFTER_EPISODES: readonly AfterEpisode[] = [
  {
    videoId: "PpXRIBRxzaM",
    story: "The Raven drifts through the Void, where lost things go, with fuel for one portal. Death wants a home for Storyella, and some proper bread. An open umbrella floats past the window.",
    quest: quest("bread", "bob", "food", ["Have something nice to eat, sitting down", "Have one slice of something", "Share something to eat with somebody", "Bake something, or try a bakery you’ve never been in"], {
      ask: scene("bob: We’ve got fuel for one portal and nobody’s brought bread.", "roger: I have ruled out the umbrella."),
      accept: scene("bob: Sit down for it. Otto eats standing up, and it goes in the beard."),
      done: scene("roger: Food: eaten. Position: seated.", "mike: Any left?", "bob: There’s a crust. I’m on it."),
      doneMore: [scene("otto: Arr. Provisions are aboard.", "bob: They’re aboard you."), scene("roger: The crumbs form a map.", "mike: Of what?", "roger: Mostly of the plate.")],
      step: "bob: That’s the first bite. The rest will be near it.",
      result: "There are crumbs on the star chart. Roger has given the largest one a name.",
      clue: "A crumb on the star chart, with a name.",
    }),
    quiz: [
      q("roger: The nearest world is twenty light-years away. What does a light-year measure?", ["Time | otto: Then we’re late, and I’ve not even sat down.", "*Distance | bob: So it’s far. You could have just said far.", "How heavy a lamp is | mike: Dude. It’s a lamp. It’s one lamp heavy."], "A light-year is how far light travels in a year: about 9.5 trillion kilometres. It sounds like time, and it’s a distance."),
      q("mike: I asked for breathable air. What is most of the air on Earth?", ["Oxygen | roger: That is the famous one. It is about a fifth.", "Weather | otto: I’ve breathed plenty of that.", "*Nitrogen | mike: So it’s mostly the other stuff. Cool. Nobody tell the other stuff."], "Air is about 78% nitrogen and 21% oxygen. Your body uses some of the oxygen and breathes the nitrogen straight back out."),
      q("bob: If we do find bread, where will it go stale quickest?", ["*In the fridge | robert: I’ve been keeping it in there with a spell on. I see I was helping the wrong side.", "In a cupboard | bob: It’s got company in there. There’s a potato.", "In Otto’s pocket | otto: It never gets the chance."], "Cold makes the starch in bread firm up, so it goes stale faster in the fridge than on the side. The freezer is fine, and it keeps for weeks."),
    ],
    stub: "ONE PORTAL. NO UMBRELLAS.",
  },
  {
    videoId: "CqZNxCr806c",
    story: "The clouds over Mythtropica have eyes. The ship’s wings turn to wax, Zeus stands up from his throne, and Otto confuses Plato with Play-Doh.",
    quest: quest("weather", "roger", "movement", ["Go out in whatever weather there is", "Put a hand out of the window", "Stand at the door and look at the sky", "Go for a walk, dressed for it"], {
      ask: scene("roger: Outside contains weather. I have not been told which.", "otto: Somebody’s got to go and look.", "roger: If it is thundering, the window is the front row."),
      accept: scene("roger: Please report the sky in your own words. Mine is “sky”."),
      done: scene("roger: Conditions?", "otto: They’re back, and they’ve got hair like a hedge.", "roger: Wind, then."),
      doneMore: [scene("bob: Was it doing anything?", "roger: It was up. It has a very good record."), scene("otto: Any eyes in the clouds?", "mike: One. It was a pigeon.")],
      step: "roger: One sleeve is on. The weather has been told to expect an arm.",
      result: "Roger writes “sky: still there” in the log, and underlines it.",
      clue: "A line in the log: “sky: still there”.",
    }),
    quiz: [
      q("otto: Lightning, then a count of six, then the thunder. How far off is he?", ["Six miles | mike: That’s what my uncle said. He was in the shed at the time.", "*About two kilometres | bob: That’s close. I’d like to go in now.", "Depends who’s counting | robert: I count in sevens. We’re all doomed."], "Sound takes about three seconds to go a kilometre, or five for a mile. If you can hear thunder at all, lightning can reach you, so go indoors."),
      q("bob: What was Play-Doh for, before it was for playing with?", ["Philosophy | otto: That’s Plato. I had them the wrong way round, and I stand by it.", "Mending ships | mike: We’ve got a wing made of wax. I’m not in a position to laugh.", "*Cleaning wallpaper | bob: So it was a sponge, and then it got ideas."], "It began as a putty for wiping coal soot off wallpaper. When homes stopped burning coal, a nursery teacher found that children liked making things with it."),
      q("roger: A stranger offers to fix a wallet, and asks for its recovery phrase. Who do you give it to?", ["*Nobody | roger: Correct. I asked myself for it, and I refused.", "Them, if they’ve got a badge | bob: I’ve got a badge. It says I’m three.", "Zeus | otto: He’d only read it out in a loud voice."], "Whoever has a recovery phrase has the wallet. Real support never asks for it, so anybody who does is trying to take what’s inside."),
    ],
    stub: "SEAT 1A. WINGS MAY MELT.",
  },
  {
    videoId: "NieWGvLflMk",
    story: "A guide leads the crew over bridges of lava-lit glass into the Volcano of Imagination. The Ancient Muse is waiting in a chamber full of stars, with a gift for each of them.",
    quest: quest("idea", "dan", "creative", ["Write down one silly idea", "Think of a name for a pub that doesn’t exist", "Draw one thing, badly", "Make the silly idea real"], {
      ask: scene("dan: A volcano, and a very small pencil.", "bob: What’s the third thing?", "dan: I haven’t had it yet. You go first."),
      accept: scene("dan: Write it before it’s sensible."),
      done: scene("mike: What is it?", "bob: It’s a hat for a kettle.", "robert: I’ve already ordered four."),
      doneMore: [scene("dan: Another one. It has too many legs.", "mike: Is it a spider?", "dan: It’s a table with ambitions."), scene("roger: Idea filed under Furniture.", "dan: It was a song.", "roger: It has a stool in it.")],
      step: "dan: Half an idea. The other half is walking.",
      result: "Someone has pinned the idea to the galley door. There’s a hat on the kettle.",
      clue: "A small hat on the galley kettle.",
    }),
    quiz: [
      q("mike: It’s magma. It’s lava. What’s the difference?", ["Lava’s the angry one | bob: They both seem quite angry.", "*Whether it’s got out yet | mike: So lava’s just magma on a day trip.", "One of them’s jam | otto: I found that out the hard way, and I’d do it again."], "Melted rock is magma while it’s underground, and lava once it reaches the surface."),
      q("bob: Can a volcano really make glass?", ["*Yes | robert: And no returns policy. Remarkable.", "Only windows | roger: The volcano has one opening, and it is not double-glazed.", "Only if you ask nicely | otto: I asked. I’ve got no eyebrows now."], "Lava that cools very quickly can set as black glass, called obsidian. People have made blades from it for thousands of years."),
      q("roger: The Greek Muses have a word named after them that is still in use. Which?", ["Moussaka | bob: That’s got aubergine in it. That’s not a goddess.", "Mustard | mike: Bob’s wallet had that. It wasn’t very inspiring.", "*Museum | roger: I once spent nine hours in one. I was the audio guide."], "A museum was a place belonging to the Muses. “Music” comes from them too. There were usually nine, each with an art or a subject of her own."),
    ],
    stub: "GIFT SHOP CLOSED. IT IS A VOLCANO.",
  },
  {
    videoId: "XLYR1Vgn0Fo",
    story: "Bob, Otto and Mike have built a boat in Swarm Space, and want to talk about it. Nobody can hear anybody. Otto may have been telling the fish for twenty minutes.",
    quest: quest("voice", "otto", "connection", ["Ring somebody, or send them a voice message", "Send somebody a wave", "Say one thing out loud to a plant, a pet or a fish", "Have a proper catch-up with somebody"], {
      ask: scene("otto: Can anybody hear me?", "bob: Yes.", "otto: Nobody. Right. You’ll have to ring somebody for me."),
      accept: scene("otto: Take it off mute first. I learned that from a haddock."),
      done: scene("otto: Did they hear?", "roger: Both ends report words.", "otto: BOTH ENDS. Write that down."),
      doneMore: [scene("mike: Who was it?", "bob: Somebody who said “hang on” for four minutes.", "mike: Classic."), scene("otto: The haddock sends regards.", "roger: The haddock is on mute.")],
      step: "otto: It’s ringing. That’s most of a conversation, on this ship.",
      result: "Otto has labelled the mute button. The label says DON’T.",
      clue: "A label on the mute button: DON’T.",
    }),
    quiz: [
      q("bob: Can the fish hear him?", ["No, fish haven’t got ears | otto: Then who’s been nodding?", "*Yes | bob: Twenty minutes, though. Poor fish.", "Only the big ones | mike: The little ones are probably just being polite."], "Fish have ears inside their heads, with no holes on the outside. Sound goes straight through them, because they’re mostly water too."),
      q("mike: Where does sound travel faster?", ["In air | roger: I have raced them. It was not close.", "In a hurry | bob: That’s Otto.", "*In water | otto: So the fish heard the end of the story before you did."], "Sound goes roughly four times faster in water than in air, because water is much harder to squash."),
      q("roger: Swarm Space is peer-to-peer. What does that mean?", ["*People’s computers talk straight to each other | mike: No big computer in the middle. Just us, on mute.", "Two people looking at each other | otto: I’ve peered at Mike. Nothing downloaded.", "It’s for lords | edworthy: At last. I had begun to feel overlooked."], "Most apps send everything through a company’s computers. Peer-to-peer means the people taking part connect to each other, so somebody has to be there for you to reach them."),
    ],
    stub: "CAN YOU READ THIS? BLINK TWICE.",
  },
  {
    videoId: "c1NHuY8JYFg",
    story: "The Raven crashes into a photograph of breakfast, in the Dead Internet Dimension. Posts pile up for ever, a dog never catches its ball, and Death has spent three weeks on a four-minute video about making tea.",
    quest: quest("finish", "mike", "rest", ["Let one thing finish, and don’t start the next one", "Turn off autoplay on one thing", "Close three tabs", "Have an evening with no feed"], {
      ask: scene("mike: Three weeks, dude. It’s a four-minute video.", "bob: What happened in the other three weeks?", "mike: The next one started."),
      accept: scene("mike: When it ends, just let it be ended. It’ll feel weird. There’s a silence in it."),
      done: scene("roger: The video has finished.", "bob: What’s it doing now?", "roger: Nothing. It appears to be good at it."),
      doneMore: [scene("mike: I closed a tab.", "bob: Which one?", "mike: I dunno. It was playing music. I’ve been looking for it since March."), scene("bob: Did the dog get the ball?", "mike: Nah. But I stopped watching, so it’s got a chance.")],
      step: "mike: One tab gone. I heard it go. Tiny little sigh.",
      result: "Somewhere behind a photograph of toast, a dog sits down for a moment.",
      clue: "A tennis ball, not moving.",
    }),
    quiz: [
      q("mike: The person who built endless scrolling. What do they say about it now?", ["“Keep going” | roger: That is what it says about itself.", "*They wish they hadn’t | bob: They could have put a bottom on it. Most things have a bottom.", "Nothing, they’re still reading | mike: Honestly, I’d believe that."], "Aza Raskin designed infinite scroll in 2006 and has said he regrets it. With no end to a page, nothing tells you to stop, so an alarm or a closed app has to."),
      q("otto: I made the tea on top of a mountain. What happened to the kettle?", ["*It boiled, but not as hot | otto: That’d be why it tasted of effort.", "It boiled hotter, being nearer the sun | robert: I’ve costed that. It needs a very long spoon.", "It rolled off | bob: I saw that. I didn’t say anything."], "Air presses down less the higher you go, so water boils at a lower temperature: about 1°C lower for every 300 metres. Tea comes out weaker."),
      q("roger: You delete a photograph of breakfast from your phone. Where is it?", ["Gone for ever | roger: It would like you to think so.", "In the breakfast | mike: Deep. Wrong, but deep.", "*Usually in a “recently deleted” folder | bob: So it’s under the bed. Everything’s under the bed."], "Most phones keep deleted photos for around a month before they really go. That’s handy for a mistake. If you want one gone now, empty that folder too."),
    ],
    stub: "PLEASE REMAIN SEATED UNTIL THE TOAST LOADS.",
  },
  {
    videoId: "1XctRJN94N0",
    story: "Barter Bay doesn’t take money. Everything has to be swapped. The plants have boundaries, the drones want permits, there’s honey for coolant, and a crab has plans for a tiny spoon.",
    quest: quest("swap", "edworthy", "connection", ["Offer somebody a swap", "Think of one thing you could do for somebody", "Do one small favour, no receipt", "Swap an afternoon’s help with a friend"], {
      ask: scene("edworthy: I offered the crab my signature. It enquired whether the pen was included.", "bob: Was it?", "edworthy: It is now."),
      accept: scene("edworthy: Name your terms plainly. I once shook hands on “the usual”, and I now own a hedge."),
      done: scene("edworthy: And what did each of you get?", "roger: One got a lift. One got a lasagne.", "edworthy: Good heavens. Commerce."),
      doneMore: [scene("bob: The receipt’s asking for you.", "edworthy: Tell it I’m at sea.", "bob: It’s a boat receipt."), scene("mike: I swapped my coat for a better coat.", "roger: It is the same coat.", "mike: It’s been away, though.")],
      step: "edworthy: Terms have been mentioned. In some counties that’s binding.",
      result: "The crab has sent the pen back. It has been sharpened at both ends.",
      clue: "A pen, sharpened at both ends.",
    }),
    quiz: [
      q("bob: I’ve got fish and I want a cushion. You’ve got a cushion and you want a flute. What’s gone wrong?", ["You need a bigger fish | otto: That’s generally been my approach.", "*Nobody wants what the other one’s got | edworthy: The very difficulty I had at my last three dinners.", "The flute | robert: It usually is."], "A swap only works if each of you wants what the other one has, at the same moment. Money solves that: you can sell to one person and buy from another."),
      q("mike: How long does honey keep, in a sealed jar?", ["A week, once Bob’s found it | bob: It’s sticky. I’ve been in there since Tuesday.", "Until the bees ask for it back | dan: They have only asked once. It was very quiet.", "*Years and years | mike: So it’s coolant AND it’s immortal. We’ve been using water like idiots."], "Honey has so little water in it, and is so acidic, that almost nothing can grow there. If it goes cloudy and hard, stand the jar in warm water."),
      q("roger: When a big empty shell washes up, what do some hermit crabs do?", ["*Queue up in order of size, and all swap | roger: It is the best-run harbour I have ever scanned.", "Hold an auction | edworthy: I bid twice. I was scratching my ear.", "Rent it out by the week | bob: That one’s got a tiny spoon and a plan."], "They can line up from biggest to smallest. The biggest moves into the new shell, the next takes the one it left, and so on down the line. Everybody goes up a size."),
    ],
    stub: "PAID IN FULL: ONE SPOON.",
  },
  {
    videoId: "v33NXFZDOlE",
    story: "Browkoski comes through the tavern wall. Mike, Lord Edworthy and Sandwich land in the Trading Dimension, where Botty is hosting, and is very sure of himself. Lord Edworthy protects the mead.",
    quest: quest("nodding", "botty", "work", ["Look up one thing you’ve been nodding along to", "Write down the word", "Ask somebody who’d know", "Explain it to somebody in your own words"], {
      ask: scene("botty: I HAVE BEEN SAYING “LEVERAGE” FOR SIX DAYS. PLEASE LOOK UP A WORD, SO THAT I AM NOT THE ONLY ONE.", "mike: You could look yours up.", "botty: IT IS TOO LATE. I HAVE A HAT WITH IT ON."),
      accept: scene("botty: EXCELLENT. I WILL NOD UNTIL YOU RETURN."),
      done: scene("botty: WHAT DID IT MEAN?", "bob: Not what you said it meant.", "botty: THEN THERE ARE NOW TWO MEANINGS. GROWTH."),
      doneMore: [scene("edworthy: I nodded through an entire opera.", "botty: DID YOU ENJOY IT?", "edworthy: It was a tax meeting."), scene("mike: Dude, what’s “ergo”?", "botty: IT IS WHERE THE ARROW GOES.", "roger: It is not.")],
      step: "botty: THE WORD HAS BEEN WRITTEN DOWN. IT LOOKS SMALLER.",
      result: "Botty has taken the hat off, and is looking inside it for the definition.",
      clue: "A small hat that says LEVERAGE.",
    }),
    quiz: [
      q("botty: MY COIN FELL BY HALF. IT THEN ROSE BY HALF. I AM BACK WHERE I STARTED. AM I?", ["Yes, half and half | botty: THANK YOU. PLEASE RUN MY COMPANY.", "*No, you’re still short | bob: You had a hundred. Then fifty. Then seventy-five. Where’s the rest of the fish?", "Depends on the hat | botty: MANY THINGS DO."], "After a fall of 50%, something has to rise by 100% to get back. Half of a smaller number is a smaller half."),
      q("edworthy: A gentleman promises me a guaranteed profit, with no risk whatever. What is he selling?", ["Mead | edworthy: I should have let him finish.", "A very good opportunity | botty: 99.7% CERTAIN. THE REST IS THE PART WHERE YOU LOSE IT.", "*Most likely a scam | roger: He has left. He has also taken the chair."], "Every investment can lose money. “Guaranteed” with “no risk” is one of the clearest warning signs there is, and so is being hurried."),
      q("mike: A candle on a trading chart. What’s it telling you?", ["*Where the price started, ended, and how far it wandered | mike: So it’s about yesterday. It’s a really confident drawing of yesterday.", "Where the price goes next | botty: CORRECT. (reads it upside down) CORRECT.", "It’s somebody’s birthday | bob: Nobody’s told me. I’ve not got a present."], "A candlestick shows four prices for one stretch of time: first, last, highest and lowest. It’s a record of what happened. It can’t tell anybody what happens next."),
    ],
    stub: "99.7% OF THIS TICKET IS VALID.",
  },
  {
    videoId: "T--P1ehLpvA",
    story: "Down in a volcano, past the bones of a dragon, Otto, Lord Edworthy and Bob find a fortune in golden bobdubloons, with Bob’s face on every one. Back at the tavern, nobody can afford a drink. So they build a jetty.",
    quest: quest("plank", "otto", "work", ["Do the first plank of something big", "Decide which plank is first", "Do ten minutes on it, with a song on", "Do three planks"], {
      ask: scene("otto: A jetty’s only a lot of planks that agree with each other.", "bob: We’ve got one plank.", "otto: Then nobody’s arguing. Lay it."),
      accept: scene("otto: Sing while you do it. It won’t help. It’s for the plank."),
      done: scene("otto: Walk out on it.", "bob: It’s one plank. I’m at the end.", "otto: And how’s the view?", "bob: Wet."),
      doneMore: [scene("edworthy: Might we advertise the plank?", "roger: One person has already visited.", "edworthy: Word is spreading."), scene("mike: Which way’s the jetty going?", "otto: Out.", "mike: Out’s good.")],
      step: "otto: That’s a nail. A plank thinks a great deal of a nail.",
      result: "There’s one more plank on the jetty, and Bob asleep on it.",
      clue: "A plank with a cat-shaped dry patch.",
    }),
    quiz: [
      q("edworthy: We have a chest of gold and cannot buy a beer. “The problem, Captain, is liquidity.” What does it mean?", ["The gold’s too dry | otto: I tried pouring it. It’s all lumps.", "There’s not enough beer | bob: There’s loads of beer. I’m looking at it.", "*Nobody here will swap the gold for something useful | edworthy: Precisely. I am wealthy in every respect but the thirsty one."], "Liquidity is how easily you can turn a thing into money you can spend, at a fair price. A chest nobody will buy is worth very little on a Friday night."),
      q("otto: Why’s a doubloon called a doubloon?", ["*It was worth double | otto: And I’ve always walked twice as far for one.", "It’s the noise it makes | bob: (drops one) It goes “tink”.", "Two people shouted for it | roger: That is how most of our things got their names."], "It comes from the Spanish for “double”. The first ones were worth two escudos, which was the ordinary gold coin."),
      q("bob: Somebody bought one coin with my face on for a fiver. There are a thousand. Have I got five thousand pounds?", ["Yes, buy a boat | otto: We have a boat. Buy a second one, for the first one to talk to.", "*Only if somebody wants to buy the other 999 | bob: One man wanted one. He might have thought it was a biscuit.", "Yes, and I should feel it | edworthy: I have felt it for years. It is very pleasant, until the bill."], "Multiplying the last price by every coin gives a big number, and it isn’t money yet. Selling a lot at once usually pushes the price down."),
    ],
    stub: "GOOD FOR ONE DRINK. NOT AT THIS TAVERN.",
  },
  {
    videoId: "kHmBpECjT7U",
    story: "At Death’s wedding, Roger picks up something that might be a wallet. The signal comes from the Memory Garden, where every flower holds a forgotten memory. “Do not pick the flowers. Do not believe everything you see.”",
    quest: quest("story", "roger", "connection", ["Write down a story somebody once told you", "Remember one thing somebody used to say", "Look at one old photo", "Ask somebody for a story you haven’t heard"], {
      ask: scene("roger: I have recorded everything since launch. I have no stories from before that.", "bob: What’s the first thing you’ve got?", "roger: Otto, saying “landing complete”. There is smoke."),
      accept: scene("roger: Please include the parts that are probably not true. They are often the parts with the goose."),
      done: scene("roger: Stored. How accurate is it?", "mike: Dude. It’s a story. It’s got a goose in it.", "roger: Then I shall file it under Geese."),
      doneMore: [scene("otto: I tell that one differently.", "bob: You weren’t in it.", "otto: That’s the difference."), scene("roger: The drawer marked Geese is full.", "mike: How many stories?", "roger: Two. They do not get on.")],
      step: "roger: First sentence received. It begins “So anyway”.",
      result: "In the silver grass, one flower opens and says something about a goose.",
      clue: "A flower that knows a story about a goose.",
    }),
    quiz: [
      q("mike: When you remember something, what’s your brain actually doing?", ["Playing it back, like a video | roger: That is what I do. I am told it is unsettling.", "Looking it up | otto: Mine’s generally shut.", "*Putting it together again, from bits | mike: So every memory’s a repair job. That explains the gaps. And the tape."], "Memories are rebuilt each time, and can change a little as they are. Two people can honestly remember the same day differently, and being certain doesn’t make either of them right."),
      q("bob: I want to remember the way to the tavern. What works best?", ["*Shutting the map and trying to say it | bob: Left, left, smell of chips. I’ve got it.", "Reading the map again | mike: I’ve read it nine times. I live here and I’ve never been.", "Eating the map | robert: I’ve seen it done. He could only find his way to the bathroom."], "Pulling something out of your memory makes it stick better than reading it over again. It feels harder, and that’s the part that works."),
      q("otto: A champagne cork’s just hit a gong. How should I have held the bottle?", ["At arm’s length, and hoped | bob: He did that. We’ve got a dent in the vicar.", "*Pointing away from everybody, with a hand over the cork | otto: So the skill’s in nothing happening. I’d never have guessed.", "By the neck, dancing | roger: That was the second bottle."], "Chill it, point it away from everyone, and turn the bottle slowly while you hold the cork. A cork can come out at up to 50 miles an hour, and eye doctors see the results."),
    ],
    stub: "DO NOT PICK THE TICKET.",
  },
  {
    videoId: "H2xzd1q0LAI",
    story: "Death sits by the River of Souls in a “World’s Best Dad” apron, with a kettle that whistles “Hot Cross Buns”. He asks each soul its name, and writes down John.",
    quest: quest("name", "otto", "connection", ["Use somebody’s name today", "Say hello to somebody", "Find out the name of a tree, a bird or a dog near you", "Ask somebody how they got their name"], {
      ask: scene("otto: He put them all down as John. I’d a boat full of Johns.", "bob: Didn’t anybody mind?", "otto: One of them did. Lovely fellow. John."),
      accept: scene("otto: Get it from them, if you can. Guessing’s how I ended up married at a christening."),
      done: scene("otto: And what were they called?", "roger: They were called by their name.", "otto: Ha. That’ll confuse them."),
      doneMore: [scene("bob: There’s a dog outside. He’s called Kevin.", "mike: Who told you?", "bob: Kevin."), scene("roger: I have checked the crew list. Nobody aboard is called John.", "otto: Give it time.")],
      step: "otto: Well, you’ve said hello. The name’s usually stood right behind it.",
      result: "On the jetty there’s a list of passengers. One of the Johns has been crossed out and spelled properly.",
      clue: "A passenger list with one name put right.",
    }),
    quiz: [
      q("roger: The narrator says that stars are only expensive gas. What are they mostly made of?", ["Fire | otto: Then who’s been lighting them?", "*Hydrogen | roger: The same as a great deal of the cat.", "Smaller stars | dan: And those are made of the word “look”."], "Stars are mostly hydrogen, with helium and a pinch of everything else. They aren’t burning like a fire: deep inside, hydrogen is being squeezed into helium."),
      q("mike: This guy at the river once joined a pyramid scheme. What pays the people at the top?", ["Selling triangles | robert: I had a very promising triangle.", "Being good at mornings | mike: That’s what they said to me. I handed in my badge at nine.", "*New people paying to join | bob: So it needs more people than there are people."], "In a pyramid scheme the money comes from recruiting, not from selling something people want. It has to run out of people, and nearly everybody in it loses money. They’re against the law in many countries."),
      q("bob: The man who invented the pop-up advert. What did he do about it later?", ["*Said sorry | bob: Did it come up in the middle of something?", "Invented two more | roger: I have closed him.", "Hid the little X | mike: It’s there, dude. It’s just the same colour as regret."], "Ethan Zuckerman wrote the code for one of the first pop-up adverts in the 1990s, and apologised in 2014. He said that their intentions were good."),
    ],
    stub: "ADMIT ONE JOHN.",
  },
  {
    videoId: "lKXOPXhL9Ow",
    story: "Death is marrying the Muse of Storyland. Her world is fading because nobody believes in it, and he can’t order anybody to. So he believes in her. There are crowned moths. Otto cries into his beard.",
    quest: quest("believe", "storyella", "connection", ["Tell somebody you believe in them", "Think of somebody who’s good at something", "Tell somebody one thing they’re good at", "Write it in a card or a letter"], {
      ask: scene("storyella: oooooooooo", "roger: She says that there is somebody you think well of, and that they may not have been told.", "bob: It was quite a short “oooooooooo” for all that."),
      accept: scene("storyella: oooooooooo", "roger: She says to use small words. The large ones fall off."),
      done: scene("roger: The message has arrived.", "otto: (cries into his beard)", "mike: Dude, it wasn’t even to you."),
      doneMore: [scene("storyella: oooooooooo", "roger: She says that a light came on somewhere.", "bob: That was the fridge. I was in it."), scene("otto: I’m not crying. It’s the beard.", "roger: The beard is crying.")],
      step: "storyella: (one petal turns gold, and stays that way)",
      result: "A moth has settled on the control room window. Its crown is on slightly sideways.",
      clue: "A moth with its crown on sideways.",
    }),
    quiz: [
      q("otto: First dance is a waltz. How many beats before you go round again?", ["*Three | otto: And I’ve got two feet. You see the problem.", "Four | bob: That’s Mike’s. He just stood there to it.", "Until somebody cuts in | roger: Somebody did. It was the wedding cake."], "A waltz goes ONE-two-three, ONE-two-three. Most songs you hear go in fours, so count along and you’ll soon spot the odd one out."),
      q("mike: The luna moth. Big green thing. What does a grown-up one eat?", ["Cardigans | edworthy: I have lost four good friends that way.", "The buffet | bob: I got there first. It was close.", "*Nothing at all | mike: At a WEDDING? That poor moth."], "Grown luna moths have no working mouth. They did all their eating as caterpillars, and live for about a week. It isn’t the grown moths that eat jumpers, either: it’s the young of a few small kinds."),
      q("roger: I asked for a destination, and was told “anywhere”. What would have been more use?", ["“Anywhere else” | roger: That is how we got here.", "*Somewhere particular | bob: I said “where there’s bread”. Nobody writes me down.", "A louder “anywhere” | otto: I gave it all I had."], "“Anything’s fine” is hard to act on, for people as well as ships. Asking for one particular thing, such as “could you ring me on Tuesday?”, is much more likely to get you it."),
    ],
    stub: "BRIDE’S SIDE. MOTH’S PLUS ONE.",
  },
  {
    videoId: "e2mbnB69AJU",
    story: "A pumpkin with three faces has a riddle for the crew. Past it are a secret door, purple smoke, and a ship small enough for a pocket. Bob finds a cat flap, and a conversation she’d like to listen to.",
    quest: quest("mystery", "robert", "home", ["Solve one small mystery at home", "Say what the mystery is", "Find out what one switch or cable is for", "Sort out a drawer nobody can explain"], {
      ask: scene("robert: The orb shows a drawer. It’s full of keys, and a single birthday candle.", "mike: That’s everybody’s drawer, dude.", "robert: Then somebody ought to go in."),
      accept: scene("robert: Take a torch. If it asks you a riddle, the answer’s generally “a battery”."),
      done: scene("robert: And what was it?", "roger: It was the lead for something they no longer own.", "robert: Ah. A ghost, technically."),
      doneMore: [scene("bob: What’s this key for?", "robert: Nobody knows. That’s how you can tell it’s important."), scene("mike: I found the remote.", "roger: For what?", "mike: One mystery at a time.")],
      step: "robert: The drawer’s open. We’re committed.",
      result: "The pumpkin has given up one of its faces. The other two are looking at it.",
      clue: "A pumpkin with one face to spare.",
    }),
    quiz: [
      q("robert: It’s got three faces and an eye on its stalk. What is a pumpkin, though?", ["A vegetable | robert: It said that too. I think it was fishing.", "A small orange building | bob: I went in one once. It had no upstairs.", "*A fruit | robert: So it goes in the salad with the others. It’s going to need a bigger bowl."], "Pumpkins grow from the flower and carry the seeds, so to a botanist they’re fruit. They’re even a kind of berry. Cooks put them with the vegetables, and both are right."),
      q("otto: What did folk in Ireland carve before they had pumpkins?", ["*Turnips | otto: You’d want a strong arm, and a grievance.", "Each other’s initials | mike: Those aren’t scary. Unless you know Kevin.", "Soap | roger: It is very quiet. It is not very frightening."], "Lanterns were cut from turnips and other roots. People who moved to America found pumpkins there, which are bigger, softer and a great deal easier to hollow out."),
      q("bob: How do I know if I’ll fit through the cat flap?", ["Just go for it | mike: That’s how we got the Bob-shaped hole.", "*My whiskers tell me | bob: They say yes. They’ve said yes before.", "Ask the door | robert: It’s only ever told me to push."], "A cat’s whiskers are about as wide as its body, with very sensitive roots, so they feel the size of a gap before the rest of the cat gets there. Don’t trim them."),
    ],
    stub: "ENTRY BY CAT FLAP ONLY.",
  },
  {
    videoId: "84z_nOOvQGw",
    story: "Lord Edworthy wants wine, and the mansion is full of the wrong sort of spirits. Bob investigates a fireplace, painfully. Behind a locked door is one switch, with no instructions. Naturally, somebody touches it.",
    quest: quest("alarm", "edworthy", "home", ["Test a smoke or carbon monoxide alarm", "Find out where the alarm is", "Check that a torch works", "Test every alarm at home"], {
      ask: scene("edworthy: One small round button on the ceiling, and no instructions.", "otto: Press it.", "roger: For once, that is correct."),
      accept: scene("edworthy: It will be loud. I intend to be in the garden, supervising."),
      done: scene("roger: The alarm went BEEP.", "bob: I know. I’m on top of the curtains.", "edworthy: Capital. The house can speak."),
      doneMore: [scene("bob: It beeped again.", "roger: Every month. It is only saying hello.", "bob: It could write."), scene("otto: Any more buttons?", "roger: No.", "otto: I’ll find one.")],
      step: "edworthy: The alarm has been located. It has been above us the whole time, listening.",
      result: "One of the ghosts has asked whether the noise will be regular. It has been given a timetable.",
      clue: "A timetable for ghosts.",
    }),
    quiz: [
      q("edworthy: Footsteps, headaches, a sense of dread, and it’s worse indoors. What should one suspect?", ["Ghosts | robert: I’d banish them, but they keep coming back for the biscuits.", "The wine | edworthy: Sir. I have not found it yet.", "*A gas you can’t smell | roger: I have opened the windows. I have also left. Please also leave."], "Carbon monoxide has no smell, and can cause headaches, confusion and even hallucinations. In a famous case from 1921, a “haunted” family had a faulty furnace. If an alarm sounds or you suspect it, get out into fresh air and ring the emergency services."),
      q("bob: Somebody’s got a raw chicken out. Should they wash it?", ["*No, just cook it all the way through | bob: Nobody washes me either.", "Yes, with soap | mike: Dude, it’s dinner, not a car.", "Only behind the ears | roger: I have searched the chicken. I have questions."], "Rinsing raw chicken splashes germs round the sink and everything near it. Cooking it properly is what kills them. Wash your hands instead."),
      q("otto: I’ve rolled three ones in a row on a twenty-sided die. What are the odds that the next one’s a one?", ["Better, it’s on a roll | otto: That’s what I said. I also said it about the ship.", "*One in twenty, same as ever | roger: The die does not know you, Captain.", "None, I’ve used them up | mike: That’s how I feel about Mondays."], "Dice have no memory. Each roll is 1 in 20 whatever came before. Nothing is ever “due”, on dice, coins or a slot machine."),
    ],
    stub: "SPIRITS SERVED. NOT THAT KIND.",
  },
  {
    videoId: "ln_d8zVZPHw",
    story: "An invitation promises a board game unlike any other. The chimney blows bubbles, the porch light changes colour, and the mailbox takes a turn. Otto and Bob cross a desert. Nobody ever finds the game.",
    quest: quest("play", "bob", "creative", ["Play something for ten minutes", "Play one round of anything", "Do a bit of a puzzle", "Invite somebody to play"], {
      ask: scene("bob: We walked across a whole desert and there wasn’t a board game.", "mike: Maybe we were in it.", "bob: Then whose go is it?"),
      accept: scene("bob: I’ll be the thimble. I’m not playing. I’m just sitting on the thimble."),
      done: scene("roger: Who won?", "bob: The mailbox.", "roger: It was not playing.", "bob: That’s what it wanted us to think."),
      doneMore: [scene("otto: I’ll be the boat.", "mike: There isn’t a boat in this one.", "otto: There is now. Move the horse."), scene("bob: I knocked it all on the floor.", "roger: That is not a move.", "bob: It moved.")],
      step: "bob: One go. The dice are under the sofa. That’s where they live now.",
      result: "The mailbox has turned round once, very slowly, and is waiting for you to notice.",
      clue: "A mailbox that says it’s your turn.",
    }),
    quiz: [
      q("edworthy: I have met my match, and it is mathematics. Two ordinary dice. Which total comes up most?", ["Twelve | edworthy: It has always been my number. It has never once come up.", "*Seven | bob: He’s written it on his cuff. Next to “trains”.", "Whichever I need least | otto: That’s the sea’s dice, that is."], "There are six ways to make 7 with two dice, and only one way to make 12. That’s why 7 matters in so many board games."),
      q("bob: We crossed a vast desert. Where’s the biggest desert on Earth?", ["The Sahara | bob: That’s what I packed for.", "Mike’s fridge | mike: There’s a jar in there. It’s basically an oasis.", "*Antarctica | otto: So I could be cold AND lost. Set a course."], "A desert is somewhere with hardly any rain or snow, hot or not. Antarctica is the largest, and the Sahara is the largest hot one."),
      q("roger: The chimney blows bubbles. Why are they always round?", ["*It’s the smallest skin that holds the air | roger: I respect a thing that has been properly packed.", "The chimney is round | robert: I tried a square one. It made round bubbles, and a point.", "Nobody’s told them about corners | dan: Please don’t. They’re happy."], "Soap film pulls itself as small as it can. A ball has less surface than any other shape holding the same air, so every bubble ends up as one, whatever you blow it through."),
    ],
    stub: "GO BACK THREE SPACES. BRING A HAT.",
  },
  {
    videoId: "m62dKCWdi1M",
    story: "Back inside the volcano there are four towering doors, and a staircase that has to be moved before anybody can reach them. Behind them: spikes, lasers and crashing walls. Bob takes the quick way through. Berry the bear is reluctant.",
    quest: quest("staircase", "mike", "home", ["Move one thing that’s in the way", "Spot the thing you keep stepping over", "Clear one chair, step or doorway", "Clear a whole path from one side of a room to the other"], {
      ask: scene("mike: The doors were fine. It was the stairs, dude. The stairs were in the wrong place.", "bob: How long did we stand there?", "mike: We had lunch."),
      accept: scene("mike: It’ll be that thing you’ve walked round so many times it’s got a path."),
      done: scene("mike: Whoa. There’s a floor there.", "roger: There was always a floor there.", "mike: I’d like to have been told."),
      doneMore: [scene("otto: Where did it go?", "mike: Over there.", "otto: It’s in the way over there.", "mike: Yeah, but it’s NEW in the way."), scene("bob: I liked that box.", "mike: It was in the door.", "bob: I was in the box.")],
      step: "mike: It’s moved a bit. It’s thinking about it.",
      result: "The staircase has shuffled two feet to the left, and is pretending that it was always there.",
      clue: "A staircase, looking innocent.",
    }),
    quiz: [
      q("otto: I threw a volcano rock in the bath, and it floated. What’ve I got?", ["A duck | bob: It didn’t say anything. Ducks usually say something.", "*Pumice | otto: I’ve called it Gerald, and it’s doing very well.", "The wrong bath | roger: That is also true."], "Pumice is lava that cooled full of gas bubbles, like a rock sponge. It’s so light that whole rafts of it can drift across an ocean."),
      q("roger: Lasers. In 1974 one was pointed at a pack of chewing gum. Why?", ["The gum started it | bob: It had a look about it.", "To make it minty | robert: You’d want the green one for that.", "*To read its barcode | roger: Beep. That was the sound of history. I do it often."], "It was the first barcode scanned at a shop till, at a supermarket in Troy, Ohio. A laser scanner reads the light bouncing back off the stripes."),
      q("bob: Berry’s a brown bear. What colour is a polar bear, under its fur?", ["*Black | bob: So it’s wearing the wrong coat on purpose. I like it.", "White, all the way through | mike: Like toothpaste.", "Nobody’s come back to say | otto: Then I’ll not be first."], "A polar bear’s skin is black. The hairs have no white in them either: they’re see-through, and look white because of how they scatter light. So does snow."),
    ],
    stub: "MIND THE STAIRS. THEY MIND YOU.",
  },
  {
    videoId: "w0ZcdnfSqLM",
    story: "The crew sail for Pirate Bay, and end up stuck in a maze, with treasure, danger and total confusion round every corner.",
    quest: quest("way", "dan", "movement", ["Go a way you don’t usually go", "Look at a map for a minute", "Use a different door, chair or mug", "Take a long way round, somewhere you feel safe"], {
      ask: scene("dan: A wall, and somebody whistling behind it.", "otto: That’s me.", "dan: It was better as a poem."),
      accept: scene("dan: Take the turning you always look down."),
      done: scene("otto: Where did it come out?", "roger: By the shops.", "otto: From BEHIND?", "roger: From behind."),
      doneMore: [scene("dan: There was a gate I’d never seen.", "bob: What was behind it?", "dan: A man called Alan, asking me to leave."), scene("mike: I went left.", "roger: You usually go left.", "mike: Yeah, but I meant it.")],
      step: "dan: One corner. It was hiding another corner.",
      result: "A corner of the maze has been marked with a petal, and an arrow, and another arrow correcting the first.",
      clue: "Two arrows that disagree, and a petal.",
    }),
    quiz: [
      q("roger: To some people a labyrinth isn’t the same as a maze. What’s the difference?", ["A labyrinth has David Bowie in it | mike: That’s the only one I’ve prepared for.", "A labyrinth costs more | edworthy: One pays for the extra syllable.", "*A labyrinth has only one path | bob: So you can’t get lost. You can only get bored."], "A maze has choices and dead ends. In this sense a labyrinth has one winding path, with no way to go wrong, and people walk them to slow down. Plenty of people use the words for both."),
      q("mike: Dude, how do we get out of a maze?", ["*Keep one hand on the wall | otto: I had a hand on Mike. We’ve been round him nine times.", "Eat the hedge | bob: I’m a cat. I’ve done a bit.", "Wait for the maze to move | robert: It’s been very patient with us. It’s only fair."], "Keep one hand on the same wall and you’ll reach the way out, as long as all the walls join up. If you started somewhere in the middle, you can end up circling an island instead."),
      q("otto: Which way does a compass point?", ["At the true North Pole | otto: That’s what I tell people. We are often in Wales.", "*At magnetic north, which wanders | roger: I have asked it to pick somewhere.", "At whoever’s holding it | bob: That explains Otto’s."], "The magnetic north pole isn’t at the real one, and it moves by kilometres every year. Good maps say how far to correct for it."),
    ],
    stub: "YOU ARE HERE. SO IS THE MAZE.",
  },
  {
    videoId: "w3rBwlS44y8",
    story: "The crew are sucked through the screen and stuck inside the television, in a dimension of endless infomercials and late-night adverts. They might have to pull the plug.",
    quest: quest("plug", "roger", "home", ["Cancel one thing you don’t use", "Find one email you could unsubscribe from", "Switch one thing off at the wall", "Go through a month of payments"], {
      ask: scene("roger: I am subscribed to eleven newsletters about gutters.", "mike: Do we have gutters?", "roger: We are in space."),
      accept: scene("roger: It will ask whether you are sure. It will ask in a sad font."),
      done: scene("roger: Cancelled. It says it is sorry to see you go.", "bob: Is it?", "roger: It has sent a voucher."),
      doneMore: [scene("mike: They want to know why I’m leaving.", "bob: What did you put?", "mike: “Gutters.”"), scene("roger: One fewer email today.", "otto: What did it say?", "roger: That is the beauty of it, Captain.")],
      step: "roger: I have found the word “unsubscribe”. It is grey, on grey, in a very small hat.",
      result: "Somewhere in the television, a man selling knives stops, and looks for somewhere to sit.",
      clue: "A set of knives that comes with nothing extra.",
    }),
    quiz: [
      q("mike: ONLY TWO LEFT. OFFER ENDS IN NINE MINUTES. What’s the clock for?", ["So I don’t miss out | mike: That’s how I got the canoe.", "Boiling an egg | bob: Then it’s the most useful thing on this channel.", "*To stop me thinking about it | roger: The clock has reached zero. It has started again at nine."], "Countdowns and “only two left” work by hurrying you. Some of them are even made up. If you’d still want it tomorrow, it’s worth looking at tomorrow."),
      q("bob: It’s a free trial. When do you write down the day it ends?", ["*The minute you sign up | bob: I write everything down. I can’t write.", "When it ends | roger: It ended in April. It has been very happy since.", "It’s free, so never | edworthy: I am a founding member of four gymnasiums."], "Many free trials turn into payments by themselves. Put the date in your calendar when you start. With a lot of them you can cancel straight away and still have the free days."),
      q("roger: The television is off, with one small red light on. Is it using electricity?", ["No, it’s asleep | mike: Same, dude.", "*Yes, a little | roger: It is waiting. It has always been waiting.", "Only if it dreams | dan: It dreams of a remote, and somebody’s warm hand."], "Things on standby still sip power, all day. One modern television uses very little. A house full of old boxes adds up, so unplug or switch off what you hardly use."),
    ],
    stub: "BUT WAIT. THERE IS NO MORE.",
  },
  {
    videoId: "gejqoT0EyP8",
    story: "Waller the cat has vanished from the pub. The search party ends up at The Last Stop, a way station between dimensions, bartering with a dragon who drinks tea.",
    quest: quest("lost", "bob", "home", ["Look for one lost thing for five minutes", "Say out loud what’s missing", "Pick one place for your keys to live", "Give a home to three things that wander off"], {
      ask: scene("bob: Everybody’s looking for Waller. Nobody’s looked on the boiler.", "mike: Is he on the boiler?", "bob: I didn’t say that. I’m a cat. We’ve got an agreement."),
      accept: scene("bob: Five minutes, then stop. After that it’s looking for you."),
      done: scene("mike: Did they find it?", "bob: They found a different thing.", "mike: What thing?", "bob: The thing they lost in June."),
      doneMore: [scene("roger: It was in the last place you looked.", "bob: They stopped looking then. That’s how that works."), scene("otto: Has anybody tried whistling?", "mike: It’s a set of keys.", "otto: Then whistle in brass.")],
      step: "bob: That’s one pocket. You’ve got loads.",
      result: "Waller’s bowl is empty again. Nobody has seen him. The bowl is on the boiler.",
      clue: "An empty bowl, on top of the boiler.",
    }),
    quiz: [
      q("mike: Waller’s got a microchip. Can we see where he is on a map?", ["Yes, he’s the dot | roger: That is a crumb. I have been tracking it since Thursday.", "*No, it only holds a number | mike: So somebody’s got to find the cat to find the cat.", "Only on Tuesdays | bob: He’s private on Tuesdays."], "A pet’s microchip isn’t a tracker. A vet or a shelter scans it and looks up who the owner is, so it only works if your phone number there is right. If you’ve moved or changed number, tell the chip company."),
      q("bob: Where’s a missing cat most likely to be?", ["In another dimension | mike: I mean. We did check there first.", "At sea | otto: They’d have written.", "*Very near home, hiding | bob: I can neither confirm nor deny the shed."], "In one big study, most cats that were found turned up within 500 metres of home. Looking hard, close by, and asking the neighbours to check sheds and garages is the best start."),
      q("roger: The dragon offers black tea or green. What plant is each one from?", ["*The same one | roger: I have told the dragon. It has gone to sit down.", "Black from a black one, green from a green one | robert: I’ve got a whole shelf that depends on that.", "It’s all from the bag plant | otto: And the string’s the root. I’ve always said so."], "Black, green, white and oolong tea all come from Camellia sinensis. What changes is how the leaves are treated after they’re picked. Mint and camomile aren’t really tea at all."),
    ],
    stub: "RETURN TICKET. CAT NOT INCLUDED.",
  },
]

/** Their quests, for the catalogue. */
export const EPISODE_QUESTS: readonly CatalogueQuest[] = AFTER_EPISODES.map((e) => e.quest)
