/**
 * The Raven · words for ember.ts: what you do with Ember, what she makes of
 * it, and what the crew say meanwhile.
 *
 * She never speaks. Her growing up is only about life aboard: nothing here
 * adds to MindsGaming's Embers saga, gives her a past, or calls her anybody's
 * relation. Same writing rules as the rest of the crew (docs/dwmw-canon.md).
 * All Proposed, for bobdub to approve.
 *
 * Each thing has twenty scenes, and four ways she takes it at each age. They
 * turn at different speeds, so a pair doesn't come round for eighty days of
 * that thing, and by then she is usually older.
 */
import { lines } from "./bobStories"
import type { Line } from "./crew"
import { FULL_GROWN, type EmberNow, type EmberThing, type Growth, type Nature } from "./ember"

export const THINGS: Record<EmberThing, { ask: string; done: string; favourite: string }> = {
  feed: { ask: "Feed her", done: "Fed", favourite: "her supper" },
  warm: { ask: "Keep her warm", done: "Warm", favourite: "being kept warm" },
  play: { ask: "Play with her", done: "Played", favourite: "a game" },
  read: { ask: "Read to her", done: "Read to", favourite: "being read to" },
}

/** [what you did, what the crew said] */
type Scene = readonly [string, string]

const SCENES: Record<EmberThing, readonly Scene[]> = {
  feed: [
    ["You gave her a boiled egg.", "Lord Edworthy: Is that not a little close to home? || Roger: She has asked for a spoon."],
    ["You gave her a slice of toast.", "Mike: It was bread when it left the kitchen. || Bob: She likes to finish it herself."],
    ["You gave her a sardine.", "Bob: That was my sardine. || Mike: You had four. || Bob: They were all my sardine."],
    ["You gave her half a baked potato.", "Captain Otto: And the other half? || Roger: It has been warmed, turned over and put to bed."],
    ["You gave her a bowl of soup.", "Roger: The soup was cold. The soup is no longer cold. || Mike: Can she do mine?"],
    ["You gave her a very small pie.", "Lord Edworthy: One uses a fork. || Roger: She has used the fork. It was the second course."],
    ["You gave her a pepper.", "Mike: That one’s hot, though. || Robert: I believe the pepper has just said the same."],
    ["You gave her some cheese.", "Bob: She’s melted it onto the plate. || Lord Edworthy: That is called a fondue. People pay for that."],
    ["You gave her a marshmallow.", "Mike: Hold it still, little dude. Little more. Okay, that’s charcoal. || Bob: She likes charcoal."],
    ["You gave her a pancake.", "Captain Otto: It landed on the light. || Roger: It is being kept warm there. I have left it on."],
    ["You gave her a tomato.", "Robert: Technically a fruit. || Mike: Technically on the ceiling."],
    ["You gave her a biscuit.", "Roger: One biscuit has been issued. || Bob: Two. || Roger: One has been issued. || Bob: I know what I saw."],
    ["You gave her a chestnut.", "Dan: You and a chestnut make a pocket. || Mike: Her and a chestnut make a bang. || Dan: That’s the third thing."],
    ["You gave her a spoonful of porridge.", "Lord Edworthy: She has set fire to the porridge. || Captain Otto: Good. It’s how my crew should meet the morning."],
    ["You gave her a mushroom.", "Robert: Is it one of mine? || Mike: What happens if it’s one of yours? || Robert: She’d be on the ceiling. So, no."],
    ["You gave her a corn on the cob.", "Roger: The galley reports popcorn. || Mike: Which part of the galley? || Roger: Every part."],
    ["You gave her a pear.", "Lord Edworthy: She turned it round until it was facing her. || Bob: It’s rude otherwise."],
    ["You gave her a piece of fish.", "Bob: I’m only sitting here. || Mike: You’re sitting on the plate. || Bob: It’s where here is."],
    ["You gave her a carrot.", "Captain Otto: Good for the eyes. || Roger: She has balanced it on her nose. It is directly in front of the eyes."],
    ["You gave her a crumpet.", "Botty: BUTTER HAS BEEN APPLIED. BUTTER HAS LEFT. || Mike: It’s got holes in it, man. || Botty: THIS WAS NOT DISCLOSED."],
  ],
  warm: [
    ["You put a hot-water bottle under her cushion.", "Roger: The hot-water bottle was at forty degrees. It is now at ninety. || Mike: She’s keeping it warm."],
    ["You tucked a blanket round her.", "Bob: You’ve left a corner. || Mike: What’s the corner for? || Bob: Me."],
    ["You moved her cushion into the sun.", "Roger: We are in space. The sun moves every eleven minutes. || Captain Otto: Then turn the ship."],
    ["You shut the draughty hatch.", "Roger: That hatch has been open since the ninth. || Lord Edworthy: I had simply taken against that end of the room."],
    ["You sat with her until the lamp warmed up.", "Mike: She lit it herself. || Roger: The lamp was not plugged in. || Mike: Yeah. That’s what I mean."],
    ["You lent her your jumper.", "Lord Edworthy: One sleeve has been made shorter. || Bob: The other one’s been made hotter."],
    ["You held her feet for a bit.", "Bob: You have to do all four. || Mike: Who says? || Bob: The other three."],
    ["You put her by the oven while something cooked.", "Lord Edworthy: The oven says it’s finished. || Roger: The oven is off. That was the dragon."],
    ["You wrapped her in a towel straight from the wash.", "Mike: Dude, that’s Bob’s towel. || Bob: I’m in it as well."],
    ["You found her the warm bit of the floor.", "Roger: That is the engine. || Captain Otto: Then the engine has company."],
    ["You put a sock on her tail.", "Robert: I had the other one. || Mike: On your tail? || Robert: I’d rather not say."],
    ["You let her sit inside your coat.", "Lord Edworthy: Your coat is smoking. || Mike: It’s trying to give up."],
    ["You built her a wall of cushions.", "Captain Otto: A fortress. Who’s she keeping out? || Bob: Tuesday."],
    ["You warmed a brick for her, the old way.", "Mike: Where’d we get a brick? || Roger: The west wall has asked the same question."],
    ["You made her a nest from the lost property.", "Robert: Isn’t that my hat? || Lord Edworthy: It was a hat. It has been promoted."],
    ["You breathed on the porthole and she did the other half.", "Roger: Visibility is now zero. || Captain Otto: There’s a face drawn on it. Steer by that."],
    ["You put the big quilt over both of you.", "Dan: One quilt and two of you makes a hill. || Bob: I’ll be the sheep."],
    ["You rubbed the cold out of her wings.", "Roger: The cold has been removed. I do not have a form for where it went. || Mike: It’s in my slipper."],
    ["You turned the heating up one notch.", "Botty: WHO HAS TOUCHED THE DIAL. || Mike: She looked chilly. || Botty: I WITHDRAW THE CAPITALS. (the capitals stay)"],
    ["You sat back to back with her.", "Captain Otto: That’s how you hold a bridge. || Mike: Or a sofa. || Captain Otto: A sofa is a bridge with somewhere to put your cup."],
  ],
  play: [
    ["You rolled a ball to her.", "Roger: The ball has gone behind the engine. || Mike: Which ball? || Roger: All of them. There is a collection."],
    ["You played hide and seek.", "Bob: She’s behind the curtain. || Mike: How d’you know? || Bob: The curtain’s on fire a bit."],
    ["You dangled a piece of string.", "Bob: That’s not a game. That’s work. || Roger: She has been following the string for eleven minutes. So have you, Bob."],
    ["You blew bubbles.", "Robert: She’s popping them with sparks. || Lord Edworthy: Fireworks, at this hour. I shall fetch my coat."],
    ["You built a tower out of cups.", "Lord Edworthy: Those are the good cups. || Mike: They were a good tower."],
    ["You played tug of war with a tea towel.", "Captain Otto: Who won? || Roger: There are now two tea towels."],
    ["You played cards with her.", "Mike: She’s eaten the king. || Lord Edworthy: Then she has won. That is generally how it’s done."],
    ["You raced her down the corridor.", "Roger: It was a draw. || Mike: She stopped halfway to look at a screw. || Roger: So did the other runner."],
    ["You shone a torch on the ceiling.", "Bob: The dot’s back. || Mike: It’s a torch. || Bob: Don’t tell her. Don’t tell me."],
    ["You sent a paper boat down the sink.", "Captain Otto: A fine vessel. Who’s aboard? || Roger: One raisin. He has not left a forwarding address."],
    ["You threw a slipper for her.", "Mike: She brought back a different slipper. || Roger: We do not own that slipper."],
    ["You played catch with a rolled-up sock.", "Robert: I had it in my hands. || Mike: Then what? || Robert: Then it was a glove. I don’t want to talk about it."],
    ["You made shadow shapes on the wall.", "Lord Edworthy: Mine is a swan. || Bob: Mine’s a cat. || Mike: You’re just standing there, Bob."],
    ["You let her chase the end of a scarf.", "Lord Edworthy: That is silk. || Captain Otto: Now it’s a flag. Everything worth having ends up as a flag."],
    ["You played noughts and crosses in the dust.", "Roger: I had been keeping that dust. || Mike: What for? || Roger: I had not decided. I have now lost four times."],
    ["You put a box on the floor and waited.", "Bob: I’m in it. || Mike: It was for Ember. || Bob: She’s in it as well. There’s a lot of box."],
    ["You drummed on a pan and she drummed on the floor.", "Captain Otto: She’s behind the beat. || Mike: She’s ahead of the next one, man."],
    ["You hid a button in one hand.", "Robert: It’s in the left. || Mike: It’s in the right. || Roger: She is holding the button. She has been holding it since you began."],
    ["You played statues.", "Roger: Ember moved. Mike moved. Botty has won. || Mike: He’s switched off. || Botty: I WAS WAITING TO BE ASKED."],
    ["You marched round the ship with her, in single file.", "Captain Otto: Who’s leading? || Lord Edworthy: She is. She’s behind everybody. It’s very modern."],
  ],
  read: [
    ["You read her the back of a tin of soup.", "Roger: It contains celery. || Mike: Spoilers, dude."],
    ["You read her the ship’s log for a slow Tuesday.", "Roger: “Nine o’clock. Nothing. Ten o’clock. Nothing, but further along.” || Captain Otto: Our finest chapter."],
    ["You read her the manual for the kettle.", "Lord Edworthy: Does it end well? || Mike: It ends in Portuguese."],
    ["You read her a poem about a bee.", "Dan: The bee isn’t in it. || Mike: Where’s the bee? || Dan: Just left. That’s the poem."],
    ["You read her one of Lord Edworthy’s lists.", "Lord Edworthy: “Item one: a list.” I had such plans for item two."],
    ["You read her a map.", "Captain Otto: You turned over two pages at once. || Roger: That was the ocean."],
    ["You read her a book with no pictures, and described the pictures.", "Bob: I liked the horse. || Roger: There was no horse. || Bob: You weren’t looking at it properly."],
    ["You read her the rules of a game nobody has.", "Mike: So who starts? || Robert: “The eldest player.” || Captain Otto: I was afraid of that."],
    ["You read her a letter that came to the wrong ship.", "Lord Edworthy: Somebody’s aunt is feeling much better. || Bob: I was worried about her."],
    ["You read her the lost property book.", "Roger: “One left glove. One right glove. Not related.” || Mike: Heavy."],
    ["You read her a recipe.", "Mike: “Leave to stand.” || Bob: I’ve been doing that since the flour."],
    ["You read her a ghost story, with the lights on.", "Robert: Who was at the door? || Mike: The ghost. || Robert: And he knocked? What a nice man."],
    ["You read her the small print.", "Botty: I WROTE THIS. || Lord Edworthy: What does it say? || Botty: I HAVE NEVER READ IT."],
    ["You read her the weather for somewhere else.", "Roger: Light rain in a town we have not been to. || Bob: I’ll take my towel in."],
    ["You read her the first page of a very long book.", "Captain Otto: “It was morning.” || Mike: Strong. || Captain Otto: Nine hundred pages, and he never has to take it back."],
    ["You read her the last page first.", "Mike: So they all go home. || Roger: We do not know who they are. || Mike: Good for them, though."],
    ["You read her a dictionary, as far as B.", "Bob: Was I in it? || Roger: “Bob: to move up and down.” || Bob: Not today."],
    ["You read her a crossword.", "Lord Edworthy: Six letters, “unable to find one’s purse”. || Mike: “Dude, wh.” It fits if you write small."],
    ["You read her a bedtime story at the wrong time of day.", "Roger: Lord Edworthy is asleep. So is Mike. The story was not aimed at them."],
    ["You read her the instructions on a fire blanket.", "Mike: She looks kind of offended. || Roger: She has turned the page back and is checking the wording."],
  ],
}

