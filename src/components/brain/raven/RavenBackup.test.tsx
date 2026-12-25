import { useState } from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { BackupCard, CopyReminder } from "./RavenBackup"
import { lastCopied, noteCopied, putOffCopy } from "../../../lib/raven/backup"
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

/** Stars on three days from the 1st, seen on `day`. */
const weekOld = (day: string): Voyage => ({
  ...["2026-12-01", "2026-12-03", "2026-12-05"].reduce<Voyage>((v, d) => finish({ ...v, day: d }, "bed"), startVoyage("2026-12-01")),
  day,
})

describe("CopyReminder", () => {
  const offered = (v: Voyage) => {
    const { unmount } = render(<CopyReminder voyage={v} />)
    const there = !!screen.queryByRole("heading", { name: "Keep your stars safe" })
    unmount()
    return there
  }

  it("waits a week, and for something worth keeping", () => {
    expect(offered(startVoyage("2026-12-20"))).toBe(false)
    expect(offered({ ...finish(startVoyage("2026-12-01"), "bed"), day: "2026-12-20" })).toBe(false)
    expect(offered(weekOld("2026-12-07"))).toBe(false)
    expect(offered(weekOld("2026-12-08"))).toBe(true)
  })

  it("rests for three months after a copy or a no", () => {
    noteCopied(new Date(2026, 11, 8, 12))
    expect(offered(weekOld("2027-03-07"))).toBe(false)
    expect(offered(weekOld("2027-03-08"))).toBe(true)
    putOffCopy(new Date(2027, 2, 8, 12))
    expect(offered(weekOld("2027-03-09"))).toBe(false)
    expect(offered(weekOld("2027-06-06"))).toBe(true)
  })

  it("does not count a copy of an earlier voyage", () => {
    noteCopied(new Date(2026, 10, 20, 12))
    expect(offered(weekOld("2026-12-08"))).toBe(true)
  })

  it("takes “Not now” as an answer", async () => {
    render(<CopyReminder voyage={weekOld("2026-12-08")} />)
    await userEvent.click(screen.getByRole("button", { name: "Not now" }))
    expect(screen.getByText(/on the You page whenever/).parentElement).toHaveFocus()
    expect(localStorage.getItem("raven.copyLater")).not.toBeNull()
  })

  it("saves a copy on the spot, and stays to say where it went", async () => {
    render(<CopyReminder voyage={weekOld("2026-12-08")} />)
    await userEvent.click(screen.getByRole("button", { name: "Make a copy" }))
    await save()
    expect(lastCopied()).not.toBeNull()
  })
})

describe("asking the browser to keep the voyage", () => {
  const storage = (persisted: boolean, says: boolean) => {
    const persist = vi.fn(async () => says)
    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { storage: { persisted: async () => persisted, persist } }))
    return persist
  }
  afterEach(() => vi.unstubAllGlobals())

  it("says when the browser has agreed", async () => {
    storage(true, true)
    render(<You initial={startVoyage("2026-12-24")} />)
    expect(await screen.findByText(/has agreed not to clear/)).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Ask this browser/ })).toBeNull()
  })

  it("asks on a press, and is honest about a no", async () => {
    const persist = storage(false, false)
    render(<You initial={startVoyage("2026-12-24")} />)
    const ask = await screen.findByRole("button", { name: "Ask this browser to keep my voyage" })
    expect(persist).not.toHaveBeenCalled()
    await userEvent.click(ask)
    expect(await screen.findByText(/said no for now/)).toBeInTheDocument()
  })
})
