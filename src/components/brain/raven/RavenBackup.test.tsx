import { useState } from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { BackupCard } from "./RavenBackup"
import { finish, startVoyage, type Voyage } from "../../../lib/raven/voyage"

const PHRASE = "a kettle and two moths"
let saved: Blob | null

beforeEach(() => {
  localStorage.clear()
  saved = null
  URL.createObjectURL = vi.fn((b: Blob) => ((saved = b), "blob:copy"))
  URL.revokeObjectURL = vi.fn()
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined)
})
afterEach(() => vi.restoreAllMocks())

function You({ initial, fail }: { initial: Voyage; fail?: boolean }) {
  const [v, setV] = useState(initial)
  return (
    <>
      <output>{v.stars.length}</output>
      <button onClick={() => setV(startVoyage("2026-12-24"))}>lose everything</button>
      <BackupCard
        voyage={v}
        onRestore={async (to) => {
          if (fail) throw new Error("full")
          setV(to)
        }}
      />
    </>
  )
}

const stars = () => screen.getByText(/^\d+$/).textContent
const open = async (text: string, phrase?: string) => {
  await userEvent.upload(screen.getByLabelText("Open a saved copy"), new File([text], "copy.json", { type: "application/json" }))
  if (!phrase) return
  await userEvent.type(await screen.findByLabelText("Its phrase"), phrase)
  await userEvent.click(screen.getByRole("button", { name: "Unlock it" }))
}
const save = async () => {
  await userEvent.type(screen.getByLabelText("Choose a phrase"), PHRASE)
  await userEvent.type(screen.getByLabelText("The same phrase again"), PHRASE)
  await userEvent.click(screen.getByRole("button", { name: "Save a copy" }))
  await screen.findByText(/Look for my-voyage-/)
  return saved!.text()
}

describe("BackupCard", () => {
  it("needs a long enough phrase, typed the same twice", async () => {
    render(<You initial={startVoyage("2026-12-24")} />)
    await userEvent.type(screen.getByLabelText("Choose a phrase"), "moth")
    await userEvent.click(screen.getByRole("button", { name: "Save a copy" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Use at least 8 letters")
    expect(screen.getByLabelText("Choose a phrase")).toHaveFocus()
    expect(screen.getByLabelText("Choose a phrase")).toHaveAccessibleDescription(/Use at least 8 letters/)
    await userEvent.type(screen.getByLabelText("Choose a phrase"), " and lamp")
    await userEvent.type(screen.getByLabelText("The same phrase again"), "moth and lamb")
    await userEvent.click(screen.getByRole("button", { name: "Save a copy" }))
    expect(screen.getByRole("alert")).toHaveTextContent("The two phrases are different")
    expect(screen.getByLabelText("The same phrase again")).toHaveFocus()
    expect(screen.getByLabelText("Choose a phrase")).toBeValid()
    expect(saved).toBeNull()
  })

  it("brings stars back, only when asked, and can undo it", async () => {
    render(<You initial={finish(startVoyage("2026-12-24"), "bed")} />)
    const file = await save()
    await userEvent.click(screen.getByRole("button", { name: "lose everything" }))
    expect(stars()).toBe("0")

    await open(file, "the wrong words")
    expect(await screen.findByText(/That phrase doesn’t open this file/, { selector: "[role=alert]" })).toBeInTheDocument()
    await userEvent.clear(screen.getByLabelText("Its phrase"))
    await userEvent.type(screen.getByLabelText("Its phrase"), PHRASE)
    await userEvent.click(screen.getByRole("button", { name: "Unlock it" }))
    expect(await screen.findByText("It opens.")).toBeInTheDocument()
    expect(stars()).toBe("0")
    await userEvent.click(screen.getByRole("button", { name: "Use this copy" }))
    expect(await screen.findByText(/That copy is your voyage now, with 1 star\./)).toBeInTheDocument()
    expect(stars()).toBe("1")
    await userEvent.click(screen.getByRole("button", { name: "Put back what was here before" }))
    expect(await screen.findByText("Everything is back as it was.")).toBeInTheDocument()
    expect(stars()).toBe("0")
  })

  it("changes nothing for a damaged file, or when the browser refuses", async () => {
    render(<You initial={finish(startVoyage("2026-12-24"), "bed")} fail />)
    const file = await save()
    await open(file.slice(0, 80))
    expect(await screen.findByText(/isn’t a copy of a voyage/, { selector: "[role=alert]" })).toBeInTheDocument()
    await open(file, PHRASE)
    await userEvent.click(await screen.findByRole("button", { name: "Use this copy" }))
    expect(await screen.findByText(/your voyage is just as it was/, { selector: "[role=alert]" })).toBeInTheDocument()
    expect(stars()).toBe("1")
  })
})
