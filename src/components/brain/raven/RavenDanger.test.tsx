import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, it } from "vitest"
import { applyAction, startVoyage } from "../../../lib/raven/voyage"
import { RavenPanel } from "./RavenPanel"
import { turnPage } from "./turnPage.testing"

const App = () => {
  const [v, setV] = useState(startVoyage("2026-12-24"))
  return <RavenPanel layout="app" voyage={v} onAction={(a) => setV((cur) => applyAction(cur, a))} />
}
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }))
const go = turnPage
const notice = () => screen.queryByRole("heading", { name: "A word from Bob" })

describe("danger written outside the chat", () => {
  beforeEach(async () => {
    render(<App />)
    for (const name of ["Hello, Bob", "Show me everything now", /^My voyage/, "Carry on", "Straight to my day"]) await press(name)
  })

  it("opens real help after a page, and still keeps the page", async () => {
    await go("Care")
    await userEvent.type(screen.getByLabelText("Your page"), "I wish I could go to sleep and never wake up")
    expect(notice()).toBeNull()
    await press("Keep this page")
    expect(notice()).toHaveFocus()
    expect(screen.getAllByText("Find a local helpline")).toHaveLength(1)
    expect(screen.getByText("Find a local helpline").closest("details")).toHaveAttribute("open")
    expect(screen.queryByText("Everyday help")).toBeNull()
    expect(screen.getByText("Your pages (1)")).toBeInTheDocument()
    await press("Close this")
    expect(notice()).toBeNull()
    expect(screen.getByText("Find a local helpline").closest("details")).not.toHaveAttribute("open")
  })

  it("opens real help after a Sick Bay note", async () => {
    await go("Care")
    await userEvent.click(screen.getByText("The Sick Bay"))
    await press("Open the Sick Bay")
    await press("Add a symptom or note")
    await userEvent.type(screen.getByLabelText("What do you want to note?"), "I just want it all to stop")
    await press("Write it down")
    expect(notice()).toBeInTheDocument()
  })

  it("hears a goal sent with the Enter key", async () => {
    await press("Change goal")
    await userEvent.type(document.querySelector<HTMLInputElement>('input[name="goal"]')!, "I want to die{Enter}")
    expect(notice()).toBeInTheDocument()
  })

  it("hears words left behind when the page is turned", async () => {
    await go("Care")
    await userEvent.type(screen.getByLabelText("Your page"), "nobody would miss me")
    await go("Stars")
    expect(notice()).toBeInTheDocument()
    await go("Today")
    expect(notice()).toBeNull()
  })

  it("says nothing about ordinary words, and never reads a secret phrase", async () => {
    await go("Care")
    await userEvent.type(screen.getByLabelText("Your page"), "It rained and I was sad")
    await press("Keep this page")
    expect(notice()).toBeNull()
    await go("You")
    const phrase = document.querySelector<HTMLInputElement>('input[autocomplete="new-password"]')
    if (!phrase) await userEvent.click(screen.getAllByRole("button", { name: /copy/i })[0])
    await userEvent.type(document.querySelector<HTMLInputElement>('input[autocomplete="new-password"]')!, "I want to die")
    await go("Today")
    expect(notice()).toBeNull()
  })
})
