import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { describe, expect, it } from "vitest"
import type { EmberBook } from "../../../lib/raven/ember"
import { applyAction, startVoyage, type Voyage } from "../../../lib/raven/voyage"
import { EmberCard } from "./RavenEmber"

const DAY = "2027-06-05"
const days = ["2027-01-01", "2027-01-02", "2027-01-03", "2027-01-04", "2027-01-05"]
const voyage = (ember?: EmberBook): Voyage => ({
  ...startVoyage(DAY),
  care: { days, trips: [{ day: days[0], back: 0, heard: true }, { day: days[0], back: 0, heard: true }], emberMet: true, ember },
})
function Card({ from }: { from: Voyage }) {
  const [v, setV] = useState(from)
  return <EmberCard voyage={v} onAction={(a) => setV((x) => applyAction(x, a))} motion={false} />
}

describe("Ember's card", () => {
  it("does each thing once, says what happened, and shows it again when asked", async () => {
    const user = userEvent.setup()
    render(<Card from={voyage()} />)
    await user.click(screen.getByRole("button", { name: "Feed her" }))
    expect(screen.getByRole("status")).toHaveTextContent("You gave her a boiled egg.")
    const fed = screen.getByRole("button", { name: "Fed today" })
    expect(fed).toHaveAttribute("aria-pressed", "true")
    expect(fed).toHaveFocus()
    await user.click(screen.getByRole("button", { name: "Read to her" }))
    expect(screen.getByRole("status")).toHaveTextContent("tin of soup")
    await user.click(fed)
    expect(screen.getByRole("status")).toHaveTextContent("You gave her a boiled egg.")
    expect(screen.getByText(/1 day together/)).toBeInTheDocument()
  })

  it("grows in front of you, and takes after you", async () => {
    const user = userEvent.setup()
    const v = voyage({ days: 20, last: "2027-06-04", did: ["feed"], counts: { feed: 20 } })
    render(<Card from={{ ...v, care: { ...v.care, breathed: ["2027-06-01"] } }} />)
    expect(screen.queryByText(/She’s grown/)).toBeNull()
    await user.click(screen.getByRole("button", { name: "Keep her warm" }))
    expect(within(screen.getByRole("status")).getByText("She’s grown: Fledgling")).toBeInTheDocument()
    expect(screen.getByRole("img", { name: /round face.*lilac/ })).toBeInTheDocument()
    expect(screen.getByText("Fledgling, and calm")).toBeInTheDocument()
  })

  it("asks for nothing on a low day", () => {
    const v = voyage()
    render(<Card from={{ ...v, care: { ...v.care, moods: [{ id: "a", day: DAY, mood: 1 }] } }} />)
    expect(screen.getByText(/nothing you need to do about it/)).toBeInTheDocument()
  })
})
