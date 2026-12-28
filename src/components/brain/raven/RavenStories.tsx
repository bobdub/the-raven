/**
 * The Raven · stories by fans: reading them, writing one, and wrapping it up
 * for bobdub. The rules and the written form are in stories.ts.
 *
 * The app sends nothing. The writer copies, shares or saves the story, and
 * sends it from there. PLACES in stories.ts can add buttons that lead somewhere.
 */
import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from "react"
import { hasShareMenu } from "../../../lib/raven/share"
import { COMMUNITY } from "../../../lib/raven/communityStories"
import {
  CAST,
  MAX_ABOUT,
  MAX_DRAFTS,
  MAX_GUESTS,
  MAX_LINES,
  MAX_NAME,
  MAX_PLACE,
  MAX_SAY,
  MAX_SCENES,
  MAX_TITLE,
  NARRATOR,
  PLACES,
  blankScene,
  cleanCredit,
  cleanGuest,
  drafts,
  finished,
  inParts,
  missing,
  newDraft,
  readIn,
  storyFile,
  voices,
  worthALook,
  writeOut,
  type Draft,
  type Place,
  type Signed,
  type Story,
  type StoryScene,
} from "../../../lib/raven/stories"
import type { Line } from "../../../lib/raven/crew"
import type { RavenPanelProps } from "../../../lib/raven/voyage"
import { Speaker } from "./CrewLine"
import "./RavenStories.css"

type View =
  | { is: "shelf" }
  | { is: "read"; signed: Signed; /** The draft it came from. */ draft?: string; /** Somebody sent it. */ sent?: boolean }
  | { is: "write"; id: string }
  | { is: "send"; id: string }

const TITLES: Record<View["is"], string> = { shelf: "Stories by fans", read: "", write: "Your story", send: "Send your story" }
const nameOf = (s: Pick<Story, "title">) => s.title.trim() || "A story with no title yet"

