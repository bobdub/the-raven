/**
 * The Raven · boarding rules and cabin scenery (Voyage 1, task 4).
 *
 * Pure and framework-free, like voyage.ts. Boarding is a private, local view:
 * it never changes sailing state, room membership, the call or the player's
 * public body. Ports to swarm-space at src/lib/raven/boarding.ts.
 */
import { isComplete, type Course, type StarColour, type Voyage } from "./voyage"

/** What the Brain scene knows about the player when they ask to board. */
export interface BoardingContext {
  /** In the shared lobby/village, not inside a project room. */
  lobby: boolean
  /** Within range of the dock beacon. */
  atDock: boolean
  /** Sailing a village boat. Boarding never takes control from a boat. */
  onBoat: boolean
  /** Placing or moving a build. Boarding never interrupts an active build. */
  placing: boolean
  /** Typing in chat or any text field, so a key press is not a boarding request. */
  chatFocus?: boolean
}

export type BoardingBlock = "room" | "boat" | "placing" | "chat" | "range"

/** Plain-language reasons, in the order they are checked. */
export const BLOCK_REASONS: Record<BoardingBlock, string> = {
  room: "The Raven docks in the village. Leave this room to board.",
  boat: "Step off the boat first, then board The Raven.",
  placing: "Finish or cancel your build first, then board The Raven.",
  chat: "Finish typing first, then board The Raven.",
  range: "Walk up to the beacon on the dock to board The Raven.",
}

/** Why the player cannot board right now, or null when they can. */
export function boardingBlock(s: BoardingContext): BoardingBlock | null {
  if (!s.lobby) return "room"
  if (s.onBoat) return "boat"
  if (s.placing) return "placing"
  if (s.chatFocus) return "chat"
  if (!s.atDock) return "range"
  return null
}

export function canBoard(s: BoardingContext): boolean {
  return boardingBlock(s) === null
}

/** Message to show next to the dock, or null when boarding is available. */
export function boardingReason(s: BoardingContext): string | null {
  const b = boardingBlock(s)
  return b ? BLOCK_REASONS[b] : null
}

/** Local-space anchor of the dock, shared by the beacon art and the proximity check. */
export type Anchor = readonly [x: number, z: number]

/** Default boarding radius in world units around the dock anchor. */
export const DOCK_RADIUS = 2.5

/** Ground-plane distance check against the same anchor the art is drawn at. */
export function inRange(player: Anchor, anchor: Anchor, radius = DOCK_RADIUS): boolean {
  const dx = player[0] - anchor[0]
  const dz = player[1] - anchor[1]
  return dx * dx + dz * dz <= radius * radius
}

/** Local boarding session. Not shared with peers. */
export interface BoardingSession {
  aboard: boolean
  /** Times the player has boarded this session, for QA of repeated enter/exit. */
  boardings: number
  /** Reason from the last refused request, shown to the player. */
  refused: string | null
}

export type BoardingEvent =
  /** An explicit tap or key press on the dock. Nothing boards automatically. */
  | { type: "board"; context: BoardingContext }
  /** Leave button, Escape, unmount or an error in the cabin. */
  | { type: "leave" }

export const INITIAL_BOARDING: BoardingSession = { aboard: false, boardings: 0, refused: null }

/**
 * Reducer for boarding. Repeated board or leave events are no-ops and return
 * the same object, so double taps and duplicate handlers cannot stack.
 */
export function boardingReducer(s: BoardingSession, e: BoardingEvent): BoardingSession {
  switch (e.type) {
    case "board": {
      if (s.aboard) return s
      const refused = boardingReason(e.context)
      if (refused) return s.refused === refused ? s : { ...s, refused }
      return { aboard: true, boardings: s.boardings + 1, refused: null }
    }
    case "leave":
      return s.aboard ? { ...s, aboard: false, refused: null } : s
  }
}

/** What the porthole shows. */
export type PortholeView = "dock" | Course

/** Cabin props derived only from completed actions and course. */
export interface CabinScene {
  /** bed: the bunk light is on and the blanket is made. */
  bunkMade: boolean
  /** wash: clean clothes hang by the hatch and the hatch is open to the corridor. */
  hatchOpen: boolean
  /** galley: a clean cup sits on the desk. */
  cleanCup: boolean
  /** work: the desk lamp is lit and the logbook is open. */
  deskLit: boolean
  /** greeting: a sent letter is pinned by the porthole. */
  letterSent: boolean
  /** Star colours pinned to the chart, oldest first, at most 12. */
  chart: StarColour[]
  porthole: PortholeView
}

export const CHART_SLOTS = 12

export function cabinScene(v: Voyage): CabinScene {
  const done = (id: string) => isComplete(v, id)
  return {
    bunkMade: done("bed"),
    hatchOpen: done("wash"),
    cleanCup: done("galley"),
    deskLit: done("work"),
    letterSent: done("greeting"),
    chart: v.stars.slice(-CHART_SLOTS).map((s) => s.colour),
    porthole: v.course ?? "dock",
  }
}
