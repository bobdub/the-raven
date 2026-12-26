/**
 * The Raven · hearing danger in what somebody writes outside the chat.
 *
 * A goal, a page, a Sick Bay note: anywhere there is a box to type in. The
 * words are looked at once, on this device, when a button is pressed or the
 * box is sent, so nobody is interrupted in the middle of a sentence. What was
 * written is still kept as usual, and no note is made that anything was heard.
 * Bob answers, and brings up the helpline box. The chat has its own answers,
 * in RavenChat.tsx.
 */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import { soundsLikeDanger } from "../../../lib/raven/chat"
import { DANGER_REPLIES } from "../../../lib/raven/chatLines"
import { Speaker } from "./CrewLine"

/** Boxes left alone: the chat, and secret phrases, which are nobody's business. */
const LEFT_ALONE = '.raven-chat, [type="password"], [autocomplete="new-password"], [autocapitalize="none"]'

/** `place` is where the player is. Going somewhere else puts the notice away. */
export function useDangerHeard(place: string) {
  const [heardAt, setHeardAt] = useState<string | null>(null)
  /** Every box typed in since the last press. */
  const typed = useRef(new Map<EventTarget, string>())
  const check = () => {
    const texts = [...typed.current.values()]
    typed.current.clear()
    if (texts.some((t) => soundsLikeDanger(t))) setHeardAt("next")
  }
  // Settles after the press has done its own work, which may have turned the page.
  useEffect(() => {
    if (heardAt === "next") setHeardAt(place)
    else if (heardAt !== null && heardAt !== place) setHeardAt(null)
  }, [heardAt, place])
  return {
    heard: heardAt === place,
    hush: () => setHeardAt(null),
    listening: {
      onInputCapture: (e: FormEvent) => {
        const box = e.target
        if ((box instanceof HTMLTextAreaElement || box instanceof HTMLInputElement) && !box.closest(LEFT_ALONE)) typed.current.set(box, box.value)
      },
      onClickCapture: (e: { target: EventTarget }) => {
        if (e.target instanceof Element && e.target.closest("button")) check()
      },
      onSubmitCapture: check,
    },
  }
}

export function HeardDanger({ help, onClose, toFriend = false }: { help: ReactNode; onClose: () => void; /** It was written to a friend. */ toFriend?: boolean }) {
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
    title.current?.scrollIntoView?.({ block: "center" })
  }, [])
  return (
    <section aria-labelledby="raven-heard" className="raven-panel__card">
      <h3 id="raven-heard" ref={title} tabIndex={-1}>
        A word from Bob
      </h3>
      <ul className="raven-panel__lines">
        <Speaker line={{ speaker: "Bob", text: DANGER_REPLIES.bob[0] }} motion={false} />
      </ul>
      {toFriend && <p>If you wrote this for a friend, please ring them as well. A note can wait hours before they see it.</p>}
      {help}
      <p className="raven-panel__giver">Your words were checked on this device only, and no note was made of this.</p>
      <button type="button" onClick={onClose}>
        Close this
      </button>
    </section>
  )
}
