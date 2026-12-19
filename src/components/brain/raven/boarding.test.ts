import { describe, expect, it } from "vitest"
import {
  BLOCK_REASONS,
  INITIAL_BOARDING,
  boardingReason,
  boardingReducer,
  cabinScene,
  canBoard,
  inRange,
  type BoardingContext,
} from "../../../lib/raven/boarding"
import { finish, rollDay, startVoyage } from "../../../lib/raven/voyage"

const ready: BoardingContext = { lobby: true, atDock: true, onBoat: false, placing: false }

describe("canBoard", () => {
  it("never takes control from a boat or an active build", () => {
    const ready = { lobby: true, atDock: true, onBoat: false, placing: false }
    expect(canBoard(ready)).toBe(true)
    expect(canBoard({ ...ready, onBoat: true })).toBe(false)
    expect(canBoard({ ...ready, placing: true })).toBe(false)
  })

  it("refuses after leaving range, with a reason", () => {
    expect(canBoard({ ...ready, atDock: false })).toBe(false)
    expect(boardingReason({ ...ready, atDock: false })).toBe(BLOCK_REASONS.range)
  })

  it("is lobby only, so project rooms cannot board", () => {
    expect(canBoard({ ...ready, lobby: false })).toBe(false)
    expect(boardingReason({ ...ready, lobby: false })).toBe(BLOCK_REASONS.room)
  })

  it("ignores key presses while chat has focus", () => {
    expect(canBoard({ ...ready, chatFocus: true })).toBe(false)
    expect(boardingReason({ ...ready, chatFocus: true })).toBe(BLOCK_REASONS.chat)
  })

  it("gives the boat reason before the range reason", () => {
    expect(boardingReason({ ...ready, onBoat: true, atDock: false })).toBe(BLOCK_REASONS.boat)
    expect(boardingReason(ready)).toBeNull()
  })
})

describe("inRange", () => {
  it("measures against the dock anchor on the ground plane", () => {
    expect(inRange([6, -4], [6, -4])).toBe(true)
    expect(inRange([7.5, -4], [6, -4], 2)).toBe(true)
    expect(inRange([8.5, -4], [6, -4], 2)).toBe(false)
  })
})

describe("boardingReducer", () => {
  it("boards only on an allowed explicit request", () => {
    const refused = boardingReducer(INITIAL_BOARDING, { type: "board", context: { ...ready, onBoat: true } })
    expect(refused.aboard).toBe(false)
    expect(refused.refused).toBe(BLOCK_REASONS.boat)
    const aboard = boardingReducer(refused, { type: "board", context: ready })
    expect(aboard).toEqual({ aboard: true, boardings: 1, refused: null })
  })

  it("survives repeated enter and exit without stacking", () => {
    let s = INITIAL_BOARDING
    for (let i = 0; i < 3; i++) {
      s = boardingReducer(s, { type: "board", context: ready })
      expect(boardingReducer(s, { type: "board", context: ready })).toBe(s)
      s = boardingReducer(s, { type: "leave" })
      expect(boardingReducer(s, { type: "leave" })).toBe(s)
    }
    expect(s).toEqual({ aboard: false, boardings: 3, refused: null })
  })

  it("does not change the voyage or sailing state", () => {
    const context = { ...ready }
    boardingReducer(INITIAL_BOARDING, { type: "board", context })
    expect(context).toEqual(ready)
  })
})

describe("cabinScene", () => {
  it("starts with an unmade bunk and the dock in the porthole", () => {
    expect(cabinScene(startVoyage("2026-12-19"))).toEqual({
      bunkMade: false,
      hatchOpen: false,
      cleanCup: false,
      deskLit: false,
      letterSent: false,
      chart: [],
      porthole: "dock",
    })
  })

  it("derives props from completed actions and course", () => {
    let v = startVoyage("2026-12-19")
    for (const id of ["bed", "galley"]) v = finish(v, id)
    const scene = cabinScene({ ...v, course: "flower" })
    expect(scene).toMatchObject({ bunkMade: true, hatchOpen: false, cleanCup: true, porthole: "flower" })
    expect(scene.chart).toEqual(["green", "green"])
  })

  it("resets the props on a new day but keeps the stars", () => {
    const v = rollDay(finish(startVoyage("2026-12-19"), "bed"), "2026-12-20")
    expect(cabinScene(v)).toMatchObject({ bunkMade: false, chart: ["green"] })
  })
})
