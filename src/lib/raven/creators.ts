/**
 * The Raven · the creator shelves.
 *
 * One shelf for each channel in the design book, as bobdub asked on
 * 24 December 2026. Rules:
 * - Free to open from the first visit. No task comes first, and watching earns
 *   nothing and is never recorded.
 * - `url` stays empty until bobdub or the creator gives the address. The world
 *   guide: “Do not publish guessed links.” An empty one shows as “link to come”.
 * - Everything plays from the creator's own upload, with their name on it.
 *   Nothing is copied into this app.
 * - Death is central to the show, so his videos belong here. The conspiracy and
 *   horror series stay off (bobdub, 25 December 2026).
 *
 * To add a video, add its title and id to a programme, oldest first.
 */
import { DWMW_CHANNEL, episodesPlayerUrl, type Episode } from "./screenings"

export interface Programme {
  id: string
  title: string
  /** Only when it isn't on the shelf's own channel. */
  on?: { name: string; url: string }
  videos: readonly Episode[]
}

export interface Shelf {
  id: string
  /** The channel's name, spelled the creator's way. */
  name: string
  /** What is on it, and who to thank. */
  about: string
  /** The channel page, or "" until its creator confirms it. */
  url: string
  /** The colour of its spine on the 3D shelf. */
  colour: string
  /** A plain sign for its spine, as one line drawn in a 24 by 24 square. Not the creator’s logo. */
  sign: string
  programmes: readonly Programme[]
}

const v = (videoId: string, title: string): Episode => ({ videoId, title })

