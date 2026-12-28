import { beforeEach, describe, expect, it } from "vitest"
import type { CrewPrefs } from "./crew"
import { getPrefs, resetPrefs, setPrefs } from "./prefs"
import { responseFor } from "./scenes"
import { OVERHEARD, speaksAt, TALKATIVE, talkativeOf, talkativePrefs, type Talkative } from "./talkative"
import { applyAction, startVoyage, type Voyage } from "./voyage"

const at = (level: Talkative): CrewPrefs => ({ motion: true, ...{ dialogue: true }, ...talkativePrefs(level) })
const bedDone = (level: Talkative, v: Voyage = startVoyage("2026-12-28")) => responseFor(v, applyAction(v, { type: "finish", id: "bed" }), at(level), true)!

describe("how much the crew talk", () => {
  beforeEach(() => {
    localStorage.clear()
    resetPrefs()
  })

  it("says more at each level, and always says what happened", () => {
    const [asked, few, chatty, nonstop] = TALKATIVE.map((t) => bedDone(t.id))
    expect(asked.lines).toEqual([])
    expect(few.lines.length).toBeGreaterThan(0)
    expect(chatty.lines.length).toBeGreaterThan(few.lines.length)
    expect(chatty.lines.slice(0, few.lines.length)).toEqual(few.lines)
    expect(chatty.overheard).toBeUndefined()
    expect(nonstop.lines).toEqual(chatty.lines)
    expect(nonstop.overheard?.length).toBeGreaterThan(1)
    for (const s of [asked, few, nonstop]) expect(s.result).toBe(chatty.result)
  })

  it("lets nobody chatter on a hard day", () => {
    const v = applyAction(startVoyage("2026-12-28"), { type: "care", change: { do: "mood", id: "m", mood: 1 } })
    expect(bedDone("nonstop", v).overheard).toBeUndefined()
  })

  it("only overhears people who have been introduced", () => {
    let v: Voyage = { ...startVoyage("2026-12-28"), intro: { from: "2026-12-28", had: [] } }
    for (const id of ["bed", "wash", "galley", "work", "greeting"]) {
      const after = applyAction(v, { type: "finish", id })
      const s = responseFor(v, after, at("nonstop"), true)!
      for (const l of s.overheard ?? []) expect(["Bob", "Captain Otto"]).toContain(l.speaker)
      v = after
    }
  })

  it("keeps older choices: on is chatty, and off is only if asked", () => {
    for (const [dialogue, level] of [[true, "chatty"], [false, "asked"]] as const) {
      localStorage.setItem("raven.prefs", JSON.stringify({ dialogue, motion: true }))
      resetPrefs()
      expect(talkativeOf(getPrefs())).toBe(level)
    }
  })

  it("remembers every level", () => {
    for (const { id } of TALKATIVE) {
      setPrefs(talkativePrefs(id))
      resetPrefs()
      expect(talkativeOf(getPrefs())).toBe(id)
    }
    expect(speaksAt(at("few"), "chatty")).toBe(false)
    expect(speaksAt(at("nonstop"), "chatty")).toBe(true)
  })

  it("keeps what's overheard to the canon", () => {
    expect(new Set(OVERHEARD.map((x) => JSON.stringify(x))).size).toBe(OVERHEARD.length)
    for (const l of OVERHEARD.flat()) {
      expect(l.speaker).not.toBe("Death")
      expect(l.text).not.toMatch(/wallet|death|great job|well done|amazing|proud of you|keep it up/i)
      if (l.speaker === "Storyella") expect(l.text).toBe("oooooooooo")
      if (l.speaker === "Botty") expect(l.text).toBe(l.text.toUpperCase())
    }
  })
})
