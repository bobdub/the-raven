/** For the browser checks: getting about the self-care app. */

/** Goes to a page, by way of More when it isn't in the bar. */
async function turnPage(page, name) {
  const bar = page.getByRole("navigation", { name: "Pages" })
  await bar.waitFor()
  const tab = bar.getByRole("button", { name })
  if (await tab.count()) return tab.click()
  await bar.getByRole("button", { name: "More" }).click()
  await page.getByRole("list", { name: "More pages" }).getByRole("button", { name: new RegExp(`^${name}`) }).click()
}

/** Opens a fold by its title, if it isn't open already. */
async function unfold(page, title) {
  const fold = page.locator("summary", { hasText: title }).first()
  await fold.waitFor()
  if (!(await fold.evaluate((s) => s.parentElement.open))) await fold.click()
  await fold.locator("xpath=following-sibling::*").first().waitFor() // filled a moment after it opens
}

/** After “Hello, Bob”: the whole ship from the first day, instead of Captain Otto's introductions (intro-check.cjs has those). */
async function lookRound(page) {
  await page.getByText("I’d rather look round by myself").click()
  await page.getByRole("button", { name: "Show me everything now" }).click()
}

/** The same from Bob's hello, with My voyage chosen, as far as “Straight to my day”. */
async function lookRoundMyVoyage(page) {
  await page.getByRole("button", { name: "Hello, Bob" }).click()
  await lookRound(page)
  await page.getByRole("button", { name: /^My voyage/ }).click()
  await page.getByRole("button", { name: "Carry on" }).click()
}

module.exports = { lookRound, lookRoundMyVoyage, turnPage, unfold }
