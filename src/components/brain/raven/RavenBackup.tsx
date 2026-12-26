/**
 * The Raven · saving a copy of a voyage, and opening one (backup.ts).
 *
 * Both work offline and stay on the device. Opening a copy shows what is in it
 * first, replaces nothing until the player says so, and can be undone while
 * the page is open.
 */
import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react"
import { MAX_COPY_BYTES, contents, copyDue, copyName, lastCopied, makeCopy, noteCopied, openCopy, putOffCopy, type Copy } from "../../../lib/raven/backup"
import { MIN_PHRASE, lockSupported, phraseLongEnough } from "../../../lib/raven/lockbox"
import { askToKeep, keptForGood } from "../../../lib/raven/save"
import { localDay, startVoyage, type Voyage } from "../../../lib/raven/voyage"
import "./RavenPaths.css"

export type Restore = (voyage: Voyage) => Promise<void>

const longDate = (d: Date) => d.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })

/** Save the file. Asks for the phrase twice, because nobody can reset it. */
export function SaveCopy({ voyage, onSaved }: { voyage: Voyage; onSaved?: () => void }) {
  const id = useId()
  const [phrase, setPhrase] = useState("")
  const [again, setAgain] = useState("")
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [last, setLast] = useState(lastCopied)
  const [said, setSaid] = useState<{ text: string; bad?: "phrase" | "again" | "file" } | null>(null)
  const first = useRef<HTMLInputElement>(null)
  const second = useRef<HTMLInputElement>(null)
  if (!lockSupported()) return <p>This browser can’t lock a file, so it can’t save a copy safely. Try another browser.</p>

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    // Straight to the box that needs changing, which then reads out what is wrong with it.
    const fix = (bad: "phrase" | "again", text: string) => {
      setSaid({ bad, text })
      ;(bad === "phrase" ? first : second).current?.focus()
    }
    if (!phraseLongEnough(phrase)) return fix("phrase", `Use at least ${MIN_PHRASE} letters. Four or five ordinary words are easy to keep.`)
    if (phrase !== again) return fix("again", "The two phrases are different. Try the second one again.")
    setBusy(true)
    setSaid(null)
    try {
      const now = new Date()
      const name = copyName(now)
      const url = URL.createObjectURL(new Blob([await makeCopy(voyage, now, phrase)], { type: "application/json" }))
      const a = document.createElement("a")
      a.href = url
      a.download = name
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
      void askToKeep()
      noteCopied(now)
      setLast(now)
      setPhrase("")
      setAgain("")
      setSaid({ text: `Look for ${name} in your downloads. Keep it somewhere other than this device, and check that it opens.` })
      onSaved?.()
    } catch {
      setSaid({ bad: "file", text: "This browser wouldn’t make the file. Nothing was changed." })
    } finally {
      setBusy(false)
    }
  }
  const type = show ? "text" : "password"
  const wrong = (field: "phrase" | "again") => (said?.bad === field ? { "aria-invalid": true, "aria-describedby": `${id}-said` } : {})
  return (
    <form onSubmit={save} className="raven-copy">
      <p>
        <strong>This file holds everything:</strong> your stars, written pages, Sick Bay notes and your people’s numbers. It’s locked with a phrase you choose.
      </p>
      <p>
        <strong>Nobody can reset the phrase.</strong> If you forget it, the file can’t be opened.
      </p>
      <label htmlFor={`${id}-phrase`}>Choose a phrase</label>
      <input id={`${id}-phrase`} ref={first} {...wrong("phrase")} type={type} value={phrase} onChange={(e) => setPhrase(e.target.value)} autoComplete="new-password" autoCapitalize="none" spellCheck={false} />
      <label htmlFor={`${id}-again`}>The same phrase again</label>
      <input id={`${id}-again`} ref={second} {...wrong("again")} type={type} value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" autoCapitalize="none" spellCheck={false} />
      <label className="raven-panel__check">
        <input type="checkbox" checked={show} onChange={() => setShow(!show)} /> Show the phrase
      </label>
      <button type="submit" className="raven-panel__primary" aria-disabled={busy}>
        {busy ? "Locking the file…" : "Save a copy"}
      </button>
      {/* Both are here before there is anything to say: a screen reader can miss one that arrives with its words. */}
      <p role="status">{!said?.bad && said?.text}</p>
      <p role="alert" id={`${id}-said`}>
        {said?.bad && said.text}
      </p>
      {last && <p className="raven-panel__giver">Last copy made in this browser: {longDate(last)}.</p>}
    </form>
  )
}

type Step = { is: "pick" } | { is: "phrase"; text: string } | { is: "ready"; copy: Copy } | { is: "opened"; before: Voyage | null } | { is: "back" }

