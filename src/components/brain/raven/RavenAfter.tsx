/**
 * The Raven · Join the crew: after the first real visit. Mike asks how it went,
 * and there is one small next step to take or leave. The words are in
 * visitLines.ts. The answer is kept in the save on this device and goes nowhere.
 */
import { useId, useState, type ReactNode } from "react"
import { Unasked } from "./CrewLine"
import { ASK_LINES, NEXT, WENT, againMessage, type NextStep, type Went } from "../../../lib/raven/visitLines"
import { CopyWords } from "./RavenHost"
import { Says } from "./RavenPaths"

export function AfterVisit({ went, onWent, yours, bold, motion }: { went?: Went; onWent: (went: Went) => void; yours: ReactNode; bold: (text: string) => ReactNode; motion: boolean }) {
  const id = useId()
  const [step, setStep] = useState<NextStep | null>(null)
  const [when, setWhen] = useState("")
  const mine = WENT.find((w) => w.id === went)
  return (
    <>
      <Unasked><Says lines={ASK_LINES} motion={motion} label="What the crew say" /></Unasked>
      <div className="raven-panel__row" role="group" aria-label="How it went">
        {WENT.map((w) => (
          <button
            key={w.id}
            type="button"
            aria-pressed={went === w.id}
            onClick={() => {
              setStep(null)
              onWent(w.id)
            }}
          >
            {w.label}
          </button>
        ))}
      </div>
      <div role="status">{mine && <Says key={mine.id} lines={mine.lines} motion={motion} label="What the crew say back" />}</div>
      {mine && (
        <>
          <p>One small thing next, if you’d like one. Your answer stays on this device.</p>
          <div className="raven-panel__row" role="group" aria-label="What next">
            {mine.next.map((n) => (
              <button key={n} type="button" aria-pressed={step === n} onClick={() => setStep(n)}>
                {NEXT[n].title}
              </button>
            ))}
          </div>
          <div role="status">{step && NEXT[step].says.map((s) => <p key={s}>{bold(s)}</p>)}</div>
          {step === "yours" && yours}
          {step === "again" && (
            <div className="raven-copy">
              <label htmlFor={`${id}-when`}>When you’d both be free</label>
              <input id={`${id}-when`} type="text" maxLength={60} placeholder="next Saturday at 3" value={when} onChange={(e) => setWhen(e.target.value)} autoComplete="off" />
              <blockquote className="raven-lesson__note" data-testid="again">
                {againMessage(mine.id, when)}
              </blockquote>
              <CopyWords text={againMessage(mine.id, when)} label="Copy this message" />
            </div>
          )}
        </>
      )}
    </>
  )
}
