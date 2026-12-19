import { useState } from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import { RavenPanel } from "./RavenPanel"
import { AppRoutes } from "../../../App"
import { applyAction, finish, startVoyage, type Voyage, type VoyageAction } from "../../../lib/raven/voyage"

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
  it("lets the player begin without a canvas", () => {
    render(<RavenPanel voyage={startVoyage("2026-12-19")} onAction={vi.fn()} />)
    expect(screen.getByRole("button", { name: "Get out of bed" })).toBeEnabled()
    expect(document.querySelector("canvas")).toBeNull()
  })

  it("shows the quest giver's portrait and line, then the next crew member's", async () => {
    render(<Harness />)
    expect(screen.getByRole("img", { name: /^Mike, a dragon/ })).toBeInTheDocument()
    expect(screen.getByText(/The floor is right there/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Get out of bed" }))
    expect(screen.getByRole("img", { name: /^Bob the Green Cat/ })).toBeInTheDocument()
  })

  it("clicks the bunk action, shows the star and offers the shower next", async () => {
    const user = userEvent.setup()
    render(<Harness />)
    expect(screen.getByText(/0 stars/)).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Get out of bed" }))

    expect(screen.getByText(/1 star: 1 Green/)).toBeInTheDocument()
    expect(within(screen.getByRole("list", { name: "Stars on the chart" })).getAllByRole("listitem")).toHaveLength(1)
    expect(screen.getByRole("status")).toHaveTextContent("Under the bunk is one slipper")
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
    expect(screen.getByText(/6 stars: 5 Green, 1 Silver/)).toBeInTheDocument()
    expect(screen.getByText(/That’s the morning logged/)).toBeInTheDocument()
    const aboard = screen.getByRole("region", { name: "Aboard The Raven" })
    expect(within(aboard).getAllByRole("listitem")).toHaveLength(5)
    expect(within(aboard).getByText("A flower appears in the slipper.")).toBeInTheDocument()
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

  it("shows the whole list with reorder, rename, split and Gold", async () => {
    const user = userEvent.setup()
    const spy = vi.fn()
    render(<Harness initial={finish(startVoyage("2026-12-19"), "bed")} spy={spy} />)

    await user.click(screen.getByRole("button", { name: "Whole list" }))
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(5)

    await user.click(screen.getByRole("button", { name: "Mark Get out of bed Gold" }))
    expect(spy).toHaveBeenLastCalledWith({ type: "markGold", occurrence: "2026-12-19:bed" })
    expect(screen.getByText(/1 star: 0 Green, 0 Silver, 1 Gold/)).toBeInTheDocument()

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
    await user.click(screen.getByRole("button", { name: "Ask DAn to plant the flower" }))
    expect(onAction).toHaveBeenCalledWith({ type: "chooseCourse", course: "flower" })
    expect(screen.getByRole("button", { name: "Follow the paw prints to the tavern" })).toBeEnabled()

    rerender(<RavenPanel voyage={{ ...v, course: "flower" }} onAction={onAction} />)
    expect(screen.queryByRole("button", { name: "Ask DAn to plant the flower" })).toBeNull()
    expect(screen.getByText("The porthole is flowering.")).toBeInTheDocument()
  })

  it("gives every control a text name", async () => {
    const user = userEvent.setup()
    render(<Harness initial={finish(startVoyage("2026-12-19"), "bed")} />)
    await user.click(screen.getByRole("button", { name: "Whole list" }))
    for (const b of screen.getAllByRole("button")) expect(b).toHaveAccessibleName()
  })
})

describe("/raven route", () => {
  it("lazy-loads only the ship log, with no canvas", async () => {
    render(
      <MemoryRouter initialEntries={["/raven"]}>
        <AppRoutes />
      </MemoryRouter>,
    )
    expect(await screen.findByRole("heading", { name: "Ship log" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Get out of bed" })).toBeEnabled()
    expect(document.querySelector("canvas")).toBeNull()
  })
})
