import { describe, expect, it } from "vitest"
import { SHIP_LIFE, partOfDay, shipScene } from "./shipLife"

describe("life aboard", () => {
  it("has something going on at every hour, and four looks before one repeats", () => {
    for (let h = 0; h < 24; h++) {
      const four = [0, 1, 2, 3].map((n) => shipScene("2026-12-24", h, n))
      expect(new Set(four).size).toBe(4)
      expect(four.every((x) => x.part === partOfDay(h))).toBe(true)
    }
  })
  it("moves on the next day", () => {
    expect(shipScene("2026-12-24", 9)).not.toBe(shipScene("2026-12-25", 9))
  })
  it("keeps to the canon: no Death uninvited, nothing about the wallet, Storyella's one word, no cheering", () => {
    for (const x of SHIP_LIFE) {
      const all = [x.sight, ...x.lines.map((l) => l.text)].join(" ")
      expect(all).not.toMatch(/wallet|death|great job|well done|amazing|proud of you|keep it up/i)
      for (const l of x.lines) {
        expect(l.speaker).not.toBe("Death")
        if (l.speaker === "Storyella") expect(l.text).toMatch(/^oooooooooo( \(.+\))?$/)
      }
    }
  })
})
