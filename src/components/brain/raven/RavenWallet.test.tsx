import { useState } from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { PracticeWallet } from "./RavenWallet"
import { ACTIVITIES, CARDS, NAMES } from "../../../lib/raven/wallet"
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

  it("does every activity, names each one only afterwards, and keeps nothing that was written", async () => {
    const net = vi.spyOn(globalThis, "fetch")
    const type = (label: string, text: string) => userEvent.type(screen.getByLabelText(label), text)
    const run: [string, () => Promise<void>][] = [
      ["Which network?", async () => {
        const send = (on: string, token: string) => press(on).then(() => userEvent.click(within(screen.getByRole("group", { name: `What you have on ${on}` })).getByRole("button", { name: new RegExp(token) })))
        await send("Swarm Space", "practice SWARM")
        await press("Next delivery")
        await send("MintMe", "practice Ottoken")
        expect(screen.getByText(/Nothing has left/)).toBeInTheDocument()
        await send("MintMe", "practice bobdubbloon")
        await press("Next delivery")
        await send("MintMe", "practice MTCG")
        expect(screen.getByText(/It went to MintMe/)).toBeInTheDocument()
        await send("Ethereum", "practice MTCG")
        expect(screen.getByText(/It won’t go/)).toBeInTheDocument()
        await press("Look down the side of the seat")
        await send("Ethereum", "practice MTCG")
        await press("That’s the last one")
      }],
      ["Name it", async () => {
        await type("Its name", "Moth Money")
        await type("Three to five letters for short", "moth")
        await press("Make it")
      }],
      ["Put some effort in", async () => {
        await type("What turns up?", "a secretwarm lantern")
        await press("Hang it on the wall")
      }],
      ["Keep your promise", async () => {
        await press("A two-line poem")
        await press("5")
        await type("A two-line poem", "secretpoem")
        await press("Hand it over")
        expect(screen.getByText(/4 more people are at the door/)).toBeInTheDocument()
      }],
      ["There and back", async () => {
        await press("Swap them for beans")
        await press("Swap them back")
        expect(screen.getByText("Tokens 99.0025")).toBeInTheDocument()
      }],
      ["Name your price", async () => {
        for (let i = 0; i < 8; i++) await press("Ask for less")
        await press("Open the stall for a day")
        await press("Wait another day")
        expect(screen.getByText(/hands over 2 beans/)).toBeInTheDocument()
      }],
      ["Seven strange days", async () => {
        await press("25 of 100 beans")
        for (let i = 0; i < 7; i++) {
          expect(!!screen.queryByText(/Browkoski comes through/)).toBe(i === 2)
          await press("Do nothing")
        }
        expect(screen.getByText(/came out with 85/)).toBeInTheDocument()
        await press("Same choices, a different week")
        expect(screen.getByText(/you come out with 130/)).toBeInTheDocument()
      }],
      ["Three jars", async () => {
        expect(screen.getByRole("button", { name: "Have the week" })).toBeDisabled()
        for (let i = 0; i < 20; i++) await press("Put one in Spending")
        await press("Have the week")
        expect(screen.getByText(/You take 7 from Spending/)).toBeInTheDocument()
        expect(screen.getByText(/The jar’s empty, so you put in nothing/)).toBeInTheDocument()
      }],
      ["Not enough for everyone", async () => {
        await press("Robert")
        expect(screen.getByText("Dan gets the 30.")).toBeInTheDocument()
        await press("Count them again, by tokens held")
        expect(screen.getByText("Lord Edworthy gets the 30.")).toBeInTheDocument()
      }],
      ["Ask for it yourself", async () => {
        await type("What will you make or do?", "secretsong")
        await type("Who does it help?", "the galley")
        await type("How will people know it’s done well?", "three verses")
        await type("How much of the 50 would you need?", "90")
        await press("Read it to the crew")
        expect(screen.getByRole("button", { name: "That’s my page" })).toBeDisabled()
        await userEvent.clear(screen.getByLabelText("How much of the 50 would you need?"))
        await type("How much of the 50 would you need?", "20")
        await press("That’s my page")
        expect(screen.getByTestId("proposal")).toHaveTextContent("secretsong")
      }],
    ]
    render(<Wallet />)
    for (const [title, play] of run) {
      await activity(title)
      const word = NAMES[ACTIVITIES.find((a) => a.title === title)!.id].word
      expect(document.querySelector(".raven-lesson__why"), title).toBeNull()
      await play()
      expect(document.querySelector(".raven-lesson__why strong"), title).toHaveTextContent(word)
      expect(screen.getAllByText(/is yours, and there are 10 Raven Gems/), title).toHaveLength(1)
      await activity(title)
    }
    expect(now.paths?.purse?.done).toHaveLength(10)
    expect(now.paths?.purse?.token).toEqual({ name: "Moth Money", symbol: "MOTH" })
    expect(JSON.stringify(now)).not.toMatch(/secret/)
    expect(now.stars).toHaveLength(0)
    expect(net).not.toHaveBeenCalled()
  }, 30000)

  it("spends gems on Botty's shelf and gives them back, and links only to outside money help", async () => {
    render(<Wallet />)
    await activity("There and back")
    await press("Swap them for beans")
    await press("Swap them back")
    await userEvent.click(screen.getByText("Botty’s shelf"))
    expect(screen.getByRole("button", { name: /Take a mossy cover/ })).toBeDisabled()
    await press(/Take a receipt/)
    expect(screen.getByText("Raven Gems 0")).toBeInTheDocument()
    expect(screen.getByText(/It says PAID/)).toBeInTheDocument()
    await press("Put back a receipt")
    expect(screen.getByText("Raven Gems 10")).toBeInTheDocument()
    await userEvent.click(screen.getByText("Talk to someone about real money"))
    const link = screen.getByRole("link", { name: "MoneyTalks" })
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
    expect(now.stars).toHaveLength(0)
  })

  it("practises a token economy: a reward, a bounty, a gift, a trap and a bounty of their own", async () => {
    const net = vi.spyOn(globalThis, "fetch")
    render(<Wallet />)
    const before = JSON.stringify(now)
    for (const t of ["Take a turn", "The bounty board", "Put up a bounty of your own", "The donation board"]) await userEvent.click(screen.getByText(t, { selector: "summary" }))
    const within2 = (title: string) => within(screen.getByText(title, { selector: "summary" }).closest("details")!)
    expect(within2("Put up a bounty of your own").getByText(/haven’t got one yet/)).toBeInTheDocument()
    expect(JSON.stringify(now)).toBe(before)
    await press("Wash up with Mike")
    expect(screen.getByText("token reward")).toBeInTheDocument()
    const work = screen.getByLabelText("Your work for “Two lines for the wall”")
    const card = within(work.closest("li")!)
    await userEvent.type(work, "only one")
    await userEvent.click(card.getByRole("button", { name: "Hand it in" }))
    expect(card.getByText(/^Declined/)).toBeInTheDocument()
    await userEvent.type(work, "{enter}secretline")
    await userEvent.click(card.getByRole("button", { name: "Hand it in" }))
    expect(card.getByText(/^Accepted/)).toBeInTheDocument()
    expect(now.paths?.purse?.tavern?.have).toBe(15)
    await press("Give 10")
    expect(within2("The donation board").getByText("You")).toBeInTheDocument()
    await press("Start a new week")
    expect(screen.getByText(/The vault covered every bounty/)).toBeInTheDocument()
    await userEvent.click(screen.getByText("The bounty board", { selector: "summary" }))
    await press("Give them my cards")
    expect(screen.getByText(/never needs your recovery phrase/)).toBeInTheDocument()
    await activity("Name it")
    await userEvent.type(screen.getByLabelText("Its name"), "Moth Money")
    await userEvent.type(screen.getByLabelText("Three to five letters for short"), "moth")
    await press("Make it")
    await press("A sign for the door")
    await press("It’s nice")
    await press("Lock it and put it up")
    await press("Decline")
    expect(screen.getByText(/The board only says/)).toBeInTheDocument()
    await press("Accept and pay 5")
    await press("Take it down")
    expect(now.paths?.purse?.tavern?.own).toBe(95)
    expect(JSON.stringify(now)).not.toMatch(/secretline/)
    expect(now.stars).toHaveLength(0)
    expect(net).not.toHaveBeenCalled()
  }, 30000)
})