/** How she takes it at each age, four apiece. They fit any scene of that thing. */
const TAKES: Record<EmberThing, readonly (readonly string[])[]> = {
  feed: [
    ["She sat in it first, to be sure.", "She ate it with her eyes shut and then looked for it.", "She sneezed. It’s cooked now.", "She got some of it in. The rest is on her forehead."],
    ["She carried it round the room to show everybody.", "She ate it from the outside in, turning it like a wheel.", "She hid some behind the cushion and forgot she’d been watching herself do it.", "She tapped it twice. It didn’t tap back, so she ate it."],
    ["She threw it up in the air and was in the right place.", "She toasted one side, thought about it, and toasted the other.", "She ate it standing up, as if she had somewhere to be.", "She offered Bob a bite and then ate faster."],
    ["She cut it exactly in half with one claw and looked pleased with the halves.", "She ate it slowly, leaning on you.", "She heated the plate first. Nobody showed her that.", "She finished it and put the plate away, in the wrong cupboard."],
    ["She waited until you had something too.", "She breathed on it once, very gently, like somebody blowing out a candle backwards.", "She ate it in two bites and spent ten minutes on the smell.", "She pushed the last piece across to you with her nose."],
    ["She took it from your hand as if it were made of paper.", "She lit the lamp, sat down, and ate like somebody in a restaurant.", "She ate half and warmed the other half for whoever came in next.", "It was gone before you saw her move. She looked at the ceiling."],
  ],
  warm: [
    ["She went round three times and fell over asleep.", "She got inside it, then inside that.", "She put one foot on your hand so you’d know where she was.", "She hiccuped, and it was warmer."],
    ["She folded her wings the wrong way, then the right way, then didn’t mind.", "She made a noise like a small kettle deciding.", "She put her nose under your arm and left it there.", "She pretended to be asleep until she was."],
    ["She took up all of it, corner to corner.", "She stuck one foot out, for balance.", "She put a wing over Bob without being asked.", "She yawned, and the lamp flickered."],
    ["She put her chin on your knee. It’s a heavier chin than it was.", "She curled up with her tail over her eyes and one eye looking over her tail.", "She hummed, low down. You could feel it in the floor.", "She lifted a wing until you worked out it was for you."],
    ["She lay along the draught so that nobody else had it.", "She gave off about as much heat as a good stove, and looked modest.", "She put her head down with a sigh that moved the curtains.", "She made room. It took some doing."],
    ["She curled the whole way round you and shut the gap with her tail.", "She doesn’t need keeping warm any more. She came over anyway.", "She glowed, very low, until the whole cabin was the colour of tea.", "She tucked you in. Neither of you mentioned it."],
  ],
  play: [
    ["She pounced, and landed on where it had been yesterday.", "She got so excited that she sat down.", "She won. She didn’t know. You told her, and she won again.", "She fell off the cushion on purpose the second time."],
    ["She flapped, and rose about as high as a book.", "She cheated, beautifully, and in plain sight.", "She ran straight past, and came back looking as if she’d meant to.", "She wanted to do it again. Then she wanted to do it again."],
    ["She got to the top of the cupboard and had to think about the next part.", "She skidded the last yard on her tail.", "She let you win one, and watched to see if you’d noticed.", "She changed the rules halfway. They were better."],
    ["She glided the length of the cabin and folded up neatly at the end.", "She waited, perfectly still, for far longer than you could.", "She knocked over a chair, and stood it up again facing the other way.", "She was gentle about it, for somebody that shape."],
    ["She played it slowly, so that everybody could join in.", "She used the tip of one wing and nothing else, to be fair.", "She hovered. Every loose piece of paper aboard is somewhere new.", "She did it once, perfectly, and lay down on her back."],
    ["She went round the outside of the ship and came in by the other hatch, still playing.", "She was a hatchling again for a quarter of an hour. The furniture has been moved back.", "She let Bob win. Bob has told everyone.", "She crouched, wiggled, and thought better of it, for the sake of the floor."],
  ],
  read: [
    ["She listened to the shapes your mouth made.", "She fell asleep on the word you were reading.", "She ate the bookmark.", "She looked behind the page to see where it was coming from."],
    ["She put a foot on the page when you turned it too soon.", "She looked at you, then the book, then you, as if one of you had made it up.", "She made you do the voice again.", "She listened with her whole head on one side, and then the other side."],
    ["She read ahead. You could tell by her face.", "She growled at the villain. There wasn’t one, but she’d picked somebody.", "She lay on her back and listened upside down.", "She held the light for you. She is the light."],
    ["She turned the pages with one claw, exactly on time.", "She asked for the second chapter by sitting on you.", "She laughed. It’s two short sparks and a cough.", "She shut her eyes to listen, and opened one when you skipped a bit."],
    ["She rested her chin on the top of your head and followed along.", "She remembered it from last time, and was looking forward to the good bit.", "She was very quiet at the end, and then breathed out.", "She moved so that the light fell on your side of the page."],
    ["She knows how it ends. She likes how you get there.", "She lay down round your chair and the book got warm at the edges.", "She fetched the next one off the high shelf, without standing up.", "She listened to all of it, and so did everyone in the corridor."],
  ],
}

