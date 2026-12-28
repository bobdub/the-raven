import { useState } from "react"
import { fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import { RavenPanel } from "./RavenPanel"
import { turnPage } from "./turnPage.testing"
import { AppRoutes } from "../../../App"
import { applyAction, finish, nextDay, rollDay, startVoyage, type Voyage, type VoyageAction } from "../../../lib/raven/voyage"
import { resetAdult } from "../../../lib/raven/paths"
import { resetPrefs } from "../../../lib/raven/prefs"
import { resetTalkCounts } from "../../../lib/raven/talkCount"

/** Each player tap lands a second apart unless a test says otherwise. */
let clock = 0
beforeEach(() => {
  localStorage.clear()
  resetPrefs()
  resetAdult()
  resetTalkCounts()
  clock = 0
  vi.spyOn(performance, "now").mockImplementation(() => (clock += 1000))
})
afterEach(() => vi.restoreAllMocks())

/** The panel plus the shared reducer, as the log route and the cabin use it. */
function Harness({ initial = startVoyage("2026-12-19"), spy }: { initial?: Voyage; spy?: (a: VoyageAction) => void }) {
  const [v, setV] = useState(initial)
  return (
    <RavenPanel
      voyage={v}
      onAction={(a) => {
        spy?.(a)
        setV((cur) => applyAction(cur, a))
      }}
    />
  )
}

describe("RavenPanel", () => {
  it("brings a look-around scene into view and focuses it", async () => {
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    render(<Harness />)
    await userEvent.click(screen.getByRole("button", { name: "Look at the bunk" }))
    const heading = screen.getByRole("heading", { level: 3, name: "Look at the bunk" })
    expect(heading).toHaveFocus()
    expect(scroll).toHaveBeenCalled()
  })

  it("adds a weekly goal that waits until the day is logged", async () => {
    render(<Harness />)
    await userEvent.click(screen.getByRole("button", { name: "Whole list" }))
    await userEvent.click(screen.getByRole("button", { name: "Add my own goals" }))
    await userEvent.type(screen.getByLabelText("New goals, one on each line"), "Parkrun")
    await userEvent.selectOptions(screen.getByLabelText("How often"), "week")
    await userEvent.click(screen.getByRole("button", { name: "Add to the list" }))
    expect(screen.getByText("Once this week, any day you like")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "One task" }))
    for (const name of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen", "Start work", "Send a greeting"]) {
      expect(screen.queryByRole("button", { name: "Parkrun" })).toBeNull()
      await userEvent.click(screen.getByRole("button", { name }))
    }
    expect(screen.getByText(/That’s today logged/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Parkrun" }))
    expect(screen.queryByText("This week, if a day suits")).toBeNull()
  })

  it("keeps the pace gentle from Settings", async () => {
    render(<Harness />)
    await userEvent.click(screen.getByRole("button", { name: "Keep it gentle off" }))
    expect(screen.getByRole("button", { name: "Keep it gentle on" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByText(/You’ve asked the crew to keep it gentle/)).toBeInTheDocument()
  })

  it("offers real help in both layouts, at the bottom, and only as a link", () => {
    for (const layout of ["log", "aboard"] as const) {
      const { unmount } = render(<RavenPanel voyage={startVoyage("2026-12-19")} onAction={vi.fn()} layout={layout} />)
      const help = screen.getByText("Find a local helpline")
      expect(help.closest("details")).not.toHaveAttribute("open")
      expect(help.closest("section")!.lastElementChild).toBe(help.closest("details"))
      const link = screen.getByText("Find a Helpline")
      expect(link).toHaveAttribute("href", "https://findahelpline.com")
      expect(link).toHaveAttribute("rel", "noopener noreferrer")
      unmount()
    }
  })

  it("lists everyday help under the urgent help, for the country somebody picks", async () => {
    render(<RavenPanel voyage={startVoyage("2026-12-19")} onAction={vi.fn()} />)
    await userEvent.click(screen.getByText("Find a local helpline"))
    const urgent = screen.getByText("Find a Helpline")
    expect(urgent.compareDocumentPosition(screen.getByText("Everyday help"))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    await userEvent.selectOptions(screen.getByLabelText("Where are you?"), "New Zealand")
    expect(screen.getByRole("link", { name: "MoneyTalks" })).toHaveAttribute("rel", "noopener noreferrer")
    await userEvent.selectOptions(screen.getByLabelText("Where are you?"), "Canada")
    expect(screen.queryByRole("link", { name: "MoneyTalks" })).toBeNull()
    expect(screen.getByRole("link", { name: "211" })).toHaveAttribute("href", "https://211.ca")
    await userEvent.selectOptions(screen.getByLabelText("Where are you?"), "Somewhere else")
    expect(screen.queryByRole("link", { name: "211" })).toBeNull()
    expect(screen.getByRole("link", { name: "Khan Academy" })).toBeInTheDocument()
  })

  it("lets the player begin without a canvas", () => {
    render(<RavenPanel voyage={startVoyage("2026-12-19")} onAction={vi.fn()} />)
    expect(screen.getByRole("button", { name: "Get out of bed" })).toBeEnabled()
    expect(document.querySelector("canvas")).toBeNull()
  })

  it("shows the quest giver's portrait and line, then the next crew member's", async () => {
    render(<Harness />)
    expect(screen.getAllByRole("img", { name: /^Roger, the voice/ }).length).toBeGreaterThan(0)
    expect(screen.getByText(/The floor’s right there/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Get out of bed" }))
    expect(screen.getByText("From Bob the Cat")).toBeInTheDocument()
    expect(screen.getAllByRole("img", { name: /^Bob the Green Cat/ }).length).toBeGreaterThan(0)
  })

  it("clicks the bunk action, shows the star and offers the shower next", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    expect(screen.getByText(/0 stars/)).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Get out of bed" }))

    expect(screen.getByText(/1 star: 1 green/)).toBeInTheDocument()
    expect(within(screen.getByRole("list", { name: "Stars on the chart" })).getAllByRole("listitem")).toHaveLength(1)
    expect(screen.getByRole("status")).toHaveTextContent("Under the bunk there is one slipper")
    const scene = screen.getByRole("region", { name: "Get out of bed · logged" })
    expect(within(scene).getByText("One member of the crew has successfully left their bunk.")).toBeInTheDocument()
    expect(within(scene).getByText("Log the distance.")).toBeInTheDocument()
    expect(within(scene).getByText("There’s a slipper under the bunk.")).toBeInTheDocument()
    expect(within(scene).getByText(/Green Star on your chart/)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Shower and put on clean clothes" })).toBeEnabled()
    expect(screen.queryByRole("button", { name: "Get out of bed" })).toBeNull()
  })

  it("plays the whole morning from the keyboard alone", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const labels = ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen", "Start work", "Send a greeting"]
    for (const name of labels) {
      const button = screen.getByRole("button", { name })
      button.focus()
      await user.keyboard("{Enter}")
    }
    expect(screen.getByText(/5 stars: 5 green. 1 cluster./)).toBeInTheDocument()
    expect(screen.getByText(/That’s today logged/)).toBeInTheDocument()
    const reward = screen.getByRole("region", { name: "Send a greeting · logged" })
    expect(within(reward).getByText(/I HAVE ISSUED ONE PRACTICE REWARD/)).toBeInTheDocument()
    expect(within(reward).getByText(/Follow the paw prints to the tavern, or ask Dan/)).toBeInTheDocument()
    const aboard = screen.getByRole("region", { name: "Aboard The Raven" })
    expect(within(aboard).getByText(/Slippers found: 2 of 2/)).toBeInTheDocument()
    expect(within(aboard).getByText("A flower grows in a slipper.")).toBeInTheDocument()
    expect(screen.getByText("Practice reward · 1 demo token · no value")).toBeInTheDocument()
  })

  it("offers smaller, other, stretch and later routes with no penalty", async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<Harness spy={spy} />)

    await user.click(screen.getByRole("button", { name: "Make it smaller" }))
    expect(spy).toHaveBeenLastCalledWith({ type: "replace", id: "bed", route: "smaller" })
    expect(screen.getByRole("button", { name: "Sit up and put one foot on the floor" })).toBeEnabled()

    await user.click(screen.getByRole("button", { name: "Back to the usual" }))
    await user.click(screen.getByRole("button", { name: "Later" }))
    expect(spy).toHaveBeenLastCalledWith({ type: "defer", id: "bed" })
    expect(screen.getByRole("button", { name: "Shower and put on clean clothes" })).toBeEnabled()
    expect(screen.getByText(/0 stars/)).toBeInTheDocument()
  })

  it("shows the whole list with reorder, rename, split and a star of the player's choosing", async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<Harness initial={finish(startVoyage("2026-12-19"), "bed")} spy={spy} />)

    await user.click(screen.getByRole("button", { name: "Whole list" }))
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(5)

    await user.click(screen.getByRole("button", { name: /Get out of bed Green Star/ }))
    await user.click(within(screen.getByRole("group", { name: "Arrange Get out of bed" })).getByRole("button", { name: "Star: green" }))
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Gold" }))
    expect(spy).toHaveBeenLastCalledWith({ type: "star", id: "bed", colour: "gold" })
    expect(screen.getByRole("button", { name: /Get out of bed Gold Star/ })).toBeInTheDocument()
    expect(screen.getByText(/1 star: 1 gold/)).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Change or move Start work" }))
    await user.click(screen.getByRole("button", { name: "Change or move Clean the kitchen" }))
    const work = within(screen.getByRole("group", { name: "Arrange Start work" }))
    await user.click(work.getByRole("button", { name: "Move up" }))
    expect(spy).toHaveBeenLastCalledWith({ type: "reorder", id: "work", to: 2 })

    await user.click(within(screen.getByRole("group", { name: "Arrange Start work" })).getByRole("button", { name: "Rename" }))
    await user.type(screen.getByLabelText("New wording"), "Open my laptop")
    await user.click(screen.getByRole("button", { name: "Save wording" }))
    expect(screen.getByRole("button", { name: "Open my laptop" })).toBeEnabled()

    await user.click(within(screen.getByRole("group", { name: "Arrange Clean the kitchen" })).getByRole("button", { name: "Split into small jobs" }))
    await user.type(screen.getByLabelText(/Small jobs/), "cup, bench")
    await user.click(screen.getByRole("button", { name: "Save small jobs" }))
    expect(spy).toHaveBeenLastCalledWith({ type: "split", id: "galley", steps: ["cup", "bench"] })
  })

  it("drops finished goals to footnotes with their reward, in the order logged", async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    const v = ["work", "bed", "wash", "greeting"].reduce(finish, startVoyage("2026-12-19"))
    render(<Harness initial={v} spy={spy} />)
    expect(screen.queryByRole("list", { name: "Done today" })).toBeNull()
    await user.click(screen.getByRole("button", { name: "Whole list" }))

    const tasks = screen.getByRole("list", { name: "Today’s tasks" })
    expect(within(tasks).getAllByRole("listitem")).toHaveLength(1)
    const notes = () => within(screen.getByRole("list", { name: "Done today" })).getAllByRole("listitem").map((li) => li.textContent)
    expect(notes()).toEqual(["✓ Start work ★ Green Star ", "✓ Get out of bed ★ Green Star ", "✓ Shower and put on clean clothes ★ Green Star ", "✓ Send a greeting ★ Green Star "])

    await user.click(within(tasks).getByRole("button", { name: "Clean the kitchen" }))
    expect(notes()[4]).toBe("✓ Clean the kitchen ★ Green Star ✦ Star cluster · 1 demo token, no value")
    expect(screen.queryByRole("list", { name: "Today’s tasks" })).toBeNull()
    expect(screen.getByText(/That’s today logged/)).toBeInTheDocument()
  })

  it("moves an open goal past the finished ones between it and its neighbour", async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<Harness initial={["wash", "galley"].reduce(finish, startVoyage("2026-12-19"))} spy={spy} />)
    await user.click(screen.getByRole("button", { name: "Whole list" }))
    for (const name of ["Get out of bed", "Start work", "Send a greeting"]) await user.click(screen.getByRole("button", { name: `Change or move ${name}` }))
    expect(within(screen.getByRole("group", { name: "Arrange Get out of bed" })).getByRole("button", { name: "Move up" })).toBeDisabled()
    await user.click(within(screen.getByRole("group", { name: "Arrange Start work" })).getByRole("button", { name: "Move up" }))
    expect(spy).toHaveBeenLastCalledWith({ type: "reorder", id: "work", to: 0 })
    await user.click(within(screen.getByRole("group", { name: "Arrange Start work" })).getByRole("button", { name: "Move down" }))
    const order = within(screen.getByRole("list", { name: "Today’s tasks" })).getAllByRole("group", { name: /^Arrange/ })
    expect(order.map((g) => g.getAttribute("aria-label"))).toEqual(["Arrange Get out of bed", "Arrange Start work", "Arrange Send a greeting"])
  })

  it("lets the player choose a star in a popup, without asking why", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    expect(screen.queryByRole("dialog")).toBeNull()
    await user.click(screen.getByRole("button", { name: "Star: green" }))
    const popup = screen.getByRole("dialog", { name: "Which star is this one?" })
    expect(popup).toHaveTextContent("Get out of bed")
    expect(popup).toHaveTextContent("Nobody sees your reasons")
    await user.click(within(popup).getByRole("button", { name: "Silver" }))
    expect(screen.queryByRole("dialog")).toBeNull()

    await user.click(screen.getByRole("button", { name: "Star: silver" }))
    expect(within(screen.getByRole("dialog")).getByRole("button", { name: "Silver" })).toHaveAttribute("aria-pressed", "true")
    await user.click(screen.getByRole("button", { name: "Close" }))
    expect(screen.queryByRole("dialog")).toBeNull()

    // And straight after finishing, beside the star that landed.
    await user.click(screen.getByRole("button", { name: "Get out of bed" }))
    const scene = document.getElementById("raven-scene")!.closest("section")!
    expect(scene).toHaveTextContent("Silver Star on your chart")
    await user.click(within(scene).getByRole("button", { name: "Gold" }))
    expect(scene).toHaveTextContent("Gold Star on your chart")
    expect(screen.getByText(/1 star: 1 gold/)).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Close this scene" }))
  })

  it("lets the player change their goal at any time", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole("button", { name: "Change goal" }))
    const input = screen.getByLabelText("Goal")
    await user.clear(input)
    await user.type(input, "Be gentle with myself")
    await user.click(screen.getByRole("button", { name: "Save goal" }))
    expect(screen.getByText("Be gentle with myself")).toBeInTheDocument()
  })

  it("offers Otto's two courses once a Silver Star is on the chart", async () => {
    const user = userEvent.setup()
    const onAction = vi.fn()
    const base = startVoyage("2026-12-19")
    const v: Voyage = { ...base, stars: [{ source: "milestone:1", colour: "silver", occurrence: null }] }
    const { rerender } = render(<RavenPanel voyage={v} onAction={onAction} />)

    expect(screen.getByText("Practice reward · 1 demo token · no value")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /Ask Dan to plant the flower/ }))
    expect(onAction).toHaveBeenCalledWith({ type: "chooseCourse", course: "flower" })
    expect(screen.getByRole("button", { name: /Follow the paw prints/ })).toBeEnabled()

    rerender(<RavenPanel voyage={{ ...v, course: "flower", setOffDay: "2026-12-20" }} onAction={onAction} />)
    expect(screen.queryByRole("button", { name: /Ask Dan to plant the flower/ })).toBeNull()
    expect(screen.getByText(/Course set: ask dan to plant the flower/)).toBeInTheDocument()
    expect(screen.getByRole("region", { name: "Ask Dan to plant the flower" })).toHaveTextContent("forty per cent flower")
  })

  it("gives every control a text name", async () => {
    const user = userEvent.setup()
    render(<Harness initial={finish(startVoyage("2026-12-19"), "bed")} />)
    await user.click(screen.getByRole("button", { name: "Whole list" }))
    for (const b of screen.getAllByRole("button")) expect(b).toHaveAccessibleName()
  })
})

