/** The Raven · Join the crew: the guide for the friend who hosts, and a button that copies words. Nothing is sent. */
import { useState, type ReactNode } from "react"
import { HOST_GUIDE, hostGuideText } from "../../../lib/raven/lessons"

export function CopyWords({ text, label }: { text: string; label: string }) {
  const [said, setSaid] = useState("")
  return (
    <>
      <button
        type="button"
        onClick={() => {
          const no = () => setSaid("This browser wouldn’t copy it. Select the words and copy them yourself.")
          if (!navigator.clipboard) return no()
          navigator.clipboard.writeText(text).then(() => setSaid("Copied. Paste it wherever you normally talk to them."), no)
        }}
      >
        {label}
      </button>
      <p role="status">{said}</p>
    </>
  )
}

export function HostGuide({ bold }: { bold: (text: string) => ReactNode }) {
  return (
    <div className="raven-copy">
      <p>Send this with your message, or keep it for the day you’re the one who knows the way.</p>
      <ol className="raven-join__steps">
        {HOST_GUIDE.map((s) => (
          <li key={s}>{bold(s)}</li>
        ))}
      </ol>
      <CopyWords text={hostGuideText()} label="Copy the guide" />
    </div>
  )
}
