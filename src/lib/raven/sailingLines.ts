/**
 * The Raven · words for sailings.ts: the harder versions of each voyage.
 *
 * Each story goes further into the same place: what is found there, the page
 * of the ship's log that explains it, and the prize that comes home. The
 * backstory belongs to places and things. No crew member is given a past, and
 * nobody hints at the wallet (docs/dwmw-canon.md). All of it is Proposed,
 * for bobdub to approve.
 *
 * The crew stay in their own scenes. Plain encouragement is the app's own
 * voice, in `heartening` in sailings.ts, and only says what really happened.
 */
import type { Line } from "./crew"

export interface SailingStory {
  title: string
  /** Before setting out. */
  out: readonly Line[]
  /** When she comes home. */
  home: readonly Line[]
  /** The backstory: a page from the ship's log. */
  log: string
  prize: { icon: string; name: string }
}

const l = (speaker: string, text: string): Line => ({ speaker, text })
const otto = (t: string) => l("Captain Otto", t)
const mike = (t: string) => l("Mike", t)
const bob = (t: string) => l("Bob", t)
const roger = (t: string) => l("Roger", t)
const robert = (t: string) => l("Robert", t)
const lord = (t: string) => l("Lord Edworthy", t)
const dan = (t: string) => l("Dan", t)
const botty = (t: string) => l("Botty", t)
const death = (t: string) => l("Death", t)
const storyella = l("Storyella", "oooooooooo")

export type VoyageId = "tavern" | "flower" | "pirate-bay" | "five-pools" | "trading" | "dead-internet" | "mythtropica"

