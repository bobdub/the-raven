/**
 * The Raven · locking words with a phrase. Used by Botty's
 * practice box and by a saved copy of a voyage.
 *
 * AES-GCM, with a key made from the phrase by PBKDF2. The phrase is never
 * kept, so nobody can reset it.
 */
export interface Locked {
  /** PBKDF2 rounds, kept with the box so the number can rise later. */
  rounds: number
  salt: string
  iv: string
  data: string
}

export const MIN_PHRASE = 8
const ROUNDS = 600_000
const MAX_ROUNDS = 5_000_000

export const lockSupported = (): boolean => !!globalThis.crypto?.subtle

/** Forgives extra spaces and different keyboards' accents, and nothing else. */
const tidy = (phrase: string) => phrase.normalize("NFKC").trim().replace(/\s+/g, " ")

export const phraseLongEnough = (phrase: string): boolean => tidy(phrase).length >= MIN_PHRASE

function toBase64(bytes: Uint8Array): string {
  let s = ""
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}

const fromBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

export function isLocked(x: unknown): x is Locked {
  const l = x as Locked
  return (
    !!l && typeof l === "object" && Number.isInteger(l.rounds) && l.rounds > 0 && l.rounds <= MAX_ROUNDS &&
    [l.salt, l.iv, l.data].every((s) => typeof s === "string" && s.length > 0 && /^[A-Za-z0-9+/]+=*$/.test(s))
  )
}

async function keyFrom(phrase: string, salt: Uint8Array<ArrayBuffer>, rounds: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(tidy(phrase)), "PBKDF2", false, ["deriveKey"])
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: rounds }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"])
}

export async function lock(text: string, phrase: string): Promise<Locked> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFrom(phrase, salt, ROUNDS), new TextEncoder().encode(text))
  return { rounds: ROUNDS, salt: toBase64(salt), iv: toBase64(iv), data: toBase64(new Uint8Array(data)) }
}

/** The words inside, or null when the phrase doesn't fit. */
export async function unlock(box: Locked, phrase: string): Promise<string | null> {
  try {
    const key = await keyFrom(phrase, fromBase64(box.salt), box.rounds)
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(box.iv) }, key, fromBase64(box.data)))
  } catch {
    return null
  }
}
