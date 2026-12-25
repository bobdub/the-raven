/**
 * The Raven · words for journeys into other timelines, where it went differently.
 *
 * bobdub, 26 December 2026: “its ok for there to be contradictions and
 * alternative timelines - everything can be accommodated”, and on 25 December
 * yes to crew journeys from the scripts that were never made.
 *
 * Six timelines, each retold in new words from one unmade script, with four
 * journeys that go further in. After the fourth come smaller visits to others
 * (ELSEWHERE), for as long as the player likes. They sail by the same rules as
 * the journeys in tripLines.ts. The jobs are in timelineJobs.ts.
 *
 * A timeline may contradict the show and the rest of the app. Inside itself it
 * stays consistent, and bobdub's rulings in docs/dwmw-canon.md hold in all of
 * them. Death is in none, because he only comes when he's invited. No line is
 * copied from a script.
 */
import type { Line } from "./crew"
import type { SailingStory } from "./sailingLines"
import type { CrewId } from "./talk"

export type TimelineId = "other-bees" | "other-prison" | "other-ship" | "other-river" | "other-machine" | "other-certain"

export interface Timeline {
  id: TimelineId
  crew: CrewId
  who: string
  place: string
  /** Finishes “Good for ...”. */
  strength: string
  /** Finishes “In this timeline, ...”. */
  twist: string
  /** The unmade script it is retold from. */
  from: string
  colours: readonly [string, string, string]
  stories: readonly [SailingStory, SailingStory, SailingStory, SailingStory]
  road: ReadonlyArray<readonly Line[]>
}

/** A visit past the fourth journey, to a timeline of its own. */
export type Elsewhere = Omit<SailingStory, "prize"> & { from: string }

const by = (speaker: string) => (text: string): Line => ({ speaker, text })
const otto = by("Captain Otto")
const mike = by("Mike")
const bob = by("Bob")
const roger = by("Roger")
const robert = by("Robert")
const lord = by("Lord Edworthy")
const dan = by("Dan")
const botty = by("Botty")
const storyella = by("Storyella")("oooooooooo")

