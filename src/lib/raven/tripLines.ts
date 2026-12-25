/**
 * The Raven · words for the journeys with the crew.
 *
 * bobdub, 25 December 2026: “are there journeys with any of the other crew
 * members?” Bob has hers in careLines.ts. Here each of the other nine takes
 * the player somewhere, over four journeys that go further in and ask more,
 * and then for as long as they like. Each builds one strength. The rules are
 * in sailings.ts and the jobs in questCatalogue.ts (room "journey").
 *
 * Written to “How the crew talk” in docs/dwmw-canon.md. The backstory belongs
 * to places and things: no crew member is given a past, and nobody hints at
 * the wallet. Death is only fetching milk, along a road where people live. All
 * of it is Proposed, for bobdub to approve.
 */
import type { Line } from "./crew"
import type { SailingStory } from "./sailingLines"
import type { CrewId } from "./talk"

export type TripCrew = Exclude<CrewId, "bob">
export type TripId = `with-${TripCrew}`

export interface Trip {
  crew: TripCrew
  /** As the crew list would say it in a sentence. */
  who: string
  place: string
  /** Finishes “Good for ...”. */
  strength: string
  colours: readonly [string, string, string]
  stories: readonly [SailingStory, SailingStory, SailingStory, SailingStory]
  /** Small scenes along the way, a new one with each day that counts. */
  road: ReadonlyArray<readonly Line[]>
  /** After the fourth. Without its own, the journey joins the uncharted ones in sailingLines.ts. */
  after?: ReadonlyArray<Omit<SailingStory, "prize">>
}

const by = (speaker: string) => (text: string): Line => ({ speaker, text })
const otto = by("Captain Otto")
const mike = by("Mike")
const bob = by("Bob")
const roger = by("Roger")
const robert = by("Robert")
const lord = by("Lord Edworthy")
const dan = by("Dan")
const botty = by("Botty")
const death = by("Death")
const storyella = by("Storyella")("oooooooooo")