export function FanStories({ voyage, onAction, motion }: RavenPanelProps & { motion: boolean }) {
  const [view, setView] = useState<View>({ is: "shelf" })
  const heading = useRef<HTMLHeadingElement>(null)
  const seen = useRef(view)
  // Each view takes the reader to its top.
  useEffect(() => {
    if (seen.current === view) return
    seen.current = view
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView?.({ block: "start" })
  }, [view])
  const mine = drafts(voyage)
  const draft = "id" in view ? mine.find((d) => d.id === view.id) : undefined
  const shelf = () => setView({ is: "shelf" })
  const save = (d: Draft) => onAction({ type: "stories", change: { do: "save", draft: d } })
  const start = () => {
    const d = newDraft(crypto.randomUUID(), voyage.day)
    save(d)
    setView({ is: "write", id: d.id })
  }
  return (
    <section aria-labelledby="raven-stories" className="raven-panel__card raven-stories">
      <h3 id="raven-stories" ref={heading} tabIndex={-1}>
        {view.is === "read" ? view.signed.story.title : TITLES[draft || view.is === "shelf" ? view.is : "shelf"]}
      </h3>
      {view.is === "read" ? (
        <Reader
          signed={view.signed}
          sent={view.sent}
          mine={!!view.draft}
          motion={motion}
          back={view.draft ? "Back to writing" : "Back to the stories"}
          onBack={() => (view.draft ? setView({ is: "write", id: view.draft }) : shelf())}
          onSend={view.draft ? () => setView({ is: "send", id: view.draft! }) : undefined}
        />
      ) : view.is === "write" && draft ? (
        <Writer
          key={draft.id}
          from={draft}
          onSave={save}
          onRead={(d) => setView({ is: "read", signed: { story: finished(d), by: null, agreed: false }, draft: d.id })}
          onSend={(d) => setView({ is: "send", id: d.id })}
          onBack={shelf}
        />
      ) : view.is === "send" && draft ? (
        <Send draft={draft} onBack={() => setView({ is: "write", id: draft.id })} />
      ) : (
        <>
          <p>New adventures for the crew, written by people who like them. They aren’t from the show, and they needn’t agree with it or with each other.</p>
          <ul className="raven-stories__shelf" aria-label="Stories to read">
            {COMMUNITY.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => setView({ is: "read", signed: c })}>
                  <strong>{c.story.title}</strong>
                  <span className="raven-panel__giver">
                    {c.story.about} {c.by && `By ${c.by}.`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <h4>Write your own</h4>
          <p>Choose who’s there and what they say. When you like it, you can send it to bobdub, who picks the ones that go in.</p>
          {mine.length > 0 && (
            <ul className="raven-stories__shelf" aria-label="Stories you’re writing">
              {mine.map((d) => (
                <DraftRow key={d.id} draft={d} onOpen={() => setView({ is: "write", id: d.id })} onDrop={() => onAction({ type: "stories", change: { do: "drop", id: d.id } })} />
              ))}
            </ul>
          )}
          {mine.length < MAX_DRAFTS ? (
            <button type="button" onClick={start}>
              Start a new story
            </button>
          ) : (
            <p className="raven-panel__giver">You have {MAX_DRAFTS} stories, which is as many as the app can hold. Throw one away to start another.</p>
          )}
          <Open onStory={(signed) => setView({ is: "read", signed, sent: true })} />
        </>
      )}
    </section>
  )
}

function DraftRow({ draft, onOpen, onDrop }: { draft: Draft; onOpen: () => void; onDrop: () => void }) {
  const [sure, setSure] = useState(false)
  const name = nameOf(draft)
  return (
    <li>
      <button type="button" onClick={onOpen}>
        <strong>{name}</strong>
        <span className="raven-panel__giver">Carry on writing</span>
      </button>
      <div className="raven-panel__row">
        {sure ? (
          <>
            <button type="button" className="raven-panel__danger" onClick={onDrop}>
              Yes, throw it away
            </button>
            <button type="button" onClick={() => setSure(false)}>
              Keep it
            </button>
          </>
        ) : (
          <button type="button" aria-label={`Throw away ${name}`} onClick={() => setSure(true)}>
            Throw away
          </button>
        )}
      </div>
    </li>
  )
}

function Open({ onStory }: { onStory: (s: Signed) => void }) {
  const id = useId()
  const [text, setText] = useState("")
  const [said, setSaid] = useState("")
  const read = (words: string) => {
    const r = readIn(words)
    if (r.is === "story") return onStory(r)
    setSaid(
      r.is === "newer"
        ? "This story came from a newer version of The Raven than yours. Close the app and open it again, then try once more."
        : r.is === "broken"
          ? "Part of the story is missing or has been changed. Copy all of it, from “A story for The Raven” to “The end.”"
          : "There’s no story from The Raven in that. It starts with “A story for The Raven”.",
    )
  }
  return (
    <details className="raven-panel__more">
      <summary>Read a story somebody sent you</summary>
      <form
        className="raven-stories__form"
        onSubmit={(e) => {
          e.preventDefault()
          read(text)
        }}
      >
        <label htmlFor={id}>Paste the whole story here</label>
        {/* autoCapitalize="none" also tells RavenDanger.tsx that these aren't the player's own words. */}
        <textarea id={id} rows={4} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
        <button type="submit" disabled={!text.trim()}>
          Read it
        </button>
        <label htmlFor={`${id}-file`}>Or open the file they sent</label>
        <input
          id={`${id}-file`}
          type="file"
          accept=".txt,text/plain"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ""
            file?.slice(0, 500_000).text().then(read, () => setSaid("This browser couldn’t read that file."))
          }}
        />
      </form>
      <p role="status">{said}</p>
    </details>
  )
}

// ── Reading ────────────────────────────────────────────────────────────

const Said = ({ line, motion }: { line: Line; motion: boolean }) => (line.speaker === NARRATOR ? <li className="raven-stories__happens">{line.text}</li> : <Speaker line={line} motion={motion} />)

