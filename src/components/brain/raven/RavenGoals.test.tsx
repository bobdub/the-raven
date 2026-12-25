import { useState } from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { CalendarReminder } from "./RavenCalendar"
import { AfterNote, GoalLongRun, OffTheList, PaceAsk, WayBack, paceNote } from "./RavenGoals"
import { RavenPanel } from "./RavenPanel"
import { resetPrefs } from "../../../lib/raven/prefs"
import { applyAction, finish, nextDay, rollDay, startVoyage, type Voyage } from "../../../lib/raven/voyage"

beforeEach(() => {
  localStorage.clear()
  resetPrefs()
})
afterEach(() => vi.restoreAllMocks())

const live = (v: Voyage, days: number) => {
  for (let i = 0; i < days; i++) v = rollDay(["bed", "wash", "galley", "work", "greeting"].reduce(finish, v), nextDay(v.day))
  return v
}

let latest: Voyage
function Harness({ initial }: { initial: Voyage }) {
  const [v, setV] = useState(initial)
  latest = v
  const props = { voyage: v, onAction: (a: Parameters<typeof applyAction>[1]) => setV((cur) => applyAction(cur, a)) }
  return (
    <>
      <PaceAsk {...props} motion={false} />
      <p data-testid="note">{paceNote(v)}</p>
      <WayBack {...props} />
      {v.goals[0] && <AfterNote goal={v.goals[0]} />}
      {v.goals[0] && <GoalLongRun key={v.goals[0].id} {...props} goal={v.goals[0]} />}
      <OffTheList {...props} />
    </>
  )
}

