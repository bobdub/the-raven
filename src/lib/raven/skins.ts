/**
 * The Raven · skins: how the ship looks. bobdub passed on two people's
 * comments on 28 December 2026: that the app was too dark to be a pleasant
 * place, and that people might like to choose how the ship looks. So she is
 * light now, and her first look is one of the others.
 *
 * A skin is only colours and light. It never changes what anything does, costs
 * nothing, is earned by nothing, and lives with the other switches in prefs.ts.
 * The pages' colours are in RavenSkins.css under the same id; the rooms' are
 * here. To add a skin, add it in both, and scripts/skins-check.cjs finds it.
 */
export type SkinId = "morning" | "rosewood" | "lamplight" | "garden" | "sea"

type Stops = readonly (readonly [at: number, colour: string])[]

export interface Skin {
  id: SkinId
  name: string
  /** The mood it suits, for the Mood lights button. */
  mood: string
  about: string
  /** Behind the app while its own styles are still arriving. */
  page: { back: string; ink: string }
  /** What the rooms are built of. */
  ship: { wall: string; panel: string; panel2: string; rib: string; door: string; floor: string; seam: string; cabinet: string; cupboard: string; top: string }
  /** Light in the rooms: all around, from above and below, from the sun, and from the lamps. */
  light: { all: readonly [number, string]; above: string; below: string; soft: number; sun: readonly [number, string]; lamp: number; tavern: number }
  /** Through the glass roof, through the control room's window, and through the porthole. The window stays deep enough up top for the player's own stars. */
  sky: { roof: Stops; window: Stops; porthole: Stops; planet: Stops; stars: number; cloud: number }
  /** The meadow you arrive in. */
  meadow: { fog: string; light: readonly [number, string]; sun: readonly [number, string]; grass: readonly [string, string, string]; sand: string; water: string; wood: string; post: string; trunk: string; pine: string; spike: string; rock: string; hull: readonly [string, string]; words: string }
}