export interface EmberScene {
  you: string
  she: string
  crew: Line[]
}

/** The n-th time of doing this with her, from 1, at that age. */
export function emberScene(thing: EmberThing, n: number, stage: number): EmberScene {
  const [you, crew] = SCENES[thing][(n - 1) % SCENES[thing].length]
  const takes = TAKES[thing][Math.min(stage, FULL_GROWN)]
  // One step further on each time the scenes come round, so the pairs change.
  return { you, she: takes[(n - 1 + Math.floor((n - 1) / SCENES[thing].length)) % takes.length], crew: lines(crew) }
}

// ── What she's up to ───────────────────────────────────────────────────

/** One a day, starting “Ember …”. The first list is the one from before she could grow. */
const DAYS: readonly (readonly string[])[] = [
  ["hiccups, and the lamp comes on", "is asleep on Bob, who is asleep on the towel", "brings you a warm button, puts it down, and waits", "tries a roar, which comes out as a kettle", "follows you to the door and back, twice", "has found the sun on the floor and is holding it down", "climbs onto your list and curls up on the part you haven’t done"],
  ["has got as far as the second shelf and is considering her position", "is practising a landing, from a book", "has moved everything warm into one pile", "sneezes, and says nothing about the curtain", "is following Roger’s voice round the room, to see where he keeps it", "has discovered that doors have another side"],
  ["is asleep across the doorway, so as not to miss anybody", "has learned to open the biscuit tin and not to close it", "is having a staring match with the orb", "has carried one slipper to the far end of the ship and come back for the other", "is on top of the cupboard, being a bird", "roars. It’s a roar now. She looks round to see who that was"],
  ["is lying along the back of the sofa with one foot hanging down", "has toasted everybody’s bread while they were talking", "flies from the bunk to the desk, and walks back as if it were nothing", "is looking out of the porthole with her chin on the sill, which she can reach", "has let Bob sleep on her all morning and can’t feel her left wing", "is drying the washing by sitting near it"],
  ["is keeping the draught out by being in front of it", "comes in quietly, for her, and only one cup falls", "has relit the galley stove and gone back to bed", "is listening to the engine with her head on the floor", "has put her tail through the handle of the door again and is being calm about it", "watches you come in, and thumps her tail twice"],
  ["is asleep round the outside of the cabin, like a hedge", "went out before anyone was up, and has come back smelling of rain", "has the good cushion. It’s under one elbow", "is holding the lamp for Captain Otto, who hasn’t noticed there isn’t a lamp", "moves her tail before anybody trips on it, without opening her eyes", "looks at the very small cushion she hatched on, and nudges it back into the sun"],
]

