import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { getPrefs, resetPrefs } from "../../../lib/raven/prefs"
import { SKINS } from "../../../lib/raven/skins"
import { RavenAboard } from "./RavenCabin"

afterEach(() => {
  localStorage.clear()
  resetPrefs()
})

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }))

describe("Mood lights", () => {
  it("dresses the ship by mood, and stays open to try another", () => {
    render(<RavenAboard onLeave={() => {}} />)
    press("Mood lights")
    for (const s of SKINS) {
      press(new RegExp(`^${s.mood}`))
      expect(getPrefs().skin).toBe(s.id)
    }
  })

  it("closes with Escape without leaving the ship", () => {
    const onLeave = vi.fn()
    render(<RavenAboard onLeave={onLeave} />)
    press("Mood lights")
    fireEvent.keyDown(screen.getByRole("button", { name: /^Dreamy/ }), { key: "Escape" })
    expect(screen.queryByRole("button", { name: /^Dreamy/ })).toBeNull()
    expect(onLeave).not.toHaveBeenCalled()
    fireEvent.keyDown(screen.getByRole("button", { name: "Mood lights" }), { key: "Escape" })
    expect(onLeave).toHaveBeenCalledOnce()
  })
})