/** Open a file. Without `onRestore` it only checks that the file opens. */
export function OpenCopy({ voyage, onRestore, onProved }: { /** Null when the save here is damaged. */ voyage: Voyage | null; onRestore?: Restore; onProved?: () => void }) {
  const id = useId()
  const [step, setStep] = useState<Step>({ is: "pick" })
  const [phrase, setPhrase] = useState("")
  const [busy, setBusy] = useState(false)
  const [bad, setBad] = useState("")
  const file = useRef<HTMLInputElement>(null)
  const key = useRef<HTMLInputElement>(null)
  const result = useRef<HTMLDivElement>(null)
  const started = useRef(false)
  // Each step takes away the control that was just used, so carry on from what replaced it.
  useEffect(() => {
    if (busy) started.current = true
    if (busy || !started.current || (document.activeElement && document.activeElement !== document.body)) return
    ;(step.is === "phrase" ? key : step.is === "pick" ? file : result).current?.focus()
  }, [busy, step.is])

  const read = async (text: string, key?: string) => {
    const o = await openCopy(text, key)
    switch (o.is) {
      case "copy":
        setPhrase("")
        setStep({ is: "ready", copy: o.copy })
        return onProved?.()
      case "locked":
        return setStep({ is: "phrase", text })
      case "wrong-phrase":
        return setBad("That phrase doesn’t open this file. Check for a missing word, or try another copy. Nothing here has changed.")
      case "newer":
        return setBad("This copy was made by a newer version of The Raven. Reload this page to update, then try again. Nothing here has changed.")
      default:
        setStep({ is: "pick" })
        return setBad("That file isn’t a copy of a voyage, or it’s damaged. Nothing here has changed.")
    }
  }
  const run = async (job: () => Promise<unknown>, failed: string) => {
    setBusy(true)
    setBad("")
    try {
      await job()
    } catch {
      setBad(failed)
    } finally {
      setBusy(false)
    }
  }
  const pick = (f: File | undefined) => {
    if (!f) return
    void run(async () => {
      setStep({ is: "pick" })
      setPhrase("")
      await read(f.size > MAX_COPY_BYTES ? "" : await f.text())
    }, "This browser couldn’t read the file. Nothing here has changed.")
  }
  const swap = (to: Voyage, then: Step) => run(async () => {
      await onRestore!(to)
      // They have a copy: they just opened it.
      if (then.is === "opened") putOffCopy(new Date())
      setStep(then)
    },  `The copy couldn’t be saved in this browser, so ${voyage ? "your voyage is just as it was" : "nothing here has changed"}.`)

  return (
    <div className="raven-copy">
      {(step.is === "pick" || step.is === "phrase" || step.is === "ready") && (
        <>
          <label htmlFor={`${id}-file`}>{onRestore ? "Open a saved copy" : "Choose the file you saved"}</label>
          <input id={`${id}-file`} ref={file} type="file" accept=".json,application/json" disabled={busy} onChange={(e) => pick(e.target.files?.[0])} />
        </>
      )}
      {step.is === "phrase" && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void run(() => read(step.text, phrase), "This browser couldn’t read the file. Nothing here has changed.")
          }}
        >
          <label htmlFor={`${id}-key`}>Its phrase</label>
          <input id={`${id}-key`} ref={key} type="password" autoFocus value={phrase} onChange={(e) => setPhrase(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
          <button type="submit" disabled={busy || !phrase.trim()}>
            {busy ? "Trying the lock…" : "Unlock it"}
          </button>
        </form>
      )}
      <div role="status" ref={result} tabIndex={-1}>
        {step.is === "ready" && (
          <>
            <p>
              <strong>It opens.</strong> Saved on {longDate(step.copy.saved)}, with {contents(step.copy.voyage)}.
            </p>
            {onRestore && <p>{voyage ? `What’s here now: ${contents(voyage)}. Opening the copy puts it in place of this.` : "Opening the copy puts it in place of the damaged save, which is kept aside in this browser."}</p>}
          </>
        )}
        {step.is === "opened" && voyage && <p>That copy is your voyage now, with {contents(voyage)}.</p>}
        {step.is === "back" && <p>Everything is back as it was.</p>}
      </div>
      {step.is === "ready" && onRestore && (
        <div className="raven-panel__row">
          <button type="button" className="raven-panel__danger" disabled={busy} onClick={() => void swap(step.copy.voyage, { is: "opened", before: voyage })}>
            Use this copy
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setStep({ is: "pick" })
              if (file.current) file.current.value = ""
            }}
          >
            Keep what’s here
          </button>
        </div>
      )}
      {step.is === "opened" && step.before && (
        <p>
          <button type="button" disabled={busy} onClick={() => void swap(step.before!, { is: "back" })}>
            Put back what was here before
          </button>{" "}
          <span className="raven-panel__giver">You can do this until you leave this page.</span>
        </p>
      )}
      {bad && <p role="alert">{bad}</p>}
    </div>
  )
}

/**
 * Shown instead of the pages when the save on this device is damaged: open a
 * copy, or start again. The damaged save is kept aside either way.
 */
