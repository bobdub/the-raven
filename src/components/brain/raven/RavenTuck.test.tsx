import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, it } from "vitest"
import { findsFor } from "../../../lib/raven/pages"
import { resetPrefs } from "../../../lib/raven/prefs"
import { applyAction, finish, startVoyage, type Voyage } from "../../../lib/raven/voyage"
import { RavenPanel } from "./RavenPanel"
import { turnPage } from "./turnPage.testing"

const DAY = "2026-12-24"
const everyPath = { voyage: true, crew: true, wallet: true }
const fresh = (): Voyage => ({ ...startVoyage(DAY), care: { met: true }, paths: everyPath })
const settled = (): Voyage => ({
  ...["bed", "shower", "kitchen"].reduce((v, id) => finish(v, id), fresh()),
  aside: [{ goal: { id: "own-1", label: "Water the plant" }, day: DAY, why: "rest" }],
  care: { met: true, friends: { mike: { days: 3, last: DAY } }, trips: Array.from({ length: 4 }, () => ({ day: "2026-12-18", back: 0, heard: true as const })) },
})
function App({ from }: { from: Voyage }) {
  const [v, setV] = useState(from)
  return <RavenPanel layout="app" voyage={v} onAction={(a) => setV((cur) => applyAction(cur, a))} />
}
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }))
const fold = (title: string) => screen.getByText(title, { selector: "summary" }).closest("details")!
const bar = () => within(screen.getByRole("navigation", { name: "Pages" })).getAllByRole("button")

beforeEach(() => {
  localStorage.clear()
  resetPrefs()
})

describe("calmer pages", () => {
  it("never has more than five buttons in the bar, whichever paths are on", () => {
    for (const voyage of [true, false])
      for (const crew of [true, false])
        for (const wallet of [true, false]) {
          const { unmount } = render(<App from={{ ...fresh(), paths: { voyage, crew, wallet } }} />)
          expect(bar().length).toBeLessThanOrEqual(5)
          unmount()
        }
  })

  it("starts with the task, and everything else a press away", async () => {
    render(<App from={fresh()} />)
    expect(screen.getByRole("button", { name: "Get out of bed" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Look at the bunk" })).toBeNull()
    expect(screen.queryByRole("button", { name: "Give me a stretch" })).toBeNull()
    await press("More choices")
    expect(screen.getByRole("button", { name: "Give me a stretch" })).toBeInTheDocument()
    await userEvent.click(screen.getByText("Around the ship"))
    expect(screen.getByRole("button", { name: "Look at the bunk" })).toBeInTheDocument()
    // A fold stays as it was left.
    await turnPage("Care")
    await turnPage("Today")
    expect(fold("Around the ship").open).toBe(true)
  })

  it.each([
    ["on the first day", fresh],
    ["later on", settled],
  ])("leads to everything by name %s", async (_when, from) => {
    const v = from()
    render(<App from={v} />)
    for (const f of findsFor(v)) {
      await press("More")
      await userEvent.click(screen.getByText("Find anything in the app"))
      const list = within(fold("Find anything in the app"))
      if (f.ready && !f.ready(v)) {
        expect(list.queryByRole("button", { name: f.label })).toBeNull()
        continue
      }
      await userEvent.click(list.getByRole("button", { name: f.label }))
      expect(document.activeElement?.id).toBe(f.at)
      for (let el = document.activeElement!.closest("details"); el; el = el.parentElement!.closest("details")) expect(el.open).toBe(true)
    }
  }, 20000)

  it("finds the list on a hard day too", async () => {
    render(<App from={{ ...fresh(), care: { met: true, moods: [{ id: "m", day: DAY, mood: 1 }] } }} />)
    expect(screen.queryByRole("button", { name: "Get out of bed" })).toBeNull()
    await press("More")
    await userEvent.click(screen.getByText("Find anything in the app"))
    await press("Your list")
    expect(screen.getByRole("button", { name: "Get out of bed" })).toBeInTheDocument()
  })

  it("keeps the finder on the You page when every page fits in the bar", async () => {
    render(<App from={{ ...fresh(), paths: { voyage: false, crew: true } }} />)
    expect(screen.queryByRole("button", { name: "More" })).toBeNull()
    await turnPage("You")
    await userEvent.click(screen.getByText("Find anything in the app"))
    expect(screen.queryByRole("button", { name: "Your list" })).toBeNull()
    await press("Swarm Space lessons")
    expect(document.activeElement?.id).toBe("raven-lessons")
  })
})
