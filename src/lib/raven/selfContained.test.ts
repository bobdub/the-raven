/**
 * One box offers to find a local helpline. Nothing else in the app mentions help from outside (bobdub, 26 December 2026).
 * The same box lists everyday help, from localHelp.ts (bobdub, 28 December 2026).
 * The exception, bobdub's too: the Sick Bay suggests who the player's own people might be (ROLES).
 */
import { expect, it } from "vitest"

const OUTSIDE = /helpline|\bdoctors?\b|\bGPs?\b|pharmac|physician|counsell?or|counsell?ing|therap(y|ist)|psycholog|psychiatr|samaritans|emergency (number|service)|real (help|person|people) (can|now|under|beside)|someone real|somebody real|professional help|moneyhelper|scamwatch|money advice|report (it|a scam) to|\b(your|a) bank\b/i

it("mentions outside help only in the helpline box", () => {
  const files = import.meta.glob<string>(["./**/*.{ts,tsx}", "../../components/brain/raven/**/*.{ts,tsx}", "../../*.{ts,tsx}", "!../../**/*.test.*", "!../../**/*.testing.*"], { query: "?raw", import: "default", eager: true })
  expect(Object.keys(files).length).toBeGreaterThan(80)
  const box = /export function RealHelp\([\s\S]*?\n\}\n/
  expect(files["../../components/brain/raven/RavenPanel.tsx"]).toMatch(box)
  const LIST = "./localHelp.ts"
  expect(files[LIST]).toBeTruthy()
  expect(Object.keys(files).filter((f) => /from "[^"]*localHelp"/.test(files[f]))).toEqual(["../../components/brain/raven/RavenPanel.tsx"])
  const found = Object.entries(files).filter(([file]) => file !== LIST).flatMap(([file, text]) =>
    text
      .replace(box, "")
      .replace(/^const HELPLINES = .*$/m, "")
      .replace(/^export const ROLES: .*$/m, "")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .split("\n")
      .filter((l) => !/^\s*\/\//.test(l) && OUTSIDE.test(l))
      .map((l) => `${file}: ${l.trim().slice(0, 160)}`),
  )
  expect(found).toEqual([])
})