const NATURE_DAYS: Record<Nature, readonly string[]> = {
  steady: ["has put all the cups back, in order of temperature", "does her round of the cabin, and everything is where she left it", "is waiting by the bowl at exactly the usual time", "has tidied the cushions into a cushion", "checks the hatch, the lamp and Bob, and lies down"],
  calm: ["breathes out, and the whole room gets slower", "is watching dust go through the light, all of it", "has been asleep since the last time you looked, and looks good on it", "is lying with her chin on the sill, not waiting for anything", "blinks at you, once, very slowly"],
  lively: ["has been round the cabin twice since you started reading this", "is upside down, for no reason that she’s sharing", "takes the corner on two feet", "is at the hatch with her wings half open, in case anybody’s going out", "has jumped over Bob. Bob was lying down, but still"],
  friendly: ["has said good morning to everyone aboard, and to the hat stand", "is sitting between Mike and Lord Edworthy, exactly in the middle", "brings you somebody else’s cup, so that you’ll have to take it back to them", "leans on you, and then leans on whoever’s next", "is keeping Roger company. She’s found the wall he’s in"],
  curious: ["has taken the back off the clock and is looking at it with respect", "is turning a page to see if the other side is the same", "has drawn something in soot. It’s either the ship or a potato", "is listening at the wall, and nodding", "wants to know what’s in the drawer. She knows. She wants to know again"],
}

