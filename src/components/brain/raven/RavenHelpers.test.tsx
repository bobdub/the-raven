import { useState } from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { JoinCrew } from "./RavenJoin"
import { makeCopy, openCopy } from "../../../lib/raven/backup"
import { DANGER, FIRST, HELPERS, guideText, type Moment } from "../../../lib/raven/helpers"
import { applyAction, startVoyage, type Voyage } from "../../../lib/raven/voyage"

let now: Voyage
function Join({ from = startVoyage("2026-12-25") }: { from?: Voyage }) {
  const [v, setV] = useState(from)
  now = v
  return <JoinCrew voyage={v} motion={false} help={<p>Real help</p>} onAction={(a) => setV((cur) => applyAction(cur, a))} />
}
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }))
const seat = (name: string) => userEvent.click(screen.getByText(name, { selector: "summary strong" }))
async function practise(moments: readonly Moment[]) {
  for (const [i, m] of moments.entries()) {
    // Nothing is locked behind a right answer, so every one is tried.
    for (const a of m.answers) {
      await press(a.say)
      expect(screen.getByText(a.then)).toBeInTheDocument()
    }
    if (i === moments.length - 1) return
    await press("Next message")
  }
}

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe("Helping somebody new", () => {
  it("does the shared practice once, then each seat's own, then opens its guide", async () => {
    const net = vi.spyOn(globalThis, "fetch")
    render(<Join />)
    for (const [i, h] of HELPERS.entries()) {
      await seat(h.name)
      if (i === 0) {
        await practise(FIRST.moments)
        for (const d of DANGER) expect(screen.getByText(d)).toBeInTheDocument()
        expect(screen.getByText("Real help")).toBeInTheDocument()
        await press("That’s the practice")
      }
      expect(screen.queryByText(FIRST.title)).toBeNull()
      expect(screen.queryByText(h.guide[0])).toBeNull()
      await practise(h.moments)
      await press("That’s the practice")
      expect(screen.getByRole("heading", { name: `Your ${h.name} guide` })).toHaveFocus()
      expect(screen.getByText(h.guide[0])).toBeInTheDocument()
      await press("Wear the patch")
    }
    expect(now.paths?.helper).toEqual({ done: ["first", "copilot", "navigator", "life"], up: ["copilot", "navigator", "life"] })
    expect(now.stars).toHaveLength(0)
    expect(document.body).not.toHaveTextContent(/score|\d of 3 right/i)
    await press("Take the patch off")
    expect(now.paths?.helper?.up).toEqual(["copilot", "navigator"])
    expect(net).not.toHaveBeenCalled()
  })

  it("won't give a seat to somebody who hasn't practised", () => {
    const v = startVoyage("2026-12-25")
    const take = (cur: Voyage) => applyAction(cur, { type: "paths", change: { do: "helper", change: { do: "up", role: "life", on: true } } })
    expect(take(v)).toBe(v)
    const half = applyAction(v, { type: "paths", change: { do: "helper", change: { do: "done", drill: "life" } } })
    expect(take(half)).toBe(half)
    expect(applyAction(half, { type: "paths", change: { do: "helper", change: { do: "done", drill: "captain" as never } } })).toBe(half)
  })

  it("writes an offer and a question without keeping the name", async () => {
    render(<Join from={{ ...startVoyage("2026-12-25"), paths: { helper: { done: ["first", "navigator"], up: ["navigator"] } } }} />)
    await seat("Navigator")
    await userEvent.type(within(screen.getByTestId("offer").parentElement!).getByLabelText("Their name"), "Zigzag")
    expect(screen.getByTestId("offer")).toHaveTextContent("Hi Zigzag! If you’d like, I’d be glad to be your Navigator")
    await userEvent.click(within(screen.getByRole("group", { name: "Who would help most?" })).getByRole("button", { name: /^Life Support/ }))
    await userEvent.type(within(screen.getByTestId("ask").parentElement!).getByLabelText("Their name"), "Pebble")
    expect(screen.getByTestId("ask")).toHaveTextContent("Hi Pebble! I’m trying The Raven and I’d like somebody to be my Life Support")
    expect(JSON.stringify(now)).not.toMatch(/Zigzag|Pebble/)
  })

  it("goes into a saved copy and comes back", async () => {
    const at = (helper: unknown) => ({ ...startVoyage("2026-12-25"), paths: { crew: true, helper } }) as Voyage
    const reopened = async (v: Voyage) => openCopy(await makeCopy(v, new Date(), "four teaspoons in a hat"), "four teaspoons in a hat")
    const v = at({ done: ["first", "life"], up: ["life"] })
    expect(await reopened(v)).toMatchObject({ is: "copy", copy: { voyage: v } })
    expect((await reopened(at({ done: "first" }))).is).not.toBe("copy")
  })

  it("puts the real help in every guide, and names a doctor or pharmacist about medicine", () => {
    for (const h of HELPERS) {
      expect(guideText(h)).toContain("https://findahelpline.com")
      expect(guideText(h)).toContain("emergency number")
    }
    const tablets = HELPERS.flatMap((h) => h.moments).find((m) => /tablets/.test(m.text))!
    for (const a of tablets.answers) expect(a.say + a.then).toMatch(/pharmacist/)
  })
})
