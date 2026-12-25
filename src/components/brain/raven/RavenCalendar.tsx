/**
 * The Raven · a reminder through the player's own calendar (calendar.ts).
 *
 * The file is made on the device and handed to the browser. What the calendar
 * does next is up to the phone, so the words never promise that it was added.
 */
import { useId, useState, type FormEvent } from "react"
import { MAX_WORDS, PLAIN_WORDS, calendarFile, type CalendarRepeat } from "../../../lib/raven/calendar"
import { clockDate } from "../../../lib/raven/sickBay"

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const FILE = "reminder.ics"

/** Hand the file over. An iPhone's home screen apps can't always download, so those share it instead. */
async function handOver(text: string): Promise<"saved" | "shared" | "closed"> {
  const file = new File([text], FILE, { type: "text/calendar" })
  const installed = (navigator as { standalone?: boolean }).standalone === true
  if (installed && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return "shared"
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return "closed"
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement("a")
  a.href = url
  a.download = FILE
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return "saved"
}

export interface CalendarProps {
  /** What the player calls the thing. Only offered, because a calendar can be shared. */
  name?: string
  repeat?: CalendarRepeat
  time?: string
  /** The first day. Today when left out. */
  date?: string
  label?: string
}

export function CalendarReminder({ name, repeat = "day", time = "09:00", date, label = "Remind me with my calendar" }: CalendarProps) {
  const [open, setOpen] = useState(false)
  if (!open)
    return (
      <button type="button" aria-label={name ? `${label}: ${name}` : undefined} onClick={() => setOpen(true)}>
        {label}
      </button>
    )
  return <CalendarForm name={name} repeat={repeat} time={time} date={date} onClose={() => setOpen(false)} />
}

/** On the You page, for a reminder that isn't about one goal. */
export function CalendarCard() {
  return (
    <section aria-labelledby="raven-calendar" className="raven-panel__card">
      <h3 id="raven-calendar">Reminders</h3>
      <p>This app can’t ring while it’s closed, but your phone’s calendar can. For one goal, use the goal’s own menu.</p>
      <CalendarReminder />
    </section>
  )
}

function CalendarForm({ name, repeat, time, date, onClose }: Required<Pick<CalendarProps, "repeat" | "time">> & Pick<CalendarProps, "name" | "date"> & { onClose: () => void }) {
  const id = useId()
  const [words, setWords] = useState(PLAIN_WORDS)
  const [every, setEvery] = useState<CalendarRepeat>(repeat)
  const [said, setSaid] = useState("")
  const days = typeof every === "string" ? null : every
  const today = clockDate(new Date())
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const text = calendarFile({ words, date: String(data.get("date") ?? date ?? today), time: String(data.get("time") ?? ""), repeat: every }, crypto.randomUUID(), new Date())
    if (!text) return setSaid("It needs some words and a time.")
    try {
      const how = await handOver(text)
      if (how === "closed") return
      setSaid(
        how === "shared"
          ? "Choose your calendar if it’s on the list. If it isn’t, type the reminder into your calendar yourself."
          : `Your phone or computer may ask to add it. If it doesn’t, open ${FILE} from your downloads. If your calendar won’t take it, type the reminder in yourself.`,
      )
    } catch {
      setSaid("This browser wouldn’t make the file. You can type the reminder into your calendar yourself.")
    }
  }
  return (
    <form onSubmit={submit} autoComplete="off" aria-label={name ? `Calendar reminder for ${name}` : "Calendar reminder"} className="raven-calendar">
      <p className="raven-panel__giver">Your calendar does the reminding, even with this app closed. The Raven keeps no note of it, so to change or stop it, use your calendar.</p>
      <div className="raven-panel__row">
        <label htmlFor={`${id}-words`}>What it says</label>
        <input id={`${id}-words`} value={words} onChange={(e) => setWords(e.target.value)} maxLength={MAX_WORDS} required aria-describedby={`${id}-why`} autoFocus />
        {name && words !== name && (
          <button type="button" onClick={() => setWords(name)}>
            Use “{name}”
          </button>
        )}
      </div>
      <p id={`${id}-why`} className="raven-panel__giver">
        These words can show on a locked screen, and a shared or online calendar can show them to other people.
      </p>
      <div className="raven-panel__row">
        <label htmlFor={`${id}-time`}>Time</label>
        <input id={`${id}-time`} name="time" type="time" required defaultValue={time} />
        <label htmlFor={`${id}-every`}>How often</label>
        <select id={`${id}-every`} value={days ? "days" : (every as string)} onChange={(e) => setEvery(e.target.value === "days" ? [0, 2, 4] : (e.target.value as "day" | "once"))}>
          <option value="day">Every day</option>
          <option value="days">On these days</option>
          <option value="once">Just once</option>
        </select>
      </div>
      {every === "once" && (
        <div className="raven-panel__row">
          <label htmlFor={`${id}-date`}>Date</label>
          <input id={`${id}-date`} name="date" type="date" required defaultValue={date ?? today} />
        </div>
      )}
      {days && (
        <div className="raven-panel__row" role="group" aria-label="Which days">
          {DAYS.map((d, n) => (
            <button key={d} type="button" aria-pressed={days.includes(n)} disabled={days.length === 1 && days[0] === n} onClick={() => setEvery(days.includes(n) ? days.filter((x) => x !== n) : [...days, n].sort())}>
              {d}
            </button>
          ))}
        </div>
      )}
      <div className="raven-panel__row">
        <button type="submit" className="raven-panel__primary">
          Make the reminder
        </button>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
      <p role="status" aria-live="polite">
        {said}
      </p>
    </form>
  )
}
