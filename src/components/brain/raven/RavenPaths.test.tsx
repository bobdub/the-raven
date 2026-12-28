import { useState } from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { RavenPanel } from "./RavenPanel"
import { turnPage } from "./turnPage.testing"
import { pathOn, shipPage } from "../../../lib/raven/paths"
import { resetPrefs } from "../../../lib/raven/prefs"
import { applyAction, finish, startVoyage, type Voyage, type VoyageAction } from "../../../lib/raven/voyage"

let now: Voyage
function App({ initial = startVoyage("2026-12-24") }: { initial?: Voyage }) {
  const [v, setV] = useState(initial)
  now = v
  return <RavenPanel layout="app" voyage={v} onAction={(a: VoyageAction) => setV((cur) => applyAction(cur, a))} onReset={() => setV(startVoyage("2026-12-24"))} />
}
const tabs = () => within(screen.getByRole("navigation", { name: "Pages" })).getAllByRole("button").map((b) => b.textContent!.replace(/^.\uFE0E/, ""))
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }))
const go = turnPage

beforeEach(() => {
  localStorage.clear()
  resetPrefs()
})

describe("the two paths", () => {
  it("lets someone learn Swarm Space without a mood, a task or a star", async () => {
    render(<App />)
    await press("Hello, Bob")
    await press("Show me everything now")
    expect(screen.getByRole("button", { name: "Carry on" })).toBeDisabled()
    await press(/^Join the crew/)
    await press("Carry on")
    // Straight to the crew: no breathing, no check-in.
    expect(screen.getByText(/These are the others/)).toBeInTheDocument()
    await press("Next")
    expect(screen.queryByText("Care:")).toBeNull()
    await press("Come aboard")
    expect(screen.getByRole("heading", { level: 2, name: "Join the crew" })).toBeInTheDocument()
    expect(tabs()).toEqual(["Join", "Crew", "Friends", "You"])
    expect(screen.getByRole("heading", { name: "Your first visit to Swarm Space" })).toBeInTheDocument()
    expect(screen.getByText("Find a local helpline")).toBeInTheDocument()
    for (const page of ["Join", "Crew", "You"]) {
      await go(page)
      expect(screen.queryByRole("button", { name: "Get out of bed" })).toBeNull()
      expect(screen.queryByText(/on my list|Keep it gentle/)).toBeNull()
    }
    expect(now.stars).toHaveLength(0)
    expect(now.care?.moods).toBeUndefined()
  })

  it("takes both, and opens on the one used last", async () => {
    const { unmount } = render(<App />)
    await press("Hello, Bob")
    await press("Show me everything now")
    await press(/^My voyage/)
    await press(/^Join the crew/)
    await press("Carry on")
    expect(screen.getByRole("heading", { name: "Settling in" })).toBeInTheDocument()
    await press("Straight to my day")
    expect(screen.getByRole("heading", { level: 2, name: "Today" })).toBeInTheDocument()
    expect(tabs()).toEqual(["Today", "Care", "Join", "Crew", "More"])
    expect(document.body).not.toHaveTextContent("Swarm Space")
    await go("Join")
    await go("You")
    unmount()
    render(<App initial={now} />)
    expect(screen.getByRole("heading", { level: 2, name: "Join the crew" })).toBeInTheDocument()
  })

  it("can just look around", async () => {
    render(<App />)
    await press("Hello, Bob")
    await press("Show me everything now")
    await press("Just look around")
    expect(tabs()).toEqual(["Crew", "Friends", "You"])
    await userEvent.click(screen.getByText("Around the ship"))
    expect(screen.getByRole("button", { name: "Look at the bunk" })).toBeInTheDocument()
    await go("You")
    await press(/^My voyage/)
    expect(tabs()).toEqual(["Today", "Care", "Crew", "Stars", "More"])
  })

  it("keeps everything when a path is switched off and on again", async () => {
    let v = finish(applyAction(startVoyage("2026-12-24"), { type: "care", change: { do: "meet" } }), "bed")
    v = applyAction(v, { type: "care", change: { do: "reflect", id: "r", prompt: "?", text: "It rained" } })
    render(<App initial={v} />)
    // Someone from before the paths stays where they were.
    expect(tabs()).toEqual(["Today", "Care", "Crew", "Stars", "More"])
    await go("You")
    await press(/^My voyage/)
    expect(tabs()).toEqual(["Crew", "Friends", "You"])
    expect(now.stars).toEqual(v.stars)
    await press(/^My voyage/)
    expect({ ...now, paths: undefined }).toEqual({ ...v, paths: undefined })
    await go("Care")
    expect(screen.getByText("Your pages (1)")).toBeInTheDocument()
  })

  it("starts with My voyage for older saves", () => {
    const v = startVoyage("2026-12-24")
    expect([pathOn(v, "voyage"), pathOn(v, "crew"), shipPage(v)]).toEqual([true, false, "today"])
  })
})
