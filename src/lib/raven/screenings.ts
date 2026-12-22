/**
 * The Raven · the screening wall: DWMW episodes from YouTube.
 *
 * Voluntary viewing only. Watching earns no star, credit or token and nothing
 * about it is recorded: YouTube's player rules forbid rewarding views, and the
 * plan keeps YouTube apart from any funded screening quest.
 *
 * The rest of the game never talks to a server, so the player is not loaded
 * until someone presses play. It uses YouTube's privacy-enhanced address.
 */
import type { Line } from "./crew"

/** One series on a channel: a playlist the channel keeps on YouTube. */
export interface Series {
  name: string
  playlistId: string
}

export interface Channel {
  name: string
  /** The public channel page. */
  url: string
  /** What the screening wall offers, in order. */
  series: readonly Series[]
}

export const DWMW_CHANNEL: Channel = {
  name: "Dude, Where’s My Wallet?",
  url: "https://www.youtube.com/@DudeWheresMyWallet",
  series: [
    { name: "Dude, Where’s My Wallet?", playlistId: "PLMlYa8Kt0Br8" },
    { name: "Mythtropica", playlistId: "PLTiA1tKh5vxI" },
  ],
}

/**
 * The player address for a series. An episode added to the
 * playlist on YouTube appears in the game without a change here.
 */
export function episodesPlayerUrl(series: Series): string {
  return `https://www.youtube-nocookie.com/embed/videoseries?list=${series.playlistId}&playsinline=1&rel=0`
}

export const SCREENING_LINES: Line[] = [
  { speaker: "Mike", text: "Dude, we’re on the wall." },
  { speaker: "Bob", text: "If we watch from the beginning, will we see where you put it?" },
  { speaker: "Roger", text: "I have reviewed the footage. The wallet leaves the frame early and does not return." },
]
