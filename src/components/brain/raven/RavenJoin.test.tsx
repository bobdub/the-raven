import { useState } from "react"
import { render, screen, within, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { JoinCrew } from "./RavenJoin"
import { HOST_GUIDE, LESSONS, LETTERS, NOES, hostGuideText } from "../../../lib/raven/lessons"
import { COMMUNITY, EXPLORE, SIGN_UP } from "../../../lib/raven/community"
import { GROUP, NEXT, STOPS, WENT } from "../../../lib/raven/visitLines"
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
  it("walks through joining the community, keeps the place, and earns nothing", async () => {
    const net = vi.spyOn(globalThis, "fetch")
    render(<Join />)
    await userEvent.click(screen.getByText(COMMUNITY[0].title))
    expect(screen.getByRole("link", { name: "Open the Swarm Space sign-up form" })).toHaveAttribute("href", SIGN_UP)
    for (const [i, s] of COMMUNITY.entries()) {
      expect(screen.getByText(s.title).closest("details")).toHaveAttribute("open")
      if (s.id === "look") expect(screen.getByRole("link", { name: "Open Explore" })).toHaveAttribute("href", EXPLORE)
      await press("I’ve done this")
      const next = COMMUNITY[i + 1]
      await waitFor(() => expect(document.getElementById(next ? `raven-community-${next.id}` : "raven-community-in")).toHaveFocus())
    }
    expect(now.paths?.community).toEqual(COMMUNITY.map((s) => s.id))
    expect(screen.getByText("You’re part of it.")).toBeInTheDocument()
    expect(now.stars).toHaveLength(0)
    await userEvent.click(screen.getByText("Say hello"))
    await press("Take the tick off")
    expect(now.paths?.community).not.toContain("hello")
    expect(screen.queryByText("You’re part of it.")).toBeNull()
    expect(applyAction(now, { type: "paths", change: { do: "community", id: "nonsense" as never, on: true } })).toBe(now)
    expect(net).not.toHaveBeenCalled()
  })

  it("offers a friend instead, and the lesson on groups", async () => {
    render(<Join />)
    await press("I’d rather go with a friend")
    expect(screen.getByRole("heading", { name: "Your first visit to Swarm Space" })).toHaveFocus()
    await press("How to tell a good group")
    await waitFor(() => expect(document.getElementById("raven-lesson-groups")).toHaveFocus())
  })

  it("raises a flag for each lesson, in any order, with no star and nothing sent", async () => {
    const net = vi.spyOn(globalThis, "fetch")
    render(<Join />)
    for (const l of [...LESSONS].reverse()) {
      await lesson(l.title)
      await press("Done. Raise my flag")
      expect(screen.getByText("Your flag is up.", { selector: "strong" })).toBeInTheDocument()
    }
    expect(now.paths?.lessons).toHaveLength(8)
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

  it("practises the whole visit, explains every other button, and keeps nothing typed", async () => {
    const net = vi.spyOn(globalThis, "fetch")
    render(<Join />)
    const aside = async (stop: "in" | "menu" | "chat" | "peers") => {
      for (const a of STOPS[stop].asides!) {
        await press(a.label)
        expect(screen.getByText(a.happens)).toBeInTheDocument()
      }
    }
    await press("Open the practice link")
    expect(screen.getByRole("heading", { name: "Connecting…" })).toHaveFocus()
    await press("Wait for him")
    await userEvent.type(screen.getByLabelText("Your display name"), "Zigzag")
    await press("Save")
    expect(screen.getByText("Saved. Captain Otto sees you as Zigzag.")).toBeInTheDocument()
    await aside("in")
    await press("Open the menu")
    await aside("menu")
    await press("Chat")
    await aside("chat")
    await press("Peers")
    await aside("peers")
    await press("Captain Otto")
    await press("Send")
    expect(screen.getByText(/The box is empty/)).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText("Message Captain Otto"), "purple hello")
    await press("Send")
    expect(screen.getByText("purple hello")).toBeInTheDocument()
    await press("Close the page")
    expect(screen.getByRole("heading", { name: "That’s the whole visit" })).toHaveFocus()
    expect(now.paths?.visit).toEqual({ practised: true })
    expect(now.stars).toHaveLength(0)
    expect(JSON.stringify(now)).not.toMatch(/Zigzag|purple/)
    expect(net).not.toHaveBeenCalled()
  })

  it("asks how the visit went, and every answer has a next step and a way to stop", async () => {
    render(<Join />)
    for (const w of WENT) {
      await press(w.label)
      expect(now.paths?.visit?.went).toBe(w.id)
      expect(w.next).toContain("leave")
      for (const n of w.next) {
        await press(NEXT[n].title)
        expect(screen.getByText(NEXT[n].says[0])).toBeInTheDocument()
      }
    }
    await press("It was good")
    await press("Go again")
    await userEvent.type(screen.getByLabelText("When you’d both be free"), "on Sunday")
    expect(screen.getByTestId("again")).toHaveTextContent("Shall we go again on Sunday?")
    expect(JSON.stringify(now)).not.toMatch(/Sunday/)
    expect(applyAction(now, { type: "paths", change: { do: "went", went: "nonsense" as never } })).toBe(now)
  })

  it("copies the host's guide in plain words", async () => {
    render(<Join />)
    const copied = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: copied } })
    await press("Copy the guide")
    expect(copied).toHaveBeenCalledWith(hostGuideText())
    expect(hostGuideText()).not.toContain("*")
    expect(hostGuideText().split("\n")).toHaveLength(HOST_GUIDE.length + 1)
  })

  it("gives the reason for everything in the group, whatever was guessed", async () => {
    render(<Join />)
    await lesson("A very friendly group")
    for (const b of screen.getAllByRole("button", { name: "Seems fine" })) await userEvent.click(b)
    for (const g of GROUP) expect(screen.getByText(g.because)).toBeInTheDocument()
    expect(document.body).not.toHaveTextContent(/score|\d of 5 right|wrong/i)
    expect(screen.queryAllByRole("link")).toEqual([])
  })
})
