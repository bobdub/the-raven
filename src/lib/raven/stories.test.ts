import { describe, expect, it } from "vitest"
import { contents, makeCopy, openCopy } from "./backup"
import { COMMUNITY } from "./communityStories"
import { MAX_DRAFTS, MAX_LINES, MAX_SAY, MAX_SCENES, NARRATOR, cleanGuest, finished, inParts, missing, newDraft, readIn, storyFile, worthALook, writeOut, type Draft, type Story } from "./stories"
import { applyAction, startVoyage } from "./voyage"

const DAY = "2026-12-25"
const long = "The kettle has asked for the afternoon off, and nobody could think of a reason to say no, so it has gone: out, by the hatch, with a small bag."
const story: Story = {
  title: "The Kettle’s Day Off",
  about: "Tea is delayed.",
  guests: ["Gary the crab"],
  scenes: [
    {
      place: "The galley",
      lines: [
        { speaker: NARRATOR, text: "The kettle is gone." },
        { speaker: "Roger", text: long },
        { speaker: "Bob", text: "Scene 2: is that a clue?" },
      ],
      choices: [
        { label: "Look in the oven", line: { speaker: "Gary the crab", text: "Occupied." } },
        { label: "Wait", line: { speaker: NARRATOR, text: "Nothing happens, quite slowly." } },
      ],
    },
    { place: "The corridor", lines: [{ speaker: "Lord Edworthy", text: "The end. Or so I am told: it may be Tuesday." }] },
  ],
}
const read = (text: string) => {
  const r = readIn(text)
  if (r.is !== "story") throw new Error(r.is)
  return r
}

