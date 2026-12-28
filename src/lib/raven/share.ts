/**
 * The Raven · whether to offer the device's own share menu.
 *
 * On a phone or tablet it lists the apps people talk to their friends in. A
 * computer's share box often lists none of them, and closes without leaving a
 * link behind, so there the player copies instead.
 */
export const hasShareMenu = (): boolean =>
  typeof navigator !== "undefined" &&
  typeof navigator.share === "function" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(pointer: coarse)").matches
