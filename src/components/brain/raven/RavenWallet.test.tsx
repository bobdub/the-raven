import { useState } from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { PracticeWallet } from "./RavenWallet"
import { CARDS } from "../../../lib/raven/wallet"
import { applyAction, startVoyage, type Voyage } from "../../../lib/raven/voyage"

let now: Voyage
function Wallet() {
  const [v, setV] = useState(startVoyage("2026-12-24"))
  now = v
  return <PracticeWallet voyage={v} motion={false} onAction={(a) => setV((cur) => applyAction(cur, a))} />
}
const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }))
const activity = (title: string) => userEvent.click(screen.getByText(title, { selector: "summary strong" }))

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe("the wallet page", () => {
  it("names the address only after it has been used", async () => {
    const net = vi.spyOn(globalThis, "fetch")
    render(<Wallet />)
    await activity("Pockets")
    expect(screen.queryByText(/That was an/)).toBeNull()
    await press("Copy that")
    await press("Paste it")
    await press("Give Botty the slip")
    expect(screen.getByText(/A Creator Token has landed/)).toBeInTheDocument()
    expect(screen.getByText(/That was an/)).toHaveTextContent("address")
    await press("Now get one letter wrong")
    await press("Give Botty the slip")
    expect(screen.getByText("Nothing arrives.")).toBeInTheDocument()
    expect(net).not.toHaveBeenCalled()
  })

  it("loses the wallet, says when the order is wrong, and never offers a box to type in", async () => {
    render(<Wallet />)
    await activity("Lose it on purpose")
    await press("Deal me the cards")
    const cards = now.paths!.purse!.cards!.map((id) => CARDS.find((c) => c.id === id)!.name)
    await press("Written down. Lose it")
    expect(screen.getByText(/It isn’t here/)).toBeInTheDocument()
    expect(screen.queryByRole("textbox")).toBeNull()
    const lay = async (names: string[]) => {
      for (const n of names) await userEvent.click(within(screen.getByRole("group", { name: "The cards" })).getByRole("button", { name: new RegExp(n) }))
    }
    await lay([...cards].reverse())
    expect(screen.getByText(/Something is out of order/)).toBeInTheDocument()
    await press("Start the row again")
    await lay(cards)
    expect(screen.getByText(/There it is/)).toBeInTheDocument()
    expect(now.paths?.purse?.done).toEqual(["lose"])
    expect(now.stars).toHaveLength(0)
  })

  it("puts the wallet back after a scam, and brings different messages next time", async () => {
    render(<Wallet />)
    await activity("Who’s asking?")
    for (let i = 0; i < 4; i++) {
      await press(i === 1 ? "Give them my cards" : "Don’t answer")
      if (i === 1) expect(screen.getByText(/I can only do that here/)).toBeInTheDocument()
      await press(i < 3 ? "Next message" : "That’s the last one")
    }
    expect(screen.getByText(/That was a/)).toHaveTextContent("scam")
    await press("See who else is asking")
    expect(screen.getByText(/Prize Department/)).toBeInTheDocument()
  })
})