export const SKINS: readonly Skin[] = [
  {
    id: "morning",
    name: "Morning",
    mood: "Bright and cheery",
    about: "Cream, pale timber and the sky through a glass roof.",
    page: { back: "#f9f3e7", ink: "#2c2118" },
    ship: { wall: "#efe2ca", panel: "#f8f0e0", panel2: "#ecdec4", rib: "#c4935a", door: "#dcb884", floor: "#d9b98c", seam: "#b88f5c", cabinet: "#cfa673", cupboard: "#a9c7cf", top: "#fbf4e6" },
    light: { all: [1.6, "#fff4e2"], above: "#e8f4ff", below: "#e2c79c", soft: 1.35, sun: [1.1, "#ffeccb"], lamp: 0, tavern: 1 },
    sky: {
      roof: [[0, "#7dbbe6"], [0.45, "#b4dbf2"], [0.8, "#e6f3f8"], [1, "#fff0d6"]],
      window: [[0, "#2f66a8"], [0.38, "#4f8fcb"], [0.54, "#9fcfeb"], [0.66, "#ffe9c4"], [0.76, "#ffcf8c"]],
      porthole: [[0, "#ffe9c6"], [0.45, "#b9dcf2"], [1, "#6fb0e0"]],
      planet: [[0, "#5fae7c"], [1, "#2f7d86"]],
      stars: 40,
      cloud: 0.16,
    },
    meadow: { fog: "#dcebf2", light: [1.5, "#eaf4ff"], sun: [2.4, "#ffe9c4"], grass: ["#7fb35e", "#94bd66", "#6ca552"], sand: "#ecd8a8", water: "#5fb0d8", wood: "#b98a5a", post: "#8f6640", trunk: "#8a6240", pine: "#5f9a78", spike: "#b79be0", rock: "#a9a59c", hull: ["#3b332e", "#55493f"], words: "in the morning" },
  },
  {
    id: "rosewood",
    name: "Rosewood",
    mood: "Warm and mellow",
    about: "Burgundy timbers, soft pinks and a sunset overhead. Halfway between Morning and Lamplight.",
    page: { back: "#ecd3d3", ink: "#34141d" },
    ship: { wall: "#c98d97", panel: "#e2b3b6", panel2: "#d09aa2", rib: "#6f2439", door: "#8a3348", floor: "#a8736f", seam: "#74404a", cabinet: "#8f3d50", cupboard: "#b5cfc0", top: "#f6e0d9" },
    light: { all: [1.25, "#ffe9e2"], above: "#ffe0e6", below: "#a8636a", soft: 1, sun: [0.9, "#ffd0b0"], lamp: 2, tavern: 0.7 },
    sky: {
      roof: [[0, "#6f5a9c"], [0.45, "#c48fb8"], [0.8, "#f5c0b4"], [1, "#ffdcb4"]],
      window: [[0, "#3a2a66"], [0.38, "#7a4f8c"], [0.54, "#cf86a4"], [0.66, "#ffc2a4"], [0.76, "#ffb07c"]],
      porthole: [[0, "#ffd9b0"], [0.45, "#eba6b0"], [1, "#7d62a4"]],
      planet: [[0, "#a8536a"], [1, "#5f2a4a"]],
      stars: 120,
      cloud: 0.14,
    },
    meadow: { fog: "#ebc4c2", light: [1.3, "#ffe2ea"], sun: [2, "#ffc89c"], grass: ["#b5798c", "#c78f98", "#8f9a72"], sand: "#e8c4a8", water: "#8a7fb8", wood: "#8a4a4e", post: "#5f2a38", trunk: "#5f3038", pine: "#7a8a70", spike: "#e0a0b8", rock: "#a08890", hull: ["#33161f", "#542a36"], words: "at sunset, in a field of pink heather" },
  },
  {
    id: "lamplight",
    name: "Lamplight",
    mood: "Dark and cosy",
    about: "Dark plates, amber lamps and the stars overhead. How she looked at first, and easy on the eyes at night.",
    page: { back: "#120e0b", ink: "#f6ecd9" },
    ship: { wall: "#1d1813", panel: "#241d16", panel2: "#2a221a", rib: "#4a3826", door: "#3a2d20", floor: "#2a2018", seam: "#3a2d20", cabinet: "#2f251b", cupboard: "#3a2f24", top: "#5a4a38" },
    light: { all: [0.9, "#f0d9b5"], above: "#ffe2b0", below: "#2a1c10", soft: 0.6, sun: [0, "#ffeccb"], lamp: 9, tavern: 0.35 },
    sky: {
      roof: [[0, "#05040f"], [0.5, "#120f2c"], [1, "#0a0818"]],
      window: [[0, "#05040f"], [0.5, "#0d0a22"], [1, "#05040f"]],
      porthole: [[0, "#2a1a3a"], [1, "#05040a"]],
      planet: [[0, "#2f6a8f"], [1, "#0d2234"]],
      stars: 420,
      cloud: 0,
    },
    meadow: { fog: "#2c2748", light: [1.1, "#8a80c8"], sun: [1.5, "#ffc0a0"], grass: ["#1f4a26", "#3a3a22", "#285a2c"], sand: "#5a4a34", water: "#3d5a9a", wood: "#6b4f35", post: "#3a2a20", trunk: "#4a3524", pine: "#5a5f86", spike: "#8a80b8", rock: "#2c2a3c", hull: ["#191512", "#2a221b"], words: "at dusk" },
  },
  {
    id: "garden",
    name: "Memory Garden",
    mood: "Dreamy",
    about: "Violet sky, silver timbers and grass that shines.",
    page: { back: "#f5f0fa", ink: "#281f38" },
    ship: { wall: "#e4daf0", panel: "#f3ecfa", panel2: "#ded1ee", rib: "#a99bc4", door: "#c6b4e0", floor: "#cfc6de", seam: "#a698c0", cabinet: "#b8a6d6", cupboard: "#e3b9d2", top: "#fbf7ff" },
    light: { all: [1.6, "#f8f0ff"], above: "#efe6ff", below: "#cdbbe6", soft: 1.3, sun: [1.0, "#ffe4f2"], lamp: 0, tavern: 1 },
    sky: {
      roof: [[0, "#a694e0"], [0.45, "#cdbdf2"], [0.8, "#f0e2f8"], [1, "#ffe6f0"]],
      window: [[0, "#4a3a96"], [0.38, "#7a68c4"], [0.54, "#bfaee8"], [0.66, "#ffdcea"], [0.76, "#ffc2d8"]],
      porthole: [[0, "#ffe4f0"], [0.45, "#d6c4f4"], [1, "#9a86d8"]],
      planet: [[0, "#c8d2dc"], [1, "#8a92b8"]],
      stars: 120,
      cloud: 0.16,
    },
    meadow: { fog: "#e8dcf5", light: [1.5, "#f2eaff"], sun: [2.2, "#ffe4f0"], grass: ["#b9c4cc", "#cbd4d8", "#a8b5c4"], sand: "#e6d8ee", water: "#9a8ce0", wood: "#a99bc4", post: "#8272a4", trunk: "#8272a4", pine: "#b48ccf", spike: "#e58fbd", rock: "#a49cb4", hull: ["#38304a", "#51476a"], words: "under a violet sky, where the grass is silver" },
  },
  {
    id: "sea",
    name: "Sea of Green",
    mood: "Fresh and calm",
    about: "Sea glass, moss and pale water.",
    page: { back: "#edf6f1", ink: "#17292a" },
    ship: { wall: "#d3e8de", panel: "#eaf6f0", panel2: "#c9e2d6", rib: "#6fa58e", door: "#a5d0bd", floor: "#c9d6b8", seam: "#8faa86", cabinet: "#8dbfa9", cupboard: "#f0dcae", top: "#f6fcf9" },
    light: { all: [1.6, "#f0fff8"], above: "#e2fbff", below: "#bfe0c8", soft: 1.3, sun: [1.0, "#fff6d6"], lamp: 0, tavern: 1 },
    sky: {
      roof: [[0, "#6cc3c8"], [0.45, "#a5e0dc"], [0.8, "#dcf5ea"], [1, "#fbf8d8"]],
      window: [[0, "#1f6f7c"], [0.38, "#3f9fa4"], [0.54, "#98d8cf"], [0.66, "#f3f5c8"], [0.76, "#ffe6a0"]],
      porthole: [[0, "#fbf6cc"], [0.45, "#aee4de"], [1, "#56b4ba"]],
      planet: [[0, "#4fae8a"], [1, "#1f7a78"]],
      stars: 40,
      cloud: 0.16,
    },
    meadow: { fog: "#d8efe8", light: [1.5, "#eafff8"], sun: [2.3, "#fff4cc"], grass: ["#6fb98a", "#8cc89a", "#58a87c"], sand: "#e9e2b8", water: "#3fb0a4", wood: "#8fae90", post: "#5f8a72", trunk: "#6a7f5a", pine: "#3f9a80", spike: "#f0a8a0", rock: "#93a8a0", hull: ["#24383a", "#3a5252"], words: "beside a green sea" },
  },
]

export const DEFAULT_SKIN: SkinId = "morning"

/** The skin with this id. Anything unknown, such as one that has been taken out, is the first one. */
export const skinFor = (id: unknown): Skin => SKINS.find((s) => s.id === id) ?? SKINS[0]

/** Dresses the page. RavenSkins.css does the rest. */
export function wearSkin(id: unknown): void {
  if (typeof document === "undefined") return
  const skin = skinFor(id)
  document.documentElement.dataset.ravenSkin = skin.id
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", skin.page.back)
}