function Reader({ signed: { story, by, agreed }, sent, mine, motion, back, onBack, onSend }: { signed: Signed; sent?: boolean; mine: boolean; motion: boolean; back: string; onBack: () => void; onSend?: () => void }) {
  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const place = useRef<HTMLHeadingElement>(null)
  const scene = story.scenes[at]
  const last = at === story.scenes.length - 1
  const waiting = !!scene.choices && picked === null
  const turn = (to: number) => {
    setAt(to)
    setPicked(null)
  }
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    place.current?.focus({ preventScroll: true })
    place.current?.scrollIntoView?.({ block: "start" })
  }, [at])
  return (
    <>
      <p className="raven-panel__giver">
        {mine ? "This is how a reader will see it." : `${by ? `By ${by}. ` : sent ? "The writer would like no name on it. " : ""}A new story, not from the show.`}
      </p>
      {sent && !agreed && <p>The line that gives bobdub permission to use this story is missing or has been changed. Ask the writer before it goes in the app.</p>}
      <h4 ref={place} tabIndex={-1}>
        {scene.place}
        <span className="raven-panel__giver">
          {" "}
          Scene {at + 1} of {story.scenes.length}
        </span>
      </h4>
      <ul className="raven-panel__lines" aria-label="What happens">
        {scene.lines.map((l, i) => (
          <Said key={`${at}-${i}`} line={l} motion={motion} />
        ))}
      </ul>
      {scene.choices && (
        <div className="raven-panel__row" role="group" aria-label="What would you do?">
          {scene.choices.map((c, i) => (
            <button key={i} type="button" aria-pressed={picked === i} onClick={() => setPicked(i)}>
              {c.label}
            </button>
          ))}
        </div>
      )}
      <ul className="raven-panel__lines" aria-live="polite">
        {scene.choices && picked !== null && <Said key={picked} line={scene.choices[picked].line} motion={motion} />}
      </ul>
      {last && !waiting && <p className="raven-stories__end">The end.</p>}
      <div className="raven-panel__row">
        {!last && (
          <button type="button" className="raven-panel__primary" disabled={waiting} onClick={() => turn(at + 1)}>
            Carry on
          </button>
        )}
        {last && onSend && (
          <button type="button" className="raven-panel__primary" onClick={onSend}>
            Send it to bobdub
          </button>
        )}
        {last && at > 0 && (
          <button type="button" onClick={() => turn(0)}>
            Read it again
          </button>
        )}
        <button type="button" onClick={onBack}>
          {back}
        </button>
      </div>
    </>
  )
}

// ── Writing ────────────────────────────────────────────────────────────

/** Keeps the draft in step with the save: soon after typing stops, and at once when the page is left. */
function useKept(from: Draft, onSave: (d: Draft) => void): [Draft, Dispatch<SetStateAction<Draft>>] {
  const [draft, setDraft] = useState(from)
  const now = useRef({ draft, onSave })
  now.current = { draft, onSave }
  const kept = useRef(draft)
  const keep = useRef(() => {
    if (kept.current === now.current.draft) return
    kept.current = now.current.draft
    now.current.onSave(now.current.draft)
  }).current
  useEffect(() => {
    const t = setTimeout(keep, 600)
    return () => clearTimeout(t)
  }, [draft, keep])
  useEffect(() => {
    document.addEventListener("visibilitychange", keep)
    window.addEventListener("pagehide", keep)
    return () => {
      document.removeEventListener("visibilitychange", keep)
      window.removeEventListener("pagehide", keep)
      keep()
    }
  }, [keep])
  return [draft, setDraft]
}

const swap = <T,>(list: readonly T[], i: number, item: T): T[] => list.map((x, n) => (n === i ? item : x))
const without = <T,>(list: readonly T[], i: number): T[] => list.filter((_, n) => n !== i)