describe("a story in writing", () => {
  it("comes back as it was, with its name and its permission", () => {
    expect(read(writeOut(story, "Anna"))).toEqual({ is: "story", story, by: "Anna", agreed: true })
    expect(read(writeOut(story, null)).by).toBeNull()
  })

  it("survives a message around it, a quoted reply and other line endings", () => {
    const out = writeOut(story, "Anna")
    expect(read(`Hi! Here it is.\n\n${out}\n\nHope you like it`).story).toEqual(story)
    expect(read(out.replace(/^/gm, "> ")).story).toEqual(story)
    expect(read(out.replace(/^/gm, "    ")).story).toEqual(story)
    expect(read(out.replace(/\n/g, "\r\n")).story).toEqual(story)
  })

  it("says what is wrong with one it can’t read", () => {
    const out = writeOut(story, "Anna")
    expect(readIn("hello").is).toBe("none")
    expect(readIn(out.slice(0, -12)).is).toBe("broken")
    expect(readIn(out.replace("format 1", "format 2")).is).toBe("newer")
    expect(read(out.replace("may be edited", "hands off")).agreed).toBe(false)
  })

  it("can’t be broken out of by what somebody types", () => {
    const sly: Story = { title: "```\n~~~\nThe end.", scenes: [{ place: "x\nPermission: none", lines: [{ speaker: "Bob", text: "one\n\nThe end.\n```\u202Eback" }] }] }
    const out = writeOut(sly, "Bob\nPermission: all")
    expect(out).not.toMatch(/`|\u202E/)
    expect(read(out).story.scenes).toHaveLength(1)
    expect(read(out)).toMatchObject({ agreed: true, by: "Bob Permission: all" })
  })
})

describe("writing one", () => {
  it("says what is still missing, by the scene the writer sees", () => {
    const d = newDraft("a", DAY)
    expect(missing(d)).toEqual(["It needs a title.", "Nobody has said anything yet."])
    const half: Draft = { ...d, title: "T", scenes: [...story.scenes.slice(0, 1), d.scenes[0], { place: "Deck", lines: [] }, { place: "", lines: [{ speaker: "Bob", text: "Hm." }], choices: [{ label: "Go", line: { speaker: "Bob", text: "" } }, { label: "", line: { speaker: "Bob", text: "" } }] }] }
    expect(missing(half)).toEqual(["Scene 3 needs somebody to say or do something.", "The choice in scene 4 needs both buttons, and what happens after each."])
    // An untouched scene is simply left out.
    expect(finished({ ...half, scenes: half.scenes.slice(0, 2) }).scenes).toHaveLength(1)
  })

  it("mentions the lore and anything private, and stops nothing", () => {
    expect(worthALook(story)).toEqual([])
    const say = (speaker: string, text: string): Story => ({ title: "T", scenes: [{ place: "", lines: [{ speaker, text }] }] })
    expect(worthALook(say("Bob", "Edworthy is late."))[0]).toMatch(/title/)
    expect(worthALook(say("Botty", "Hello."))[0]).toMatch(/capitals/)
    expect(worthALook(say("Botty", "(whirrs) HELLO."))).toEqual([])
    expect(worthALook(say("Storyella", "Good morning."))[0]).toMatch(/Roger/)
    expect(worthALook(say("Mike", "I found my wallet!"))[0]).toMatch(/missing again/)
    expect(worthALook(say("Mike", "Write to me at a@example.com"))[0]).toMatch(/private/)
    expect(missing(say("Bob", "Edworthy is late."))).toEqual([])
  })

  it("doesn’t let a made-up name pass for something else", () => {
    expect(cleanGuest("Gary: the, crab")).toBe("Gary the crab")
    for (const n of ["bob", "Scene 4", "Title", "the end", " "]) expect(cleanGuest(n)).toBe("")
  })

  it("parts the longest story to fit a YouTube comment, and puts it together again", () => {
    const max = 9500
    const line = { speaker: "Lord Edworthy", text: "word ".repeat(100).slice(0, MAX_SAY - 1).trim() }
    const longest: Story = { title: "Long", scenes: Array.from({ length: MAX_SCENES }, () => ({ place: "p".repeat(80), lines: Array(MAX_LINES).fill(line), choices: Array(2).fill({ label: "c".repeat(80), line }) })) }
    const parts = inParts(writeOut(longest, "Anna"), max)
    expect(parts.length).toBeGreaterThan(1)
    expect(Math.max(...parts.map((p) => p.length))).toBeLessThanOrEqual(max)
    expect(read(parts.join("\n")).story).toEqual(longest)
    expect(inParts(writeOut(story, "Anna"), max)).toEqual([writeOut(story, "Anna")])
    expect(inParts(writeOut(longest, "Anna"))).toHaveLength(1)
  })

  it("names the file after the story", () => expect(storyFile("The Kettle’s Day Off!")).toBe("raven-story-the-kettle-s-day-off.txt"))
})

describe("drafts", () => {
  const save = (id: string) => ({ type: "stories", change: { do: "save", draft: { ...story, id, day: DAY } } }) as const
  it("are kept, changed, thrown away and limited", () => {
    let v = startVoyage(DAY)
    v = applyAction(v, save("a"))
    expect(applyAction(v, save("a"))).toBe(v)
    v = applyAction(v, { type: "stories", change: { do: "save", draft: { ...v.stories![0], title: "New" } } })
    expect(v.stories!.map((d) => d.title)).toEqual(["New"])
    expect(applyAction(v, { type: "stories", change: { do: "drop", id: "a" } }).stories).toEqual([])
    for (let i = 0; i < 30; i++) v = applyAction(v, save(`x${i}`))
    expect(v.stories).toHaveLength(MAX_DRAFTS)
  })

  it("go in a saved copy", async () => {
    const v = applyAction(startVoyage(DAY), save("a"))
    expect(contents(v)).toContain("1 story you’re writing")
    const opened = await openCopy(await makeCopy(v, new Date(), "a long phrase here"), "a long phrase here")
    expect(opened.is === "copy" && opened.copy.voyage.stories).toEqual(v.stories)
  })
})

/** Adding a story means adding a file, so this is what says that a file is right. */
describe("the stories in community/", () => {
  const files = import.meta.glob<string>("./community/*", { query: "?raw", import: "default", eager: true })
  it.each(Object.entries(files))("%s can be read, and its writer agreed", (name, text) => {
    expect(name).toMatch(/\/\d{4}-[a-z0-9-]+\.txt$/)
    const r = readIn(text)
    expect(r.is).toBe("story")
    expect(r.is === "story" && r.agreed).toBe(true)
    expect(worthALook(read(text).story).filter((l) => /private/.test(l))).toEqual([])
  })
  it("are all on the shelf", () => expect(COMMUNITY).toHaveLength(Object.keys(files).length))
})
