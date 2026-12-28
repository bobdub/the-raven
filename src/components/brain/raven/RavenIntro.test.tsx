import { useState } from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it } from "vitest"
import { INTRO_STEPS } from "../../../lib/raven/intro"
import { INTROS } from "../../../lib/raven/introLines"
import { findsFor } from "../../../lib/raven/pages"
import { resetPrefs } from "../../../lib/raven/prefs"
import { applyAction, rollDay, startVoyage, type Voyage } from "../../../lib/raven/voyage"
import { RavenPanel } from "./RavenPanel"
import { turnPage } from "./turnPage.testing"

const DAY = "2026-12-28"
const after = (n: number) => new Date(Date.parse(`${DAY}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)
let now: Voyage
function App({ from = startVoyage(DAY) }: { from?: Voyage }) {
  const [v, setV] = useState(from)
  now = v
  return <RavenPanel layout="app" voyage={v} onAction={(a) => setV((cur) => applyAction(cur, a))} />
}
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }))
const tabs = () => within(screen.getByRole("navigation", { name: "Pages" })).getAllByRole("button").map((b) => b.textContent!.replace(/^.\uFE0E/, ""))
/** Everybody with a line on the page, apart from Roger inside the folded Sick Bay. */
const speaking = () => new Set([...document.querySelectorAll(".raven-line strong, .raven-panel__say strong")].filter((s) => !s.closest("details:not([open])")).map((s) => s.textContent))
const at = (had: number, n: number): Voyage => ({ ...rollDay(startVoyage(DAY), after(n)), care: { met: true }, intro: { from: DAY, had: INTRO_STEPS.slice(0, had).map((s) => s.id) } })

beforeEach(() => {
  localStorage.clear()
  resetPrefs()
})

describe("Captain Otto showing somebody round", () => {
  it("goes from Bob to Otto to one task, with help on the page all the way", async () => {
    render(<App />)
    expect(screen.getByText("Find a local helpline")).toBeInTheDocument()
    await press("Hello, Bob")
    expect(screen.getByRole("heading", { name: "Captain Otto" })).toHaveFocus()
    expect(screen.getByText("Find a local helpline")).toBeInTheDocument()
    await press("Hello, Captain")
    expect(tabs()).toEqual(["Today", "Care", "You"])
    expect(screen.getByRole("button", { name: "Get out of bed" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Captain Otto" })).toBeInTheDocument()
    expect(screen.getByText("Find a local helpline")).toBeInTheDocument()
    for (const gone of ["Bob", "Around the ship", "Not sure where to start?"]) expect(screen.queryByText(gone, { selector: "h3, summary" })).toBeNull()
    expect(document.getElementById("raven-scene")).toBeNull()
    await press("Get out of bed")
    expect(speaking()).toEqual(new Set(["Captain Otto", "Bob"]))
    expect(now.stars).toHaveLength(1)
  })

  it("introduces Mike, who brings the Crew page with three people on it", async () => {
    render(<App from={at(2, 4)} />)
    expect(tabs()).toEqual(["Today", "Care", "Stars", "You"])
    await press("Hello, Mike")
    expect(screen.getByRole("heading", { name: "This is Mike" })).toHaveFocus()
    expect(tabs()).toEqual(["Today", "Care", "Crew", "Stars", "You"])
    await press("Take me there")
    expect(screen.getByRole("heading", { name: "Meet the crew" })).toHaveFocus()
    expect(within(screen.getByRole("list", { name: "Crew" })).getAllByRole("listitem")).toHaveLength(3)
    expect(within(screen.getByRole("group", { name: "Who to write to" })).getAllByRole("button")).toHaveLength(3)
  })

  it.each([
    ["botty", "Yes, please", "wallet", true],
    ["botty", "Just Botty, thanks", "wallet", undefined],
    ["swarm", "Yes, please", "crew", true],
    ["swarm", "No lessons, thanks", "crew", undefined],
  ] as const)("offers what comes with %s, and “%s” is an answer", async (id, answer, path, on) => {
    const i = INTRO_STEPS.findIndex((s) => s.id === id)
    render(<App from={at(i, INTRO_STEPS[i].on)} />)
    await press(answer)
    expect(now.paths?.[path]).toBe(on)
    expect(now.intro?.had.includes(id) ?? true).toBe(true)
    await press("Take me there")
    if (on) expect(screen.getByRole("heading", { level: 2, name: path === "wallet" ? /Wallet/ : "Join the crew" })).toBeInTheDocument()
  })

  it("leads to whatever has just been introduced, and Find to everything so far", async () => {
    for (const [i, { id, on }] of INTRO_STEPS.entries()) {
      const { unmount } = render(<App from={at(i, on)} />)
      const it = INTROS[id]
      await press(it.offer ? it.offer.no : it.yes)
      await press("Take me there")
      if (it.at.at) expect(document.activeElement?.id, id).toBe(it.at.at)
      for (const f of findsFor(now)) {
        if (f.ready && !f.ready(now)) continue
        await turnPage("You")
        if (!screen.queryByText("Find anything in the app")) await press("More")
        await userEvent.click(screen.getByText("Find anything in the app"))
        await press(f.label)
        expect(document.activeElement?.id, `${id}: ${f.label}`).toBe(f.at)
      }
      unmount()
    }
  }, 60000)

  it("waits on a hard day, and only people they’ve met sit down", async () => {
    render(<App from={{ ...at(2, 4), care: { met: true, moods: [{ id: "m", day: after(4), mood: 1 }] } }} />)
    expect(screen.queryByRole("button", { name: "Hello, Mike" })).toBeNull()
    await press("Sit with the crew")
    for (let n = 0; n < 6; n++) {
      await press("Stay a bit longer")
      expect([...speaking()].filter((who) => who !== "Captain Otto" && who !== "Bob")).toEqual([])
    }
  })

  it("shows everything the moment it’s asked for", async () => {
    render(<App from={at(0, 0)} />)
    await turnPage("You")
    await press("Show me everything now")
    expect(now.intro).toBeUndefined()
    expect(tabs()).toEqual(["Today", "Care", "Crew", "Stars", "More"])
  })
})