/** Things she has learned, about one a month. Once she has one she keeps it. “She …” */
export const HABITS: readonly string[] = [
  "knocks before she comes in, with her head",
  "lights the lamp when it gets dark, and not much else",
  "sleeps with one foot on whatever you put down last",
  "taps the porthole at the same star every night",
  "stands on Roger’s vent for the updraught",
  "saves you the end of the biscuit",
  "walks Bob to the towel and waits until she’s down",
  "warms your side of the bench before you sit on it",
  "bows to Lord Edworthy, and waits for him to finish bowing back",
  "turns the page when you stop",
  "keeps a marble in her cheek and thinks nobody knows",
  "hums along with Captain Otto, a third below",
  "blows on the tea until it’s right",
  "counts the crew at bedtime, and counts Botty twice",
  "folds her wings before narrow doors, and looks at you to see if you saw",
  "stamps out her own sparks",
  "leaves a warm stone in your slipper on cold mornings",
  "nods at Robert’s orb, which has started nodding back",
  "sits under the washing so that it dries",
  "carries Dan’s flowers without closing her mouth",
  "opens the hatch for anybody carrying something",
  "sleeps on the draughty side",
  "does a slow turn of the ship last thing, and touches every door",
  "waits for the slowest person, and walks at their pace",
]

const DAY_MS = 86_400_000

