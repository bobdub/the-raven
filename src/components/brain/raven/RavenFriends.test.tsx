import { act, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { catchParcel, clearParcel, parcelMessage, wrapParcel, type Parcel } from "../../../lib/raven/friends"
import { applyAction, startVoyage, type Voyage } from "../../../lib/raven/voyage"
import { RavenPanel } from "./RavenPanel"
import { turnPage } from "./turnPage.testing"

let saved: Voyage
const App = ({ from }: { from: Voyage }) => {
  const [v, setV] = useState(from)
  saved = v
  return <RavenPanel layout="app" voyage={v} onAction={(a) => setV((cur) => applyAction(cur, a))} />
}
const PAIR = "friendship22"
const base = { p: PAIR, n: "Anna" }
const met = (friends?: Voyage["friends"]): Voyage => ({ ...startVoyage("2026-12-25"), care: { met: true }, ...(friends && { friends }) }) as Voyage
const withAnna = () => met({ me: "Ben", buddies: [{ id: PAIR, name: "Anna", day: "2026-12-25" }] })
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }))
const go = turnPage
const paste = async (p: Parcel) => {
  const fold = screen.getByText("Open something a friend sent")
  if (!fold.closest("details")!.open) await userEvent.click(fold)
  await userEvent.click(screen.getByLabelText("Paste the whole message here"))
  await userEvent.paste(parcelMessage(p, "https://example.test/"))
  await press("Open it")
}

