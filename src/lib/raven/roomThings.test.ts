import { beforeEach, describe, expect, it } from "vitest"
import { lastPressed, press, pressNext, ROOM_THINGS, thingsIn } from "./roomThings"
import { lookAt, lookTargets } from "./talk"
import { startVoyage } from "./voyage"

const v = { ...startVoyage("2026-12-20"), care: { met: true } }

beforeEach(() => ROOM_THINGS.forEach((r) => press(r.id, null)))

describe("things to press aboard", () => {
  it("goes round everything in a room, and starts again", () => {
    for (const r of ROOM_THINGS) {
      const seen = r.things.map(() => (pressNext(r.id), lastPressed(r.id)!.id))
      expect(seen).toEqual(r.things.map((x) => x.id))
      pressNext(r.id)
      expect(lastPressed(r.id)).toBe(r.things[0])
    }
  })

  it("keeps the rooms apart", () => {
    press("galley", "kettle")
    expect(lastPressed("galley")?.id).toBe("kettle")
    expect(lastPressed("bridge")).toBeUndefined()
  })

  it("tells you what the panel, kettle and speaker did when you look at them", () => {
    expect(lookAt("controls", v).text).toBe(thingsIn("bridge").about)
    press("bridge", "star")
    expect(lookAt("controls", v).text).toContain("It is a star")
    expect(lookAt("controls", v, { dialogue: false } as never).lines).toEqual([])
    expect(lookAt("kettle", v).text).toBe(thingsIn("galley").about)
    expect(lookAt("speaker", v).text).toBe(thingsIn("cabin").about)
    expect(lookTargets(v).map((x) => x.id)).toContain("speaker")
  })

  it("keeps to the show: Roger never says which button does nothing, and Death isn't here uninvited", () => {
    const all = JSON.stringify(ROOM_THINGS)
    expect(thingsIn("bridge").things.find((x) => x.id === "nothing")!.lines[0].text).toContain("I am not telling")
    expect(all).not.toMatch(/Death|wand|reward|dubbloon|treasure/i)
    for (const r of ROOM_THINGS) for (const x of r.things) for (const l of x.lines) if (l.speaker === "Botty") expect(l.text.replace(/\(.*?\)/g, "")).not.toMatch(/[a-z]/)
  })
})
