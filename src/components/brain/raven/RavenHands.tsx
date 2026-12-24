/**
 * The Raven · something of theirs to hold while you write to them: Dan's two
 * images, Robert's orb and Captain Otto's bass. All optional, none of it is
 * scored or kept, and what Dan and Robert are given goes into the chat like
 * anything else you'd write.
 */
import { useRef, useState } from "react"
import type { ChatId } from "../../../lib/raven/chat"
import type { Line } from "../../../lib/raven/crew"
import { BASS_LINE, DAN_THINGS, STRINGS } from "../../../lib/raven/hands"
import { Speaker } from "./CrewLine"

interface Props {
  who: ChatId
  /** Says it in the chat, as if it had been typed. */
  say: (text: string) => void
  /** Somebody is about to answer. */
  busy: boolean
  /** One of Robert's puzzles is waiting for an answer. */
  puzzling: boolean
  motion: boolean
}

export function CrewHands({ who, say, busy, puzzling, motion }: Props) {
  if (who === "dan") return <TwoThings say={say} busy={busy} />
  if (who === "otto") return <Bass motion={motion} />
  if (who !== "robert") return null
  return (
    <div className="raven-panel__row" role="group" aria-label="Robert’s orb">
      <button type="button" disabled={busy} onClick={() => say("Puzzle")}>
        <span aria-hidden="true">🔮 </span>
        {puzzling ? "A different puzzle" : "Ask the orb for a puzzle"}
      </button>
      {puzzling && (
        <button type="button" disabled={busy} onClick={() => say("Give up")}>
          Give up
        </button>
      )}
    </div>
  )
}

/** Hand Dan two things. He asks what they make, and never says it himself. */
function TwoThings({ say, busy }: Pick<Props, "say" | "busy">) {
  const [held, setHeld] = useState<string | null>(null)
  const [tray, setTray] = useState(0)
  const things = DAN_THINGS[tray % DAN_THINGS.length]
  return (
    <details className="raven-panel__more">
      <summary>Hand Dan two things</summary>
      <p role="status">{held ? `You’re holding ${held}. Pick one more.` : "Pick any two. Then tell him what they make."}</p>
      <div className="raven-hands__tray" role="group" aria-label="Things to hand to Dan">
        {things.map(([icon, name]) => (
          <button
            key={name}
            type="button"
            disabled={busy}
            aria-pressed={held === name}
            onClick={() => {
              if (held === name) return setHeld(null)
              if (!held) return setHeld(name)
              say(`${held} and ${name}`)
              setHeld(null)
            }}
          >
            <span aria-hidden="true">{icon}</span>
            {name}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          setHeld(null)
          setTray((n) => n + 1)
        }}
      >
        Different things
      </button>
    </details>
  )
}

/** A low plucked note, made on the spot, so there is no sound file and nothing plays until a string is pressed. */
function pluck(audio: AudioContext, hz: number) {
  const now = audio.currentTime
  const out = audio.createGain()
  out.gain.setValueAtTime(0.0001, now)
  out.gain.exponentialRampToValueAtTime(0.3, now + 0.012)
  out.gain.exponentialRampToValueAtTime(0.0001, now + 1.9)
  const soft = audio.createBiquadFilter()
  soft.type = "lowpass"
  soft.frequency.setValueAtTime(hz * 9, now)
  soft.frequency.exponentialRampToValueAtTime(hz * 2.5, now + 0.7)
  soft.connect(out).connect(audio.destination)
  for (const [shape, times] of [["triangle", 1], ["sine", 2]] as const) {
    const o = audio.createOscillator()
    o.type = shape
    o.frequency.value = hz * times
    o.connect(soft)
    o.start(now)
    o.stop(now + 2)
  }
}

function Bass({ motion }: Pick<Props, "motion">) {
  const audio = useRef<AudioContext | null>(null)
  const [played, setPlayed] = useState<ReadonlyArray<string>>([])
  /** Counts presses, so the same string can shake twice. */
  const [shake, setShake] = useState({ note: "", n: 0 })
  const said: Line | null = STRINGS.every((s) => played.includes(s.note)) ? BASS_LINE : null
  const play = (note: string, hz: number) => {
    setPlayed((p) => (p.includes(note) ? p : [...p, note]))
    setShake(({ n }) => ({ note, n: n + 1 }))
    try {
      audio.current ??= new AudioContext()
      void audio.current.resume()
      pluck(audio.current, hz)
    } catch {
      // No sound here. The strings still move.
    }
  }
  return (
    <details className="raven-panel__more">
      <summary>Have a go on his bass</summary>
      <p className="raven-panel__giver">Four strings. They make a sound when you press them.</p>
      <div className="raven-hands__bass" role="group" aria-label="Captain Otto’s bass">
        {STRINGS.map((s) => (
          <button key={s.note} type="button" aria-label={`${s.name} string`} onClick={() => play(s.note, s.hz)}>
            <span key={shake.note === s.note ? shake.n : 0} aria-hidden="true" className={motion && shake.note === s.note ? "raven-hands__shake" : undefined} style={{ height: s.thick }} />
          </button>
        ))}
      </div>
      <div role="status">
        {said && (
          <ul className="raven-panel__lines" aria-label="What Captain Otto says">
            <Speaker line={said} motion={false} />
          </ul>
        )}
      </div>
    </details>
  )
}