function Writer({ from, onSave, onRead, onSend, onBack }: { from: Draft; onSave: (d: Draft) => void; onRead: (d: Draft) => void; onSend: (d: Draft) => void; onBack: () => void }) {
  const id = useId()
  const [draft, setDraft] = useKept(from, onSave)
  const [at, setAt] = useState(0)
  const [asked, setAsked] = useState(false)
  const gaps = missing(draft)
  const scene = draft.scenes[at]
  const setScene = (s: StoryScene) => setDraft((d) => ({ ...d, scenes: swap(d.scenes, at, s) }))
  const go = (then: (d: Draft) => void) => () => {
    if (gaps.length) return setAsked(true)
    onSave(draft)
    then(draft)
  }
  return (
    <>
      <p className="raven-panel__giver">It’s kept with your voyage on this device as you write. Nobody else sees it unless you send it.</p>
      <div className="raven-stories__form">
        <label htmlFor={`${id}-title`}>Title</label>
        <input id={`${id}-title`} value={draft.title} maxLength={MAX_TITLE} autoComplete="off" onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        <label htmlFor={`${id}-about`}>What it’s about, in a sentence (you can leave this empty)</label>
        <input id={`${id}-about`} value={draft.about ?? ""} maxLength={MAX_ABOUT} autoComplete="off" onChange={(e) => setDraft({ ...draft, about: e.target.value })} />
      </div>
      <Helper />
      <Guests draft={draft} setDraft={setDraft} />
      <div className="raven-panel__row" role="group" aria-label="Scenes">
        {draft.scenes.map((_, i) => (
          <button key={i} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
            Scene {i + 1}
          </button>
        ))}
        {draft.scenes.length < MAX_SCENES && (
          <button
            type="button"
            onClick={() => {
              setDraft({ ...draft, scenes: [...draft.scenes, blankScene()] })
              setAt(draft.scenes.length)
            }}
          >
            Add a scene
          </button>
        )}
      </div>
      <Scene
        key={at}
        n={at + 1}
        scene={scene}
        names={voices(draft)}
        onScene={setScene}
        onDrop={
          draft.scenes.length > 1
            ? () => {
                setDraft({ ...draft, scenes: without(draft.scenes, at) })
                setAt(Math.max(0, at - 1))
              }
            : undefined
        }
      />
      <div role="status">
        {asked && gaps.length > 0 && (
          <>
            <p>Nearly there:</p>
            <ul className="raven-panel__clues">
              {gaps.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="raven-panel__row">
        <button type="button" className="raven-panel__primary" onClick={go(onRead)}>
          Read it through
        </button>
        <button type="button" onClick={go(onSend)}>
          Send it to bobdub
        </button>
        <button type="button" onClick={onBack}>
          Leave it for now
        </button>
      </div>
    </>
  )
}

const Helper = () => (
  <details className="raven-panel__more">
    <summary>How the crew talk</summary>
    <ul className="raven-panel__clues">
      <li>Something ordinary goes wrong. Somebody solves the wrong problem, and is quite happy with the result.</li>
      <li>Nobody explains the joke. Let them talk to each other, and keep it short.</li>
      <li>Your story can go its own way. By the end, though, the wallet is missing again.</li>
      <li>Keep it kind, and leave out real people, private things and advice about health.</li>
    </ul>
    <dl className="raven-stories__cast">
      {CAST.map((c) => (
        <div key={c.name}>
          <dt>{c.name}</dt>
          <dd>{c.how}</dd>
        </div>
      ))}
    </dl>
  </details>
)

function Guests({ draft, setDraft }: { draft: Draft; setDraft: Dispatch<SetStateAction<Draft>> }) {
  const id = useId()
  const [name, setName] = useState("")
  const guests = draft.guests ?? []
  const clean = cleanGuest(name)
  const drop = (g: string) => {
    // Their lines stay, told as something that happens.
    const mute = (l: Line): Line => (l.speaker === g ? { ...l, speaker: NARRATOR } : l)
    setDraft({ ...draft, guests: guests.filter((x) => x !== g), scenes: draft.scenes.map((s) => ({ ...s, lines: s.lines.map(mute), ...(s.choices && { choices: s.choices.map((c) => ({ ...c, line: mute(c.line) })) }) })) })
  }
  return (
    <details className="raven-panel__more">
      <summary>Add a character of your own</summary>
      {guests.length > 0 && (
        <ul className="raven-panel__row raven-stories__guests" aria-label="Your characters">
          {guests.map((g) => (
            <li key={g}>
              {g}{" "}
              <button type="button" aria-label={`Take out ${g}`} onClick={() => drop(g)}>
                Take out
              </button>
            </li>
          ))}
        </ul>
      )}
      {guests.length < MAX_GUESTS ? (
        <form
          className="raven-stories__form"
          onSubmit={(e) => {
            e.preventDefault()
            if (clean && !guests.includes(clean)) setDraft({ ...draft, guests: [...guests, clean] })
            setName("")
          }}
        >
          <label htmlFor={id}>What are they called?</label>
          <input id={id} value={name} maxLength={MAX_NAME} autoComplete="off" onChange={(e) => setName(e.target.value)} />
          <button type="submit" disabled={!clean}>
            Add them
          </button>
          <p className="raven-panel__giver">Make somebody up. Please don’t use a real person.</p>
        </form>
      ) : (
        <p className="raven-panel__giver">{MAX_GUESTS} new faces is as many as the corridor holds.</p>
      )}
    </details>
  )
}

function Scene({ n, scene, names, onScene, onDrop }: { n: number; scene: StoryScene; names: string[]; onScene: (s: StoryScene) => void; onDrop?: () => void }) {
  const id = useId()
  const box = useRef<HTMLFieldSetElement>(null)
  /** A line that has just been added, for the writer to carry on in. */
  const fresh = useRef(false)
  useEffect(() => {
    if (!fresh.current) return
    fresh.current = false
    box.current?.querySelector<HTMLSelectElement>(".raven-stories__line:last-of-type select")?.focus()
  }, [scene.lines.length])
  const add = () => {
    // Usually somebody answers whoever spoke before the last one.
    const speaker = scene.lines.at(-2)?.speaker ?? (scene.lines.at(-1)?.speaker === "Mike" ? "Bob" : "Mike")
    fresh.current = true
    onScene({ ...scene, lines: [...scene.lines, { speaker, text: "" }] })
  }
  const up = (i: number) => onScene({ ...scene, lines: scene.lines.map((l, x) => (x === i - 1 ? scene.lines[i] : x === i ? scene.lines[i - 1] : l)) })
  const { choices, ...plain } = scene
  return (
    <fieldset ref={box} className="raven-stories__scene">
      <legend>Scene {n}</legend>
      <div className="raven-stories__form">
        <label htmlFor={`${id}-place`}>Where are they?</label>
        <input id={`${id}-place`} value={scene.place} maxLength={MAX_PLACE} placeholder="The galley, after breakfast" autoComplete="off" onChange={(e) => onScene({ ...scene, place: e.target.value })} />
      </div>
      <ol className="raven-stories__lines" aria-label={`Lines in scene ${n}`}>
        {scene.lines.map((l, i) => (
          <li key={i} className="raven-stories__line">
            <LineBox label={`Line ${i + 1}`} line={l} names={names} onLine={(x) => onScene({ ...scene, lines: swap(scene.lines, i, x) })} />
            <div className="raven-panel__row">
              {i > 0 && (
                <button type="button" aria-label={`Move line ${i + 1} up`} onClick={() => up(i)}>
                  Move up
                </button>
              )}
              {scene.lines.length > 1 && (
                <button type="button" aria-label={`Take out line ${i + 1}`} onClick={() => onScene({ ...scene, lines: without(scene.lines, i) })}>
                  Take out
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="raven-panel__row">
        {scene.lines.length < MAX_LINES ? (
          <button type="button" onClick={add}>
            Add a line
          </button>
        ) : (
          <p className="raven-panel__giver">That’s a full scene. Carry on in the next one.</p>
        )}
        {!choices && (
          <button type="button" onClick={() => onScene({ ...scene, choices: [0, 1].map(() => ({ label: "", line: { speaker: NARRATOR, text: "" } })) })}>
            Give the reader a choice
          </button>
        )}
        {onDrop && (
          <button type="button" onClick={onDrop}>
            Take out this scene
          </button>
        )}
      </div>
      {choices && (
        <div role="group" aria-labelledby={`${id}-choice`}>
          <h5 id={`${id}-choice`}>The reader’s choice</h5>
          <p className="raven-panel__giver">It comes at the end of this scene. Each button brings one more line, and then the story carries on.</p>
          {choices.map((c, i) => {
            const which = i ? "Second" : "First"
            const set = (x: typeof c) => onScene({ ...scene, choices: swap(choices, i, x) })
            return (
              <div key={i} className="raven-stories__line">
                <div className="raven-stories__form">
                  <label htmlFor={`${id}-c${i}`}>{which} button</label>
                  <input id={`${id}-c${i}`} value={c.label} maxLength={MAX_PLACE} placeholder={i ? "Walk round it" : "Knock on the door"} autoComplete="off" onChange={(e) => set({ ...c, label: e.target.value })} />
                </div>
                <LineBox label={`After the ${which.toLowerCase()} button`} line={c.line} names={names} onLine={(line) => set({ ...c, line })} />
              </div>
            )
          })}
          <button type="button" onClick={() => onScene(plain)}>
            Take out the choice
          </button>
        </div>
      )}
    </fieldset>
  )
}

function LineBox({ label, line, names, onLine }: { label: string; line: Line; names: string[]; onLine: (l: Line) => void }) {
  const id = useId()
  return (
    <div className="raven-stories__form">
      <select aria-label={`${label}: who`} value={line.speaker} onChange={(e) => onLine({ ...line, speaker: e.target.value })}>
        {names.map((v) => (
          <option key={v} value={v}>
            {v === NARRATOR ? "(something happens)" : v}
          </option>
        ))}
      </select>
      <textarea id={id} aria-label={`${label}: ${line.speaker === NARRATOR ? "what happens" : `what ${line.speaker} says`}`} rows={2} maxLength={MAX_SAY} value={line.text} onChange={(e) => onLine({ ...line, text: e.target.value })} />
    </div>
  )
}

// ── Sending ────────────────────────────────────────────────────────────

const AGREE = [
  "I wrote this story myself.",
  "bobdub may put it in The Raven, and may shorten it or change it to fit.",
  "It can be shared the way the rest of The Raven is, under a licence called CC BY 4.0. Anybody may then use it or change it, if they say who wrote it. Once it’s shared like that, it can’t be taken back.",
]

/** A public place to send a story: copy it, a part at a time if it's long, then go there. */
function SendTo({ place, words, onCopy }: { place: Place; words: string; onCopy: (words: string, done: string) => void }) {
  const parts = inParts(words, place.max)
  return (
    <>
      <p>
        Send it on {place.name}. {place.about} <strong>Everybody can read what’s posted there.</strong>
      </p>
      {parts.length > 1 && (
        <>
          <p>It’s too long for one post there, so it goes in {parts.length}. Copy and post them in order.</p>
          <div className="raven-panel__row">
            {parts.map((p, i) => (
              <button key={i} type="button" onClick={() => onCopy(p, `Part ${i + 1} is copied. Paste it on ${place.name}.`)}>
                Copy part {i + 1}
              </button>
            ))}
          </div>
        </>
      )}
      <a className="raven-stories__desk" href={place.url} target="_blank" rel="noopener noreferrer" onClick={() => parts.length === 1 && onCopy(words, `Your story is copied. Paste it on ${place.name}.`)}>
        {parts.length > 1 ? `Open ${place.name}` : `Copy it and open ${place.name}`}
      </a>
    </>
  )
}

export function Send({ draft, onBack, places = PLACES }: { draft: Draft; onBack: () => void; places?: readonly Place[] }) {
  const id = useId()
  const [name, setName] = useState("")
  const [ticks, setTicks] = useState([false, false, false])
  const [said, setSaid] = useState("")
  const all = ticks.every(Boolean)
  const look = worthALook(draft)
  const words = writeOut(draft, cleanCredit(name) || null)
  const canShare = hasShareMenu()
  const copy = (text: string, done: string) => {
    const no = () => setSaid("This browser wouldn’t copy it. Open “See what you’re sending” below, then select the words and copy them yourself.")
    if (!navigator.clipboard) return no()
    navigator.clipboard.writeText(text).then(() => setSaid(done), no)
  }
  const share = () =>
    navigator.share({ text: words }).then(
      () => setSaid(""),
      // Closing the phone's own menu isn't a mistake.
      (e: unknown) => (e as Error)?.name !== "AbortError" && copy(words, "Your phone wouldn’t share it, so it’s copied instead."),
    )
  const file = () => {
    const url = URL.createObjectURL(new Blob([words], { type: "text/plain;charset=utf-8" }))
    const a = document.createElement("a")
    a.href = url
    a.download = storyFile(draft.title)
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
    setSaid(`Look for ${a.download} in your downloads.`)
  }
  return (
    <>
      <p>
        <strong>{nameOf(draft)}</strong>. bobdub reads the stories and chooses which ones go in. It can take a while, and not every story will fit. Sending one earns nothing in the app.
      </p>
      {look.length > 0 && (
        <>
          <h4>Worth a second look</h4>
          <ul className="raven-panel__clues">
            {look.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p className="raven-panel__giver">These are only suggestions. You can send it as it is.</p>
        </>
      )}
      <div className="raven-stories__form">
        <label htmlFor={`${id}-name`}>The name to show with it (leave it empty for no name)</label>
        <input id={`${id}-name`} value={name} maxLength={MAX_NAME} autoComplete="off" onChange={(e) => setName(e.target.value)} />
        <p className="raven-panel__giver">Everybody will see this, so a nickname is a good idea.</p>
      </div>
      <fieldset className="raven-stories__scene">
        <legend>Is this all right with you?</legend>
        {AGREE.map((a, i) => (
          <label key={a} className="raven-stories__tick">
            <input type="checkbox" checked={ticks[i]} onChange={(e) => setTicks(swap(ticks, i, e.target.checked))} />
            <span>{a}</span>
          </label>
        ))}
        <p className="raven-panel__giver">
          It’s still your story. <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">Read about CC BY 4.0</a>
        </p>
      </fieldset>
      {all ? (
        <div role="group" aria-labelledby={`${id}-ways`}>
          <h4 id={`${id}-ways`}>It hasn’t gone yet</h4>
          {places.map((p) => (
            <SendTo key={p.url} place={p} words={words} onCopy={copy} />
          ))}
          <p>{places.length ? "Or send it to bobdub yourself, wherever you already talk." : "Send it to bobdub yourself, wherever you already talk. A story doesn’t get there until you do."}</p>
          <div className="raven-panel__row">
            {canShare && (
              <button type="button" onClick={share}>
                Share it
              </button>
            )}
            <button type="button" onClick={() => copy(words, "Copied. Paste it wherever you talk to bobdub.")}>
              Copy it
            </button>
            <button type="button" onClick={file}>
              Save it as a file
            </button>
          </div>
        </div>
      ) : (
        <p>Tick all three and the ways to send it will be here.</p>
      )}
      <p role="status">{said}</p>
      <details className="raven-panel__more">
        <summary>See what you’re sending</summary>
        <p className="raven-stories__words">{words}</p>
        <p className="raven-panel__giver">That’s everything. Nothing about your goals, stars or check-ins goes with it.</p>
      </details>
      <button type="button" onClick={onBack}>
        Back to writing
      </button>
    </>
  )
}
