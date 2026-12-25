import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useReducer } from "react"
import { describe, expect, it } from "vitest"
import { AFTER_EPISODES } from "../../../lib/raven/episodeLines"
import { applyAction, startVoyage, type Voyage } from "../../../lib/raven/voyage"
import { CreatorShelves } from "./RavenCreators"

let now: Voyage
function Shelves({ from }: { from: Voyage }) {
  const [voyage, onAction] = useReducer(applyAction, from)
  now = voyage
  return <CreatorShelves voyage={voyage} onAction={onAction} motion={false} />
}
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }))

describe("after an episode", () => {
  it("goes from a video on the shelf to its quest and quiz, and back to watching", async () => {
    render(<Shelves from={startVoyage("2026-12-25")} />)
    await press("Quest and quiz: Sucked into the Feed")
    expect(screen.getByRole("heading", { name: "Sucked into the Feed" })).toHaveFocus()
    expect(document.querySelector("iframe")).toBeNull()
    await press("Watch it")
    expect(document.querySelector("iframe")!.src).toContain("c1NHuY8JYFg")
    expect(now).toEqual(startVoyage("2026-12-25"))
  })

  it("adds the quest to the list", async () => {
    render(<Shelves from={startVoyage("2026-12-25")} />)
    await press("Add “Have something nice to eat, sitting down” to my list")
    expect(now.goals.at(-1)!.id).toBe("q-episode-bread")
    expect(screen.getByText("It’s on your list, on Today.")).toBeInTheDocument()
  })

  it("has no list to add to without My voyage", () => {
    render(<Shelves from={{ ...startVoyage("2026-12-25"), paths: { voyage: false } }} />)
    expect(screen.queryByRole("button", { name: /to my list/ })).toBeNull()
  })

  it("answers a wrong guess, teaches the right one, and leaves a stub at the end", async () => {
    render(<Shelves from={startVoyage("2026-12-25")} />)
    const { quiz, stub, videoId } = AFTER_EPISODES[0]
    for (const [i, q] of quiz.entries()) {
      const wrong = q.answers.find((a) => !a.right)!
      const right = q.answers.find((a) => a.right)!
      await press(wrong.text)
      expect(screen.getByText(wrong.reply.text)).toBeInTheDocument()
      expect(screen.queryByText(q.fact)).toBeNull()
      expect(now.episodes).toBeUndefined()
      await press(right.text)
      expect(screen.getByText(q.fact)).toBeInTheDocument()
      await press(i < 2 ? "Next question" : "Take my ticket stub")
    }
    expect(now.episodes).toEqual({ stubs: [videoId] })
    expect(now.stars).toEqual([])
    expect(screen.getAllByText(stub).length).toBeGreaterThan(0)
    expect(within(screen.getByRole("list", { name: "Your ticket stubs", hidden: true })).getAllByRole("listitem", { hidden: true })).toHaveLength(1)
  })
})
