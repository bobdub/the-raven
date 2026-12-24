import { useState } from "react"
import { render, screen, within, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { JoinCrew } from "./RavenJoin"
import { LESSONS, LETTERS, NOES } from "../../../lib/raven/lessons"
import { applyAction, startVoyage, type Voyage } from "../../../lib/raven/voyage"

let now: Voyage
function Join() {
  const [v, setV] = useState(startVoyage("2026-12-24"))
  now = v
  return <JoinCrew voyage={v} motion={false} onAction={(a) => setV((cur) => applyAction(cur, a))} />
}
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }))
const lesson = (title: string) => userEvent.click(screen.getByText(title, { selector: "summary strong" }))

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe("Join the crew", () => {
  it("raises a flag for each lesson, in any order, with no star and nothing sent", async () => {
    const net = vi.spyOn(globalThis, "fetch")
    render(<Join />)
    for (const l of [...LESSONS].reverse()) {
      await lesson(l.title)
      await press("Done. Raise my flag")
      expect(screen.getByText("Your flag is up.", { selector: "strong" })).toBeInTheDocument()
    }
    expect(now.paths?.lessons).toHaveLength(7)
    expect(now.stars).toHaveLength(0)
    expect(applyAction(now, { type: "paths", change: { do: "lesson", id: "log" } })).toBe(now)
    expect(net).not.toHaveBeenCalled()
  })

  it("Botty's box opens with its phrase, and a forgotten one costs nothing but the note", async () => {
    render(<Join />)
    await lesson("Lock the box")
    await userEvent.type(screen.getByLabelText("A few words to put inside"), "the moth is called Gerald")
    await userEvent.type(screen.getByLabelText("A practice phrase"), "soup ladder tuesday")
    await press("Lock the box")
    await userEvent.type(await screen.findByLabelText("Your practice phrase"), "soup ladder monday")
    expect(JSON.stringify(now)).not.toMatch(/Gerald|ladder/)
    await press("Open the box")
    expect(await screen.findByText(/The lid stays shut/)).toBeInTheDocument()
    await userEvent.clear(screen.getByLabelText("Your practice phrase"))
    await userEvent.type(screen.getByLabelText("Your practice phrase"), "soup ladder tuesday")
    await press("Open the box")
    expect(await screen.findByText("the moth is called Gerald")).toBeInTheDocument()
    await press("Start with a new box")
    expect(now.paths?.box).toBeUndefined()
  })

  it("answers every letter, right or not, and keeps no score", async () => {
    render(<Join />)
    await lesson("Who can read this?")
    for (const l of LETTERS) await userEvent.click(within(screen.getByRole("group", { name: l.text })).getByRole("button", { name: "Everyone" }))
    for (const l of LETTERS) expect(screen.getByText(l.because)).toBeInTheDocument()
    expect(document.body).not.toHaveTextContent(/score|\d of 6|wrong/i)
  })

  it("practises no, and writes a message without keeping it", async () => {
    render(<Join />)
    await lesson("Not today")
    for (const n of NOES) {
      await press(n.label)
      expect(screen.getByText(n.happens)).toBeInTheDocument()
    }
    await press("Write to my friend")
    // The lesson takes the focus a frame later. Typing sooner would lose letters.
    await waitFor(() => expect(document.getElementById("raven-lesson-hail")).toHaveFocus())
    await userEvent.type(screen.getByLabelText("Their name"), "Otto")
    await userEvent.type(screen.getByLabelText("When you’ll both be online"), "on Saturday at 3")
    expect(screen.getByTestId("hail")).toHaveTextContent("Hi Otto! I’d like to try Swarm Space with you. Could you open it on Saturday at 3")
    expect(JSON.stringify(now)).not.toMatch(/Otto|Saturday/)
  })

  it("goes through Robert's four things one at a time", async () => {
    render(<Join />)
    await press("It isn’t working")
    expect(screen.getByText("Are you both online?")).toBeInTheDocument()
    expect(screen.queryByText("Phone them")).toBeNull()
    for (let i = 0; i < 3; i++) await press("Still not working")
    expect(screen.getByText("Phone them")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Still not working" })).toBeNull()
  })
})