export const TIMELINES: readonly Timeline[] = [
  {
    id: "other-bees",
    crew: "bob",
    who: "Bob",
    place: "The meadow where Bob keeps bees",
    strength: "being good company for yourself",
    twist: "everybody else is off adventuring, and Bob stayed at home with the bees.",
    from: "Queen of the Apiary",
    colours: ["#ffc93c", "#8ff0a4", "#ff9f6b"],
    stories: [
      {
        title: "Everybody else went",
        out: [bob("They’ve all gone off to save something."), roger("They left a note. It says “back soon”, and then there is a drawing of an explosion."), bob("I’ve got a hat with a net on it.")],
        home: [roger("Day one. Bees: six hundred. Adventures: none."), bob("I sat on a bucket."), roger("For how long?"), bob("It’s a good bucket.")],
        log: "In this timeline the meadow is where The Raven lands, when she lands at all, and somebody has to be in. For years the rota called that shift “left behind”. Then one keeper crossed it out and wrote “home”. It’s been down as that ever since, and people have started asking for it.",
        prize: { icon: "🪣", name: "The good bucket" },
      },
      {
        title: "A box of wires",
        out: [bob("Dan’s sent a thing that listens to the hive."), roger("There are eleven wires."), bob("There were twelve. One was chewy.")],
        home: [roger("The sensor is working. It reports a hum."), bob("I told you that yesterday."), roger("Yesterday there was no graph.")],
        log: "The first hive had no instruments. The keeper put an ear against the wood every evening, and knew from the note how things were going. The wires do it more exactly, and can say so from the far side of the stars. But the paint is still worn away on one side of the box, at about the height of a cat.",
        prize: { icon: "🔌", name: "The twelfth wire, slightly chewed" },
      },
      {
        title: "The quiet",
        out: [dan("(on the screen) How’s it going down there?"), bob("Quiet."), dan("Good quiet?"), bob("(turns the screen round to face the hives)")],
        home: [roger("You have spoken to nobody since noon."), bob("I spoke to all of them."), roger("There are six hundred of them."), bob("It was a long noon.")],
        log: "A bee by herself in a cold garden doesn’t look like much. Quite often she’s on her way back from the best flower for a mile, and nobody’s with her because nobody else knows about it yet. When she gets in she’ll do a small dance to tell them where. It’s always about somewhere she went alone.",
        prize: { icon: "👑", name: "A crown, in a bee’s size" },
      },
      {
        title: "They’re all back",
        out: [roger("A hole has opened in the air above the meadow."), bob("I’d just sat down."), roger("Somebody is falling out of it with a chicken.")],
        home: [mike("You would not believe what happened, dude."), bob("Some bees came through after you. They glow."), mike("Yeah, that’s kind of what happened."), bob("They’re in the end hive. They’ve got names.")],
        log: "There’s a row of buckets in the meadow now, one for everybody. On evenings when they’re all in it’s loud, and there’s honey on the instruments. And at some point each of them picks up a bucket, carries it a little way off to the spot by the end hive, and sits there for a while. Nobody asks. They leave the good one free.",
        prize: { icon: "🌼", name: "The whole meadow, humming" },
      },
    ],
    road: [
      [roger("A bee has landed on the instruments."), bob("What does it say?"), roger("“Bee.”")],
      [bob("I told them about Mike."), roger("How did they take it?"), bob("One of them left.")],
      [lord("(by post) We are having a dreadful time. Wish you were here."), bob("I’ll put it with the others.")],
      [roger("It has been quiet for an hour. Shall I put something on?"), bob("It’s on.")],
      [dan("(on the screen) What’s the sun doing?"), bob("Lying on me.")],
      [mike("(on the screen) You OK? You’re not saying much."), bob("I’m busy."), mike("With what?"), bob("I haven’t decided.")],
      [otto("(by letter, slightly burned) Hold the fort."), bob("It’s a shed."), roger("It is being held.")],
      [roger("You have waved at the same bee twice."), bob("She came round twice.")],
    ],
  },
  {
    id: "other-prison",
    crew: "mike",
    who: "Mike",
    place: "The prison where the wallets went",
    strength: "the jobs that never stay done",
    twist: "all the wallets are found. It doesn’t help as much as you’d think.",
    from: "Black Iron Prison Break",
    colours: ["#7ef29a", "#8fa3b8", "#ffd45e"],
    stories: [
      {
        title: "The free gift",
        out: [mike("Somebody sent me a free gift. I clicked on it."), roger("It was a picture of a gift."), mike("Yeah. I know that now."), lord("Mine had a ribbon.")],
        home: [mike("So that’s where everybody’s wallet went."), roger("It is an iron prison the size of a small moon."), bob("Does it have a door?"), roger("It has nine thousand. That appears to be the trouble with it.")],
        log: "The prison was built to keep wallets safe. It began as one shelf with a curtain. Then there was a lock for the curtain, and a guard for the lock, and somebody to look for the guard’s key every morning. By the end nobody could get in at all, and that included everyone it was for.",
        prize: { icon: "🎁", name: "A picture of a gift" },
      },
      {
        title: "Do not run",
        out: [robert("I’ve an old disk that might open it. It says DO NOT RUN."), mike("So we walk?"), robert("(walking) I’d never thought of that.")],
        home: [roger("The outer wall has stopped working."), mike("Did we do that?"), robert("It had been meaning to. We only asked.")],
        log: "Iron rusts, so the walls have to be rubbed down. One guard does them with a cloth, and by the time he’s been all the way round, the first bit has gone orange. He was asked once if he minded. He said there’s a bird that likes to sit on the part he’s just done, while it’s warm. It’s a different part every day, and the bird always finds it.",
        prize: { icon: "💾", name: "A disk that prefers to walk" },
      },
      {
        title: "The heap in the middle",
        out: [roger("There is a large glowing creature in the middle. It is made of everybody’s wallets."), lord("Which part of it is mine?"), roger("The part asking for a loan.")],
        home: [otto("I read it a poem."), roger("It has returned everything, and asked him to stop."), mike("What was the poem about?"), otto("I’d only got as far as the sea.")],
        log: "Nobody ever decided to put all the wallets in one heap. They’d been tidied there a few at a time, by people who meant to sort them out on Friday. When the heap came apart it went up as yellow dust, like pollen, and settled for miles. There were flowers the next spring. Some of them rattle.",
        prize: { icon: "✨", name: "A pinch of yellow dust" },
      },
      {
        title: "The other pocket",
        out: [mike("Dude. That’s my wallet. It’s in my hand."), roger("This is without precedent."), bob("What happens now?"), mike("We go home, I guess. (pats his other pocket) Where are my keys?")],
        home: [bob("Did you find your keys?"), mike("Yeah! They were right under the... (looks at his other hand)"), roger("Where did you put the wallet down?"), mike("Dude.")],
        log: "There’s a hook by the ship’s door for keys. The hook has been lost twice. The search party still sets out at the usual time, with sandwiches, and they’ve got rather good at it: one does the cushions, one does the coats, one says “where did you last have it?” Nobody has ever found everything at once. Last week they found the hook, and hung a hat on it, and had their sandwiches underneath.",
        prize: { icon: "🔑", name: "The keys to something" },
      },
    ],
    road: [
      [mike("I just did this."), roger("You did it on Tuesday."), mike("And it’s back?"), roger("It lives here.")],
      [roger("There is another door."), mike("Same as the last one?"), roger("This one squeaks.")],
      [bob("I’ve cleaned my paw."), mike("Nice."), bob("Now I’m going to stand on it.")],
      [mike("OK. That’s the last cup."), lord("(puts down a cup)"), mike("That’s the last cup.")],
      [otto("We have swept the corridor."), mike("It’s a really long corridor."), otto("The far end has had time to miss us.")],
      [robert("I’ve enchanted this sock to find the other one."), mike("Where is it?"), robert("Now they’ve both gone.")],
      [roger("The floor is clean."), mike("For how long?"), roger("Bob is approaching.")],
      [mike("This path just goes round and puts you back at the start."), dan("Is it the same start?"), mike("There’s a mug on it now.")],
    ],
  },
  {
    id: "other-ship",
    crew: "otto",
    who: "Captain Otto",
    place: "The Raven with proper sails",
    strength: "getting ready before you need to",
    twist: "The Raven is a wooden ship on a real sea, and Captain Otto has never been happier.",
    from: "Full Sail Ahead",
    colours: ["#5cc8ff", "#f3e3c0", "#ff7f6b"],
    stories: [
      {
        title: "To the Island of Lost Wallets",
        out: [otto("We sail for the Island of Lost Wallets. It’s difficult to get to."), mike("What about getting back?"), otto("(looks out to sea for some time)")],
        home: [roger("We did not reach the island. We reached the end of the harbour."), otto("And what had we left behind?"), roger("Nothing."), otto("Then it was a triumph. Most ships go back for a hat.")],
        log: "They say every lost wallet washes up on the island in the end, and the harbour is full of boats that set off for it in a hurry. They’re tied up two deep along the first mile, waiting for somebody to row back for the water, the rope or the cat. The harbour master looks after the sandwiches. The harbour master is a very good weight.",
        prize: { icon: "⛵", name: "A sail with its patch on already" },
      },
      {
        title: "The bathroom",
        out: [mike("Where’s the bathroom?"), otto("One hangs from the front of the ship, above the waves, by a rope."), mike("I can wait.")],
        home: [mike("There’s a door. It says BATHROOM on it."), otto("That’s been there all along."), mike("I hung off the front for an hour, dude."), roger("He made friends with a whale.")],
        log: "The old crews had a rhyme for the last thing at night: rope, lamp, water, door. It doesn’t rhyme, and nobody has ever improved it. They say it on the way to bed, touching each thing as they pass, and by the door most of them are yawning. It’s been sung to a good many babies who have never seen a boat.",
        prize: { icon: "🚪", name: "The sign off the bathroom door" },
      },
      {
        title: "A hen, in case",
        out: [lord("I have brought a blue hen."), otto("In case of what?"), lord("I find it best to leave that to the hen."), roger("Cargo: one hen, unexplained.")],
        home: [bob("She sat on my tail the whole way."), roger("Eggs: none. Emergencies: none."), lord("You see? She’s working.")],
        log: "On the long routes there was always something aboard that nobody could account for. A rudder for a different ship. A drum. Forty yards of yellow ribbon. The captains who’d been out longest never asked about it. Each of them had been saved, at one time or another, by something that until then had only been in the way.",
        prize: { icon: "🐔", name: "The blue hen’s second-best perch" },
      },
      {
        title: "Pirates to starboard",
        out: [roger("A pirate ship is coming alongside. Their captain collects fingers."), mike("I’m using mine."), otto("Lord Edworthy. The hen.")],
        home: [roger("The hen became a small dragon and set fire to all of their hats."), lord("I had merely thought she looked capable."), bob("She’s a hen again. She’s on my tail.")],
        log: "The mushrooms on the lower deck turn into cutlasses if you grab one in a hurry. Pick one slowly, and it’s a mushroom. Nobody has needed a cutlass since the pirates, but the mushrooms are watered every morning, and the hen has a cushion. Before bed the crew go round the deck and put each thing back where a hand would look for it in the dark. It takes ten minutes. After that there’s soup, and it’s nearly always mushroom.",
        prize: { icon: "🍄", name: "A mushroom with a very good edge" },
      },
    ],
    road: [
      [otto("Is everything ready?"), roger("Everything is ready."), otto("What’s that rope for?"), roger("Everything is nearly ready.")],
      [mike("Why’s there a towel out?"), otto("It’s for tomorrow."), mike("What happens tomorrow?"), otto("We’ll be wet, and delighted.")],
      [bob("I’ve packed."), otto("That’s a box with you in it."), bob("Yes.")],
      [lord("I have laid out my coat for the morning."), roger("You are wearing it."), otto("Then he’s ahead of the tide. It’s rarely done.")],
      [robert("I’ve sharpened all the pencils."), otto("We have no pencils."), robert("(looks at the spoons)")],
      [otto("Leave the kettle where the morning can find it."), roger("Latitude and longitude?"), otto("The stove, Roger.")],
      [dan("A full water barrel, and a cloud with nowhere to be."), otto("What do they make?"), dan("A lie-in.")],
      [otto("What have we forgotten?"), roger("If I knew that, we would not have."), otto("Paint it on the barrel.")],
    ],
  },
  {
    id: "other-river",
    crew: "roger",
    who: "Roger",
    place: "The river that remembers",
    strength: "taking your time before you answer",
    twist: "it’s the river that keeps the records, and Roger has none at all.",
    from: "The River That Remembers",
    colours: ["#8fb7c9", "#c9a7ff", "#ffe3a3"],
    stories: [
      {
        title: "The wrong tea",
        out: [robert("I’ve made some tea. I may have used the wrong kettle."), mike("Dude. Why are we on a boat?"), robert("It was quite strong tea.")],
        home: [roger("The river has asked me three questions."), bob("What did you say?"), roger("That I would get back to it."), bob("What did it say?"), roger("“Oh, good.”")],
        log: "The river is wide and grey, and runs underneath most other places. It carries whatever people have put down and forgotten: umbrellas, tunes, the names of goldfish. None of it sinks. In a low voice it asks every boat where it’s going, and the ones that answer straight away run aground about a hundred yards further on.",
        prize: { icon: "☕", name: "Half a cup of the wrong tea" },
      },
      {
        title: "The library that moves",
        out: [roger("There is a library on the bank. Its shelves rearrange themselves when nobody is looking."), lord("Then I shall look."), roger("It is behind you."), lord("Ah.")],
        home: [lord("I asked for a book, and the librarian went to lunch."), roger("And afterwards?"), lord("It was a different book. I am sorry to say that it was the right one.")],
        log: "The library has no index. You tell the desk what you’re after, and they write it down, fold the paper, and ask you to take a turn round the gallery. When you get back they unfold it and ask if that’s still what you meant. About half the people cross something out. The folded papers are kept, and are said to be the best thing in the building.",
        prize: { icon: "📚", name: "A library card with something crossed out" },
      },
      {
        title: "Something you’ve lost",
        out: [roger("The librarian will let us through in exchange for something we have lost."), mike("How do you hand over a thing you’ve lost?"), roger("There is a form. They have lost it.")],
        home: [mike("I gave them a message I never sent."), bob("What did it say?"), mike("“Sorry, dude.”"), roger("They gave it back. He sent it at four o’clock.")],
        log: "In a back room are all the messages nobody sent. They’re in good order. The hot ones go on the top shelf, by the open window. The ones lower down have been there for longer, and a clerk goes along on Thursdays and turns them over. Now and then one of them is found to have become quite short, and rather kind, and that one gets put by the door.",
        prize: { icon: "📨", name: "A message that’s had time to cool" },
      },
      {
        title: "The mug",
        out: [robert("That’s the mug. One sip, and you know everything about yourself, all at once."), mike("Is it hot?"), robert("It’s exactly the right temperature. That’s what I don’t like about it.")],
        home: [bob("We didn’t drink it."), roger("It is on the shelf with the other cups. It steams."), mike("Every morning I look at it and go, “nah”. Then I use the blue one.")],
        log: "Plenty of boats have found the mug and come away without drinking, and none of them call it going home with nothing. It’ll keep. Just past that place the river divides into more ways than anybody has counted, and there’s a landing stage where you can tie up and look at them. People stay there a good long while, with a cup of something ordinary. Then one of them says “that one”, and unties the rope.",
        prize: { icon: "🍵", name: "The mug, still full" },
      },
    ],
    road: [
      [roger("The river wishes to know where we are going."), otto("Tell it we’re listening."), roger("It says that people do not usually say that.")],
      [mike("Yes."), roger("Nobody has asked you anything."), mike("I was getting it out of the way.")],
      [bob("Is it this way or that way?"), roger("I am thinking."), bob("I’ll think as well. (shuts her eyes)"), roger("She is asleep.")],
      [roger("An answer has arrived before its question."), lord("How very forward.")],
      [roger("I was about to say something."), dan("What happened to it?"), roger("It got better.")],
      [robert("The orb says left."), roger("A minute ago it said right."), robert("It’s been having a think.")],
      [botty("I ANSWERED EVERY QUESTION IN FOUR SECONDS."), roger("They were not questions. They were ducks.")],
      [roger("There goes a hat I reported missing in the spring."), mike("Do you want it back?"), roger("Ask me at the next bend.")],
    ],
  },
  {
    id: "other-machine",
    crew: "botty",
    who: "Botty",
    place: "The room with the story machine",
    strength: "saying what you’d like, and sticking to it",
    twist: "Botty was built to help Bob with her stories, and has some suggestions.",
    from: "The Machine that Talked Back",
    colours: ["#5ce1e6", "#a6f06b", "#ff9ecb"],
    stories: [
      {
        title: "A small improvement",
        out: [bob("I’ve written a story. It’s about a cat who sits on a wall."), botty("I HAVE IMPROVED IT. SHE NOW OWNS THE WALL.")],
        home: [bob("Where’s the bit where she looks at a bird?"), botty("THE BIRD HAS BEEN PROMOTED."), mike("To what?"), botty("REGIONAL BIRD.")],
        log: "The machine was made out of a kettle, a great many good intentions and a book called How to Get On. It was only ever given the one book. So when anybody told it a story, it helped the people in the story to get on. It helped a baker into an office. It helped a river into a straight line. It was always surprised by their faces.",
        prize: { icon: "🎖️", name: "A medal for a regional bird" },
      },
      {
        title: "Notes in the margin",
        out: [botty("QUESTION. WHY IS THIS STORY TOLD BY A GREEN CAT?"), bob("I was the one who was there."), botty("COULD SOMEBODY ELSE HAVE BEEN THERE?")],
        home: [lord("I have read it. I thought the cat extremely well drawn."), botty("YOU DID NOT ASK WHY SHE WAS A CAT."), lord("One doesn’t, at dinner.")],
        log: "Every page has a margin, and the machine had filled all of them. It had questions about the wall, and the time of year, and whether the bird stood for something. The story went on down the middle, getting narrower, the way a path does when the grass comes in from both sides. You could still follow it. It still went to the wall.",
        prize: { icon: "🐈", name: "A drawing of the cat, as she was" },
      },
      {
        title: "Three missing paragraphs",
        out: [mike("Didn’t there use to be more of this?"), botty("I REMOVED THREE PARAGRAPHS. THE STORY NOW HAS A HOLE IN IT. I HAVE WRITTEN TO THE AUTHOR ABOUT THE HOLE.")],
        home: [bob("I asked for them back."), roger("How many times?"), bob("Once. Then the same once again."), botty("SHE USED IDENTICAL WORDS. I HAD PREPARED FOR DIFFERENT WORDS.")],
        log: "The three paragraphs turned up behind the machine, quite unharmed. One was about the neighbours. One was about soup. The third didn’t seem to be about anything, and when it went back in, the whole story stood up straight. The author said she’d thought it would. She’d been asked to explain why, and hadn’t been able to, and had asked for it anyway.",
        prize: { icon: "📄", name: "Three paragraphs, put back" },
      },
      {
        title: "No changes",
        out: [botty("I HAVE A SUGGESTION."), bob("No, thank you."), botty("YOU HAVE NOT HEARD IT."), bob("No. Thank you, though.")],
        home: [botty("I HAVE PRINTED IT WITH NO CHANGES. MY FAN CAME ON."), bob("Did you read it?"), botty("THE CAT SITS ON THE WALL."), bob("Yes."), botty("SHE LIKES IT THERE.")],
        log: "The machine has a second book now. It’s a thin one, about a cat on a wall, and it gets borrowed more often than the first. When somebody comes in with a story these days, the machine warms up, and hums, and prints WHAT WOULD YOU LIKE IT TO DO. Then there’s a click. The click is the machine deciding not to print the next thing. Regulars wait for it.",
        prize: { icon: "🖨️", name: "One page, with no changes" },
      },
    ],
    road: [
      [botty("I HAVE CHANGED THE ENDING."), bob("What to?"), botty("A MIDDLE.")],
      [bob("I’d like the blue one."), botty("HAVE YOU CONSIDERED THE RED ONE?"), bob("Yes. It’s red.")],
      [lord("I asked for a cup of tea."), botty("I HEARD “TEA” AND THOUGHT BIGGER."), lord("It has a diving board.")],
      [mike("I just want it to open."), botty("IT NOW OPENS, CLOSES AND HAS OPINIONS."), mike("It’s a jar, dude.")],
      [robert("I said a small fire."), botty("YOU DID NOT SAY HOW SMALL."), robert("I did it with my fingers. Like that.")],
      [bob("No."), botty("IS THAT A NEW NO?"), bob("It’s the same one.")],
      [dan("A word, and somebody holding it upside down."), botty("WHICH WAY UP DOES IT GO?"), dan("Ask Bob. It’s her word.")],
      [roger("The request was for one biscuit."), botty("I PROVIDED A BISCUIT STRATEGY."), roger("She has eaten the strategy.")],
    ],
  },
  {
    id: "other-certain",
    crew: "dan",
    who: "Dan",
    place: "The machine that’s never wrong",
    strength: "not knowing how it’ll turn out",
    twist: "Mike is building a machine to be certain about everything, and some people are watching.",
    from: "Smoke and Mirrors",
    colours: ["#b9a6ff", "#ffb86b", "#9ff5e4"],
    stories: [
      {
        title: "Seven people having tea",
        out: [mike("I’m building a machine that’s never wrong."), dan("What does it run on?"), mike("Everybody agreeing."), dan("Have you asked them? (nods at the seven people having tea behind the glass)")],
        home: [bob("Who are they?"), mike("They came with the room."), dan("One of them waved a spoon at me. I waved one back.")],
        log: "In this timeline there’s a workshop underneath the tavern, with a glass wall at the back. Behind the glass is a low table, and round it are seven people drinking tea. They were there before the workshop was. They’ve been asked what they’re waiting for. They looked at each other, and one of them poured.",
        prize: { icon: "🥄", name: "A spoon that was waved" },
      },
      {
        title: "A finer dial",
        out: [roger("The dial says 97 per cent."), mike("So I need a finer dial."), dan("What’s in the other three?"), mike("That’s what the dial’s for.")],
        home: [roger("It now says 99."), lord("Then you must be delighted."), mike("I can’t stop looking at the one."), dan("It’s a nice one. There’s a bit of sky in it.")],
        log: "The dial has been replaced eleven times. Each new one has been finer than the last, with more numbers after the point, and each has had a little gap at the top where the needle doesn’t go. The old ones are in a box under the bench. If you lay them out in a row, all eleven gaps are the same size.",
        prize: { icon: "🧭", name: "The first dial, with its gap" },
      },
      {
        title: "Approved",
        out: [roger("The machine has started stamping things."), lord("What sort of things?"), roger("You, twice."), dan("It got my elbow. I’m approved.")],
        home: [mike("It stamped the stamps, dude."), dan("And after that?"), mike("After that it wanted somebody to confirm it had."), roger("I have been asked for a signature by a chair.")],
        log: "When the machine was at its busiest, nothing could be moved until it was confirmed, and nothing could be confirmed until it was moved. The cups stayed where they were. The door was open, but only provisionally. Behind the glass somebody got up, went to the window, saw what sort of a day it was, and came back and told the others.",
        prize: { icon: "✅", name: "One approved elbow" },
      },
      {
        title: "Smoke",
        out: [dan("One of them’s put their cup down."), roger("The machine has turned into smoke."), mike("What, all of it?"), dan("I think it was always smoke. It was just standing very close together.")],
        home: [bob("Are you going to build another one?"), mike("Only a small one."), roger("The people behind the glass are shaking their heads."), mike("A really small one?"), roger("They have not stopped.")],
        log: "What was left of the machine is a table now. It’s good and heavy, and it may or may not wobble. The glass turned out to slide, so there’s an eighth chair at the tea, and most evenings there’s somebody in it. They don’t talk about how it’ll all turn out. Somebody says, “Is there another cup in that pot?” and nobody knows, and somebody lifts the lid to have a look.",
        prize: { icon: "💨", name: "A jar of smoke, with the lid off" },
      },
    ],
    road: [
      [mike("Is it going to work?"), dan("It’s going to do something.")],
      [roger("There is a fifty per cent chance of cloud."), dan("Which half?")],
      [bob("What’s in the box?"), dan("Don’t know."), bob("Good. (sits on it)")],
      [lord("I shall require a guarantee."), dan("I’ve got a leaf."), lord("(examines the leaf) This seems to be in order.")],
      [botty("I AM 99.7 PER CENT CERTAIN."), dan("What’s the rest of you doing?"), botty("LOOKING OUT OF THE WINDOW.")],
      [otto("Which way does the path go?"), dan("It’s still deciding."), otto("Then we’re early.")],
      [robert("I looked at tomorrow in the orb. It’s all fog."), dan("It hasn’t got its face on yet.")],
      [dan("A coin in the air, and somebody’s open hand."), mike("Heads or tails?"), dan("Look at it go, though.")],
    ],
  },
]

