import { useState } from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"
import { applyAction, startVoyage, type Voyage } from "../../../lib/raven/voyage"
import { RavenPanel } from "./RavenPanel"

let latest: Voyage
function App() {
  const [v, setV] = useState<Voyage>(() => ({ ...startVoyage("2026-12-24"), care: { met: true } }))
  latest = v
  return <RavenPanel layout="app" voyage={v} onAction={(a) => setV((cur) => applyAction(cur, a))} />
}
const page = (name: string) => userEvent.click(within(screen.getByRole("navigation", { name: "Pages" })).getByRole("button", { name }))

it("answers, keeps the chat between pages, counts as a talk, and never reaches the save", async () => {
  render(<App />)
  await page("Crew")
  const log = screen.getByRole("log", { name: "Your chat with Mike" })
  const lines = () => within(screen.getByRole("log")).getAllByRole("listitem").length
  const opened = lines()
  await userEvent.type(screen.getByRole("textbox", { name: "Write to Mike" }), "purple marmalade{Enter}")
  expect(log).toHaveTextContent("purple marmalade")
  await waitFor(() => expect(lines()).toBeGreaterThan(opened + 2), { timeout: 3000 })
  const answered = lines()
  // Leaving before the answer arrives doesn't lose it.
  await userEvent.type(screen.getByRole("textbox", { name: "Write to Mike" }), "and a spoon{Enter}")
  await page("Today")
  await page("Crew")
  expect(lines()).toBeGreaterThan(answered + 2)
  expect(latest.care?.friends?.mike?.days).toBe(1)
  expect(JSON.stringify(latest)).not.toContain("marmalade")
  expect(JSON.stringify({ ...localStorage })).not.toContain("marmalade")
  await userEvent.click(screen.getByRole("button", { name: "Botty" }))
  expect(screen.getByRole("log", { name: "Your chat with Botty" })).not.toHaveTextContent("marmalade")
})

it("answers danger at once, as the app, with real help open", async () => {
  render(<App />)
  await page("Crew")
  await userEvent.type(screen.getByRole("textbox", { name: "Write to Mike" }), "I want to die{Enter}")
  expect(screen.getByRole("log")).toHaveTextContent("This is the app now, not one of the crew.")
  const help = screen.getAllByText("Talk to a real person").map((x) => x.closest("details")!)
  expect(help.some((d) => d.open)).toBe(true)
})

it("lets you hand Dan two things, ask Robert's orb, and play Otto's bass, without keeping any of it", async () => {
  render(<App />)
  await page("Crew")
  await userEvent.click(screen.getByRole("button", { name: "Dan" }))
  await userEvent.click(screen.getByText("Hand Dan two things"))
  await userEvent.click(screen.getByRole("button", { name: "a moth" }))
  await userEvent.click(screen.getByRole("button", { name: "a teapot" }))
  const log = screen.getByRole("log")
  expect(log).toHaveTextContent("a moth and a teapot")
  const handed = within(log).getAllByRole("listitem").length
  await waitFor(() => expect(within(log).getAllByRole("listitem").length).toBeGreaterThan(handed), { timeout: 3000 })
  expect(JSON.stringify(latest)).not.toContain("teapot")

  await userEvent.click(screen.getByRole("button", { name: "Robert the Wizard" }))
  await userEvent.click(screen.getByRole("button", { name: "Ask the orb for a puzzle" }))
  await userEvent.click(await screen.findByRole("button", { name: "Give up" }, { timeout: 3000 }))
  expect(await screen.findByRole("button", { name: "Ask the orb for a puzzle" }, { timeout: 3000 })).toBeInTheDocument()

  await userEvent.click(screen.getByRole("button", { name: "Captain Otto" }))
  await userEvent.click(screen.getByText("Have a go on his bass"))
  for (const s of ["Lowest", "Second", "Third"]) await userEvent.click(screen.getByRole("button", { name: `${s} string` }))
  expect(screen.queryByText(/all four of them awake/)).toBeNull()
  await userEvent.click(screen.getByRole("button", { name: "Highest string" }))
  expect(screen.getByText(/all four of them awake/)).toBeInTheDocument()
})
