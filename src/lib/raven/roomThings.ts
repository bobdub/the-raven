/**
 * The Raven · things to press in the control room, the galley and the cabin.
 *
 * Each does one small thing and says what happened. Nothing is scored, counted
 * or kept: it's forgotten when the app closes. The ship's rooms and the Today
 * page share the last thing pressed, so a button pressed in one shows in the
 * other. All of it is proposed, not DWMW history (docs/dwmw-canon.md).
 */
import { useSyncExternalStore } from "react"
import type { Line } from "./crew"

export type ThingRoom = "bridge" | "galley" | "cabin"

export interface RoomThing {
  id: string
  label: string
  /** What happens, in plain words. */
  sight: string
  lines: readonly Line[]
}

export interface ThingsInRoom {
  id: ThingRoom
  name: string
  /** What's there, before anything is pressed. */
  about: string
  things: readonly RoomThing[]
}

const t = (id: string, label: string, sight: string, ...lines: Array<[string, string]>): RoomThing => ({ id, label, sight, lines: lines.map(([speaker, text]) => ({ speaker, text })) })

export const ROOM_THINGS: readonly ThingsInRoom[] = [
  {
    id: "bridge",
    name: "Control room",
    about: "Six buttons on a brass panel. One of them does nothing at all, and Roger won’t say which.",
    things: [
      t("dim", "The amber button", "The whole dashboard dims to a glow, and the stars come up in the window.", ["Captain Otto", "That’s better. You can hear them now."]),
      t("star", "The round button", "The bright planet ahead gets closer. It is not a planet. It is a star.", ["Roger", "I had it down as a planet. I have now had it down as a star."], ["Mike", "Dude. Sunglasses."]),
      t("paw", "The small green button", "A green paw appears on every screen.", ["Bob", "That one’s mine."], ["Roger", "It is not on the wiring diagram. She has signed the wiring diagram."]),
      t("tea", "The button marked TEA", "A cup of tea rises out of the console. It is exactly the right temperature.", ["Lord Edworthy", "At last. Somebody has understood engineering."]),
      t("hum", "The button with tape over it", "The ship hums one long, low note, and stops.", ["Captain Otto", "There she is. I’ve been trying to play that all week."], ["Roger", "The tape says “do not press”. It does not say who."]),
      t("nothing", "The plain button", "You press it. It clicks.", ["Roger", "That may be the one. I am not telling."], ["Mike", "Or it did something and we just, like, don’t know yet."]),
    ],
  },
  {
    id: "galley",
    name: "Galley",
    about: "A red kettle, a bread bin and a cupboard of cups.",
    things: [
      t("kettle", "Put the kettle on", "There’s one socket, and Botty is in it. Lord Edworthy swaps the plugs. The kettle opens two teal eyes.", ["Botty", "(from the spout) I AM THE KETTLE NOW. I AM NEARLY BOILING. THIS IS GOING VERY WELL."], ["Lord Edworthy", "Milk, Botty?"]),
      t("bread", "Open the bread bin", "There is no bread. There is a spoon, lying down, with a napkin over it.", ["Robert", "Shh. It’s had a long day of being a spoon."]),
      t("cups", "Count the cups", "Five. You count again. Six.", ["Robert", "Did you count left to right? That’s how you get the sixth."], ["Roger", "I have recorded five and a half."]),
    ],
  },
  {
    id: "cabin",
    name: "Your cabin",
    about: "A brass speaker on the wall. It reaches the whole ship, and Roger answers most of it.",
    things: [
      t("engines", "Call the engines", "The speaker crackles.", ["Roger", "(in a deeper voice) Engines."], ["Roger", "That was also me. I do a voice for it."]),
      t("control", "Call the control room", "Somebody is humming at the other end.", ["Captain Otto", "Nothing’s happening up here. It’s happening beautifully."]),
      t("kitchen", "Call the galley", "Water is running, slowly.", ["Lord Edworthy", "Galley. I am washing a cup. I have been advised to start with one."]),
      t("yourself", "Call your own cabin", "The speaker rings. It’s ringing in here.", ["Roger", "It is for you. It is from you. Shall I put you through?"]),
    ],
  },
]

export const thingsIn = (room: ThingRoom): ThingsInRoom => ROOM_THINGS.find((r) => r.id === room)!

/** The last thing pressed in each room, for as long as the app is open. */
let pressed: Readonly<Partial<Record<ThingRoom, string>>> = {}
const listeners = new Set<() => void>()

export function press(room: ThingRoom, id: string | null) {
  pressed = { ...pressed, [room]: id ?? undefined }
  listeners.forEach((f) => f())
}

/** Presses the next thing along, for the panel, kettle and speaker in the ship. */
export function pressNext(room: ThingRoom) {
  const { things } = thingsIn(room)
  press(room, things[(things.findIndex((x) => x.id === pressed[room]) + 1) % things.length].id)
}

/** What was last pressed there, if anything. */
export const lastPressed = (room: ThingRoom): RoomThing | undefined => thingsIn(room).things.find((x) => x.id === pressed[room])

const subscribe = (f: () => void) => {
  listeners.add(f)
  return () => void listeners.delete(f)
}

export const useLastPressed = (room: ThingRoom) => useSyncExternalStore(subscribe, () => pressed[room], () => undefined)