describe("Voyage 1 play", () => {
  it("ignores the second tap of a double tap, so the next goal is not ticked", async () => {
    vi.spyOn(performance, "now").mockImplementation(() => (clock += 100))
    const spy = vi.fn()
    render(<Harness spy={spy} />)
    await userEvent.dblClick(screen.getByRole("button", { name: "Get out of bed" }))
    expect(spy.mock.calls.filter(([a]) => a.type === "finish")).toEqual([[{ type: "finish", id: "bed" }]])
    clock += 1000
    await userEvent.click(screen.getByRole("button", { name: "Shower and put on clean clothes" }))
    expect(spy.mock.calls.filter(([a]) => a.type === "finish")).toHaveLength(2)
  })

  it("finds the other slipper with Edworthy and a flower with Dan", async () => {
    const user = userEvent.setup()
    render(<Harness initial={finish(startVoyage("2026-12-19"), "bed")} />)
    await user.click(screen.getByRole("button", { name: "Whole list" }))
    await user.click(screen.getByRole("button", { name: "Start work" }))
    const scene = screen.getByRole("region", { name: "Start work · logged" })
    expect(within(scene).getByText(/resting my flask on/)).toBeInTheDocument()
    expect(within(scene).getByText("Both slippers located. The wallet remains at large.")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Send a greeting" }))
    expect(screen.getByRole("region", { name: "Send a greeting · logged" })).toHaveTextContent("It’s a vase.")
  })

  it("gives a split step its own star and line, and the parent counts once", async () => {
    const user = userEvent.setup()
    render(<Harness initial={applyAction(startVoyage("2026-12-19"), { type: "split", id: "bed", steps: ["sit up", "feet down"] })} />)
    await user.click(screen.getByRole("button", { name: "sit up" }))
    expect(screen.getByRole("region", { name: "sit up · one step" })).toHaveTextContent("Partial ascent logged")
    await user.click(screen.getByRole("button", { name: "feet down" }))
    expect(screen.getByText(/2 stars: 2 green/)).toBeInTheDocument()
    expect(screen.getByText(/1 of 5 goals logged/)).toBeInTheDocument()
  })

  it("lets the player add, tick and remove their own goal", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole("button", { name: "Whole list" }))
    await user.click(screen.getByRole("button", { name: "Add my own goals" }))
    await user.type(screen.getByLabelText("New goals, one on each line"), "Water the plant")
    await user.click(screen.getByRole("button", { name: "Add to the list" }))
    await user.click(screen.getByRole("button", { name: "Water the plant" }))
    expect(screen.getByText(/1 star: 1 green/)).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /Water the plant Green Star/ }))
    await user.click(within(screen.getByRole("group", { name: "Arrange Water the plant" })).getByRole("button", { name: "Take off the list" }))
    expect(screen.queryByText("Water the plant")).toBeNull()
    expect(screen.getByText(/1 star: 1 green/)).toBeInTheDocument()
  })

  it("sets up a long day quickly, sorted by part of the day, and remembers the whole list", async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Harness />)
    await user.click(screen.getByRole("button", { name: "Whole list" }))
    await user.click(screen.getByRole("button", { name: "Add my own goals" }))
    await user.selectOptions(screen.getByLabelText("Part of the day"), "evening")
    await user.type(screen.getByLabelText("New goals, one on each line"), "Water the plant{enter}Phone my daughter")
    await user.click(screen.getByRole("button", { name: "Add to the list" }))
    const evening = within(screen.getByRole("list", { name: "Today’s tasks: evening" }))
    expect(evening.getAllByRole("listitem")).toHaveLength(2)
    expect(within(screen.getByRole("list", { name: "Today’s tasks: any time" })).getAllByRole("listitem")).toHaveLength(5)
    await user.click(screen.getByText("Pick from some ideas"))
    await user.click(screen.getByRole("button", { name: "+ Take a shower" }))
    expect(screen.getByRole("button", { name: "✓ Take a shower" })).toBeDisabled()
    expect(within(screen.getByRole("list", { name: "Today’s tasks: morning" })).getByRole("button", { name: "Take a shower" })).toBeEnabled()
    unmount()
    render(<Harness />)
    expect(screen.getByRole("button", { name: "Whole list" })).toHaveAttribute("aria-pressed", "true")
  })

  it("talks to the crew and invites Death only on request", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    expect(screen.queryByText(/Kettle’s on/)).toBeNull()
    await user.click(screen.getByRole("button", { name: "Invite Death for tea" }))
    expect(screen.getByRole("region", { name: "Tea with Death" })).toHaveTextContent("Kettle’s on. I’m off duty.")
    await user.click(screen.getByRole("button", { name: "Look at the towels" }))
    expect(screen.getByRole("region", { name: "Look at the towels" })).toHaveTextContent("asleep on the only clean towel")
  })

  it("shows the crew member and something new on every talk", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const said: string[] = []
    for (let i = 0; i < 6; i++) {
      await user.click(screen.getByRole("button", { name: "Talk to Bob the Cat" }))
      const scene = screen.getByRole("region", { name: "Talking with Bob the Cat" })
      expect(scene.querySelector('[data-crew="bob"]')).not.toBeNull()
      said.push(within(scene).getByRole("list", { name: "What the crew says" }).textContent ?? "")
    }
    expect(new Set(said).size).toBe(6)
  })

  it("turns crew dialogue off and still says what changed", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole("button", { name: "Only if I ask" }))
    await user.click(screen.getByRole("button", { name: "Get out of bed" }))
    const scene = screen.getByRole("region", { name: "Get out of bed · logged" })
    expect(within(scene).queryByText("Log the distance.")).toBeNull()
    expect(within(scene).getByText(/Under the bunk there is one slipper/)).toBeInTheDocument()
  })

  it("still answers when somebody talks to the crew at “Only if I ask”", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole("button", { name: "Only if I ask" }))
    await user.click(screen.getByRole("button", { name: "Talk to Mike" }))
    const scene = screen.getByRole("region", { name: "Talking with Mike" })
    expect(within(scene).getByRole("list", { name: "What the crew says" })).toBeInTheDocument()
  })

  it("lets you overhear the next room at “Never stop”", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole("button", { name: "Never stop" }))
    await user.click(screen.getByRole("button", { name: "Get out of bed" }))
    expect(screen.getByRole("list", { name: "What you overhear" })).toBeInTheDocument()
  })

  it("resets the voyage only after a second, explicit confirmation", async () => {
    const user = userEvent.setup()
    const onReset = vi.fn()
    render(<RavenPanel voyage={finish(startVoyage("2026-12-19"), "bed")} onAction={vi.fn()} onReset={onReset} storage="private" />)
    await user.click(screen.getByRole("button", { name: "Reset my voyage" }))
    expect(onReset).not.toHaveBeenCalled()
    await user.click(screen.getByRole("button", { name: "Keep my voyage" }))
    await user.click(screen.getByRole("button", { name: "Reset my voyage" }))
    await user.click(screen.getByRole("button", { name: "Yes, reset my voyage" }))
    expect(onReset).toHaveBeenCalledTimes(1)
    expect(screen.getByText(/Saved privately on this device only/)).toBeInTheDocument()
  })

  it("welcomes a player back after a month with nothing overdue", () => {
    const v = { ...finish(startVoyage("2026-11-19"), "bed"), day: "2026-12-19" }
    render(<RavenPanel voyage={v} onAction={vi.fn()} today="2026-12-19" />)
    const scene = screen.getByRole("region", { name: "Welcome back" })
    expect(scene).toHaveTextContent("You were away 30 days")
    expect(scene).toHaveTextContent("Nothing was lost while you were away")
    expect(screen.getByRole("button", { name: "Get out of bed" })).toBeEnabled()
  })

  it("keeps the first goal one action away in the cabin layout", async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<RavenPanel voyage={startVoyage("2026-12-19")} onAction={spy} layout="aboard" />)
    const first = screen.getAllByRole("button")[0]
    expect(first).toHaveAccessibleName("Change goal")
    await user.click(screen.getByRole("button", { name: "Get out of bed" }))
    expect(spy).toHaveBeenCalledWith({ type: "finish", id: "bed" })
  })
})

