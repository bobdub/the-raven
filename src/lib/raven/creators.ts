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
    url: "",
    colour: "#2f7a78",
    sign: "M12 13v8M10 11a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7.5 15.5a6.5 6.5 0 0 1 0-9M16.5 15.5a6.5 6.5 0 0 0 0-9M4.5 18.5a10.5 10.5 0 0 1 0-15M19.5 18.5a10.5 10.5 0 0 0 0-15",
    programmes: [
      {
        id: "broadcasts",
        title: "Acid Floor Broadcasts",
        on: { name: "bobdub", url: "https://www.youtube.com/@bobdub" },
        videos: [v("VHwPbMQjIzM", "Signal"), v("XZeVXH6Zn9M", "The Everywhen")],
      },
    ],
  },
  { id: "weirdness", name: "Wonderful World of Weirdness", about: "A shelf kept free for the strange and the curious.", url: "", colour: "#4a6a2f", sign: "M12 12a1.5 1.5 0 0 1 3 0a3.5 3.5 0 0 1-7 0a5.5 5.5 0 0 1 11 0a7.5 7.5 0 0 1-15 0a9 9 0 0 1 9-9", programmes: [] },
  { id: "navakavada", name: "Navakavada", about: "A shelf kept free for quieter company.", url: "", colour: "#8a6a2a", sign: "M19.5 14.5A8.5 8.5 0 1 1 9.5 4.5a7 7 0 0 0 10 10z", programmes: [] },
]

/** Every programme that can be played, with the shelf it came off. */
export const PROGRAMMES: ReadonlyArray<{ shelf: Shelf; programme: Programme }> = CREATOR_SHELVES.flatMap((shelf) => shelf.programmes.map((programme) => ({ shelf, programme })))

/** Who uploaded a programme, for the credit line. */
export const uploader = (shelf: Shelf, p: Programme) => p.on ?? { name: shelf.name, url: shelf.url }

/** Plays a programme from one of its videos to the end. */
export const programmeUrl = (p: Programme, from = 0, autoplay = false): string => episodesPlayerUrl({ name: p.title, url: "", episodes: p.videos.slice(from) }, autoplay)
