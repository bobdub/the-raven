/**
 * The Raven · glue the ship log and the cabin share: the stand-in member,
 * their saved voyage, and a new day when the player comes back to the tab.
 */
import { useEffect, useMemo } from "react"
import { standInOwner, useVoyage, type UseVoyage } from "./useVoyage"

export function useShipLog(): UseVoyage {
  const owner = useMemo(() => standInOwner(), [])
  const state = useVoyage(owner)
  const { refreshDay } = state
  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && refreshDay()
    document.addEventListener("visibilitychange", onVisible)
    window.addEventListener("focus", refreshDay)
    return () => {
      document.removeEventListener("visibilitychange", onVisible)
      window.removeEventListener("focus", refreshDay)
    }
  }, [refreshDay])
  return state
}

/** Plain words for every storage state, for both views. */
export function statusMessage(s: Pick<UseVoyage, "status" | "error">): string | null {
  switch (s.status) {
    case "loading":
      return "Opening your ship log…"
    case "locked":
      return "Your saved voyage is locked on this device, so nothing is shown or changed. Your stars are safe."
    case "save-error":
      return "Your last change could not be saved on this device yet. Your stars are still here. Try again."
    default:
      return null
  }
}