describe("cabin extras", () => {
  it("opens the star chart, look around, crew, settings and reset one at a time", async () => {
    const user = userEvent.setup()
    render(<RavenPanel voyage={finish(startVoyage("2026-12-19"), "bed")} onAction={vi.fn()} onReset={vi.fn()} layout="aboard" storage="private" />)
    const summaries = ["Star chart", "Slippers and clues", "Look around", "Talk to the crew", "Settings", "Reset"]
    for (const s of summaries) expect(screen.getByText(s, { selector: "summary" })).toBeInTheDocument()
    expect(screen.queryByText(/1 star: 1 green/)).toBeNull()
    expect(screen.queryByRole("button", { name: "Only if I ask" })).toBeNull()

    await user.click(screen.getByText("Star chart", { selector: "summary" }))
    expect(screen.getByText(/1 star: 1 green/)).toBeInTheDocument()

    await user.click(screen.getByText("Settings", { selector: "summary" }))
    expect(screen.getByRole("button", { name: "Only if I ask" })).toBeInTheDocument()
    expect(screen.queryByText(/1 star: 1 green/)).toBeNull()
    expect(screen.queryByRole("button", { name: "Reset my voyage" })).toBeNull()

    await user.click(screen.getByText("Reset", { selector: "summary" }))
    expect(screen.getByRole("button", { name: "Reset my voyage" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Only if I ask" })).toBeNull()
  })
})

describe("/raven route", () => {
  it("lazy-loads only the ship log, with no canvas", async () => {
    render(
      <MemoryRouter initialEntries={["/raven"]}>
        <AppRoutes />
      </MemoryRouter>,
    )
    // Adults only, here as well as at the front door, and nothing of the game is shown before the answer.
    const yes = await screen.findByRole("button", { name: "I’m 18 or over. Carry on" })
    expect(screen.queryByText(/Voyage 1/)).toBeNull()
    expect(screen.getByText("Find a local helpline")).toBeInTheDocument()
    await userEvent.click(yes)
    expect(await screen.findByRole("heading", { name: "Ship log" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Get out of bed" })).toBeEnabled()
    expect(document.querySelector("canvas")).toBeNull()
  })

  it("opens the self-care app at the front door, without 3D or tokens", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <AppRoutes />
      </MemoryRouter>,
    )
    // The ship first, then through the portal.
    expect(await screen.findByRole("img", { name: /The Raven hovering over a dock/ })).toBeInTheDocument()
    expect(screen.queryByText(/I’m Bob/)).toBeNull()
    // Adults only, asked once.
    await userEvent.click(screen.getByRole("button", { name: "I’m under 18" }))
    expect(screen.queryByRole("button", { name: /Step aboard/ })).toBeNull()
    expect(screen.getByText("Find a local helpline")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Back" }))
    await userEvent.click(screen.getByRole("button", { name: "I’m 18 or over. Step aboard" }))
    await userEvent.click(screen.getByRole("button", { name: "Go straight in" }))
    // Bob says hello once, and one button always goes straight to the day.
    expect(await screen.findByText(/I’m Bob/)).toBeInTheDocument()
    expect(screen.getByText("Find a local helpline")).toBeInTheDocument()
    for (const name of ["Hello, Bob", "Show me everything now", /^My voyage/, "Carry on", "Straight to my day"]) await userEvent.click(screen.getByRole("button", { name }))
    expect(screen.getByRole("heading", { name: "Today" })).toBeInTheDocument()
    expect(screen.queryByRole("link", { name: /3D/ })).toBeNull()
    for (const name of ["Get out of bed", "Shower and put on clean clothes", "Clean the kitchen", "Start work", "Send a greeting"]) {
      await userEvent.click(screen.getByRole("button", { name }))
    }
    // The fifth goal brings the Silver Star and the choice of course.
    expect(document.getElementById("raven-scene")!.closest("section")).toHaveTextContent("Your stars have drawn together, and a cluster joins the chart.")
    expect(document.getElementById("raven-milestone")).toBeInTheDocument()
    for (const page of ["Today", "Care", "Friends", "Crew", "Stars", "You"]) {
      await turnPage(page)
      const nav = within(screen.getByRole("navigation", { name: "Pages" }))
      if (page === "Friends" || page === "You") expect(nav.getByRole("button", { name: "More" })).toHaveAttribute("aria-current", "true")
      else expect(nav.getByRole("button", { name: page })).toHaveAttribute("aria-current", "page")
      expect(screen.getByRole("heading", { level: 2, name: page })).toBeInTheDocument()
      expect(screen.getByText("Find a local helpline")).toBeInTheDocument()
      expect(document.body).not.toHaveTextContent(/token|practice reward|simulated/i)
      if (page !== "You") expect(document.body).not.toHaveTextContent(/Swarm Space/i)
    }
  })

  it("checks in, writes and keeps a page, and befriends the crew in the app", async () => {
    const AppHarness = () => {
      const [v, setV] = useState(startVoyage("2026-12-24"))
      return <RavenPanel layout="app" voyage={v} onAction={(a) => setV((cur) => applyAction(cur, a))} />
    }
    render(<AppHarness />)
    const go = turnPage
    await userEvent.click(screen.getByRole("button", { name: "Hello, Bob" }))
    await userEvent.click(screen.getByRole("button", { name: "Show me everything now" }))
    await userEvent.click(screen.getByRole("button", { name: /^My voyage/ }))
    await userEvent.click(screen.getByRole("button", { name: "Carry on" }))
    expect(screen.getByRole("button", { name: "Breathe for a minute" })).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Next" }))
    await userEvent.click(screen.getByRole("button", { name: "Rough" }))
    expect(screen.getByRole("list", { name: "What the crew say" })).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Next" }))
    expect(screen.getByText(/These are the others/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Next" }))
    // A hard check-in: no “Start my day”, and company before the list.
    await userEvent.click(screen.getByRole("button", { name: "Come aboard" }))
    await userEvent.click(screen.getByRole("button", { name: "Show my list" }))

    await go("Care")
    await userEvent.type(screen.getByLabelText("Your page"), "It rained")
    await go("Crew")
    await userEvent.click(screen.getByRole("button", { name: "Talk to Mike" }))
    expect(screen.getByText("You’ve met.")).toBeInTheDocument()
    await go("Care")
    expect(screen.getByLabelText("Your page")).toHaveValue("It rained")
    await userEvent.click(screen.getByRole("button", { name: "Keep this page" }))
    expect(screen.getByText("Your pages (1)")).toBeInTheDocument()

    await go("Today")
    await userEvent.click(screen.getByRole("button", { name: "Get out of bed" }))
    await userEvent.click(screen.getByRole("button", { name: "Off you go, Bob" }))
    expect(screen.getByText(/out on a small adventure/)).toBeInTheDocument()
  })

  it("offers company before the list after a hard check-in, and gives the list back when asked", async () => {
    const AppHarness = () => {
      const [v, setV] = useState<Voyage>(() => ({ ...startVoyage("2026-12-24"), care: { met: true } }))
      return <RavenPanel layout="app" voyage={v} onAction={(a) => setV((cur) => applyAction(cur, a))} />
    }
    render(<AppHarness />)
    const go = turnPage
    const press = (name: string) => userEvent.click(screen.getByRole("button", { name }))
    await go("Care")
    expect(document.body).not.toHaveTextContent(/stormy|rainy|cloudy|sunny|weather/i)
    await press("Low")
    await go("Today")
    expect(screen.getByRole("heading", { name: "Company first" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Get out of bed" })).toBeNull()
    await press("Sit with the crew")
    expect(screen.getByText("This is it.")).toBeInTheDocument()
    await press("Stay a bit longer")
    expect(screen.getByText("It’s a warm chart.")).toBeInTheDocument()
    await press("Show my list")
    expect(screen.getByRole("button", { name: "Get out of bed" })).toBeInTheDocument()
    await go("Care")
    await press("Rough")
    await press("Good")
    await go("Today")
    expect(screen.getByRole("button", { name: "Get out of bed" })).toBeInTheDocument()
  })

  it("plays Voyage 2: set off, take on the crew's jobs, find three clues and lift the floorboard", async () => {
    const user = userEvent.setup()
    let v = ["bed", "wash", "galley", "work", "greeting"].reduce(finish, startVoyage("2026-12-19"))
    v = applyAction(v, { type: "chooseCourse", course: "tavern" })
    render(<Harness initial={v} />)

    const chapter = () => document.getElementById("raven-chapter-tavern")!.closest("section")!
    expect(chapter()).toHaveTextContent("sets off in the morning")
    await user.click(within(chapter()).getByRole("button", { name: /Set off now/ }))
    expect(document.getElementById("raven-scene")).toHaveTextContent("Voyage 2 · Under the floorboard")

    for (const label of ["Eat something", "Move for five minutes", "Open one letter"]) {
      await user.click(within(chapter()).getByRole("button", { name: `Add “${label}” to my list` }))
    }
    expect(within(chapter()).queryByRole("button", { name: /Add “Eat something”/ })).toBeNull()
    await user.click(screen.getByRole("button", { name: "Whole list" }))
    for (const label of ["Eat something", "Move for five minutes"]) await user.click(screen.getByRole("button", { name: label }))
    expect(chapter()).toHaveTextContent("Clue 2 of 3 before the floorboard comes up.")
    await user.click(screen.getByRole("button", { name: "Open one letter" }))
    expect(screen.getByRole("heading", { name: "The floorboard" })).toBeInTheDocument()
    expect(chapter()).toHaveTextContent("The floorboard is up.")
    await user.click(within(chapter()).getByRole("button", { name: /Ask Dan to plant the flower/ }))
    expect(document.getElementById("raven-chapter-flower")!.closest("section")).toHaveTextContent("Add “Notice one thing you like” to my list")
  })

  it("shows the crew's pace, today's suggestion and a stretch to try once the pace rises", async () => {
    let v: Voyage = { ...startVoyage("2026-12-01"), pace: { from: "2027-01-01" } }
    for (let i = 0; i < 16; i++) {
      if (i) v = rollDay(v, nextDay(v.day))
      if (i < 15) for (const id of ["bed", "wash", "galley", "work", "greeting"]) v = finish(v, id)
    }
    const spy = vi.fn()
    render(<Harness initial={v} spy={spy} />)
    const card = screen.getByRole("region", { name: /The crew’s pace: Steady hand/ })
    expect(within(card).getByText(/Crew’s suggestion for today: 4 jobs, with one stretch/)).toBeInTheDocument()
    await userEvent.click(within(card).getByRole("button", { name: "Try the stretch" }))
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ type: "replace", route: "stretch" }))
    expect(screen.getByText(/of 6 goals logged|Next star cluster: \d of 6 goals/)).toBeInTheDocument()
  })

  it("opens Botty's chest with the brass key and searches the star book", async () => {
    const user = userEvent.setup()
    let v = applyAction(finish(finish(finish(finish(finish(startVoyage("2026-12-19"), "bed"), "wash"), "galley"), "work"), "greeting"), { type: "chooseCourse", course: "tavern" })
    v = rollDay(v, "2026-12-20")
    for (const id of ["q-tavern-eat", "q-tavern-move", "q-tavern-letter"]) v = finish(applyAction(v, { type: "acceptQuest", id }), id)
    render(<Harness initial={v} />)
    const room = () => document.getElementById("raven-room-bridge")!.closest("section")!
    expect(room()).toHaveTextContent("Botty’s capitals")
    expect(within(room()).getByRole("button", { name: "Add “Set one reminder” to my list" })).toBeEnabled()
    expect(screen.queryByRole("region", { name: "The star book" })).toBeNull()
    await user.click(within(room()).getByRole("button", { name: /Open the chest with the brass key/ }))
    expect(screen.getByRole("heading", { name: "Botty’s chest" })).toBeInTheDocument()
    // A picture that can't load is left out, not shown as a broken frame.
    fireEvent.error(screen.getByRole("img", { name: /Botty’s sea chest standing open/ }))
    expect(screen.queryByRole("img", { name: /Botty’s sea chest standing open/ })).toBeNull()
    expect(screen.getByText("WALLET MOVED FOR SAFEKEEPING. LOCATION: SAFER.")).toBeInTheDocument()
    expect(within(room()).queryByRole("button", { name: /Open the chest/ })).toBeNull()
    const book = screen.getByRole("region", { name: "The star book" })
    expect(within(book).getByText(/9 stars on 7 charts/)).toBeInTheDocument()
    await user.type(within(book).getByRole("searchbox", { name: "Search the star book" }), "kitchen")
    expect(within(book).getByText("One star found.")).toBeInTheDocument()
    expect(within(book).getByText(/Clean the kitchen/)).toBeInTheDocument()
  })
})

describe("the screening wall", () => {
  const player = () => document.querySelector("iframe")

  it("links to the DWMW channel and loads nothing from YouTube until asked", async () => {
    const spy = vi.fn()
    render(<Harness spy={spy} />)
    expect(screen.getByRole("link", { name: "Open the channel on YouTube" })).toHaveAttribute("href", "https://www.youtube.com/@DudeWheresMyWallet")
    expect(player()).toBeNull()

    await userEvent.click(screen.getByRole("button", { name: "Watch episodes here" }))
    expect(player()?.src).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/PpXRIBRxzaM\?playlist=/)
    // One list: Mythtropica and the main show together.
    const queued = new URL(player()!.src).searchParams.get("playlist")!.split(",")
    expect(queued).toEqual(expect.arrayContaining(["NieWGvLflMk", "T--P1ehLpvA"]))
    expect(queued).toHaveLength(8)
    expect(queued[0]).toBe("PpXRIBRxzaM")

    await userEvent.click(screen.getByRole("button", { name: "Close the screen" }))
    expect(player()).toBeNull()
    // Watching is never recorded or rewarded.
    expect(spy).not.toHaveBeenCalled()
  })

  it("opens and takes focus when the cabin screen is clicked", () => {
    const panel = (inspect: { kind: "look"; target: "screen"; nonce: number } | null) => (
      <RavenPanel voyage={startVoyage("2026-12-19")} onAction={vi.fn()} layout="aboard" inspect={inspect} />
    )
    const { rerender } = render(panel(null))
    expect(screen.queryByRole("button", { name: "Watch episodes here" })).toBeNull()
    rerender(panel({ kind: "look", target: "screen", nonce: 1 }))
    expect(screen.getByRole("heading", { name: "The screening wall" })).toHaveFocus()
    expect(player()).toBeNull()
  })
  it("fills the window and plays when the tavern's screen is clicked, every time", async () => {
    // jsdom has no modal dialogs.
    HTMLDialogElement.prototype.showModal = function () { this.open = true }
    HTMLDialogElement.prototype.close = function () { this.open = false; this.dispatchEvent(new Event("close")) }
    const spy = vi.fn()
    const panel = (nonce: number) => (
      <RavenPanel voyage={startVoyage("2026-12-19")} onAction={spy} layout="aboard" inspect={nonce ? { kind: "look", target: "tavernScreen", nonce } : null} />
    )
    const { rerender } = render(panel(0))
    for (const nonce of [1, 2, 3]) {
      rerender(panel(nonce))
      const cinema = screen.getByRole("dialog", { name: /on the tavern screen/ })
      expect(within(cinema).getByTitle(/episodes on YouTube/)).toHaveAttribute("src", expect.stringContaining("autoplay=1"))
      expect(document.querySelectorAll("iframe")).toHaveLength(1)
      await userEvent.click(within(cinema).getByRole("button", { name: "Back to the tavern" }))
      expect(player()).toBeNull()
    }
    expect(screen.queryByText(/Talking with Captain Otto/)).toBeNull()
    expect(spy).not.toHaveBeenCalled()
  })
})

describe("the creator shelves in the app", () => {
  it("opens from Today with nothing done, credits the creator, and rewards nothing", async () => {
    const spy = vi.fn()
    render(<RavenPanel voyage={{ ...startVoyage("2026-12-19"), care: { met: true } }} onAction={spy} layout="app" />)
    await userEvent.click(screen.getByText("Around the ship"))
    await userEvent.click(screen.getByRole("button", { name: "Open the creator shelves" }))
    expect(screen.getByRole("heading", { name: "The creator shelves" })).toHaveFocus()
    expect(document.querySelector("iframe")).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "DWMW Underground" }))
    await userEvent.click(screen.getByRole("button", { name: "Play Dungeon Island" }))
    expect(screen.getByTitle("Dungeon Island, by DWMW Underground, on YouTube")).toHaveAttribute("src", expect.stringContaining("zhZu4j4aH_c"))
    await userEvent.click(screen.getByRole("button", { name: "Navakavada" }))
    expect(screen.getByRole("button", { name: "Play The Buddha’s Journey" })).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Close the screen" }))
    expect(document.querySelector("iframe")).toBeNull()
    expect(spy).not.toHaveBeenCalled()
  })
})

describe("the places Bob has been, and life aboard", () => {
  const app = (heard: number, spy = vi.fn()) => {
    const trips = Array.from({ length: heard }, () => ({ day: "2026-12-18", back: 0, heard: true as const }))
    render(<RavenPanel voyage={{ ...startVoyage("2026-12-19"), care: { met: true, trips } }} onAction={spy} layout="app" />)
    return spy
  }
  it("says nothing about places until Bob has been to one", () => {
    app(2)
    expect(screen.queryByText("Places Bob has been")).toBeNull()
  })
  it("tells the story again, names the episode, and offers the job", async () => {
    const spy = app(3)
    await userEvent.click(screen.getByText("Places Bob has been"))
    await userEvent.click(screen.getByRole("button", { name: "Pirate Bay" }))
    expect(screen.getByText(/Roleplay Adventures, episode 8: the cube door/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Add “Try a stuck job a second way” to my list" }))
    expect(spy).toHaveBeenCalledWith({ type: "acceptQuest", id: "q-place-pirate-bay" })
  })
  it("shows what the crew are doing, and looking changes nothing", async () => {
    const spy = app(0)
    await userEvent.click(screen.getByText("Around the ship"))
    const card = screen.getByRole("region", { name: "Aboard just now" })
    const before = card.textContent
    await userEvent.click(within(card).getByRole("button", { name: "Look somewhere else" }))
    expect(card.textContent).not.toBe(before)
    expect(spy).not.toHaveBeenCalled()
  })
})