/** The second, third and fourth time to each place. */
export const STORIES: Readonly<Record<VoyageId, readonly [SailingStory, SailingStory, SailingStory]>> = {
  tavern: [
    {
      title: "The fourth board",
      out: [mike("Fourth board from the hearth. The third one was a warm-up."), lord("Then the evidence must be gathered afresh. I have mislaid the evidence.")],
      home: [mike("(lifts the fourth board) It’s another floor."), bob("Is anyone on it?"), roger("Contents: one teaspoon. Robert has been informed.")],
      log: "The tavern has been built on top of itself more than once. Each time the floor wore through, somebody laid another over it and kept serving. There are nine floors down there. You can tell the good years by the dents from dancing.",
      prize: { icon: "🪵", name: "A floorboard worn smooth by dancing" },
    },
    {
      title: "The cellar that sings",
      out: [storyella, roger("Translation: something under the floor knows this one."), lord("I shall require a longer list.")],
      home: [otto("It was the barrels. The empty ones hold on to the last note anybody played near them."), mike("So who played it?"), roger("You did. You dropped a tray.")],
      log: "The tavern burned down once, all the way to the hearth. The next night, with no roof and no walls, somebody rolled a barrel up to the fire and opened as usual. People brought their own chairs. Some of those chairs are still in use, which is why no two of them match.",
      prize: { icon: "🎶", name: "A barrel that kept the tune" },
    },
    {
      title: "Why the hearth stays lit",
      out: [robert("The hearth has never been out. I looked back as far as the spell goes, and then a little further, and lost an eyebrow."), lord("Then somebody tends it. I insist on thanking them.")],
      home: [roger("I have been through the log. It was somebody different every night."), mike("And nobody organised it?"), roger("No. Tonight it was you."), otto("Put another one on, then.")],
      log: "The fire has no keeper. It has a habit: whoever is passing puts something on. In lean years it was a chair leg, or a letter. Once it was only somebody sitting close, holding their coat out against the draught. It has been down to one red coal more often than anyone has counted. One coal has always been enough.",
      prize: { icon: "🔥", name: "A coal from the hearth, still lit" },
    },
  ],
  flower: [
    {
      title: "The late seeds",
      out: [dan("Half the seeds slept in. Nobody has told them off."), roger("The porthole is now ninety per cent flower."), bob("Where do I look out?")],
      home: [dan("The late ones came up blue. The early ones hadn’t thought of blue."), bob("I look out through that one now.")],
      log: "A flower in a porthole has no ground to speak of, so it grows towards whatever goes past. These have leaned towards two moons, a comet and a very slow cargo ship. The bends in the stems are the only complete record of The Raven’s route.",
      prize: { icon: "🪻", name: "A blue flower that leans towards you" },
    },
    {
      title: "The garden with the lights off",
      out: [roger("The corridor lights have failed. The garden has not been told."), dan("A root and the dark. They’ve met.")],
      home: [mike("Dude, they glow."), roger("They have always glowed. We had the lights on."), storyella],
      log: "The ship once went forty days without passing a sun. The garden dropped every leaf it had, and the log for day thirty reads: garden, lost. Below the soil it was making the roots it stands on now. The entry was corrected on day forty-one, and again on day forty-two, in larger writing.",
      prize: { icon: "🌺", name: "A flower that glows when the lights go" },
    },
    {
      title: "The garden that moved the wall",
      out: [dan("The garden has outgrown the window. One of them has to change."), roger("It will not be the window.")],
      home: [roger("It was the window."), dan("A wall, and something that kept leaning on it. Between them, a door."), bob("I’ve lain in it. It’s good.")],
      log: "Nobody cut the porthole wider. The stems did it, pressing on the same rim a little every day, and no single day’s pressing was enough to measure. The instruments reported that nothing was happening. They went on reporting it until the morning the rim was a hand’s width further out.",
      prize: { icon: "💐", name: "The whole garden, in one glass" },
    },
  ],
  "pirate-bay": [
    {
      title: "The other side of the door",
      out: [otto("It occurs to me that we never walked round the back."), mike("It’s a cube, dude."), otto("Then there are several backs.")],
      home: [roger("There is a second door behind the first."), bob("Is it the same one?"), mike("This one’s got a handle."), otto("Nobody is to tell the axe.")],
      log: "The island is older than the door. Its sand is made of keys, ground down by the tide, and each of them was cut for a lock somewhere else. Bob’s was only the newest. Walk far enough along the beach and you can still make out the teeth.",
      prize: { icon: "🚪", name: "The door behind the door" },
    },
    {
      title: "The tide of keys",
      out: [otto("The tide brings the keys in twice a day, and twice a day it takes them out again."), robert("I could enchant one to fit."), mike("The last one you enchanted fitted the soup.")],
      home: [roger("Keys tried: four hundred and twelve. Keys that opened the door: none."), bob("This one fits my paw."), otto("Then it was a paw key. Four hundred and eleven failures and a success.")],
      log: "Somebody scratched a line on each key for every lock it had failed to open. The oldest are more line than key. The tide leaves most of them on the bottom, but it always brings those ones back, and they are always on top.",
      prize: { icon: "🔑", name: "A key with forty lines on it" },
    },
    {
      title: "What the door was for",
      out: [roger("The door is open. It appears to have been open for some time."), mike("We hit that with an axe."), otto("With great conviction.")],
      home: [mike("It opens towards you. You’ve got to stop shoving and step back."), bob("There’s a chair in there, and the sea’s in the window."), lord("And the occupant?"), bob("I’d only just sat down.")],
      log: "Inside is one small room with a chair facing the water. The walls are covered in the same lines as the keys, thousands of them, and under the last one somebody has carved two words: still here. The door was never locked. In all those years it had only been pushed.",
      prize: { icon: "🏝️", name: "The door on the island, open, in miniature" },
    },
  ],
  "five-pools": [
    {
      title: "The sixth reflection",
      out: [dan("Five pools, and you make six. The jellyfish has been counting."), bob("I looked in and I was asleep. I wasn’t asleep.")],
      home: [bob("The one in the middle blinked first."), roger("Elapsed time: some. Words spoken: none. The minutes are the shortest I have taken.")],
      log: "The pools are not deep. They look it because each one holds whatever was above it on the last still night, and won’t let go until somebody brings another. That’s why the stars in them are out of date.",
      prize: { icon: "🌌", name: "A cup of last week’s stars" },
    },
    {
      title: "Where the jellyfish goes",
      out: [roger("The jellyfish is the only light down there. It goes out if it is rushed."), mike("Same.")],
      home: [dan("The light came up when nobody was reaching for it."), mike("I was reaching a bit."), bob("It went round you.")],
      log: "The jellyfish keeps the pools. Each evening it crosses all five and takes out the day: ripples, dropped coins, anything that was shouted. Some days leave more than it can carry. Then it clears one pool, properly, and lets the other four wait. In the morning there is always somewhere clear to look.",
      prize: { icon: "🪼", name: "A lantern of jellyfish light" },
    },
    {
      title: "The five shards",
      out: [otto("Five shards, one at the bottom of each pool. Nobody dives. The water hands them up, or it doesn’t."), lord("I have brought a net."), otto("Put down the net.")],
      home: [robert("They’ve joined up. I didn’t touch them. I’d like that written down."), roger("It is written down. Nobody believes it."), dan("Five broken pieces, and somebody who sat with them.")],
      log: "The shards are all from one dragon scale. It broke the night the pools were made, and each pool has turned its own piece over in the dark ever since, taking off the sharp edges. When they came back together the joins still showed. They are the part that catches the light.",
      prize: { icon: "🐉", name: "The mended dragon scale" },
    },
  ],
  trading: [
    {
      title: "The market of small things",
      out: [botty("THE MARKET HAS REOPENED. IN STOCK: ONE SPOON, ONE HAT, ONE EMPTY DRAWER."), mike("How much is the drawer?"), botty("ONE SPOON. THE SPOON GOES IN THE DRAWER. I SEE THE PROBLEM.")],
      home: [bob("I swapped my leaf for a stone, and the stone for a leaf."), roger("That is the same leaf."), bob("It’s been places, though.")],
      log: "The candlestick trees grow from whatever is left behind. Drop a button and it comes up red. Hand it to somebody and it comes up green. The oldest tree in the market is green all the way to the top, and nobody can remember what it used to be.",
      prize: { icon: "🌲", name: "A green candlestick, still growing" },
    },
    {
      title: "The red wood",
      out: [botty("EVERY TREE IS RED. I AM CALM. THIS IS MY CALM VOLUME."), mike("Sit down, dude."), botty("I HAVE NO CHAIR. THE CHAIR IS ALSO RED.")],
      home: [botty("I SAT DOWN. THE TREES CARRIED ON WITHOUT ME. THIS IS NOT IN THE MANUAL."), mike("Still trees, though.")],
      log: "Every tree in the wood has been red at one time or another. It shows when one is cut: a thin green ring, a wide red one, then green again, all the way in. The market has never closed for it. The tables go out in the morning, somebody sweeps, and the red years are the ones that made the trunks thick.",
      prize: { icon: "🍃", name: "A slice of tree, with every ring" },
    },
    {
      title: "The shop that sells nothing",
      out: [lord("There is a shop with an empty window and a queue round the corner. We should advertise."), botty("IT STOCKS NOTHING. IT SELLS OUT DAILY.")],
      home: [bob("I went in with a box and came out without one. They gave me a receipt for the room."), botty("I HAVE AUDITED THE SHOP. ASSETS: ZERO. I WISH TO APOLOGISE TO ZERO.")],
      log: "It was the first stall in the market, and it sold everything. In time the shelves bowed, and nobody could reach the door, the keeper included. One night the lot was carried out into the street, an armful at a time, under a sign that said: take one. It took until morning. By then the street was bare, the first trees were coming up, and there was somewhere to sit.",
      prize: { icon: "🏮", name: "The empty shop, lit from inside" },
    },
  ],
  "dead-internet": [
    {
      title: "The phone that kept ringing",
      out: [bob("One of them’s been ringing since Tuesday. There’s nobody in."), roger("It is calling itself.")],
      home: [bob("I didn’t answer it."), roger("It has stopped. It left a message. The message says it was nothing important.")],
      log: "There were people here once, and they didn’t leave all together. Each of them put something down for a minute, went to see about a noise in the next room, and found that the next room was better.",
      prize: { icon: "☎️", name: "A phone that only rings for tea" },
    },
    {
      title: "Nine thousand replies",
      out: [death("I read the comments once. I was there until the milk turned."), mike("What did they say?"), death("That I was wrong about the milk.")],
      home: [roger("Nine thousand replies arrived. I have answered all of them with the word “no”."), bob("Was that rude?"), roger("It was brief.")],
      log: "The screens know one trick. They go quiet as you stand up to leave, and then one lights with your name on it. Go back and look, and it never is your name. Everybody who got out did it the same way: they saw the light, they wanted to turn round, and they took the next step anyway.",
      prize: { icon: "🪟", name: "A screen that only shows the window" },
    },
    {
      title: "The room at the back",
      out: [bob("There’s a light at the very back, and it isn’t a screen."), death("I never got that far in. I had a tutorial to finish.")],
      home: [bob("It was a kitchen."), death("Two cups. No instructions."), roger("No signal, either. I have listed that as a feature.")],
      log: "The kitchen was here first. It has one lamp, one table and no clock. The screens went up around it, a few at a time, until nobody could see it was there. It was never locked, and it never went anywhere. The people who found their way out found it by the smell of toast.",
      prize: { icon: "🪔", name: "The lamp from the kitchen" },
    },
  ],
  mythtropica: [
    {
      title: "The other half of the bridge",
      out: [bob("I’m going to do the other half. I had a lie-down in the first half."), robert("I shall follow at a distance that’s safe for both of us.")],
      home: [bob("The clouds watched me the whole way. They’ve got eyes."), robert("What did you do?"), bob("I blinked slowly. They blinked back.")],
      log: "The bridges at Mythtropica are glass, and the lava lights them from underneath. Bob’s half has pawprints on it, and two round patches where she lay down. The glass is a little clearer there. You can see all the way to the bottom, and it’s rather pretty.",
      prize: { icon: "🐾", name: "A pawprint in warm glass" },
    },
    {
      title: "The slope of bad ideas",
      out: [robert("It throws out the ones that don’t work. They land all round the bottom."), mike("That’s a lot of ideas."), robert("Some of those are mine.")],
      home: [robert("I found a hat with a door in it. I’d thrown that away."), bob("I went in."), otto("Then it was a good hat.")],
      log: "The slopes are made of things that failed: boats that fold, ladders with one side, a hundred unfinished moons. They break down slowly into very good soil. Nothing grows at the summit, where the ideas are new. Everything that ever took root here did it further down, in what didn’t work the first time.",
      prize: { icon: "⛵", name: "A boat that folds, and floats anyway" },
    },
    {
      title: "The quiet eruption",
      out: [roger("The volcano is about to go off. Expected noise: none."), lord("Ought we to be alarmed?"), roger("I would settle for interested.")],
      home: [robert("It does this every night, and it’s never told anyone."), bob("I saw it. I won’t say."), roger("I have logged it under “other”.")],
      log: "It goes off after everybody has gone down. Out come colours with no names, small islands, and once a staircase. It has never waited for somebody to be looking. In the morning the mountain is a little taller than it was, and that’s the whole of the evidence.",
      prize: { icon: "🎆", name: "A jar of quiet fire" },
    },
  ],
}