/** What Ember is up to today: the same all day. */
export function emberToday(e: EmberNow, day: string): string {
  const n = Math.floor(Date.parse(`${day}T12:00:00Z`) / DAY_MS)
  const from = [DAYS[e.stage], e.nature ? NATURE_DAYS[e.nature] : [], HABITS.slice(0, e.habits)].filter((l) => l.length)
  const list = from[n % from.length]
  return list[Math.floor(n / from.length) % list.length]
}

/** On a Rough or Low day she asks for nothing. */
export const EMBER_CLOSE = "has come to sit against your side. There’s nothing you need to do about it"

// ── Growing ────────────────────────────────────────────────────────────

/** Each time she grows, from Fledgling to Full-grown. */
const GROWN: readonly Scene[] = [
  ["She stretches, and her wings go on for longer than either of you expected.", "Mike: Little dude. Those were not there yesterday. || Roger: They were. They were folded. She has found the other half."],
  ["She walks under the table, as she always does. The table comes with her.", "Lord Edworthy: Where is she taking the breakfast? || Bob: I’m still on it."],
  ["She steps off the bunk, and doesn’t land until the desk.", "Captain Otto: Log it. First flight, port to starboard. || Roger: Logged. She has knocked the log off the desk."],
  ["She turns round in the corridor. It takes some time, and two of the pictures.", "Robert: I could make the corridor bigger. || Mike: How much bigger? || Robert: That’s the part I can’t do."],
  ["She lies down on her cushion, and there is no cushion. She lifts up an elbow and looks at it.", "Bob: She used to fit in that. || Mike: You used to fit in that. || Bob: I still do. (gets in)"],
]
const SCALE: readonly Scene[] = [
  ["A new scale has come in behind her shoulder, and she keeps turning round to look at it.", "Roger: She has gone round nine times. || Mike: She’ll catch it."],
  ["There’s a new scale on her chest. She’s sitting very straight, in case you missed it.", "Lord Edworthy: One should always wear one’s best at the front. || Bob: I wear mine all over."],
  ["A new scale. She caught the light with it and put a small bright spot on the ceiling.", "Bob: The dot’s back. || Captain Otto: Nobody move."],
  ["She has another scale. She holds the wing up for you, and waits while you look.", "Dan: A hundred days, and it fits on a thumbnail. || Roger: I have measured it. It is all there."],
]

