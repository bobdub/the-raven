/**
 * The Raven · stories by fans: writing one, wrapping it up and reading it.
 *
 * bobdub said yes to “a way for fans to write a crew adventure and send it to
 * you. You’d choose which ones go in” (25 December 2026), and of the lore:
 * “treat it as an open source project”.
 *
 * The app has no server, so it never sends a story. It turns one into plain
 * words that a person can read, the app can open and nobody has to decode. The
 * same words are what an accepted story is kept as, in `community/`. How
 * bobdub says yes to one is in docs/fan-stories.md.
 *
 * - What is wrapped holds the story and the name its writer chose. Nothing
 *   else from the voyage goes with it.
 * - Drafts are kept with the voyage, encrypted on the device.
 * - Writing one earns nothing, so nobody writes one for the reward.
 */
import type { Line } from "./crew"
import type { LocalDay, Voyage } from "./voyage"

export const MAX_TITLE = 60
export const MAX_ABOUT = 160
export const MAX_PLACE = 80
export const MAX_SAY = 300
export const MAX_NAME = 30
export const MAX_SCENES = 8
export const MAX_LINES = 12
export const MAX_GUESTS = 4
export const MAX_DRAFTS = 20

/** Tells what happens, where nobody is speaking. */
export const NARRATOR = "What happens"

/** Who can speak, and how, in the words of docs/dwmw-canon.md. */
export const CAST: ReadonlyArray<{ name: string; how: string }> = [
  { name: "Bob", how: "The Green Cat. She asks the devastatingly obvious question." },
  { name: "Mike", how: "Practical, mellow and dry. Notices the actual thing that’s wrong. Has lost his wallet." },
  { name: "Captain Otto", how: "A monk and a pirate. Takes the smallest journey very seriously. If he finds a button, he presses it." },
  { name: "Roger", how: "The ship’s voice. Literal and exact. Records everything." },
  { name: "Lord Edworthy", how: "Always a Lord. Grandly courteous, with unfinished lists. Thinks we should advertise." },
  { name: "Robert", how: "A wizard with an orb and no wand. His spells fix the wrong thing." },
  { name: "Dan", how: "The lil bee shaman, and a poet. Puts two things together until there’s a third." },
  { name: "Storyella", how: "The Fairy, married to Death. Says only “oooooooooo”, and Roger translates." },
  { name: "Death", how: "A quiet man in an apron, with tea. Comes only when he’s invited." },
  { name: "Botty", how: "SPEAKS IN CAPITALS. CONFIDENT. USUALLY WRONG." },
]
const CREW = CAST.map((c) => c.name)

export interface Choice {
  label: string
  /** What happens if the reader picks it. Then the story carries on. */
  line: Line
}
export interface StoryScene {
  place: string
  lines: Line[]
  /** Two, or none. */
  choices?: Choice[]
}
export interface Story {
  title: string
  about?: string
  /** Characters the writer made up. */
  guests?: string[]
  scenes: StoryScene[]
}
/** A story being written. Parts of it can be empty. */
export interface Draft extends Story {
  id: string
  day: LocalDay
}
export type StoryChange = { do: "save"; draft: Draft } | { do: "drop"; id: string }

/** A finished story with the name to show beside it, or null for none. */
export interface Signed {
  story: Story
  by: string | null
  /** The writer ticked all three permissions. */
  agreed: boolean
}

// ── Tidying ────────────────────────────────────────────────────────────