describe("the Friends page", () => {
  beforeEach(clearParcel)
  afterEach(() => void vi.unstubAllGlobals())

  it("makes an invitation, and says it hasn’t gone yet", async () => {
    render(<App from={met()} />)
    await go("Friends")
    await userEvent.type(screen.getByLabelText("Your friend’s name"), "Anna")
    await userEvent.type(screen.getByLabelText("What do they call you?"), "Ben")
    await press("Make an invitation")
    expect(screen.getByRole("heading", { name: "Your invitation is ready" })).toHaveFocus()
    expect(screen.getByText(/It hasn’t gone yet/)).toBeInTheDocument()
    expect(screen.getByText(/It’s Ben\. I use The Raven/)).toBeInTheDocument()
    expect(saved.friends?.out).toHaveLength(1)
  })

  it("starts a thank you from ready words and never writes over the player’s own", async () => {
    render(<App from={withAnna()} />)
    await go("Friends")
    await press(/^Anna/)
    await press("Write a note")
    await press("Thank you")
    const first = screen.getByRole("button", { name: /^Thank you for being there/ })
    await userEvent.click(first)
    const box = screen.getByLabelText("Your note to Anna")
    expect(box).toHaveValue(first.textContent)
    await userEvent.type(box, " Truly.")
    await press(/^Thank you for listening/)
    expect(box).toHaveValue(`${first.textContent} Truly.\nThank you for listening, and for not trying to fix it.`)
    await press("Wrap it up")
    expect(screen.getByRole("heading", { name: "Your note is ready" })).toBeInTheDocument()
  })

  it("opens a friend’s note, keeps it, and offers a thank you", async () => {
    render(<App from={withAnna()} />)
    await go("Friends")
    await paste({ ...base, i: "parcelnumber1", k: "note", h: "strength", x: "I’ve got a bit spare." })
    expect(screen.getByRole("heading", { name: "A note from Anna" })).toHaveFocus()
    expect(screen.getByRole("heading", { name: "Your box of notes" })).toBeInTheDocument()
    await press("Say thank you")
    expect(screen.getByRole("button", { name: "Thank you" })).toHaveAttribute("aria-pressed", "true")
  })

  it("keeps nothing from somebody the player doesn’t know, until they say so", async () => {
    render(<App from={met()} />)
    await go("Friends")
    await paste({ ...base, i: "parcelnumber1", k: "hello" })
    expect(saved.friends?.in).toBeUndefined()
    await press("Add Anna as a buddy")
    expect(saved.friends?.buddies).toHaveLength(1)
    await press("Say hello back")
    expect(screen.getByLabelText("What does Anna call you?")).toBeInTheDocument()
  })

  it("tells the player how to help when a friend’s words sound like danger, with no jokes", async () => {
    render(<App from={withAnna()} />)
    await go("Friends")
    await paste({ ...base, i: "parcelnumber1", k: "ask", h: "listen", x: "I want to die" })
    const card = screen.getByRole("region", { name: "A message from Anna" })
    expect(within(card).getByText(/Ring them now/)).toBeInTheDocument()
    expect(within(card).getByText("Find a local helpline").closest("details")).toHaveAttribute("open")
    expect(screen.getAllByText("Find a local helpline")).toHaveLength(1)
    expect(within(card).queryByRole("list", { name: "What the crew say" })).toBeNull()
    // It was the friend's words, not the player's.
    expect(screen.queryByText("A word from Bob")).toBeNull()
  })

  it("hears danger in the player’s own note, and asks them to ring as well", async () => {
    render(<App from={withAnna()} />)
    await go("Friends")
    await press(/^Anna/)
    await press("Ask for something")
    await press("Somebody to listen")
    await userEvent.type(screen.getByLabelText(/Anything you’d like Anna to know/), "I want to die")
    await press("Wrap it up")
    expect(screen.getByText(/please ring them as well/)).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Your message is ready" })).toBeInTheDocument()
  })

  it("opens what came with the link, and takes it out of the address", async () => {
    render(<App from={withAnna()} />)
    history.replaceState(null, "", `/#${wrapParcel({ ...base, i: "parcelnumber1", k: "note", h: "miss", x: "Too long." })}`)
    act(() => void catchParcel())
    expect(await screen.findByRole("heading", { name: "A note from Anna" })).toBeInTheDocument()
    expect(location.hash).toBe("")
    expect(sessionStorage.getItem("raven.parcel")).toBeNull()
  })

  it("shows a friend a constellation by a name and shape picked for them", async () => {
    const v = withAnna()
    const sky = [{ until: "milestone:7", day: v.day, name: "The Kettle", legend: "kettle" }]
    render(<App from={{ ...v, stars: [{ source: "milestone:7", colour: "silver", occurrence: null }], sky } as Voyage} />)
    await go("Friends")
    await press(/^Anna/)
    await press("Show a constellation")
    const title = screen.getByLabelText("What shall Anna know it as?")
    // Captain Otto's name for it says it was about food, so it isn't offered, or accepted.
    expect(title).toHaveValue("")
    await userEvent.type(title, "The Second Kettle")
    expect(screen.getByRole("button", { name: "Wrap it up" })).toBeDisabled()
    expect(screen.getByText(/one of Captain Otto’s names/)).toBeInTheDocument()
    await userEvent.clear(title)
    await userEvent.type(title, "Ours")
    await press("Whale")
    await press("Wrap it up")
    expect(screen.getByRole("heading", { name: "Your constellation is ready to show" })).toHaveFocus()
    expect(saved.friends?.out?.[0].parcel).toEqual({ i: expect.any(String), p: PAIR, n: "Ben", k: "sky", c: "Ours", s: "whale" })
    expect(saved.sky).toEqual(sky)
  })

  it("keeps a friend’s constellation until it’s taken down, and offers showing one only to somebody who has one", async () => {
    render(<App from={withAnna()} />)
    await go("Friends")
    await paste({ ...base, i: "parcelnumber1", k: "sky", c: "The Long Tuesday", s: "moth" })
    expect(screen.getByRole("heading", { name: "Anna has shown you a constellation" })).toHaveFocus()
    expect(screen.queryByRole("button", { name: "Show one of yours" })).toBeNull()
    const theirs = screen.getByRole("region", { name: "Your friends’ sky" })
    expect(within(theirs).getByText(/shape of a moth/)).toBeInTheDocument()
    await press("Take down The Long Tuesday, from Anna")
    expect(screen.queryByRole("region", { name: "Your friends’ sky" })).toBeNull()
  })

  it("offers a friend’s own words on a hard day", async () => {
    const v = withAnna()
    v.friends!.in = [{ day: v.day, s: 1, parcel: { ...base, i: "parcelnumber1", k: "note", h: "love", x: "I’m so glad you exist." } }]
    render(<App from={{ ...v, care: { met: true, moods: [{ id: "m", day: v.day, mood: 1 }] } as Voyage["care"] }} />)
    await press("Read something a friend wrote")
    expect(screen.getByText("I’m so glad you exist.")).toBeInTheDocument()
  })
})