/** What happens on the day she changes. `n` from 1. */
export function growScene(n: number): { she: string; crew: Line[] } {
  const [she, crew] = n <= FULL_GROWN ? GROWN[n - 1] : SCALE[(n - FULL_GROWN - 1) % SCALE.length]
  return { she, crew: lines(crew) }
}

export const NATURE: Record<Nature, { name: string; from: string; colour: string }> = {
  steady: { name: "Steady", from: "the washing, the meals and the rest of the everyday things you see to", colour: "gold" },
  calm: { name: "Calm", from: "the rest you take, and the breathing", colour: "lilac" },
  lively: { name: "Lively", from: "all your walking and moving about", colour: "coral" },
  friendly: { name: "Friendly", from: "the people you ring, write to and say hello to", colour: "rose" },
  curious: { name: "Curious", from: "your reading, writing and making things", colour: "sea green" },
}

/** Who she was turning into at one of her ages. */
export const natureLine = (g: Growth): string => (g.nature ? `${NATURE[g.nature].name}, from ${NATURE[g.nature].from}.` : "Still making up her mind.")

/** Looking at the cushion in the cabin, at each age. */
export const EMBER_LOOKS: readonly string[] = [
  "Ember has the good cushion. She is keeping it warm, whether or not it asked.",
  "Ember has the good cushion, and has started keeping things under it. One of them is a spoon.",
  "Ember is on the good cushion, mostly. Her tail has been given the floor.",
  "Ember is sitting up on the good cushion, as straight as a lamp. She’s warmer than the lamp.",
  "Ember is beside the good cushion, with one foot on it so that nobody gets ideas.",
  "Ember is where the good cushion was. It’s still there. She’s keeping it warm from above.",
]