export function DamagedSave({ onRestore }: { onRestore: Restore }) {
  const [sure, setSure] = useState(false)
  const [busy, setBusy] = useState(false)
  const [bad, setBad] = useState(false)
  const fresh = async () => {
    setBusy(true)
    setBad(false)
    try {
      await onRestore(startVoyage(localDay(new Date())))
    } catch {
      setBad(true)
      setBusy(false)
    }
  }
  return (
    <section aria-labelledby="raven-damaged" className="raven-panel__card">
      <h2 id="raven-damaged">Get your voyage back</h2>
      <p>If you saved a copy, open it here. You’ll need the file and its phrase.</p>
      <OpenCopy voyage={null} onRestore={onRestore} />
      <details className="raven-panel__more">
        <summary>I haven’t got a copy</summary>
        <p>You can start a new voyage. The damaged one stays in this browser, set aside, in case it can be repaired later.</p>
        {sure ? (
          <div className="raven-panel__row" role="group" aria-label="Start a new voyage?">
            <button type="button" className="raven-panel__danger" disabled={busy} onClick={() => void fresh()}>
              Yes, start a new voyage
            </button>
            <button type="button" disabled={busy} onClick={() => setSure(false)}>
              Not yet
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setSure(true)}>
            Start a new voyage
          </button>
        )}
        {bad && <p role="alert">This browser couldn’t save a new voyage. Nothing here has changed.</p>}
      </details>
    </section>
  )
}

/**
 * On Today, after the first week and then at most once in three months: offers
 * to save a copy. Shows nothing the rest of the time, and “Not now” is a full answer.
 */
export function CopyReminder({ voyage }: { voyage: Voyage }) {
  // Settled for the day, so the card stays to say where the file went.
  const due = useMemo(() => copyDue(voyage), [voyage.day]) // eslint-disable-line react-hooks/exhaustive-deps
  const last = useMemo(lastCopied, [voyage.day]) // eslint-disable-line react-hooks/exhaustive-deps
  const [step, setStep] = useState<"offer" | "save" | "later">("offer")
  const next = useRef<HTMLDivElement>(null)
  // The button that was pressed is gone, so carry on from what replaced it.
  useEffect(() => {
    if (step !== "offer") next.current?.focus()
  }, [step])
  if (!due) return null
  return (
    <section aria-labelledby="raven-keep" className="raven-panel__card">
      <h3 id="raven-keep">Keep your stars safe</h3>
      {step === "offer" && (
        <>
          <p>
            Your voyage has {contents(voyage)}, and it’s kept only in this browser. A copy means a lost phone or a cleared browser can’t take it.
            {last && ` Your last copy is from ${longDate(last)}.`}
          </p>
          <div className="raven-panel__row">
            <button type="button" onClick={() => setStep("save")}>
              Make a copy
            </button>
            <button
              type="button"
              onClick={() => {
                putOffCopy(new Date())
                setStep("later")
              }}
            >
              Not now
            </button>
          </div>
        </>
      )}
      <div ref={next} tabIndex={-1}>
        {step === "save" && <SaveCopy voyage={voyage} />}
        {step === "later" && <p>That’s fine. It’s on the You page whenever you’d like it.</p>}
      </div>
    </section>
  )
}

/** Whether the browser has promised to keep the voyage, and a way to ask it. */
function KeepHere() {
  const [kept, setKept] = useState<boolean | null>(null)
  const [refused, setRefused] = useState(false)
  const said = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    let here = true
    void keptForGood().then((k) => here && setKept(k))
    return () => void (here = false)
  }, [])
  if (kept === null) return null
  const ask = async () => {
    const yes = await askToKeep()
    setKept(yes)
    setRefused(!yes)
    if (yes) said.current?.focus()
  }
  return (
    <>
      <p role="status" ref={said} tabIndex={-1}>
        {kept
          ? "This browser has agreed not to clear your voyage by itself. Clearing its data yourself, or losing the device, would still take it, so a copy is worth having."
          : refused && "This browser said no for now. Nothing has changed, and a copy will keep your voyage safe."}
      </p>
      {!kept && (
        <button type="button" onClick={() => void ask()}>
          Ask this browser to keep my voyage
        </button>
      )}
    </>
  )
}

/** On the You page, for everyone. */
export function BackupCard({ voyage, onRestore }: { voyage: Voyage; onRestore?: Restore }) {
  return (
    <section aria-labelledby="raven-backup" className="raven-panel__card">
      <h3 id="raven-backup">Save a copy</h3>
      <p>Your voyage is kept only in this browser. A copy means a lost phone or a cleared browser can’t take your stars.</p>
      <KeepHere />
      <details className="raven-panel__more">
        <summary>Save a copy now</summary>
        <SaveCopy voyage={voyage} />
      </details>
      {onRestore && (
        <details className="raven-panel__more">
          <summary>Open a copy</summary>
          <OpenCopy voyage={voyage} onRestore={onRestore} />
        </details>
      )}
      <p className="raven-panel__giver">
        On an iPhone or iPad, Safari can clear this app’s data after 7 days without a visit, unless the app is on your Home Screen. The Home Screen app may start empty, so save a copy here first and open it there.
      </p>
    </section>
  )
}
