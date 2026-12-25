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
      home: [mike("(lifts the fourth board) It’s dust."), bob("Is anyone in it?"), roger("Contents: one teaspoon. Robert has been informed.")],
      log: "The boards by the hearth are worn smooth, and dip a little in the middle, where people turn round when they dance. Mike has now lifted four of them. Under the fourth there was a teaspoon and a good deal of dust. He has put them all back, and only one of them squeaks.",
      prize: { icon: "🪵", name: "A floorboard worn smooth by dancing" },
    },
    {
      title: "The cellar that sings",
      out: [storyella, roger("Translation: something under the floor knows this one."), lord("I shall require a longer list.")],
      home: [otto("It was the barrels. The empty ones hold on to the last note anybody played near them."), mike("So who played it?"), roger("You did. You dropped a tray.")],
      log: "An empty barrel goes on humming after the music stops, if you put your ear to it. Everybody in the tavern has tried it now. There was a queue. Lord Edworthy said it was a waltz, Mike said it was a drip, and for quite a while nobody at the bar said anything at all.",
      prize: { icon: "🎶", name: "A barrel that kept the tune" },
    },
    {
      title: "How the hearth stays lit",
      out: [robert("The fire’s low. I could wind it back to this afternoon."), lord("Or one might put on a log."), robert("That’s very advanced.")],
      home: [roger("Everybody who went past it put something on."), mike("And nobody organised it?"), roger("No. Tonight it was you."), otto("Put another one on, then.")],
      log: "Nobody has the job of looking after the fire. Whoever is passing puts something on. Tonight it went down to one red coal, and there was a bit of a hush, and then four people stood up at once. One coal turned out to be enough.",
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
      home: [roger("We have been all the way round. It is the same door."), bob("How do you know?"), mike("That’s my dent."), otto("Nobody is to tell the axe.")],
      log: "There are more keys in the sand than the one Bob found, and none of them fits the door. Walk along the beach a little way and you can feel the teeth of them under your feet. Bob went round twice, and has asked everybody to mind her paws.",
      prize: { icon: "🚪", name: "The door on the island, seen from the back" },
    },
    {
      title: "The tide of keys",
      out: [otto("The tide brings the keys in twice a day, and twice a day it takes them out again."), robert("I could enchant one to fit."), mike("The last one you enchanted fitted the soup.")],
      home: [roger("Keys tried: four hundred and twelve. Keys that opened the door: none."), bob("This one fits my paw."), otto("Then it was a paw key. Four hundred and eleven failures and a success.")],
      log: "Captain Otto scratched a line on each key for every go it had at the door. By evening one of them had forty. The tide took most of the keys back out in the night, and left that one on the sand, so he has put it in his pocket.",
      prize: { icon: "🔑", name: "A key with forty lines on it" },
    },
    {
      title: "An evening by the door",
      out: [roger("The door has still not opened."), mike("We hit that with an axe."), otto("With great conviction.")],
      home: [mike("So we stopped shoving it and sat down."), bob("It’s a good door to lean on."), lord("And did it open?"), bob("I didn’t ask. I was leaning.")],
      log: "What’s behind the door on the island is anybody’s guess, and by sunset everybody had made one. Lord Edworthy says a library. Mike says another door. Bob says the sea. They’ve agreed to leave it shut for tonight, because the step in front of it is wide enough for everybody, and it’s still warm.",
      prize: { icon: "🏝️", name: "The door on the island, in miniature" },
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
      log: "Put side by side, the five shards make one flat piece, about the size of a saucer. The joins still show. They’re the part that catches the light. Nobody has said what it was before, and Robert has been asked not to find out.",
      prize: { icon: "🐉", name: "Five dragon shards, joined up" },
    },
  ],
  trading: [
    {
      title: "The market of small things",
      out: [botty("THE MARKET HAS REOPENED. IN STOCK: ONE SPOON, ONE HAT, ONE EMPTY DRAWER."), mike("How much is the drawer?"), botty("ONE SPOON. THE SPOON GOES IN THE DRAWER. I SEE THE PROBLEM.")],
      home: [bob("I swapped my leaf for a stone, and the stone for a leaf."), roger("That is the same leaf."), bob("It’s been places, though.")],
      log: "Everything on the tables had been somebody else’s yesterday, or would be tomorrow. Bob’s leaf changed hands four times before lunch. Nobody made a profit. Botty has checked, and then checked who was smiling, and has started a second column.",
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
      log: "There’s nothing in the window and nothing on the shelves. What the shop has is a chair, a clear table, and a door with nothing in front of it. People go in with their arms full, and come out swinging them. Botty has asked three times how it makes a profit, and each time somebody has offered him the chair.",
      prize: { icon: "🏮", name: "The empty shop, lit from inside" },
    },
  ],
  "dead-internet": [
    {
      title: "The phone that kept ringing",
      out: [bob("One of them’s been ringing since Tuesday. There’s nobody in."), roger("It is calling itself.")],
      home: [bob("I didn’t answer it."), roger("It has stopped. It left a message. The message says it was nothing important.")],
      log: "It’s only a phone, at the bottom of a heap of photographs. It rang because it rang yesterday. Bob sat beside it until it stopped, and it did stop, and for a moment you could hear how big the place is. Then a dog went by after a ball.",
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
      log: "It has one lamp, one table and no clock. You can’t see it from the front, because of the screens. You get there by walking towards the smell of toast, and by not looking at anything with your name on it. Somebody had left the lamp on. Nobody’s sure who, and nobody turned it off.",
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
      log: "All round the bottom there are hats with doors in them, boats that fold, and half a dozen moons that nobody finished. Robert knew some of them by name. Things are growing in between, small yellow ones mostly, and they seem to like it there. One of the boats has a whole bush in it.",
      prize: { icon: "⛵", name: "A boat that folds, and floats anyway" },
    },
    {
      title: "The quiet eruption",
      out: [roger("The volcano is about to go off. Expected noise: none."), lord("Ought we to be alarmed?"), roger("I would settle for interested.")],
      home: [robert("It didn’t make a sound. I thought I’d gone deaf, and then Bob yawned."), bob("I saw it. I won’t say."), roger("I have logged it under “other”.")],
      log: "First there were colours, and nobody had a name for them, so Bob called one Thursday. Then some small islands went by, and a staircase. Then it stopped. Nobody said a word the whole way down, and at the bottom everybody talked at once.",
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
