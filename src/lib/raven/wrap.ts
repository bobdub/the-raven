/**
 * The Raven · wrapping something small as text that people can send each
 * other, and finding it again in a pasted message.
 *
 * It isn't locked: anyone who has the message can read it. It only survives
 * the trip, whatever the alphabet, and says when the end got lost.
 *
 * Each use has a mark of its own, such as "RVN" for the Friends page. What
 * comes out could have been made by anybody, so the caller checks its shape.
 */

/** Goes up only if the way of wrapping changes, so an older app can say that it's too old. */
const VERSION = "1"

/** Catches a message that lost its end on the way. */
function check(s: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0
  return h.toString(36).padStart(7, "0").slice(-5)
}

/** `mark` is capital letters only. */
export function wrapData(mark: string, data: unknown): string {
  let bytes = ""
  for (const b of new TextEncoder().encode(JSON.stringify(data))) bytes += String.fromCharCode(b)
  const body = btoa(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
  return `${mark}${VERSION}.${body}.${check(body)}`
}

export type UnwrappedData = { is: "data"; data: unknown } | { is: "none" } | { is: "broken" } | { is: "newer" }

/** Finds what was wrapped in whatever was pasted, a whole message included. */
export function unwrapData(mark: string, text: string): UnwrappedData {
  const m = new RegExp(`${mark}(\\d+)\\.([A-Za-z0-9_-]+)(?:\\.([a-z0-9]{5}))?`).exec(text)
  if (!m) return { is: "none" }
  if (m[1] !== VERSION) return { is: "newer" }
  if (m[3] !== check(m[2])) return { is: "broken" }
  try {
    const bytes = Uint8Array.from(atob(m[2].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))
    return { is: "data", data: JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) }
  } catch {
    return { is: "broken" }
  }
}
