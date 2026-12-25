import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { readIn } from "../../../lib/raven/stories"
import { applyAction, startVoyage, type Voyage } from "../../../lib/raven/voyage"
import { RavenPanel } from "./RavenPanel"
import { turnPage } from "./turnPage.testing"

let saved: Voyage
const App = () => {
  const [v, setV] = useState<Voyage>({ ...startVoyage("2026-12-25"), care: { met: true } })
  saved = v
  return <RavenPanel layout="app" voyage={v} onAction={(a) => setV((cur) => applyAction(cur, a))} />
}
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }))
const open = async () => {
  render(<App />)
  await turnPage("Crew")
  await userEvent.click(screen.getByText("Stories by fans, and yours"))
}
const write = async () => {
  await press("Start a new story")
  await userEvent.type(screen.getByLabelText("Title"), "The Tea Incident")
  await userEvent.type(screen.getByLabelText("Line 1: what Bob says"), "Is it Tuesday?")
}

describe("stories by fans", () => {
  afterEach(() => void vi.unstubAllGlobals())

  it("reads one through, with a choice in the way", async () => {
    await open()
    await press(/^The Extra Door/)
    expect(screen.getByRole("heading", { name: "The Extra Door" })).toHaveFocus()
    expect(screen.getByRole("button", { name: "Carry on" })).toBeDisabled()
    await press("Knock on it")
    expect(screen.getByText("One moment! I am composing myself.")).toBeInTheDocument()
    await press("Carry on")
    await press("Carry on")
    expect(screen.getByText("The end.")).toBeInTheDocument()
    await press("Back to the stories")
    expect(screen.getByRole("heading", { name: "Stories by fans" })).toHaveFocus()
  })

  it("says what’s missing, then writes, keeps, reads and wraps a story", async () => {
    const copied = vi.fn(() => Promise.resolve())
    await open()
    await press("Start a new story")
    await press("Send it to bobdub")
    expect(screen.getByText("It needs a title.")).toBeInTheDocument()
    await press("Leave it for now")
    await press("Throw away A story with no title yet")
    await press("Yes, throw it away")
    expect(saved.stories).toEqual([])

    await write()
    await userEvent.click(screen.getByText("Add a character of your own"))
    await userEvent.type(screen.getByLabelText("What are they called?"), "Gary the crab")
    await press("Add them")
    await press("Add a line")
    const who = screen.getByLabelText("Line 2: who")
    expect(who).toHaveFocus()
    await userEvent.selectOptions(who, "Gary the crab")
    await userEvent.type(screen.getByLabelText("Line 2: what Gary the crab says"), "It was.")
    await press("Read it through")
    expect(screen.getByText("It was.")).toBeInTheDocument()
    await press("Send it to bobdub")

    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { clipboard: { writeText: copied } }))
    await userEvent.type(screen.getByLabelText(/^The name to show with it/), "Anna")
    expect(screen.queryByRole("link", { name: "Open GitHub with my story" })).toBeNull()
    for (const box of screen.getAllByRole("checkbox")) await userEvent.click(box)
    expect(screen.getByText("It hasn’t gone yet")).toBeInTheDocument()
    await press("Copy it")
    const words = (copied.mock.calls as unknown as string[][])[0][0]
    expect(readIn(words)).toMatchObject({ is: "story", by: "Anna", agreed: true, story: { title: "The Tea Incident", guests: ["Gary the crab"] } })
    const link = screen.getByRole("link", { name: "Open GitHub with my story" }) as HTMLAnchorElement
    expect(new URL(link.href).searchParams.get("story")).toBe(words)
  })

  it("keeps what was written when the page is turned straight away", async () => {
    await open()
    await write()
    await turnPage("Today")
    await waitFor(() => expect(saved.stories?.[0].scenes[0].lines[0].text).toBe("Is it Tuesday?"))
  })

  it("opens a story somebody sent, and says when permission is missing", async () => {
    await open()
    await userEvent.click(screen.getByText("Read a story somebody sent you"))
    const box = screen.getByLabelText("Paste the whole story here")
    await userEvent.click(box)
    await userEvent.paste("nothing here")
    await press("Read it")
    expect(screen.getByText(/There’s no story from The Raven in that/)).toBeInTheDocument()
    await userEvent.clear(box)
    await userEvent.paste("A story for The Raven (format 1)\nTitle: Tea\nCredit: Ben\n\nScene 1: Here\nBob: Hm.\n\nThe end.")
    await press("Read it")
    const card = within(screen.getByRole("region", { name: "Tea" }))
    expect(card.getByText(/By Ben/)).toBeInTheDocument()
    expect(card.getByText(/permission/)).toBeInTheDocument()
  })
})
