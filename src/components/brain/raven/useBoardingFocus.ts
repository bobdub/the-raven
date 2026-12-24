import { useEffect, useRef } from "react"

/**
 * Puts the reading position on the ship's name when the player comes aboard,
 * and again when a damaged save has been replaced. The button they pressed is
 * gone by then, and without this a screen reader starts from nowhere.
 */
export function useBoardingFocus(ashore: boolean, damaged: boolean) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!ashore && !damaged) title.current?.focus({ preventScroll: true })
  }, [ashore, damaged])
  return title
}