export const TRIPS: readonly Trip[] = [
  {
    crew: "otto",
    who: "Captain Otto",
    place: "The desert with no signposts",
    strength: "carrying on when you can’t see the end",
    colours: ["#f0b35a", "#e2725b", "#7fd1e8"],
    stories: [
      {
        title: "The first dune",
        out: [otto("We head for the horizon."), roger("The horizon moves away as you approach it."), otto("Then we’ll always have something to head for.")],
        home: [bob("I counted the sand."), roger("How much was there?"), bob("Some."), otto("We turned back at the right dune. I knew it by how much it looked like the others.")],
        log: "The desert has no signposts because it moves. A dune travels about the length of a ship in a year, and takes along anything that was planted in it. There’s a post out there that says WELL, 2 MILES. So far it has been right four times.",
        prize: { icon: "🧭", name: "A compass that points at your feet" },
      },
      {
        title: "The well that moved",
        out: [mike("There’s a well on the map."), otto("There was a well on the map."), roger("There is now a hole in the map, where people have pointed at the well.")],
        home: [otto("We didn’t find the well. We found where everybody stops looking for it, and went a little further."), mike("That’s where the well was, dude."), otto("I was building up to that.")],
        log: "Every crossing has a place where the footprints turn round. The sand is trodden flat there. Past it goes a single line, and after an hour’s walk there’s a well, with a cup on a string. The cup is hardly worn.",
        prize: { icon: "🏺", name: "The cup from the far well" },
      },
      {
        title: "The night crossing",
        out: [roger("Visibility: two metres."), otto("Two metres is plenty. I only have the one stride.")],
        home: [roger("Distance covered: the entire desert, two metres at a time."), bob("I saw all of it. It was two metres.")],
        log: "People who know the desert cross it at night with a small lamp. A bigger one only shows how much there is. The old water carts had a notch cut in the rail for each lamp’s length of ground, and there is one cart with so many notches that the rail is mostly missing. It got there.",
        prize: { icon: "🕯️", name: "A lamp that shows two metres" },
      },
      {
        title: "The far side",
        out: [otto("Today we arrive."), bob("Where?"), otto("I’d hoped you wouldn’t ask until afterwards.")],
        home: [otto("The far side turns out to be the near side of something else."), mike("So we’re not there?"), otto("We’re there. There’s also more.")],
        log: "At the far edge is a wall of flat stones, one for each crossing, with nothing written on any of them. They all went down the same way. Somebody with sand in their shoes put a stone on the pile, stood for a moment, saw the next desert, and sat down to empty the shoes before doing anything else.",
        prize: { icon: "🏜️", name: "The whole desert, in a tray" },
      },
    ],
    road: [
      [otto("We’re making excellent time."), roger("We have been going in a circle."), otto("It’s an excellent circle.")],
      [bob("Are we nearly there?"), otto("Nobody can say."), bob("Good. I brought a cushion.")],
      [mike("That rock looks familiar."), otto("All rocks are familiar, if one has been paying attention."), mike("It’s got your scarf on it.")],
      [roger("Captain, the map is upside down."), otto("The map is fine. The desert’s upside down.")],
      [otto("I have consulted the stars."), roger("And?"), otto("They’re also just standing there.")],
      [lord("Is there a timetable?"), otto("There’s a direction."), lord("I shall write down “direction”.")],
      [dan("A footprint, and the wind arriving. Between them, a smooth place."), otto("That was my best footprint.")],
      [bob("I’m sitting down for a bit."), otto("So is the captain."), roger("Logged as strategy.")],
    ],
  },
  {
    crew: "mike",
    who: "Mike",
    place: "The long way round the hull",
    strength: "dealing with things while they’re small",
    colours: ["#ff8a3d", "#6ad7ff", "#ffd166"],
    stories: [
      {
        title: "One loose screw",
        out: [mike("There’s a loose screw on the outside. I can hear it."), roger("There are nine thousand screws on the outside."), mike("Yeah. It’s that one.")],
        home: [mike("Got it. Quarter turn."), roger("The hum has stopped."), bob("I liked the hum."), mike("(gives it an eighth back)")],
        log: "The Raven’s plating is laid like feathers, each piece holding down the edge of the next. No single plate matters very much, and a loose one is everybody’s business. Mike goes along them with the flat of his hand, the way you would with a cat. Bob has mentioned that nobody has done the cat.",
        prize: { icon: "🪛", name: "A screwdriver that fits the awkward one" },
      },
      {
        title: "The drip",
        out: [lord("There is a drip in my quarters. I have written to it."), mike("Did it write back?"), lord("Every four seconds.")],
        home: [mike("It was a tap."), lord("And the water in the ceiling?"), mike("Different tap."), roger("Logged as one incident with two taps.")],
        log: "A pipe runs the whole length of the ship, and nobody is sure what it’s for. It was once left to drip for a season. It made a puddle, then some moss, then a hollow in the deck below, which people began to use as a step. The pipe is mended now. The step is on the plans, marked “Tuesday”.",
        prize: { icon: "🚰", name: "The tap that used to drip" },
      },
      {
        title: "Behind the panel",
        out: [mike("There’s a bit of tape here holding up another bit of tape."), robert("Don’t pull it."), mike("Which one?"), robert("(from further away) Either.")],
        home: [mike("Under the tape there’s a proper peg. Somebody’d already fixed it."), roger("When?"), mike("Before the tape.")],
        log: "An old ship is mostly repairs. Take off the tape and there’s string. Under the string, a weld. Under the weld, a very neat wooden peg. Whoever cut the peg can’t have expected it to last. Three better ideas have been put on top of it since, and it’s still the part doing the work.",
        prize: { icon: "🧰", name: "The neat wooden peg, in its own box" },
      },
      {
        title: "The whole way round",
        out: [roger("You have now been round the entire ship."), mike("Nearly. There’s that bit by the beak."), otto("What’s wrong with the beak?"), mike("Nothing. I just haven’t looked at it.")],
        home: [mike("It was fine."), roger("You polished it."), mike("Well, I was there."), bob("I can see me in it.")],
        log: "It takes about four years to go round the hull with one cloth and one screwdriver, and by then the first plate wants doing again. Nobody has ever called it finished. But from a little way off she shines in one place, and the shine moves slowly along her, and that’s wherever somebody happens to be.",
        prize: { icon: "🪶", name: "A plate from the beak, polished" },
      },
    ],
    road: [
      [mike("Dude, look at this."), roger("It is a bolt."), mike("It’s a really good bolt.")],
      [roger("Tool required: a spanner."), mike("I’ve got a spoon."), roger("The spoon has worked. I have no entry for that.")],
      [otto("Tell me, what holds it all together?"), mike("That bit there.")],
      [bob("I’m helping."), roger("Bob is asleep on the instructions."), mike("She’s keeping the page.")],
      [mike("It’s not broken. It’s just facing the wrong way."), lord("I know precisely how it feels.")],
      [robert("I could do the lot with one spell."), mike("You did the door with one spell."), robert("And it’s been open ever since.")],
      [roger("Fault found."), mike("How big?"), roger("It was a crumb.")],
      [mike("That’ll do."), roger("It is two millimetres out."), mike("So’s the ship.")],
    ],
  },
  {
    crew: "roger",
    who: "Roger",
    place: "The corridor that isn’t on the plan",
    strength: "noticing what’s already there",
    colours: ["#6ad7ff", "#9fb4ff", "#ffe08a"],
    stories: [
      {
        title: "An extra door",
        out: [roger("There is a door on this corridor that is not in my records."), mike("Maybe it’s new."), roger("The handle is worn.")],
        home: [roger("Behind it is a room containing one chair, one window and a great deal of dust."), bob("And me."), roger("And, as of this morning, Bob.")],
        log: "Roger has a plan of every corridor aboard, and this one was never on it. He had it down as a long staircase. The crew have been walking through it for weeks on the way to somewhere else, and nobody had thought to mention it, because each of them assumed he knew.",
        prize: { icon: "📐", name: "The plan, with the extra corridor drawn in" },
      },
      {
        title: "The inventory",
        out: [roger("I shall list everything in the new corridor."), lord("Everything? How splendid."), roger("Item one: a draught.")],
        home: [roger("Items found: two hundred and six. Items I had previously described as nothing: two hundred and four."), bob("What were the other two?"), roger("You, and the draught.")],
        log: "In the ship’s log, the entries that take longest to read are the ones where somebody thought nothing was happening. Calm. Soup. A laugh from below. Those pages have gone soft at the corners from being turned to. The pages about alarms are still quite crisp.",
        prize: { icon: "📒", name: "A list with two hundred and six things on it" },
      },
      {
        title: "The sound at four o’clock",
        out: [roger("At four o’clock there is a sound in the new corridor. I have always filed it under “other”."), otto("What sort of sound?"), roger("I regret to say I never listened.")],
        home: [roger("It is the ship, warming up on the side that faces the sun. She ticks."), mike("Like a kettle?"), roger("Like a kettle that is in no hurry.")],
        log: "Metal stretches in the light. The Raven’s tick is a slow one, nine or ten to the minute, and it comes round at four. It has been going on underneath every conversation anybody has had aboard. Roger has gone back and listened to all of them, and it’s there.",
        prize: { icon: "🕓", name: "Four o’clock, kept in a tin" },
      },
      {
        title: "The complete record",
        out: [roger("I intend to record one whole day, leaving nothing out."), dan("How long will that take?"), roger("I had estimated one day.")],
        home: [roger("I ran out of paper at ten past nine."), lord("In the evening?"), roger("In the morning. There was a lot of light on a cup.")],
        log: "Roger’s record of the day fills a whole book, and stops before lunch. It has the colour of the floor, who coughed, what the cat looked at, and how the door sounded when somebody came back through it. Everybody aboard has read it to the end. Then they went and stood in the corridor for a while, looking about.",
        prize: { icon: "📖", name: "The book of one morning" },
      },
    ],
    road: [
      [roger("The teaspoon has moved."), mike("Where to?"), roger("Left. I am watching it.")],
      [bob("What are you writing?"), roger("“Bob asked what I was writing.”"), bob("Is it good?"), roger("It has just picked up.")],
      [otto("Anything to report?"), roger("A shadow in the shape of a duck."), otto("Carry on.")],
      [roger("There are four colours in this rust."), dan("Five."), roger("Five. Thank you.")],
      [lord("Nothing whatever has happened today."), roger("You have said so in three different chairs.")],
      [mike("Did you get the bit where I dropped the thing?"), roger("Both times."), mike("There were three."), roger("I have a new entry.")],
      [robert("The orb says something’s about to happen."), roger("Something is always happening. The orb is late.")],
      [bob("This stair smells of toast."), roger("I have no nose. Please describe the toast.")],
    ],
  },
  {
    crew: "robert",
    who: "Robert",
    place: "The unfinished castle",
    strength: "having a go when it might go wrong",
    colours: ["#8c7bff", "#ffcf4a", "#5ce1e6"],
    stories: [
      {
        title: "The tower that leans",
        out: [robert("I’ve offered to help finish a castle."), mike("Which bit’s not finished?"), robert("The castle bit.")],
        home: [robert("I’ve put the tower up."), mike("It’s leaning, dude."), robert("It’s interested in something.")],
        log: "The castle has been going up for as long as anybody’s known about it, and there is no drawing of how it should look. There’s only a rule, painted on a plank by the gate: IF IT FALLS DOWN, SAY WHICH WAY. The answers are chalked underneath, and builders come from miles around to read them.",
        prize: { icon: "🗼", name: "A small tower, leaning" },
      },
      {
        title: "The wrong bricks",
        out: [lord("These bricks are quite the wrong shape."), robert("They’re the right shape for something."), roger("I am preparing a list of somethings.")],
        home: [robert("It wouldn’t go as a wall. It went as a staircase."), otto("Where does it lead?"), robert("To where the wall would’ve been.")],
        log: "Some rooms in the castle only exist because of a mistake. The round kitchen was meant to be a corner. The long gallery is a cupboard that somebody measured in the wrong feet. On open days nobody queues for the rooms that went to plan. They’re very sound, and you can’t remember them afterwards.",
        prize: { icon: "🧱", name: "A brick that was wrong for a wall" },
      },
      {
        title: "Down it comes",
        out: [robert("The whole east side has to come down again."), mike("You only just put it up."), robert("That’s how I know what’s wrong with it.")],
        home: [robert("Fourth time. It’s staying up."), roger("It has stayed up for nine minutes."), robert("The record was none.")],
        log: "The masons keep a stone from every wall they’ve had to take down, and build it into the next one, low in the corner where there’s most to carry. In the newest wall the whole bottom row is made of them. It’s the only wall in the place that has never needed propping.",
        prize: { icon: "🪨", name: "The stone from the wall before" },
      },
      {
        title: "Open day",
        out: [robert("People are coming to look at it."), lord("But it is not finished."), robert("I put up a sign that says so. It fell over.")],
        home: [bob("Somebody asked who made the wobbly bit."), robert("What did you say?"), bob("I pointed at you. They want to know how.")],
        log: "On open day, visitors bring a small wrong thing of their own: a jug with two spouts, a chair that’s all legs, a cake. There’s a long table for them in the great hall. At dusk the masons walk slowly down it with their sleeves rolled, and now and then one of them stops, picks something up, and says very quietly, “Oh. That’s how you do that.”",
        prize: { icon: "🏰", name: "The castle, as far as it’s got" },
      },
    ],
    road: [
      [robert("I’ve made a small mistake."), mike("How small?"), robert("You may want to stand on something.")],
      [roger("The spell has produced a duck."), robert("What did I ask for?"), roger("A ladder."), robert("Can it reach?")],
      [robert("Attempt two."), roger("Attempt six."), robert("Attempt two from this end.")],
      [bob("It’s gone purple."), robert("Is it meant to?"), bob("You’re the wizard."), robert("Then yes.")],
      [lord("Have you read the instructions?"), robert("I’ve read about them.")],
      [botty("SUCCESS RATE: TWELVE PER CENT."), robert("That’s one whole tower, Botty.")],
      [mike("What happens if you press that?"), robert("We find out which way it falls.")],
      [otto("You have a brick on your head."), robert("I know. I’m leaving it there till I’ve found out why it works.")],
    ],
  },
  {
    crew: "edworthy",
    who: "Lord Edworthy",
    place: "The east wing",
    strength: "facing what you’ve been dreading",
    colours: ["#d8b23a", "#6f8fe8", "#e07a9b"],
    stories: [
      {
        title: "The door one walks past",
        out: [lord("The house on the hill has an east wing. One does not discuss it."), bob("What’s in it?"), lord("Nobody has discussed it for long enough to say.")],
        home: [roger("The first room has been entered. Contents: a chair with a sheet on it."), lord("I had understood it to be a gentleman."), bob("I sat on him.")],
        log: "The east wing was shut one winter to save on coal. That was the whole reason. By spring the door had stuck. By summer people were going the long way round, and by the next year there was a story about it, which has grown a good deal since. The wing is still eleven rooms and a cupboard.",
        prize: { icon: "🗝️", name: "The key to the east wing" },
      },
      {
        title: "The noise in the second room",
        out: [lord("Something in there is breathing."), mike("It’s a window, dude. It’s open a bit."), lord("I should like that in writing.")],
        home: [lord("It was a window."), roger("I have it in writing."), lord("I closed it. Then I opened it again, as it was rather stuffy.")],
        log: "An empty room makes more noise than a full one. The boards settle, the soot comes down, the curtain rings talk to each other. The housekeepers had a cure for it: go in, say good morning, and move one thing. After that the room knows somebody’s been.",
        prize: { icon: "🛎️", name: "The bell that rang by itself" },
      },
      {
        title: "The long table",
        out: [lord("There is a table in the ninth room, under all the post nobody has opened."), mike("How much post?"), lord("I am told it is a table.")],
        home: [lord("We began at one end."), roger("Thirty-one of them were the same letter."), lord("It asked whether we had received the previous one.")],
        log: "The letters on the long table were mostly kind, or mostly dull, or out of date by a generation. Three mattered. They were near the bottom, quite thin, and took a quarter of an hour between them. It was never the three that kept people out of the room. It was the height of the pile.",
        prize: { icon: "✉️", name: "The last letter on the table" },
      },
      {
        title: "The eleventh room",
        out: [lord("One room remains. I have prepared a short speech, in case it is occupied."), mike("And if it’s not?"), lord("Then I have prepared a longer one.")],
        home: [lord("It was a ballroom."), bob("There’s sun in it, all the way across."), roger("Lord Edworthy gave the longer speech. There was an echo. He let it finish.")],
        log: "The last room in the east wing has nine tall windows, and the light from first thing until the middle of the afternoon. It is the best room in the house, and once upon a time everybody knew that. It was only ever behind the others. The shutters are open now, the door is wedged with a rolled-up list, and people go the short way round.",
        prize: { icon: "🏛️", name: "The ballroom, with its shutters open" },
      },
    ],
    road: [
      [lord("After you."), bob("No, you."), roger("It has been nine minutes.")],
      [lord("I have brought a list of reasons not to go in."), mike("It’s blank."), lord("I had hoped for contributions.")],
      [lord("What was that?"), roger("That was you.")],
      [lord("I shall go in on three."), bob("You’re on eleven."), lord("I went past it. I was being thorough.")],
      [lord("We should advertise this corridor."), roger("As what?"), lord("As somebody else’s.")],
      [mike("You opened it."), lord("I leaned on it with intent.")],
      [lord("It is smaller than I had written down."), roger("You wrote “the size of a barn”."), lord("It is a moth.")],
      [otto("Courage, sir."), lord("I have some in my flask."), otto("That’s tea."), lord("It is very strong tea.")],
    ],
  },
  {
    crew: "dan",
    who: "Dan",
    place: "The slow meadow",
    strength: "being patient with slow things",
    colours: ["#ffcf4a", "#8ff0a4", "#ff8fc7"],
    stories: [
      {
        title: "A bee going home",
        out: [dan("That bee’s going home. I thought we might go with her."), roger("She is doing half a knot."), dan("She’s carrying shopping.")],
        home: [roger("We followed a bee for six hours and arrived at a hedge."), mike("Good hedge, though."), dan("She thought so.")],
        log: "The meadow has a path that nobody laid. It bends round things that aren’t there any more. The bees made it by going where the flowers were, year after year. People who cut straight across come out at the same gate at much the same time, and ask what everybody’s smiling at.",
        prize: { icon: "🐝", name: "A bee that knows the way" },
      },
      {
        title: "The jar on the sill",
        out: [dan("The honey’s coming."), mike("When?"), dan("It’s said yes. It hasn’t said when.")],
        home: [mike("Dude. That’s a whole jar."), dan("It was an empty one for ages. It was good at that as well.")],
        log: "A bee makes about a twelfth of a teaspoon of honey in her life, and none of them ever sees a full jar. The jars in the meadow were filled by thousands of them, each putting in what she had that day and flying off again. The oldest jar there is still perfectly good to eat.",
        prize: { icon: "🍯", name: "A jar with a twelfth of a teaspoon in it" },
      },
      {
        title: "The field that was resting",
        out: [bob("There’s nothing in this field."), dan("It’s busy."), roger("I detect no activity."), dan("It’s very busy.")],
        home: [roger("There is one green shoot."), dan("(lies down next to it)"), roger("There are one green shoot and one Dan.")],
        log: "One field in the meadow is always left empty. Strangers offer to plant it. They’re thanked, and it stays empty, and the next year it’s a different field. You can taste which one it was. Whatever comes up there the summer after is the thing everybody asks for more of.",
        prize: { icon: "🌱", name: "The first green shoot" },
      },
      {
        title: "A tree for somebody else",
        out: [dan("I’ve got an acorn."), otto("And where is the tree?"), dan("That’s the bit we’re walking towards.")],
        home: [otto("We planted it. It’s the size of a thumb."), dan("A thumb, and some shade that hasn’t been told yet."), storyella],
        log: "The big tree at the top of the meadow was put in by somebody who never sat under it. It says so on the bench. The bench was put in much later, by somebody who did. Under the seat, where you only find it if you drop something, there’s an acorn in a twist of paper, for whoever drops something next. There always is. Nobody has seen who does it.",
        prize: { icon: "🌳", name: "An acorn, a bit taller already" },
      },
    ],
    road: [
      [mike("How long’s it been?"), dan("Same as before, with some more on the end.")],
      [roger("Growth since yesterday: none that I can measure."), dan("It heard you.")],
      [bob("I watched it all day."), dan("Did it do anything?"), bob("It was watching me.")],
      [dan("A snail and a deadline."), roger("What do they make?"), dan("A snail.")],
      [otto("Ought we to help it along?"), dan("We could hum."), otto("(hums, with authority)")],
      [botty("I HAVE TOLD THE SEED ITS TARGETS."), dan("What did it say?"), botty("NOTHING. IT IS A STRONG NEGOTIATOR.")],
      [mike("I nearly dug it up to check."), dan("That’s why there’s a second one, under your chair.")],
      [lord("When is it due?"), dan("Due where?")],
    ],
  },
  {
    crew: "storyella",
    who: "Storyella",
    place: "Where the light goes",
    strength: "enjoying something without earning it first",
    colours: ["#ffd98a", "#ff9fb2", "#b9f2ff"],
    stories: [
      {
        title: "The warm patch on the floor",
        out: [storyella, roger("Translation: there is a patch of light on the floor, and it is going somewhere."), bob("I’m already in it.")],
        home: [bob("It went up the wall and out."), storyella, roger("Translation: same time tomorrow.")],
        log: "The patch of light crosses the ship once a day. It comes in at the galley, goes along the corridor, climbs the cabin wall and leaves by the ceiling. It has never lit anything useful on the way. For a long time it was down in the log as a fault.",
        prize: { icon: "☀️", name: "A patch of light with a cat-shaped bit missing" },
      },
      {
        title: "The island of second helpings",
        out: [storyella, roger("Translation: there is an island where everything is a little more than you need."), lord("Is that allowed?")],
        home: [lord("I had two puddings."), roger("And the consequences?"), lord("I was offered a third."), storyella],
        log: "The island was charted by a crew looking for water. They found the water in ten minutes, and stayed nine days. The official report gives the reason as repairs. In the margin somebody has drawn a row of people lying on a beach with their boots off, and labelled it: repairs.",
        prize: { icon: "🍮", name: "The second pudding" },
      },
      {
        title: "The parade with no reason",
        out: [roger("There is a parade passing. I can find no occasion for it."), storyella, roger("Translation: she is aware.")],
        home: [mike("They gave me a drum."), roger("Do you play the drum?"), mike("No. Nobody does, dude, that’s why it sounds like that."), storyella],
        log: "The parade comes by about once a month. People have tried to find out what it’s for. It was a wedding, and then a harvest, and then somebody’s birthday, and each time the person went home and the parade didn’t. It has no front. Anybody can join from the side, and there’s no list.",
        prize: { icon: "🎺", name: "A trumpet from the back of the parade" },
      },
      {
        title: "Behind the moon",
        out: [storyella, bob("She says we can come and see where it goes."), roger("Translating is my job."), bob("Was I right?"), roger("Yes.")],
        home: [roger("The light goes behind the moon, where it lies down."), bob("I showed it how."), storyella],
        log: "Behind the moon there’s a wide, shallow bay where the day’s light washes up. It lies about in heaps, gold and pink, doing nothing at all. Nobody is mending it or saving it for later. In the morning it gets up and goes to work, and every scrap of it, on every cup and windowsill and face, has spent the night on a beach.",
        prize: { icon: "🌅", name: "A bottle of light that’s off duty" },
      },
    ],
    road: [
      [storyella, roger("Translation: look up."), mike("Oh, dude.")],
      [storyella, roger("She says the puddle is the right depth."), lord("For what?"), roger("She did not think that needed saying.")],
      [bob("Why are we stopping?"), storyella, roger("Translation: that.")],
      [roger("This detour serves no purpose."), storyella, roger("She says thank you.")],
      [storyella, mike("Now she’s doing it with loops."), roger("It is the same remark, with loops.")],
      [otto("What have we achieved today?"), storyella, roger("Translation: the good sort of nothing.")],
      [lord("What is Dan dancing to?"), storyella, lord("Ah. (taps one foot)")],
      [storyella, roger("She would like another go on the hill."), bob("Me too."), roger("It is not a ride."), bob("It is if you lie down.")],
    ],
  },
  {
    crew: "botty",
    who: "Botty",
    place: "The queue for the help desk",
    strength: "asking for help",
    colours: ["#5fe08a", "#5ce1e6", "#ffd166"],
    stories: [
      {
        title: "Ticket number one",
        out: [botty("I DO NOT NEED HELP. I AM GOING TO THE HELP DESK TO SEE IF IT NEEDS HELP."), mike("Which way is it?"), botty("I DO NOT KNOW, AND I AM NOT ASKING.")],
        home: [botty("I ASKED."), roger("What did you ask?"), botty("WHERE THE QUEUE STARTED. IT STARTED BEHIND ME.")],
        log: "The help desk was put up at the edge of the market on the day the market opened, with one lamp and one chair. For the first week nobody came. Everybody who went by took it to be for somebody else. On the eighth day a man stopped to ask whether it was open, and is recorded as the first person in the queue.",
        prize: { icon: "🎫", name: "Ticket number one" },
      },
      {
        title: "The form",
        out: [botty("THE FORM ASKS WHAT THE PROBLEM IS. I HAVE WRITTEN “THE FORM”."), lord("I know that form. One begins at question nine.")],
        home: [lord("We completed it together. I took the odd numbers."), botty("THE DESK READ IT AND SAID, “OH, THAT. EVERYBODY HAS THAT.”"), lord("I have never been so pleased to be ordinary.")],
        log: "There was once a form for every kind of trouble, kept in nine hundred drawers. People took so long to find the right one that the clerk began handing out a blank sheet. It says at the top: tell me, in any order. The drawers went to the tavern, and that’s why there are so many places to look for a spoon.",
        prize: { icon: "📝", name: "A form with nothing on it" },
      },
      {
        title: "The other chair",
        out: [botty("I HAVE REACHED THE FRONT. THERE IS A SIGN: “BACK IN FIVE MINUTES”."), bob("There’s a chair on that side as well."), botty("I SEE. A TRAP.")],
        home: [roger("While the clerk was out, Botty was asked nineteen questions."), botty("I KNEW FOUR. I SAID “I DO NOT KNOW” FIFTEEN TIMES. NOTHING CAUGHT FIRE.")],
        log: "Nobody has ever been hired to run the desk. Whoever gets to the front, has their answer and can spare a minute goes and sits on the other side. Some stay for an afternoon. The queue has never shrunk and never got any longer, because the people in it and the people helping are the same people, on different days.",
        prize: { icon: "🪑", name: "The chair on the other side of the desk" },
      },
      {
        title: "The locked box",
        out: [botty("I HAVE ONE QUESTION. I CARRY IT IN A LOCKED BOX."), mike("What’s the box for?"), botty("SO THAT NOBODY CAN SEE I HAVE A QUESTION."), mike("We can see the box, dude.")],
        home: [botty("I OPENED THE BOX AND SAID IT OUT LOUD."), bob("What did they say?"), botty("“PULL UP A CHAIR.” I WAS ON A CHAIR. THEY FOUND ANOTHER CHAIR.")],
        log: "Under the help desk is a shelf of small locked boxes, left by people who didn’t need to carry them home again. Some are iron, and some are beautiful, and one has been shut so long that the lock has grown over. The clerks dust them, and sometimes let a new arrival lift one. They’re all empty. They’re all surprisingly heavy.",
        prize: { icon: "📦", name: "The box, open" },
      },
    ],
    road: [
      [botty("WE ARE NOT LOST. THE MAP IS LOST."), mike("You could ask that guy."), botty("WHICH GUY. I AM NOT LOOKING AT HIM.")],
      [roger("You are holding the ticket upside down."), botty("NUMBER SIX IS SOONER THAN NUMBER NINE.")],
      [botty("I CAN CARRY THIS ALONE."), mike("It’s a sofa."), botty("I CAN CARRY ONE END ALONE.")],
      [bob("Are you stuck?"), botty("I AM NOT STUCK. I AM PARKED.")],
      [botty("I SEARCHED MY MEMORY FOR THE ANSWER AND FOUND A RECIPE."), robert("What for?"), botty("ALSO UNKNOWN.")],
      [lord("Might I trouble you for a hand?"), botty("EXPLAIN HOW YOU DID THAT."), lord("Did what?"), botty("SAID IT, AND THEN STOOD THERE.")],
      [roger("Position in the queue: unchanged."), botty("CORRECT. BUT WE NOW KNOW EVERYBODY’S NAME.")],
      [botty("I REQUIRE ASSISTANCE."), mike("Sure. What with?"), botty("I HAD NOT EXPECTED TO GET THIS FAR.")],
    ],
  },
  {
    crew: "death",
    who: "Death",
    place: "Out for milk",
    strength: "being there for somebody",
    colours: ["#b6a4ff", "#ffc56a", "#8fd6c4"],
    stories: [
      {
        title: "The shop on the corner",
        out: [death("We’re out of milk. I’m walking to the shop."), bob("Which corner is it on?"), death("It’s a very gentle corner. It takes a while to come round.")],
        home: [death("I was an hour and ten minutes. He was telling me about his knee."), bob("Did you get the milk?"), death("(goes back for the milk)")],
        log: "The shop sells milk, string, birthday candles and one kind of biscuit. By the till there’s a stool. Nobody remembers it arriving. One week it went away to be mended, and the takings halved, although not one person had ever said they came in for the stool.",
        prize: { icon: "🥛", name: "A pint of milk, eventually" },
      },
      {
        title: "The long way back",
        out: [mike("The short way’s quicker."), death("It is. I’ve never met anybody on it.")],
        home: [roger("You were out for two hours. The milk is warm."), death("She’d lost her dog. We found her dog."), bob("What was the dog like?"), death("Very pleased with itself.")],
        log: "Two roads come back from the shop. The short one has a handrail and good lighting. The long one goes past everybody’s gate. You can tell the age of a gate by its top bar. On the oldest it’s worn into two dips, one from each side, where people have leaned on it to talk.",
        prize: { icon: "🐕", name: "A wave from the dog at number nine" },
      },
      {
        title: "What the tutorial left out",
        out: [death("There’s a tutorial on how to listen. It’s four hours long."), mike("Any good?"), death("He never stops talking.")],
        home: [death("I turned it off, and asked at number six how they were."), roger("And how are they?"), death("I don’t know yet. I’ve only come back for the good biscuits.")],
        log: "Halfway along the road there’s a wall that’s exactly the right height. It wasn’t built for sitting on. It was built to keep in a goat. The goat’s long gone and the wall’s been mended five times, always to the same height, and always by somebody who said they were just passing.",
        prize: { icon: "🍪", name: "The good biscuits" },
      },
      {
        title: "Everybody’s kettle",
        out: [death("I’ve been asked in for tea. By the whole road."), bob("How many is that?"), death("Twenty-six. I’ve brought my own cup, so as not to be a bother.")],
        home: [bob("You’ve got jam on your apron."), death("That was number four. Number eleven has a piano."), roger("Cups of tea: twenty-six. Times he looked at the clock: none. I was the clock.")],
        log: "Every door on the long road has a light over it. Nobody ever agreed on it, but they’re all left on until the last person’s in. From the top of the hill you can see the whole row. If one goes out, somebody walks over and knocks. It’s nearly always the bulb. They take a bulb with them, and they go and knock.",
        prize: { icon: "🫖", name: "A teapot that does twenty-six" },
      },
    ],
    road: [
      [death("I’ve written “milk” on my hand."), bob("It says “mink”."), death("(looks at his hand for some time)")],
      [mike("You’ve stopped."), death("He’s telling me about his roses. You can’t walk during roses.")],
      [roger("You have passed the shop."), death("I know. She was going this way.")],
      [death("I put my phone in the bread bin."), roger("It is ringing."), death("That’s all right. The bread’s not busy.")],
      [bob("What did they say?"), death("They said it was nothing. So I had another biscuit, and then it was something.")],
      [death("There’s a tutorial on sharing an umbrella."), mike("Do you need one?"), death("One of us got wet. So we’ve finished the course.")],
      [death("She told me the same story yesterday."), bob("Was it the same?"), death("There was more dog in it.")],
      [roger("Errands completed: none. Biscuits accepted: four."), death("It’s been a full day.")],
    ],
    after: [
      {
        title: "The wrong milk",
        out: [death("I got the wrong milk."), bob("It’s all milk."), death("That’s what he said. Then we talked about cows for a bit.")],
        home: [roger("Length of errand: ninety minutes. Errand: one bottle."), death("And a marrow. Somebody had a spare marrow.")],
        log: "In summer the long road puts its spare vegetables out on the walls, with a note that says HELP YOURSELF. By August the notes get shorter. By September they just say PLEASE.",
      },
      {
        title: "The borrowed ladder",
        out: [death("I’m taking a ladder back."), mike("Whose is it?"), death("Nobody’s sure. I thought I’d ask at every door.")],
        home: [death("It belongs to number twenty. They say keep it, and stay for soup."), bob("What was the soup?"), death("Marrow.")],
        log: "The ladder has been round the road so often that it has its own visitors’ book, tied to the third rung. Most entries begin with a gutter. Then they go on for another page or so, about something else.",
      },
      {
        title: "Number nine",
        out: [death("Number nine doesn’t say much."), mike("So what do you do?"), death("I don’t say much either. We’re getting very good at it.")],
        home: [bob("How was number nine?"), death("We watched the bird table."), roger("For how long?"), death("Until the birds were finished.")],
        log: "There’s a second chair in the window at number nine, and it has a better view than the first. Nobody tells you that. You’re just steered into it, on about your third visit, by somebody pretending to look for their glasses.",
      },
      {
        title: "Somebody’s birthday",
        out: [death("It’s somebody’s birthday on the road."), bob("Whose?"), death("I’m going to knock, and see who’s got a hat on.")],
        home: [death("It was the man in the shop."), roger("What did you take him?"), death("Milk. He had to sit down.")],
        log: "The birthday candles in the shop aren’t for sale. They’re lent. It’s one box, and by now each candle has been lit for nearly everybody on the road, so they’re rather short, and they all burn at slightly different heights.",
      },
    ],
  },
]
