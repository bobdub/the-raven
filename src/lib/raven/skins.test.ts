import { afterEach, describe, expect, it } from "vitest"
import { getPrefs, resetPrefs, setPrefs } from "./prefs"
import { DEFAULT_SKIN, SKINS, skinFor } from "./skins"

afterEach(() => {
  localStorage.clear()
  resetPrefs()
})

describe("skins", () => {
  it("start light, for everybody who hasn't chosen", () => {
    expect(getPrefs().skin).toBe("morning")
    expect(SKINS[0].id).toBe(DEFAULT_SKIN)
  })

  it("are remembered, and dress the page straight away", () => {
    setPrefs({ skin: "garden" })
    expect(document.documentElement.dataset.ravenSkin).toBe("garden")
    resetPrefs()
    expect(getPrefs().skin).toBe("garden")
  })

  it("fall back to the first when the one chosen has gone", () => {
    localStorage.setItem("raven.prefs", JSON.stringify({ skin: "tartan", motion: false }))
    expect(getPrefs()).toMatchObject({ skin: "morning", motion: false })
    expect(skinFor(undefined).id).toBe("morning")
  })
})
