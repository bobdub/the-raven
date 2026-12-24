import { describe, expect, it } from "vitest"
import { CREATOR_SHELVES, PROGRAMMES, programmeUrl, uploader } from "./creators"

describe("the creator shelves", () => {
  it("has the six shelves from the design book", () => {
    expect(CREATOR_SHELVES.map((s) => s.name)).toEqual(["Dude, Where’s My Wallet?", "DWMW Underground", "Sloppy Jo Videos", "Mescaline City Blues", "The Wonderful World Of Weirdness", "Navakavada"])
  })
  it("has something to play on every shelf", () => {
    for (const s of CREATOR_SHELVES) expect(s.programmes.length, s.name).toBeGreaterThan(0)
  })
  it("has the show's series about Death on its own shelf", () => {
    const { shelf, programme } = PROGRAMMES.find((p) => p.programme.id === "deaths-throne")!
    expect(shelf.id).toBe("dwmw")
    expect(programme.videos.map((x) => x.title)).toContain("Death’s Throne 1: The River of Souls")
    expect(uploader(shelf, programme).name).toBe("Sloppy Jo Videos")
  })
  it("links only to YouTube, credits every programme, and lists no video twice", () => {
    for (const s of CREATOR_SHELVES) expect(s.url).toMatch(/^https:\/\/www\.youtube\.com\/@[\w-]+$/)
    for (const { shelf, programme } of PROGRAMMES) {
      expect(programme.videos.length).toBeGreaterThan(0)
      expect(uploader(shelf, programme).url).not.toBe("")
    }
    const ids = PROGRAMMES.flatMap((p) => p.programme.videos.map((x) => x.videoId))
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[\w-]{11}$/)
  })
  it("plays on from the chosen video", () => {
    const { programme } = PROGRAMMES.find((p) => p.programme.id === "roleplay")!
    const url = new URL(programmeUrl(programme, 2, true))
    expect(url.pathname).toBe("/embed/m62dKCWdi1M")
    expect(url.searchParams.get("playlist")).toBe("m62dKCWdi1M,ln_d8zVZPHw")
    expect(url.searchParams.get("autoplay")).toBe("1")
  })
})
