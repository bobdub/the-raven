/**
 * The Raven · friend codes: eight digits somebody can read out, write down or
 * send, so that a friend can add them.
 *
 * bobdub, 28 December 2026: “allow the profile to assign a 8 digit id code
 * that you can send to a friend”.
 *
 * The Raven has no server, so a code is only a number. It finds nobody and
 * shows nothing about anybody, even if a stranger guesses it. What it does is
 * let two apps agree on one friendship without a link: the friendship's id is
 * made from both codes, so it comes out the same on both sides.
 *
 * The last digit checks the other seven, so a slip of the finger is noticed
 * instead of adding a friend whose messages would never fit.
 */

/** Luhn: catches any one wrong digit, and nearly every swapped pair. */
const checkDigit = (seven: string): number => {
  const sum = [...seven].reverse().reduce((n, d, i) => {
    const x = Number(d) * (i % 2 ? 1 : 2)
    return n + (x > 9 ? x - 9 : x)
  }, 0)
  return (10 - (sum % 10)) % 10
}

export const isCode = (x: unknown): x is string => typeof x === "string" && /^\d{8}$/.test(x) && checkDigit(x.slice(0, 7)) === Number(x[7])

export function newFriendCode(random: (n: number) => Uint32Array = (n) => crypto.getRandomValues(new Uint32Array(n))): string {
  const seven = String(random(1)[0] % 10_000_000).padStart(7, "0")
  return `${seven}${checkDigit(seven)}`
}

/** “1234 5678”, which is easier to read out. */
export const showCode = (code: string): string => `${code.slice(0, 4)} ${code.slice(4)}`

/** Finds a code in whatever was typed or pasted, a whole message included. */
export function findCode(text: string): string | null {
  for (const m of text.normalize("NFKC").matchAll(/(?<!\d)\d(?:[ \u00A0.-]?\d){7}(?![ \u00A0.-]?\d)/g)) {
    const code = m[0].replace(/\D/g, "")
    if (isCode(code)) return code
  }
  return null
}

/** The one friendship two codes make, whichever side works it out. */
export const pairId = (a: string, b: string): string => `c${[a, b].sort().join("")}`
export const isPairId = (id: string): boolean => /^c\d{16}$/.test(id)

export const codeMessage = (code: string, name: string, app: string): string =>
  `${name ? `It’s ${name}. My` : "My"} friend code in The Raven is ${showCode(code)}. To add me, open the Friends page, choose “Add a friend by code” and type it in. The Raven is a free app for looking after yourself. There’s no account to make, and it’s for over-18s:\n${app.replace(/[?#].*$/, "")}`