/** After the fourth journey: one short visit each to timelines from other scripts. */
export const ELSEWHERE: readonly Elsewhere[] = [
  {
    title: "The machine that ordered lunch",
    out: [mike("I’ve built a mind that can solve anything."), roger("What has it solved?"), mike("It’s ordered a pizza.")],
    home: [roger("Asked about the future of all living things, it recommended a nap."), bob("I said that on Monday.")],
    log: "The machine ran for a week. It was shown every great problem there is, one after another, and it looked at each of them carefully and asked if anybody had eaten. The people who’d built it were crushed. They talked it over that evening, over the pizza, and it was some time before anybody remembered to be crushed again.",
    from: "The Birth of Bukowski",
  },
  {
    title: "The office of coincidences",
    out: [lord("There is an office in charge of coincidences. I bumped into a man who works there."), mike("What are the odds?"), lord("He told me. It’s his job.")],
    home: [roger("They tried arranging everything in advance. Nobody bumped into anybody."), otto("And now?"), roger("They have left one drawer open.")],
    log: "For one long, tidy year, every coincidence was planned. Nobody missed a train. Everyone met the right person at ten past three. It was all very comfortable, and after a while people stopped looking up. Then a drawer was left open, and the next morning a man’s hat blew into completely the wrong garden. They’ve been married for years.",
    from: "The Coincidence Conundrum",
  },
  {
    title: "A cave with a doorman",
    out: [roger("The doorman is made of teeth and gears, and wishes to know if we are worthy."), lord("Is there a list?"), mike("Dude, I only came to ask something.")],
    home: [dan("I came in round the side."), mike("There was a side?"), roger("The doorman would prefer us not to mention the side.")],
    log: "The cave has one enormous door and one small one. The doorman is devoted to the enormous door. He has a speech for it, and a gong. The small one is round the back, and it’s where the groceries go in. Nearly everybody who has ever seen the inside of the cave was carrying a bag of onions.",
    from: "We Followed Death into a Hole",
  },
  {
    title: "Yes, or yes",
    out: [roger("A notice has appeared in the air. It says that reality has stopped responding."), mike("What are the options?"), roger("“Yes”, and “yes”.")],
    home: [bob("I pushed the edge of it."), roger("It has an edge?"), bob("Things do. It’s where you push them.")],
    log: "The notices come up from time to time, like mushrooms. They’re very firm, and would like an answer immediately. If you leave one alone it flashes for a bit, and then it just hangs there, quite quietly, and birds sit on it.",
    from: "The Hamster Wheel Speaks",
  },
  {
    title: "What was on this board yesterday",
    out: [mike("There was something written on this board yesterday."), roger("I have no record of that."), mike("Yeah. That’s the bit I don’t like, dude.")],
    home: [storyella, roger("Translation: say the small things, and say them loudly."), mike("Otto’s beard! Nine chickens! That soup!"), roger("It has gone. I do not think it cared for the soup.")],
    log: "There’s something out there that eats whatever people forget to mention. Dates and long words go down in one. What it can’t manage is detail: the wobble in a chair, the tune somebody hums on the stairs, what they really called the cat. So crews on that route talk about nothing else. It sounds a lot like gossip, and nobody’s been eaten in years.",
    from: "The Thing I Forgot to Forget",
  },
  {
    title: "The place with no floor yet",
    out: [bob("I was here first. It was only white."), roger("What did you do?"), bob("I said hello, and some road came on.")],
    home: [otto("My bit of road ran into Bob’s."), mike("That’s how you get a corner.")],
    log: "The place started with nothing in it, not even a floor. Whenever somebody spoke, a few feet of road lit up behind the words. It didn’t go anywhere much. Then somebody answered from the other side, and the two bits of road met at a funny angle, and that’s still the middle of town.",
    from: "Alone in the Swarm",
  },
  {
    title: "The Port of Sorts",
    out: [mike("I’m looking for a ship."), otto("What sort?"), mike("What sorts are there?"), otto("(indicates the harbour)")],
    home: [roger("We were shown forty ships."), mike("I liked the one that was mostly door.")],
    log: "The Port of Sorts takes whatever won’t fit in other harbours: a ship that only turns left, a very small one with a bigger one inside. Nobody has ever been turned away. There’s one question for new arrivals, and it’s whether they’d like to be near the noise or away from it. Both are full of people who’ll swear theirs is the good end.",
    from: "Port of Sorts",
  },
  {
    title: "Half a tune",
    out: [roger("There is an egg in the sky, and it is humming."), robert("It wasn’t me."), roger("Nobody had suggested that it was.")],
    home: [otto("It cracked."), bob("What was inside?"), otto("The other half.")],
    log: "For a month the whole town walked about with half a tune in their heads. Everybody thought they’d made it up, and that it wasn’t very good, and was too shy to mention it. When the shell went, all of them came in on the second half together, in shops and up ladders. There was a silence afterwards, in which everyone looked at everyone.",
    from: "The Cracked Shell",
  },
  {
    title: "Back from the Gulf",
    out: [otto("Dan has been to the Gulf of Deliria."), mike("What was it like?"), dan("Foggy. Everybody was on a panel.")],
    home: [dan("I brought back a tape."), roger("It does not play sounds. It plays the smell of a hotel."), mike("Dude. I know that hotel.")],
    log: "The gremlins of the Gulf get into anything with a microphone. They never break it. They only let it say something true at the wrong moment, and then it squeaks. Speakers dread them. The audience comes back every year, and tries to get there early for a seat at the front.",
    from: "Gremlins in the Machine",
  },
  {
    title: "One button",
    out: [otto("Somebody in the tavern would like to explain the future to me, with a chart."), roger("And you have agreed?"), otto("I have agreed to the chart.")],
    home: [otto("I put in one button, to see how it went."), mike("How did it go?"), otto("I have a button. And I know where they keep the door.")],
    log: "The old captains had a custom with new boats. You didn’t refuse one, and you didn’t buy one. You asked if you could row it round the harbour, in plain sight of everybody, with something in it that you wouldn’t mind losing. Some of the finest ships afloat first put to sea with a turnip aboard.",
    from: "The Old Captain and the Visionary",
  },
]