export const CREATOR_SHELVES: readonly Shelf[] = [
  {
    id: "dwmw",
    name: "Dude, Where’s My Wallet?",
    about: "The show this ship sailed out of. Mike, Otto, bobdub, Mason and the crew, and a wallet that is still missing.",
    url: DWMW_CHANNEL.url,
    colour: "#c8702c",
    sign: "M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11v3M20 11h-5a2.5 2.5 0 0 0 0 5h5",
    programmes: [
      { id: "show", title: "The show and Mythtropica", videos: DWMW_CHANNEL.episodes },
      {
        id: "deaths-throne",
        title: "Death’s Throne",
        on: { name: "Sloppy Jo Videos", url: "https://www.youtube.com/@SloppyJoVideos" },
        videos: [
          v("H2xzd1q0LAI", "Death’s Throne 1: The River of Souls"),
          v("Keq42EJT9pw", "Death’s Throne 2: The Weariness"),
          v("Z8I53tC861I", "Death’s Throne 3: Useful Is Not Alive"),
          v("MIYPcQt51yk", "Death’s Throne 4: Call Me John"),
          v("lKXOPXhL9Ow", "Death’s Throne 5: The Wedding"),
          v("q9uQd1tSZDA", "Death’s Wedding, the song"),
          v("fDqEt99kYdY", "Death and his Boy 2"),
        ],
      },
      {
        id: "roleplay",
        title: "Roleplay Adventures",
        videos: [v("e2mbnB69AJU", "The Pumpkin Riddle"), v("84z_nOOvQGw", "The Haunted House"), v("m62dKCWdi1M", "The Volcanic Mysteries"), v("ln_d8zVZPHw", "The Mysterious Game Board")],
      },
      { id: "more", title: "More from the channel", videos: [v("j68d83fQ1rE", "MTCG: Choose Your Quest"), v("kHmBpECjT7U", "The Memory Garden, Episode 1")] },
    ],
  },
  {
    id: "underground",
    name: "DWMW Underground",
    about: "Roleplay adventures, gaming journeys and community quests. This is where Pirate Bay is.",
    url: "https://www.youtube.com/@UndergroundDWMW",
    colour: "#6a4a9c",
    sign: "M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10M15 19.5v-6l3-1.5v6",
    programmes: [
      { id: "pirate-bay", title: "Roleplay Adventures: Pirate Bay", videos: [v("w0ZcdnfSqLM", "The Maze"), v("zhZu4j4aH_c", "Dungeon Island")] },
      {
        id: "underground-show",
        title: "Underground stories and songs",
        videos: [v("vSHjv9Zqhpk", "The Black Cat Song"), v("gejqoT0EyP8", "The Lost Cat"), v("QOBczypG9vE", "The Dragonmaster’s Halloween Sale"), v("w3rBwlS44y8", "The Tube View Dilemma"), v("JqqnlB-OdNI", "The Tobacconist")],
      },
      {
        id: "gathering",
        title: "The Quantum Gathering",
        videos: [v("r6B3qT7fFiQ", "The Black Cat"), v("kxCmKS-1bgc", "Technical Glitch"), v("Yv4nAWFRD2s", "Super Intelligence with AI")],
      },
    ],
  },
  {
    id: "sloppy-jo",
    name: "Sloppy Jo Videos",
    about: "Songs and short films from the MTCG community. One of them has a cat and a bee in it.",
    url: "https://www.youtube.com/@SloppyJoVideos",
    colour: "#b23b4a",
    sign: "M9 19a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0zM20 17a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0zM9 19V6l11-2v13M9 10l11-2",
    programmes: [
      {
        id: "songs",
        title: "Songs and short films",
        videos: [
          v("lHJ27QNw7eU", "Lovely Fame"),
          v("LMFSovTHe5k", "The Fifth Way"),
          v("0czdhRX_Huk", "Pull Me Down"),
          v("fAmVoXDjS4Q", "Reality Rewrite"),
          v("kpog-GBjWw8", "Bob the Cat and the Silly Lil Bee"),
          v("Zn6m87HfG0k", "Customer Service Chatbot"),
          v("Vc_FtwDurdQ", "Remembering Tomorrow"),
          v("E-rRvQt5JxI", "A Simple Flask, by MindsGaming"),
          v("8RN6H9e0ZUY", "Each Other"),
          v("TF-NTSgXHU4", "Taking Up Picadilly"),
          v("5QXRF3MhHbE", "The Shadow, by the MTCG community"),
        ],
      },
    ],
  },
  {
    id: "mescaline",
    name: "Mescaline City Blues",
    about: "Poetry, music and dream imagery from SatoriD’s world, where Dan comes from.",
    url: "https://www.youtube.com/@MescalineCityBlues-x8w",
    colour: "#2f7a78",
    sign: "M12 13v8M10 11a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7.5 15.5a6.5 6.5 0 0 1 0-9M16.5 15.5a6.5 6.5 0 0 0 0-9M4.5 18.5a10.5 10.5 0 0 1 0-15M19.5 18.5a10.5 10.5 0 0 0 0-15",
    programmes: [
      {
        id: "mescaline-songs",
        title: "Songs",
        videos: [
          v("z6UVFHq98Yo", "The Journey to Mescaline City"),
          v("l-_GIBjuTlo", "We Are The Dreamweavers"),
          v("CzY6Ul2CukE", "In Death, the Sun Remembers Us"),
          v("rv-4YwHeu3M", "In miquiztli in yoliliztli"),
          v("eZouC-oeaxA", "The Starmaker Dreams"),
          v("4faYq5qId-s", "A Dahilia Made of Dew"),
          v("yJR-eJ1HV9A", "Back From The Dead"),
          v("HSEcAyMD-Fk", "In Death, There Is Sol"),
          v("rpTeTiEb760", "Xoloitzcuintli de Mictlan"),
          v("TybMaREXUOU", "Mictecacihuatl"),
          v("np2M1IwWuWk", "Throated Hummingbird"),
          v("ou42W2FAAws", "Desert Rose"),
          v("PwhFr5w_OWs", "Dream MemeTeam is Here"),
          v("Jeb625bjSxo", "Radio Bob-Dub (The Glitch)"),
          v("eYoQJhNzCFY", "Voyagers of the Light"),
          v("OXARYCBnOaU", "Darkstar Danza"),
        ],
      },
      {
        id: "w8w",
        title: "The W8W Spontaneous Sessions",
        videos: [
          v("AgaRRrx5EKo", "Hidden Lands"),
          v("fm6svcyF2bc", "Arcane"),
          v("52Sz67MosNI", "Beyond"),
          v("Y-8JyTg5oZg", "Trails"),
          v("troZ_nQKtes", "Lost Routes"),
          v("Am0_aq1GMik", "Forgotten Isle"),
          v("mRSVH5i1jf4", "Cartographer"),
        ],
      },
      { id: "mescaline-mixtapes", title: "Mixtapes", videos: [v("K8rM5LgOpf4", "Mixtape 000"), v("d65fVx3xb9I", "Mixtape 001"), v("OEGrpz5JeSI", "Mixtape 002"), v("yXSP39MFXso", "Mixtape 003")] },
      {
        id: "silly-honey-bee",
        title: "Silly Honey Bee",
        on: { name: "SatoriD", url: "https://www.youtube.com/@SatoriD" },
        videos: [v("VOIcNKlTSCw", "Silly Honey Bee Mixtape 000"), v("vEj55KDdR4I", "Silly Honey Bee Mixtape 001"), v("yOU7EwDHm6s", "Silly Honey Bee Mixtape 002")],
      },
      {
        id: "broadcasts",
        title: "Acid Floor Broadcasts",
        on: { name: "bobdub", url: "https://www.youtube.com/@bobdub" },
        videos: [v("VHwPbMQjIzM", "Signal"), v("XZeVXH6Zn9M", "The Everywhen")],
      },
    ],
  },
  {
    id: "weirdness",
    name: "The Wonderful World Of Weirdness",
    about: "The strange and the curious: long talks, and spooky stories if you like them. bobdub has a show here.",
    url: "https://www.youtube.com/@TheWonderfulWorldOfWeirdness",
    colour: "#4a6a2f",
    sign: "M12 12a1.5 1.5 0 0 1 3 0a3.5 3.5 0 0 1-7 0a5.5 5.5 0 0 1 11 0a7.5 7.5 0 0 1-15 0a9 9 0 0 1 9-9",
    programmes: [
      {
        id: "duality",
        title: "Duality with bobdub",
        videos: [
          v("sg-rL7JpH7k", "Duality, Episode One"),
          v("yoThLHyDDKc", "Duality, Episode Two"),
          v("cwqs91Aqlc4", "Duality, Episode Three"),
          v("g_yg1kmmxG8", "Duality, Episode Four"),
          v("xPfq8cLEZHU", "Duality, Episode Five"),
          v("SBhJla5yDKY", "Duality, Episode Six"),
          v("S0h0M9BQT68", "Duality, Episode Seven"),
          v("xvC853-Z9qY", "Duality, Episode Eight"),
          v("19jHuJwLFeM", "Duality, Episode Nine"),
          v("73KbAuP_1QE", "Duality, Episode Ten"),
        ],
      },
      { id: "gathering-dinner", title: "The Quantum Gathering", videos: [v("xvkgB5bTZeA", "Christmas Dinner Special")] },
      {
        id: "campfire",
        title: "Campfire Stories (these are ghost stories)",
        videos: [v("pQ_laHwsVYQ", "Campfire Stories 1"), v("ZAWSYH2PSWQ", "Campfire Stories 2"), v("pFPXLjVvEGg", "Campfire Stories 3"), v("JwT4W5OqlzM", "Campfire Stories 4"), v("i7LKqqYC-3k", "Campfire Stories 5")],
      },
    ],
  },
  {
    id: "navakavada",
    name: "Navakavada",
    about: "Quieter company: Buddhist talks, conversations with interesting people, and a love of literature.",
    url: "https://www.youtube.com/@Navakada",
    colour: "#8a6a2a",
    sign: "M19.5 14.5A8.5 8.5 0 1 1 9.5 4.5a7 7 0 0 0 10 10z",
    programmes: [
      {
        id: "navakavada-talks",
        title: "Talks",
        videos: [
          v("Onjh1Xoo2LI", "Exploring Journaling, Meditation, and Mindfulness"),
          v("QYVcrZh5nJo", "The Buddha’s Journey"),
          v("bJyzDCM7ch0", "Kamma"),
          v("k-IXDWv71Jc", "Communion in Communication"),
          v("UIJPC2TOElU", "Otto and Pannobhassa talk to SatoriD about sentience and AI"),
        ],
      },
      {
        id: "navakavada-otto",
        title: "From Otto",
        videos: [v("hsCqjq2kc-I", "Steering the Ship"), v("-gODmS02sh0", "Driving"), v("XLcZOp_c_sA", "Communication"), v("28j2m6vy9Dw", "To Step Back From Time")],
      },
      {
        id: "navakavada-gathering",
        title: "The Quantum Gathering",
        videos: [
          v("8hIaEsIwK8M", "28 August 2026"),
          v("q3rDHErQ5d8", "The Quantum Gathering 2"),
          v("upkiB7YpPXM", "Episode 3"),
          v("sZVjuWP0cxE", "Episode 4"),
          v("_QkteLd0Wi8", "Episode 5"),
          v("evpJbDU0hBY", "Episode 6"),
          v("ot0IbxN8y94", "Understanding Open Source with Medworthy"),
          v("jAmn_5FGx9U", "Turning Lord Dunsany’s The Assignation into a Song"),
          v("9JUGQex9W8I", "Are We the Last Three People on Minds.com?"),
        ],
      },
      { id: "falling-faster", title: "Falling Faster", videos: [v("WxqX3FPRFHQ", "Falling Faster, Episode 1"), v("Eh-mz6T7ygI", "Falling Faster, Episode 2")] },
    ],
  },
]

/** Every programme that can be played, with the shelf it came off. */
export const PROGRAMMES: ReadonlyArray<{ shelf: Shelf; programme: Programme }> = CREATOR_SHELVES.flatMap((shelf) => shelf.programmes.map((programme) => ({ shelf, programme })))

/** Who uploaded a programme, for the credit line. */
export const uploader = (shelf: Shelf, p: Programme) => p.on ?? { name: shelf.name, url: shelf.url }

/** Plays a programme from one of its videos to the end. */
export const programmeUrl = (p: Programme, from = 0, autoplay = false): string => episodesPlayerUrl({ name: p.title, url: "", episodes: p.videos.slice(from) }, autoplay)
