import { useState } from "react"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { expect, it } from "vitest"
import { makeCopy, openCopy } from "../../../lib/raven/backup"
import { applyAction, startVoyage, type Voyage } from "../../../lib/raven/voyage"
import { SickBay } from "./RavenSickBay"

let latest: Voyage
function Harness() {
  const [v, setV] = useState(() => startVoyage("2026-12-26"))
  latest = v
  return <SickBay voyage={v} onAction={(a) => setV((cur) => applyAction(cur, a))} motion={false} />
}
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }))

it("keeps somebody's number and appointment, changes them, and saves them in a copy", async () => {
  render(<Harness />)
  await userEvent.click(screen.getByText("The Sick Bay"))
  await press("Open the Sick Bay")
  await press("Add a person")
  await userEvent.type(screen.getByLabelText("Name"), "Sam")
  await userEvent.type(screen.getByLabelText("Who they are to you"), "Support worker")
  await userEvent.type(screen.getByLabelText("Phone number"), "021 555 0199")
  await press("Save")
  expect(screen.getByRole("link", { name: "Ring Sam, 021 555 0199" })).toHaveAttribute("href", "tel:0215550199")

  await press("Add an appointment with Sam")
  const form = within(screen.getByRole("form", { name: "Appointment with Sam" }))
  await userEvent.clear(form.getByLabelText("Date"))
  await userEvent.type(form.getByLabelText("Date"), "2099-01-05")
  await userEvent.clear(form.getByLabelText("Time"))
  await userEvent.type(form.getByLabelText("Time"), "14:30")
  await userEvent.click(form.getByRole("button", { name: "Save appointment" }))
  expect(screen.getByText("Next: 2099-01-05 at 14:30")).toBeInTheDocument()
  expect(latest.sickBay!.reminders[0].text).toBe("Appointment")

  await press("Change Sam")
  await userEvent.clear(screen.getByLabelText("Phone number"))
  await userEvent.type(screen.getByLabelText("Phone number"), "111")
  await press("Save")
  expect(screen.getByRole("link", { name: "Ring Sam, 111" })).toBeInTheDocument()
  expect(latest.stars).toHaveLength(0)

  const words = "four teaspoons in a hat"
  expect(await openCopy(await makeCopy(latest, new Date(), words), words)).toMatchObject({ is: "copy", copy: { voyage: { sickBay: latest.sickBay } } })
})