/** After the fourth, the chart runs out. These come round in turn, wherever she is going. */
export const UNCHARTED: ReadonlyArray<Omit<SailingStory, "prize">> = [
  {
    title: "Off the edge of the chart",
    out: [otto("The chart stops here. After this it only says “and so on”."), bob("I like and so on.")],
    home: [roger("Position: further than last time."), mike("How much further?"), roger("I have asked for more paper.")],
    log: "Old charts have a blank edge, and the people who drew them weren’t ashamed of it. They ruled a neat line, wrote the date beside it, and left room.",
  },
  {
    title: "The lamp with no name",
    out: [roger("We have passed the end of my records. I am making new ones."), lord("Do make them tidy.")],
    home: [bob("I knew a bit of it. Then I didn’t."), otto("Nor did I. We appear to have come home anyway.")],
    log: "Ships that go past the chart carry a lamp with nothing written on it. A name goes on when they have been out and come back. Most of the lamps have a good many names by now, one written over another, and burn exactly as well.",
  },
  {
    title: "The rattle",
    out: [mike("Something’s rattling. It’s a good rattle, though."), otto("Then bring it.")],
    home: [robert("The orb showed me where we’d be by now. It was wrong. We’re past it."), mike("Rattle’s still good.")],
    log: "The Raven’s hull has a dent for nearly every place she has been, and a patch over nearly every dent. The patches are stronger than the plating. On a long run you can hear them: that’s the sound of them holding.",
  },
  {
    title: "The star on the way back",
    out: [dan("The same road on a different day. That’s two roads."), bob("I’ll take the warm one.")],
    home: [storyella, roger("Translation: she saw you coming from a long way off, and put a light on.")],
    log: "There is a star out here that isn’t on any chart, because it only shows to ships on their way home. Every crew that has seen it has given it a different name. Translated, they all come to about the same thing: oh good, it’s you.",
  },
  {
    title: "The buoy that waits",
    out: [roger("There is a buoy ahead. It is not marking anything."), bob("Maybe it’s having a day off.")],
    home: [mike("I tied a bit of cloth to it. Felt rude not to."), roger("There were forty-one bits of cloth on it already.")],
    log: "Nobody put the buoy there. It came loose from a harbour that closed, and drifted until it reached a place where nothing needed marking, and stayed. Crews steer by it now. It marks the place where other people have also been.",
  },
  {
    title: "Two hours of nothing",
    out: [lord("What is out there?"), roger("Nothing, for two hours."), lord("And after that?"), roger("More of it, but further on.")],
    home: [dan("There was a lot of nothing. It had knots in it, like wood."), bob("I liked the second hour best.")],
    log: "The stretch between the last two charts is called the Plain. Old hands say it is the hardest sailing there is, because nothing goes wrong and nobody is watching. They also say it’s where a crew becomes one, though no crew has ever been able to say which day it happened.",
  },
  {
    title: "The borrowed wind",
    out: [otto("There’s no wind to speak of."), robert("I could lend us some."), otto("Whose is it?"), robert("I’d rather not say.")],
    home: [robert("I’ve put it back."), mike("It’s got glitter in it, dude."), robert("They’ll be pleased.")],
    log: "When a ship is becalmed, the custom is to do the small jobs: mend what’s frayed, coil what’s loose, learn the other verse. It doesn’t bring the wind. It does mean that when the wind comes, there’s a ship under it that’s ready to go.",
  },
  {
    title: "The island that wasn’t ready",
    out: [bob("There’s an island, but it’s only the top."), roger("The rest has not come up yet.")],
    home: [bob("We told it to take its time."), otto("I left a flag. A small one. It can grow into it.")],
    log: "New islands come up a hand’s width at a time, mostly at night, and go under again more often than not. Charts leave them out until they have stayed up through one bad winter. Sailors don’t wait for that. They wave.",
  },
  {
    title: "The second captain",
    out: [otto("Tonight somebody else has the helm."), mike("Who?"), otto("I thought we might see who picks it up.")],
    home: [roger("The helm was held by nine people, a cat and a cushion."), otto("And here we are.")],
    log: "The wheel is worn in two places. One is where a captain’s hands go. The other is lower down, on the left, where for years people have reached out in passing to steady it, and carried on to wherever they were going.",
  },
  {
    title: "The letter in the hull",
    out: [mike("There’s a note behind this panel."), lord("Addressed to whom?"), mike("“Whoever’s fixing this next.”")],
    home: [mike("I read it. It says which screw’s the awkward one."), lord("And did you reply?"), mike("I put mine behind his.")],
    log: "There are notes behind most of the panels. They go back a long way, and none of them is signed. The awkward screw. The pipe that knocks but means no harm. One, behind the galley, only says: this took me four goes.",
  },
  {
    title: "The long echo",
    out: [dan("I sang something out of the hatch last time. It ought to be on its way back."), roger("Expected arrival: when we are nearer.")],
    home: [dan("It came back lower. It’s been somewhere."), storyella, roger("Translation: she knows the rest of it.")],
    log: "Sound doesn’t carry out here, and yet on the longest runs crews have always heard singing. The favourite explanation is that it’s their own, from an earlier trip, coming round again. That would account for why everybody knows the words.",
  },
  {
    title: "A light in the same place",
    out: [robert("The orb’s showing a light, dead ahead."), roger("That is our own stern lamp. We have gone all the way round.")],
    home: [bob("So we’re behind us?"), otto("We are ahead of who we were. It’s the only race worth the canvas.")],
    log: "Sail far enough in a straight line and you come up behind yourself. Those who have done it all say the same: the ship in front looked smaller than they remembered, and more tired, and was going along much better than anybody aboard her thought.",
  },
]
