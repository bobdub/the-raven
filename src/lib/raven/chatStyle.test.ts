/** The parts of "How the crew talk" (docs/dwmw-canon.md) that a test can check. */
import { describe, expect, it } from "vitest"
import { CHAT_CREW } from "./chat"
import { APP, JOB, VOICES } from "./chatLines"
import { PEP } from "./pep"

const NAMES = ["Captain Otto", "Mike", "Bob", "Roger", "Robert", "Lord Edworthy", "Dan", "Storyella", "Death", "Botty"]
const OWN: Record<string, string> = { otto: "Captain Otto", edworthy: "Lord Edworthy", bob: "Bob", robert: "Robert", storyella: "Roger" }
const speakers = (scene: string) => scene.split(" || ").map((p) => p.slice(0, p.indexOf(": ")))
const HEAVY = ["sad", "anxious", "lonely", "angry", "grief", "listen", "tired", "sick", "medical", "body"]

const scenes = CHAT_CREW.flatMap(({ id, name }) =>
  Object.entries(VOICES[id]).flatMap(([list, v]) =>
    list === "typing" ? [] : (typeof v === "string" ? [v] : Object.values(v as string[])).map((scene) => ({ id, who: OWN[id] ?? name, list, scene })),
  ),
)
const all = [...scenes, ...[...APP, ...JOB].map((scene) => ({ id: "any", who: "", list: "shared", scene }))]
const bad = (test: (s: (typeof all)[number]) => boolean, from: typeof all = all) => from.filter(test).map((s) => `${s.id}.${s.list}: ${s.scene}`)

describe("how the crew talk", () => {
  it("gives every line a speaker aboard, and every reply a second one", () => {
    expect(bad(({ scene }) => speakers(scene).some((n) => !NAMES.includes(n)))).toEqual([])
    expect(bad(({ scene, id }) => new Set(speakers(scene)).size < 2 && id !== "storyella")).toEqual([])
  })

  it("keeps whoever the player wrote to in the scene", () => {
    expect(bad(({ who, scene }) => !!who && !speakers(scene).includes(who), scenes)).toEqual([])
  })

  it("never finishes a hard moment with a question for the player", () => {
    expect(bad(({ list, scene }) => HEAVY.includes(list) && /\?\s*(\(.*\))?$/.test(scene))).toEqual([])
  })

  it("doesn't counsel, cheer on or explain itself", () => {
    const pep = /you[’']ve got this|proud of you|well done|great job|one step at a time|it gets better|be kind to yourself|how (does|did) that make you feel|what[’']s been happening|do you want to (talk|tell)|i[’']m here for you|just remember|you are (strong|brave|enough)/i
    expect(bad(({ scene }) => pep.test(scene))).toEqual([])
    expect(Object.values(PEP).flatMap((p) => [...p.story, ...p.nudge, ...p.closer.map((l) => l.text)]).filter((t) => pep.test(t))).toEqual([])
  })

  it("says it doesn't know when asked about medicine", () => {
    expect(bad(({ list, scene }) => list === "medical" && !/not (one|guessing)|guess|don[’']t know|must not|beyond me|refuse/i.test(scene))).toEqual([])
  })

  it("keeps Botty in capitals, and Death out of rooms he wasn't asked into", () => {
    const botty = all.flatMap(({ scene }) => scene.split(" || ").filter((p) => p.startsWith("Botty: ")).map((p) => p.slice(7).replace(/\([^)]*\)|\{\w+\}/g, "")))
    expect(botty.filter((t) => t !== t.toUpperCase())).toEqual([])
    expect(bad(({ id, scene }) => id !== "death" && speakers(scene).includes("Death"))).toEqual([])
  })

  it("always gives Lord Edworthy his title", () => {
    const sources = import.meta.glob<string>("./*.ts", { query: "?raw", import: "default", eager: true })
    const code = Object.entries(sources).filter(([file]) => !/test|portraits/.test(file))
    expect(code.length).toBeGreaterThan(20)
    const said = code.flatMap(([, text]) => text.split("\n").filter((l) => !/^\s*(\*|\/)/.test(l)))
    expect(said.filter((l) => /(?<!Lord )Edworthy|(?<!LORD )EDWORTHY/.test(l))).toEqual([])
    expect(CHAT_CREW.find((c) => c.id === "edworthy")?.short).toBe("Lord Edworthy")
  })

  it("never uses the same scene twice", () => {
    expect(new Set(all.map((s) => s.scene)).size).toBe(all.length)
  })
})
