import { expect, it } from "vitest"
import { HELP_ANYWHERE, HELP_PLACES, LOCAL_HELP, guessPlace } from "./localHelp"

it("has the asked-for topics in every country, each with a secure link", () => {
  for (const { id } of HELP_PLACES) {
    if (id === "other") continue
    const topics = LOCAL_HELP[id].map((t) => t.topic).join(" | ")
    for (const wanted of [/Money/, /Parenting/, /mechanics/, /Learning/, /Not sure|not sure/]) expect(topics, id).toMatch(wanted)
  }
  const links = [...Object.values(LOCAL_HELP).flat(), ...HELP_ANYWHERE].flatMap((t) => t.links)
  for (const l of links) {
    expect(l.href).toMatch(/^https:\/\//)
    expect(l.name && l.about).toBeTruthy()
  }
  expect(new Set(links.map((l) => l.href)).size).toBe(links.length)
})

it("starts from the device's time zone, and falls back to the list for anywhere", () => {
  expect(guessPlace("Pacific/Auckland")).toBe("nz")
  expect(guessPlace("Australia/Perth")).toBe("au")
  expect(guessPlace("Europe/London")).toBe("uk")
  expect(guessPlace("America/Toronto")).toBe("ca")
  expect(guessPlace("America/Chicago")).toBe("us")
  expect(guessPlace("America/Sao_Paulo")).toBe("other")
  expect(guessPlace("UTC")).toBe("other")
})
