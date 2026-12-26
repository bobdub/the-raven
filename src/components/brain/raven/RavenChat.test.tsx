import { useState } from "react"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"
import { applyAction, startVoyage, type Voyage } from "../../../lib/raven/voyage"
import { RavenPanel } from "./RavenPanel"
import { turnPage } from "./turnPage.testing"

let latest: Voyage
function App() {
  const [v, setV] = useState<Voyage>(() => ({ ...startVoyage("2026-12-24"), care: { met: true } }))
  latest = v
  return <RavenPanel layout="app" voyage={v} onAction={(a) => setV((cur) => applyAction(cur, a))} />
}
const page = turnPage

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

it("answers danger at once, in character, and brings up the one helpline box", async () => {
  render(<App />)
  await page("Crew")
  await userEvent.type(screen.getByRole("textbox", { name: "Write to Mike" }), "I want to die{Enter}")
  expect(screen.getByRole("log")).toHaveTextContent("I’m really glad you told me, dude.")
  const help = screen.getByText("Find a local helpline").closest("details")!
  expect(help).toHaveAttribute("open")
  expect(help.closest(".raven-chat")).not.toBeNull()
  await page("Today")
  expect(screen.getByText("Find a local helpline").closest("details")).not.toHaveAttribute("open")
})

it("leaves the box where it is on an ordinary sad day", async () => {
  render(<App />)
  await page("Crew")
  await userEvent.type(screen.getByRole("textbox", { name: "Write to Mike" }), "I had a rough day{Enter}")
  await waitFor(() => expect(screen.queryByText(/getting round to it/)).toBeNull(), { timeout: 3000 })
  const help = screen.getByText("Find a local helpline").closest("details")!
  expect(help).not.toHaveAttribute("open")
  expect(help.closest(".raven-chat")).toBeNull()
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
