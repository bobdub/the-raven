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
  await userEvent.type(screen.getByRole("textbox", { name: "Write to Mike" }), "purple marmalade{Enter}")
  const log = screen.getByRole("log", { name: "Your chat with Mike" })
  expect(log).toHaveTextContent("purple marmalade")
  await waitFor(() => expect(within(log).getAllByRole("listitem")).toHaveLength(3), { timeout: 3000 })
  // Leaving before the answer arrives doesn't lose it.
  await userEvent.type(screen.getByRole("textbox", { name: "Write to Mike" }), "and a spoon{Enter}")
  await page("Today")
  await page("Crew")
  expect(within(screen.getByRole("log")).getAllByRole("listitem")).toHaveLength(5)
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