/** One line, without control characters or the ones that turn text backwards. Backticks turn into something else in many places people write. */
const tidy = (s: string, max: number) => [...s.replace(/[\p{Cc}\u2028\u2029\u202A-\u202E\u2066-\u2069]/gu, " ").replace(/`/g, "’").replace(/\s+/g, " ").trim()].slice(0, max).join("").trim()

const TAKEN = /^(scene|choice)\b|^(title|about|credit|with|permission|the end|what happens)$/i
/** A made-up character's name, without what would confuse the written form. */
export const cleanGuest = (s: string): string => {
  const name = tidy(s.replace(/[:,]/g, " "), MAX_NAME)
  return TAKEN.test(name) || CREW.some((c) => c.toLowerCase() === name.toLowerCase()) ? "" : name
}
export const cleanCredit = (s: string): string => tidy(s, MAX_NAME)

/** Everyone who can speak in a story. */
export const voices = (s: Pick<Story, "guests">): string[] => [NARRATOR, ...CREW, ...(s.guests ?? [])]

const cleanLine = (l: Line): Line => ({ speaker: l.speaker, text: tidy(l.text, MAX_SAY) })

/** What the writer has so far, without the empty parts. */
export function finished(d: Story): Story {
  const about = tidy(d.about ?? "", MAX_ABOUT)
  const scenes = d.scenes
    .map((s): StoryScene => {
      const choices = (s.choices ?? []).map((c) => ({ label: tidy(c.label, MAX_PLACE), line: cleanLine(c.line) }))
      return { place: tidy(s.place, MAX_PLACE) || "Aboard The Raven", lines: s.lines.map(cleanLine).filter((l) => l.text), ...(choices.length && { choices }) }
    })
    .filter((s, i) => s.lines.length || s.choices || tidy(d.scenes[i].place, MAX_PLACE))
  const said = scenes.flatMap((s) => [...s.lines, ...(s.choices ?? []).map((c) => c.line)].map((l) => l.speaker))
  const guests = (d.guests ?? []).filter((g) => said.includes(g))
  return { title: tidy(d.title, MAX_TITLE), ...(about && { about }), ...(guests.length && { guests }), scenes }
}

/** What still has to be there before a story can be read or sent. */
export function missing(d: Story): string[] {
  const s = finished(d)
  const out: string[] = []
  if (!s.title) out.push("It needs a title.")
  if (!s.scenes.length) out.push("Nobody has said anything yet.")
  // Counted from what the writer sees, not from what's left after tidying.
  d.scenes.forEach((x, i) => {
    const one = finished({ title: "", scenes: [x] }).scenes[0]
    if (!one) return
    if (!one.lines.length) out.push(`Scene ${i + 1} needs somebody to say or do something.`)
    if (one.choices?.some((c) => !c.label || !c.line.text)) out.push(`The choice in scene ${i + 1} needs both buttons, and what happens after each.`)
  })
  return out
}

/** Things worth a second look. None of them stops a story: it can go its own way. */
export function worthALook(d: Story): string[] {
  const s = finished(d)
  const lines = s.scenes.flatMap((x) => [...x.lines, ...(x.choices ?? []).map((c) => c.line)])
  const words = [s.title, s.about ?? "", ...(s.guests ?? []), ...s.scenes.flatMap((x) => [x.place, ...(x.choices ?? []).map((c) => c.label)]), ...lines.map((l) => l.text)].join("\n")
  const by = (name: string) => lines.filter((l) => l.speaker === name).map((l) => l.text.replace(/\([^)]*\)/g, ""))
  const out: string[] = []
  if (/[^\s@]+@[^\s@]+\.[^\s@]+|\+?\d[\d ()-]{8,}\d/.test(words)) out.push("There may be an email address or a phone number in it. Everybody will be able to read this, so take out anything private.")
  if (/edworthy/i.test(words.replace(/Lord Edworthy/gi, ""))) out.push("Lord Edworthy always gets his title.")
  if (/\bRobert[’']s wand\b/i.test(words) || by("Robert").some((t) => /\bmy wand\b/i.test(t))) out.push("Robert has an orb, and no wand.")
  if (by("Botty").some((t) => t !== t.toUpperCase())) out.push("Botty usually speaks in capitals.")
  if (by("Storyella").some((t) => /[^o\s.…!?]/i.test(t))) out.push("Storyella usually says only “oooooooooo”. Roger can translate.")
  if (/\b(found|here[’']s|here is)\b[^.!?\n]{0,20}\bwallet\b/i.test(words)) out.push("If somebody finds the wallet, it’s missing again by the end.")
  return out
}

// ── The written form ───────────────────────────────────────────────────

const START = /^(.*?)A story for The Raven \(format (\d+)\)\s*$/
const PERMISSION = "my own work, may be edited, shared under CC BY 4.0"
const NO_NAME = "(no name, please)"
const LETTERS = ["A", "B"] as const

export function writeOut(story: Story, by: string | null): string {
  const s = finished(story)
  const said = new Set(s.scenes.flatMap((x) => [...x.lines, ...(x.choices ?? []).map((c) => c.line)].map((l) => l.speaker)))
  const rows = [
    "A story for The Raven (format 1)",
    `Title: ${s.title}`,
    ...(s.about ? [`About: ${s.about}`] : []),
    `Credit: ${(by && cleanCredit(by)) || NO_NAME}`,
    `With: ${voices(s).filter((v) => v !== NARRATOR && said.has(v)).join(", ") || "nobody"}`,
    `Permission: ${PERMISSION}`,
    ...s.scenes.flatMap((x, i) => [
      "",
      `Scene ${i + 1}: ${x.place}`,
      ...x.lines.map((l) => `${l.speaker}: ${l.text}`),
      ...(x.choices ?? []).flatMap((c, n) => [`Choice ${LETTERS[n]}: ${c.label}`, `Choice ${LETTERS[n]}, ${c.line.speaker}: ${c.line.text}`]),
    ]),
    "",
    "The end.",
  ]
  return rows.join("\n")
}

export type ReadIn = ({ is: "story" } & Signed) | { is: "none" } | { is: "newer" } | { is: "broken" }

/** Finds a story in whatever was pasted, a whole message included. */
export function readIn(text: string): ReadIn {
  const rows = text.slice(0, 200_000).replace(/\r\n?/g, "\n").split("\n")
  const at = rows.findIndex((r) => START.test(r))
  if (at < 0) return { is: "none" }
  const [, before, format] = START.exec(rows[at])!
  if (format !== "1") return { is: "newer" }
  // A reply or a list puts the same thing in front of every line.
  const lead = /^[>\s]*$/.test(before) ? before : ""
  const story: Story = { title: "", scenes: [] }
  let by: string | null = null
  let agreed = false
  let names: string[] = [NARRATOR, ...CREW]
  /** Where the rest of a line goes, if something on the way broke it in two. */
  let more: ((t: string) => void) | null = null
  let ended = false
  const field = (row: string, name: string) => (row.startsWith(`${name}: `) ? row.slice(name.length + 2) : null)
  for (const raw of rows.slice(at + 1)) {
    const row = (raw.startsWith(lead) ? raw.slice(lead.length) : raw.trimEnd() === lead.trimEnd() ? "" : raw).trimEnd()
    if (!row.trim()) continue
    if (/^\s/.test(row) && more) {
      more(row.trim())
      continue
    }
    if (/^The end\.?$/.test(row)) {
      ended = true
      break
    }
    const scene = story.scenes.at(-1)
    const heading = /^Scene \d+: (.*)$/.exec(row)
    const option = /^Choice ([AB]): (.*)$/.exec(row)
    const answer = /^Choice ([AB]), ([^:]+): (.*)$/.exec(row)
    const spoken = /^([^:]+): (.*)$/.exec(row)
    const head = !scene && (["Title", "About", "Credit", "With", "Permission"] as const).find((f) => field(row, f) !== null)
    if (head) {
      let value = field(row, head)!
      const set = () => {
        if (head === "Title") story.title = value
        if (head === "About") story.about = value
        if (head === "Credit") by = value === NO_NAME ? null : cleanCredit(value) || null
        if (head === "Permission") agreed = value === PERMISSION
        if (head === "With") {
          const guests = value.split(",").map(cleanGuest).filter((g) => g && g !== "nobody").slice(0, MAX_GUESTS)
          story.guests = guests
          names = voices(story)
        }
      }
      set()
      more = (t) => {
        value += ` ${t}`
        set()
      }
    } else if (heading) {
      const next: StoryScene = { place: heading[1], lines: [] }
      story.scenes.push(next)
      more = (t) => void (next.place += ` ${t}`)
    } else if (scene && option) {
      const choice: Choice = { label: option[2], line: { speaker: NARRATOR, text: "" } }
      ;(scene.choices ??= []).push(choice)
      more = (t) => void (choice.label += ` ${t}`)
    } else if (scene && answer && names.includes(answer[2])) {
      const choice = scene.choices?.at(-1)
      if (!choice || choice.line.text) return { is: "broken" }
      const line = { speaker: answer[2], text: answer[3] }
      choice.line = line
      more = (t) => void (line.text += ` ${t}`)
    } else if (scene && !scene.choices && spoken && names.includes(spoken[1])) {
      const line = { speaker: spoken[1], text: spoken[2] }
      scene.lines.push(line)
      more = (t) => void (line.text += ` ${t}`)
    } else if (more) more(row.trim())
    else return { is: "broken" }
  }
  const whole = finished(story)
  const right =
    ended && !missing(story).length && whole.scenes.length <= MAX_SCENES && whole.scenes.every((s) => s.lines.length <= MAX_LINES && (!s.choices || s.choices.length === LETTERS.length))
  return right ? { is: "story", story: whole, by, agreed } : { is: "broken" }
}

// ── Sending ────────────────────────────────────────────────────────────

export interface Place {
  /** As it reads after “on”: “YouTube”, “Swarm Space”. */
  name: string
  url: string
  /** What somebody needs to know first, such as whether they need an account. */
  about: string
  /** The most that fits in one post, if there is a limit. */
  max?: number
}

/**
 * Where stories can be sent, best first. Each one adds a button, and with none
 * the writer copies, shares or saves the story. bobdub chooses the places. An
 * address of anybody's own must never be put here, because this app and its
 * code are public.
 *
 * A YouTube comment holds 10,000 characters, so give YouTube `max: 9500`.
 */
export const PLACES: readonly Place[] = [
  // The wide fan stories video, on the show's own channel. bobdub, 26 December 2026.
  { name: "YouTube", url: "https://www.youtube.com/watch?v=zoVeuwdDSG4", about: "Paste it as a comment under the fan stories video. You need a YouTube account, and your account’s name shows beside it.", max: 9500 },
]

/** The words in as few posts as will hold them, parted between scenes. Pasted one after another they are whole again. */
export function inParts(words: string, max = Infinity): string[] {
  const parts: string[] = []
  for (const block of words.split("\n\n")) {
    const joined = parts.length ? `${parts[parts.length - 1]}\n\n${block}` : block
    if (parts.length && joined.length <= max) parts[parts.length - 1] = joined
    else parts.push(block)
  }
  return parts
}

export const storyFile = (title: string): string => `raven-story-${tidy(title, MAX_TITLE).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "untitled"}.txt`

// ── Drafts ─────────────────────────────────────────────────────────────

export const drafts = (v: Voyage): readonly Draft[] => v.stories ?? []

export const blankScene = (): StoryScene => ({ place: "", lines: [{ speaker: "Bob", text: "" }] })
export const newDraft = (id: string, day: LocalDay): Draft => ({ id, day, title: "", scenes: [blankScene()] })

export function changeStories(v: Voyage, c: StoryChange): Voyage {
  const have = drafts(v)
  if (c.do === "drop") return have.some((d) => d.id === c.id) ? { ...v, stories: have.filter((d) => d.id !== c.id) } : v
  const old = have.find((d) => d.id === c.draft.id)
  if (!old && have.length >= MAX_DRAFTS) return v
  const draft = { ...c.draft, day: v.day }
  if (old && JSON.stringify({ ...old, day: v.day }) === JSON.stringify(draft)) return v
  return { ...v, stories: old ? have.map((d) => (d === old ? draft : d)) : [...have, draft] }
}
