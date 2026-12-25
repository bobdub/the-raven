/** For tests: goes to a page of the self-care app, by way of More when it isn't in the bar. */
import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

export async function turnPage(name: string): Promise<void> {
  const bar = within(screen.getByRole("navigation", { name: "Pages" }))
  const tab = bar.queryByRole("button", { name })
  if (tab) return userEvent.click(tab)
  await userEvent.click(bar.getByRole("button", { name: "More" }))
  await userEvent.click(within(screen.getByRole("list", { name: "More pages" })).getByRole("button", { name: new RegExp(`^${name}`) }))
}