describe("keeping goals going", () => {
  it("asks about the pace, says what would change, and takes no for an answer", async () => {
    render(<Harness initial={live(startVoyage("2027-01-01"), 14)} />)
    const card = screen.getByRole("region", { name: "Would you like a bigger pace?" })
    expect(card).toHaveTextContent("A star cluster takes 6 goals instead of 5.")
    expect(card).toHaveTextContent("The crew suggest 4 jobs a day, one of them bigger than usual.")
    await userEvent.click(within(card).getByRole("button", { name: "Not now" }))
    expect(screen.queryByRole("region", { name: "Would you like a bigger pace?" })).toBeNull()
    expect(latest.pace?.said).toEqual([{ day: "2027-01-15", yes: false }])
  })

  it("says when a yes begins", async () => {
    render(<Harness initial={live(startVoyage("2027-01-01"), 14)} />)
    await userEvent.click(screen.getByRole("button", { name: "Yes, from tomorrow" }))
    expect(screen.getByTestId("note")).toHaveTextContent("starts tomorrow")
  })

  it("offers three things after a break, lets the player change them, and keeps the rest", async () => {
    render(<Harness initial={rollDay(live(startVoyage("2027-01-01"), 1), "2027-01-20")} />)
    await userEvent.click(screen.getByRole("button", { name: /^Just three things/ }))
    const pick = screen.getByRole("group", { name: "Things to keep on the list" })
    expect(within(pick).getByRole("button", { name: "Start work" })).toBeDisabled()
    await userEvent.click(within(pick).getByRole("button", { name: "Get out of bed" }))
    await userEvent.click(within(pick).getByRole("button", { name: "Start work" }))
    await userEvent.click(screen.getByRole("button", { name: "Start with these" }))
    expect(latest.goals.map((g) => g.id)).toEqual(["wash", "galley", "work"])
    await userEvent.click(screen.getByText("Off the list (2)"))
    await userEvent.click(screen.getByRole("button", { name: "Bring back Get out of bed" }))
    expect(latest.goals.at(-1)!.id).toBe("bed")
  })

  it("ties a goal to something, and unties it", async () => {
    render(<Harness initial={startVoyage("2027-01-01")} />)
    await userEvent.click(screen.getByRole("button", { name: "Do it after something else" }))
    await userEvent.click(screen.getByRole("button", { name: "I put the kettle on" }))
    await userEvent.click(screen.getByRole("button", { name: "Save" }))
    expect(screen.getByText("After I put the kettle on")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Change what it comes after" }))
    await userEvent.click(screen.getByRole("button", { name: "Any time instead" }))
    expect(latest.goals[0].after).toBeUndefined()
  })

  it("offers to retire a goal only once it has been done a few times", async () => {
    const { unmount } = render(<Harness initial={live(startVoyage("2027-01-01"), 3)} />)
    expect(screen.queryByRole("button", { name: "It’s second nature now" })).toBeNull()
    unmount()
    render(<Harness initial={live(startVoyage("2027-01-01"), 10)} />)
    await userEvent.click(screen.getByRole("button", { name: "It’s second nature now" }))
    expect(latest.aside).toMatchObject([{ goal: { id: "bed" }, why: "done" }])
  })

  it("makes a calendar file with plain words unless the player asks for the goal's", async () => {
    const made: Blob[] = []
    URL.createObjectURL = vi.fn((b: Blob) => (made.push(b), "blob:x")) as typeof URL.createObjectURL
    URL.revokeObjectURL = vi.fn()
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {})
    render(<CalendarReminder name="Take my tablets" time="19:00" repeat={[1]} />)
    await userEvent.click(screen.getByRole("button", { name: "Remind me with my calendar: Take my tablets" }))
    await userEvent.click(screen.getByRole("button", { name: "Make the reminder" }))
    const read = (b: Blob) => new Promise<string>((ok) => Object.assign(new FileReader(), { onload: (e: ProgressEvent<FileReader>) => ok(String(e.target!.result)) }).readAsText(b))
    const first = await read(made[0])
    expect(first).toContain("SUMMARY:A few minutes for me")
    expect(first).toContain("BYDAY=TU")
    expect(first).not.toContain("tablets")
    expect(screen.getByRole("status")).toHaveTextContent("reminder.ics")
    await userEvent.click(screen.getByRole("button", { name: "Use “Take my tablets”" }))
    await userEvent.click(screen.getByRole("button", { name: "Make the reminder" }))
    expect(await read(made[1])).toContain("SUMMARY:Take my tablets")
  })

  describe("in the app", () => {
    function App({ from }: { from: Voyage }) {
      const [v, setV] = useState<Voyage>({ ...from, care: { met: true } })
      latest = v
      return <RavenPanel layout="app" voyage={v} onAction={(a) => setV((cur) => applyAction(cur, a))} />
    }

    it("keeps everything new behind More choices on an ordinary day", async () => {
      render(<App from={live(startVoyage("2027-01-01"), 3)} />)
      for (const name of ["Let it rest for now", "Do it after something else", "Not now", "Carry on"]) expect(screen.queryByRole("button", { name: new RegExp(`^${name}`) })).toBeNull()
      await userEvent.click(screen.getByRole("button", { name: "More choices" }))
      await userEvent.click(screen.getByRole("button", { name: "Let it rest for now" }))
      expect(screen.getByRole("button", { name: "Shower and put on clean clothes" })).toBeInTheDocument()
      expect(screen.getByText("Off the list (1)")).toBeInTheDocument()
    })

    it("asks about the pace on Today, and not on a low day", async () => {
      const v = live(startVoyage("2027-01-01"), 14)
      const { unmount } = render(<App from={v} />)
      const card = screen.getByRole("region", { name: "Would you like a bigger pace?" })
      await userEvent.click(within(card).getByRole("button", { name: "Not now" }))
      expect(screen.getByRole("heading", { name: "Not now" })).toBeInTheDocument()
      unmount()
      function Low() {
        return <RavenPanel layout="app" voyage={{ ...v, care: { met: true, moods: [{ id: "m", day: v.day, mood: 1 }] } }} onAction={vi.fn()} />
      }
      render(<Low />)
      expect(screen.queryByRole("region", { name: "Would you like a bigger pace?" })).toBeNull()
    })

    it("lets somebody start again with an empty list, and says nothing is owed or done", async () => {
      render(<App from={rollDay(live(startVoyage("2027-01-01"), 1), "2027-02-01")} />)
      await userEvent.click(screen.getByRole("button", { name: /^Start a fresh list/ }))
      expect(screen.getByText(/^Nothing on the list yet/)).toBeInTheDocument()
      expect(screen.queryByText(/That’s today logged/)).toBeNull()
      await userEvent.click(screen.getByRole("button", { name: "Add my own goals" }))
      await userEvent.type(screen.getByLabelText("New goals, one on each line"), "Open a window")
      await userEvent.click(screen.getByRole("button", { name: "Add to the list" }))
      expect(screen.getByRole("button", { name: "Open a window" })).toBeInTheDocument()
      expect(latest.aside).toHaveLength(5)
    })
  })
})
