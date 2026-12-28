/**
 * The Raven · the Friends page: buddies, notes, asking for something, presents
 * and voyages together. The rules are in friends.ts and the words in
 * friendLines.ts.
 *
 * The app wraps things and opens them. It never sends anything: the player
 * does, from their own phone, to somebody they already know.
 */
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { soundsLikeDanger } from "../../../lib/raven/chat"
import { achievementOf, myAchievements } from "../../../lib/raven/achievements"
import { codeIs, purse, readCode, stock, wareOf } from "../../../lib/raven/doubloons"
import { codeMessage, findCode, isPairId, newFriendCode, pairId, showCode } from "../../../lib/raven/friendCode"
import { ASK_KINDS, NOTE_KINDS, PAIR_VOYAGES, POST, type NoteKind } from "../../../lib/raven/friendLines"
import {
  MAX_BUDDIES,
  MAX_NAME,
  MAX_SHOWN,
  MAX_TEXT,
  TOGETHER_DAYS,
  buddies,
  buddyOf,
  cleanName,
  cleanSkyName,
  cleanText,
  clearParcel,
  heardFrom,
  lettersWith,
  likedOf,
  likesHad,
  myCode,
  myHalfDone,
  myName,
  newId,
  notesHad,
  pairPrizes,
  parcelIs,
  parcelLink,
  parcelMessage,
  sailDays,
  sails,
  sailsWith,
  senderName,
  shownHad,
  shownTo,
  skiesHad,
  unwrapParcel,
  waitingParcel,
  watchParcel,
  type Buddy,
  type FriendChange,
  type Letter,
  type Parcel,
  type TogetherSail,
} from "../../../lib/raven/friends"
import { pathOn } from "../../../lib/raven/paths"
import { hasShareMenu } from "../../../lib/raven/share"
import { constellations } from "../../../lib/raven/constellations"
import { SHARED_SHAPES, isOttosName, sharedShape } from "../../../lib/raven/sharedSky"
import { MAX_SKY_NAME } from "../../../lib/raven/sky"
import type { RavenPanelProps, Voyage } from "../../../lib/raven/voyage"
import type { Line } from "../../../lib/raven/crew"
import { Speaker } from "./CrewLine"
import { WareRow, doubloonWords } from "./RavenDoubloons"
import { SkyShape } from "./RavenSky"
import "./RavenFriends.css"

type Props = RavenPanelProps & { motion: boolean }
type Change = (c: FriendChange) => void
/** What goes in a parcel, before it has an id, a friendship and a name on it. */
type Contents = Parcel extends infer P ? (P extends Parcel ? Omit<P, "i" | "p" | "n"> : never) : never

const longDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
const noteKind = (id: string): NoteKind | undefined => NOTE_KINDS.find((n) => n.id === id)
const appAddress = () => location.origin + location.pathname

export const useWaitingParcel = (): string | null => useSyncExternalStore(watchParcel, waitingParcel, () => null)

const Post = ({ lines, motion }: { lines: readonly Line[]; motion: boolean }) => (
  <ul className="raven-panel__lines" aria-label="What the crew say">
    {lines.map((l) => (
      <Speaker key={l.text} line={l} motion={motion} />
    ))}
  </ul>
)

/** A heading that takes the reader with it when its card appears. */
function CardTitle({ id, children }: { id: string; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
    ref.current?.scrollIntoView?.({ block: "start" })
  }, [])
  return (
    <h3 id={id} ref={ref} tabIndex={-1}>
      {children}
    </h3>
  )
}

type Task = "note" | "ask" | "gift" | "sky" | "proud" | "sail"
interface At {
  buddy: string
  task: Task | null
  /** The kind of note to start on. */
  kind?: string
}

export function Friends({ voyage, onAction, motion, help }: Props & { /** The helpline box, brought up and open. */ help: ReactNode }) {
  const change: Change = (c) => onAction({ type: "friends", change: c })
  const [at, setAt] = useState<At | null>(null)
  /** Wrapped, and waiting for the player to send it. */
  const [ready, setReady] = useState<Parcel | null>(null)
  /** Something a friend sent, open on the table. */
  const [got, setGot] = useState<Parcel | null>(null)
  const [said, setSaid] = useState("")
  /** A friend code that was pasted in, ready to add. */
  const [given, setGiven] = useState("")

  const wrap = (to: string, contents: Contents, name = myName(voyage)) => {
    const parcel = { i: newId(), p: to, n: name, ...contents } as Parcel
    change({ do: "send", parcel })
    setGot(null)
    setReady(parcel)
  }

  const read = (text: string): boolean => {
    setSaid("")
    const found = unwrapParcel(text)
    if (found.is === "parcel") {
      const { parcel } = found
      const is = parcelIs(voyage, parcel)
      if (is === "mine") {
        setSaid(`That’s one you wrapped. It’s for ${senderName(voyage, parcel)} to open.`)
        return false
      }
      if (is === "new" && buddyOf(voyage, parcel.p)) change({ do: "open", parcel })
      setReady(null)
      setAt(null)
      setGot(parcel)
      return true
    }
    const code = readCode(text)
    if (code) {
      const is = codeIs(voyage, code.code)
      if (is === "new") onAction({ type: "doubloons", change: { do: "open", code: code.code } })
      setSaid(is === "new" ? `${doubloonWords(code.amount)} from a friend. They’re in your sea chest.` : is === "mine" ? "That’s a code you wrapped. It’s for somebody else to open." : "You’ve already opened that code. It’s in your chest.")
      return is === "new"
    }
    const friendCode = found.is === "none" && findCode(text)
    if (friendCode) {
      setGiven(friendCode)
      setSaid("That’s a friend code. It’s filled in for you under “Add a friend by code”.")
      return true
    }
    setSaid(
      found.is === "newer"
        ? "This came from a newer version of The Raven than yours. Close the app and open it again, then try once more."
        : found.is === "broken"
          ? "Part of the message is missing. Ask your friend to send it again, and copy all of it."
          : "There’s nothing from The Raven in that. Copy the whole message your friend sent, with its link.",
    )
    return false
  }

  // A link opened the app: put what it held on the table.
  const waiting = useWaitingParcel()
  useEffect(() => {
    if (!waiting) return
    read(waiting)
    clearParcel()
  }, [waiting]) // eslint-disable-line react-hooks/exhaustive-deps

  const mine = buddies(voyage)
  const chosen = at && buddyOf(voyage, at.buddy)
  const show = (buddy: string) => {
    setGot(null)
    setAt({ buddy, task: "sky" })
  }
  const write = (buddy: string, kind?: string) => {
    setGot(null)
    setAt({ buddy, task: "note", kind })
  }
  return (
    <>
      {got && <Arrived key={got.i} parcel={got} voyage={voyage} change={change} motion={motion} help={help} onWrite={write} onShow={show} onJoin={(s) => wrap(s.p, { k: "aboard", t: s.t, w: s.w, d: s.d })} onLike={(a) => wrap(got.p, { k: "like", a })} onClose={() => setGot(null)} />}
      {ready && <Ready key={ready.i} parcel={ready} voyage={voyage} onClose={() => setReady(null)} />}

      <section aria-labelledby="raven-buddies" className="raven-panel__card">
        <h3 id="raven-buddies">Your buddies</h3>
        {mine.length === 0 ? (
          <p>A buddy is somebody you know who uses The Raven too, or might like to. You can send each other notes, ask for a bit of support, give presents and go on voyages together.</p>
        ) : (
          <div className="raven-where raven-where--small" role="group" aria-label="Your buddies">
            {mine.map((b) => (
              <button key={b.id} type="button" aria-pressed={at?.buddy === b.id} onClick={() => setAt(at?.buddy === b.id ? null : { buddy: b.id, task: null })}>
                {b.name}
                {!heardFrom(voyage, b.id) && <span className="raven-panel__giver">{isPairId(b.id) ? "Added" : "Invited"}</span>}
              </button>
            ))}
          </div>
        )}
        {chosen && <WithBuddy key={chosen.id} buddy={chosen} at={at!} onAt={setAt} voyage={voyage} change={change} wrap={(c) => wrap(chosen.id, c)} onAgain={setReady} motion={motion} />}
        <AddByCode key={given} given={given} voyage={voyage} change={change} onAdded={(id) => setAt({ buddy: id, task: null })} />
        <AddBuddy
          key={mine.length}
          first={mine.length === 0}
          full={mine.length >= MAX_BUDDIES}
          me={myName(voyage)}
          onAdd={(name, me) => {
            const id = newId()
            if (me !== myName(voyage)) change({ do: "me", name: me })
            change({ do: "add", id, name })
            wrap(id, { k: "hello" }, me)
          }}
        />
        <Paste onRead={read} said={said} />
      </section>

      <NoteBox voyage={voyage} onWrite={write} />
      <Likes voyage={voyage} />
      <TheirThings voyage={voyage} change={change} onLike={(to, a) => wrap(to, { k: "like", a })} />
      <TheirSky voyage={voyage} change={change} />

      <details className="raven-panel__more">
        <summary>How this works, and who can see it</summary>
        <ul className="raven-panel__clues">
          <li>The Raven sends nothing by itself. It wraps what you write as a link, and you send that to your friend however you normally talk.</li>
          <li>Your friend sees the name you choose, what you write, and what you send. They never see your goals, check-ins or pages, or what any star was for.</li>
          <li>If you show somebody a constellation, they get the name and the shape you pick for them. The one in your own window stays with you, because its shape hints at which part of life the stars came from.</li>
          <li>Your friend code is only a number. Nobody can look you up with it or see anything of yours, even if they guess it. It lets two apps know they belong to friends.</li>
          <li>If you show somebody an achievement, they see its name and picture, and never what you did for it. Their like comes back in a message they send you.</li>
          <li>The link isn’t locked. Anyone who has the message can open it, so send it only to the person it’s for.</li>
          <li>Notes you send and get are kept with your voyage, encrypted on this device. You can throw any of them away. Your friend keeps their own copy.</li>
          <li>You won’t see when a friend opens something, and they won’t see when you do. Nobody owes anybody a reply.</li>
        </ul>
      </details>
    </>
  )
}

// ── Buddying up ────────────────────────────────────────────────────────

function AddBuddy({ first, full, me, onAdd }: { first: boolean; full: boolean; me: string; onAdd: (name: string, me: string) => void }) {
  const id = useId()
  const [name, setName] = useState("")
  const [mine, setMine] = useState(me)
  if (full) return <p className="raven-panel__giver">You have {MAX_BUDDIES} buddies, which is as many as the app can hold.</p>
  return (
    <details className="raven-panel__more" open={first}>
      <summary>Buddy up with somebody</summary>
      <form
        className="raven-friends__form"
        onSubmit={(e) => {
          e.preventDefault()
          if (cleanName(name) && cleanName(mine)) onAdd(cleanName(name), cleanName(mine))
        }}
      >
        <label htmlFor={`${id}-name`}>Your friend’s name</label>
        <input id={`${id}-name`} value={name} maxLength={MAX_NAME} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        <label htmlFor={`${id}-me`}>What do they call you?</label>
        <input id={`${id}-me`} value={mine} maxLength={MAX_NAME} onChange={(e) => setMine(e.target.value)} autoComplete="off" />
        <button type="submit" disabled={!cleanName(name) || !cleanName(mine)}>
          Make an invitation
        </button>
        <p className="raven-panel__giver">Make one for each friend. Choose people you know and trust.</p>
      </form>
    </details>
  )
}

/** Somebody's code goes in, and the two apps agree on a friendship without a link. */
function AddByCode({ given, voyage, change, onAdded }: { given: string; voyage: Voyage; change: Change; onAdded: (id: string) => void }) {
  const id = useId()
  const mine = myCode(voyage)
  const [open, setOpen] = useState(!!given)
  const [typed, setTyped] = useState(given && showCode(given))
  const [name, setName] = useState("")
  const [me, setMe] = useState(myName(voyage))
  const [said, setSaid] = useState("")
  const code = findCode(typed)
  const full = buddies(voyage).length >= MAX_BUDDIES
  return (
    <details className="raven-panel__more" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary id="raven-code">
        Add a friend by code
      </summary>
      <MyCode voyage={voyage} change={change} />
      {!full && (
        <form
          className="raven-friends__form"
          onSubmit={(e) => {
            e.preventDefault()
            if (!code) return setSaid("That isn’t a friend code. There are eight digits, and one of them may have slipped.")
            if (code === mine) return setSaid("That’s your own code. This one needs to be your friend’s.")
            // Somebody with a friend's code and none of their own gets one now, because it takes both to make a friendship.
            const from = mine || newFriendCode()
            const pair = pairId(from, code)
            const already = buddyOf(voyage, pair)
            if (already) return setSaid(`You’ve already added that code. It’s ${already.name}.`)
            if (!mine) change({ do: "code", code: from })
            change({ do: "me", name: me })
            change({ do: "addCode", code, name })
            setTyped("")
            setName("")
            setSaid(`${cleanName(name)} is on your list. They can add you with your code, ${showCode(from)}, or open anything you send them.`)
            onAdded(pair)
          }}
        >
          <label htmlFor={id}>Your friend’s code</label>
          <input id={id} value={typed} inputMode="numeric" placeholder="1234 5678" onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          <label htmlFor={`${id}-who`}>Who is it?</label>
          <input id={`${id}-who`} value={name} maxLength={MAX_NAME} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          <label htmlFor={`${id}-me`}>Your name, as they know you</label>
          <input id={`${id}-me`} value={me} maxLength={MAX_NAME} onChange={(e) => setMe(e.target.value)} autoComplete="off" />
          <button type="submit" disabled={!typed.trim() || !cleanName(name) || !cleanName(me)}>
            Add them
          </button>
        </form>
      )}
      <p role="status">{said}</p>
    </details>
  )
}

/** The player's own friend code. Also on the You page. */
export function MyCode({ voyage, change }: { voyage: Voyage; change: Change }) {
  const code = myCode(voyage)
  const [said, setSaid] = useState("")
  if (!code)
    return (
      <>
        <p>A friend code is eight digits that belong to you. Give yours to a friend, and they can add you and show you what they’ve found or finished.</p>
        <button type="button" onClick={() => change({ do: "code", code: newFriendCode() })}>
          Get my friend code
        </button>
      </>
    )
  const text = codeMessage(code, myName(voyage), appAddress())
  const copy = () => {
    const no = () => setSaid("This browser wouldn’t copy it. The eight digits are all your friend needs.")
    if (!navigator.clipboard) return no()
    navigator.clipboard.writeText(text).then(() => setSaid("Copied. Paste it wherever you normally talk to your friend."), no)
  }
  const share = () =>
    navigator.share({ text }).then(
      () => setSaid(""),
      (e: unknown) => (e as Error)?.name !== "AbortError" && copy(),
    )
  return (
    <div className="raven-friends__code">
      <p>
        Your friend code is <strong>{showCode(code)}</strong>
      </p>
      <div className="raven-panel__row">
        {hasShareMenu() && (
          <button type="button" onClick={share}>
            Send my code
          </button>
        )}
        <button type="button" onClick={copy}>
          Copy my code
        </button>
      </div>
      <p role="status">{said}</p>
    </div>
  )
}

function Paste({ onRead, said }: { onRead: (text: string) => boolean; said: string }) {
  const id = useId()
  const [text, setText] = useState("")
  return (
    <details className="raven-panel__more" open={!!said || undefined}>
      <summary>Open something a friend sent</summary>
      <form
        className="raven-friends__form"
        onSubmit={(e) => {
          e.preventDefault()
          if (onRead(text)) setText("")
        }}
      >
        <label htmlFor={id}>Paste the whole message here</label>
        {/* autoCapitalize="none" also tells RavenDanger.tsx that these aren't the player's own words. */}
        <textarea id={id} rows={3} value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
        <button type="submit" disabled={!text.trim()}>
          Open it
        </button>
        <p className="raven-panel__giver">Pressing the link in their message works too, if it opens The Raven where you normally use it.</p>
      </form>
      <p role="status">{said}</p>
    </details>
  )
}

// ── Sending ────────────────────────────────────────────────────────────

const READY: Record<Parcel["k"], string> = {
  hello: "Your invitation is ready",
  note: "Your note is ready",
  ask: "Your message is ready",
  gift: "Your present is wrapped",
  sky: "Your constellation is ready to show",
  proud: "Ready to show",
  like: "Your like is ready",
  sail: "Your invitation is ready",
  aboard: "You’re aboard. Let them know",
  home: "Your half is done. Let them know",
}

function Ready({ parcel, voyage, onClose }: { parcel: Parcel; voyage: Voyage; onClose: () => void }) {
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const [said, setSaid] = useState("")
  const canShare = hasShareMenu()
  const name = senderName(voyage, parcel)
  const text = parcelMessage(parcel, appAddress())
  const link = parcelLink(parcel, appAddress())
  const copyLink = () => {
    const no = () => {
      field.current?.focus()
      field.current?.select()
      setSaid("This browser wouldn’t copy it. The link is selected above, so copy it yourself.")
    }
    if (!navigator.clipboard) return no()
    navigator.clipboard.writeText(link).then(() => setSaid(`Copied. Paste the link wherever you normally talk to ${name}.`), no)
  }
  const copy = () => {
    const no = () => setSaid("This browser wouldn’t copy it. Open “See the message” below, then select the words and copy them yourself.")
    if (!navigator.clipboard) return no()
    navigator.clipboard.writeText(text).then(() => setSaid(`Copied. Paste it wherever you normally talk to ${name}.`), no)
  }
  const share = () =>
    navigator.share({ text }).then(
      () => setSaid(""),
      // Closing the phone's own menu isn't a mistake.
      (e: unknown) => (e as Error)?.name !== "AbortError" && copy(),
    )
  const home = parcel.k === "home" && sails(voyage).find((s) => s.t === parcel.t && s.home)
  return (
    <section aria-labelledby="raven-ready" className="raven-panel__card raven-panel__card--post">
      <CardTitle id="raven-ready">{READY[parcel.k]}</CardTitle>
      {home && <PairPrize sail={home} voyage={voyage} />}
      <p>It hasn’t gone yet. Send it to {name} yourself, however you normally talk.</p>
      <div className="raven-friends__form">
        <label htmlFor={id}>The link for {name}</label>
        <input id={id} ref={field} value={link} readOnly onFocus={(e) => e.currentTarget.select()} />
      </div>
      <div className="raven-panel__row">
        {canShare && (
          <button type="button" className="raven-panel__primary" onClick={share}>
            Send it to {name}
          </button>
        )}
        <button type="button" className={canShare ? undefined : "raven-panel__primary"} onClick={copyLink}>
          Copy the link
        </button>
        <button type="button" onClick={copy}>
          Copy the message
        </button>
        <button type="button" onClick={onClose}>
          Close
        </button>
      </div>
      <p role="status">{said}</p>
      {parcel.k === "ask" && <p>They may not see it for a while.</p>}
      <details className="raven-panel__more">
        <summary>See the message</summary>
        <p className="raven-friends__message">{text}</p>
      </details>
      <p className="raven-panel__giver">You can get this again from what’s between you and {name}.</p>
    </section>
  )
}

const TASKS: ReadonlyArray<{ task: Task; label: string }> = [
  { task: "note", label: "Write a note" },
  { task: "ask", label: "Ask for something" },
  { task: "gift", label: "Give a present" },
  { task: "proud", label: "Show an achievement" },
  { task: "sky", label: "Show a constellation" },
  { task: "sail", label: "Voyage together" },
]

function WithBuddy({ buddy, at, onAt, voyage, change, wrap, onAgain, motion }: { buddy: Buddy; at: At; onAt: (at: At) => void; voyage: Voyage; change: Change; wrap: (c: Contents) => void; onAgain: (p: Parcel) => void; motion: boolean }) {
  const me = myName(voyage)
  // Presents, constellations and voyages come out of My voyage, so they go when it's switched off.
  const tasks = TASKS.filter((t) => (t.task === "sky" ? canShow(voyage) : t.task === "proud" ? myAchievements(voyage).length > 0 : pathOn(voyage, "voyage") || (t.task !== "gift" && t.task !== "sail")))
  const send = (c: Contents) => {
    wrap(c)
    onAt({ buddy: buddy.id, task: null })
  }
  return (
    <div className="raven-friends__buddy">
      <h4>
        You and {buddy.name}
        <span className="raven-panel__giver"> Buddies since {longDay(buddy.day)}</span>
      </h4>
      {!heardFrom(voyage, buddy.id) && <p>You haven’t had anything from {buddy.name} yet. {isPairId(buddy.id) ? `They can add you with your code, ${showCode(myCode(voyage))}, or when they open the first thing you send.` : "What you send will open once they’ve opened your invitation."}</p>}
      {me ? (
        <>
          <div className="raven-panel__row" role="group" aria-label={`For ${buddy.name}`}>
            {tasks.map((t) => (
              <button key={t.task} type="button" aria-pressed={at.task === t.task} onClick={() => onAt({ buddy: buddy.id, task: at.task === t.task ? null : t.task })}>
                {t.label}
              </button>
            ))}
          </div>
          {at.task === "note" && <WriteNote key={at.kind} first={at.kind} name={buddy.name} onSend={send} />}
          {at.task === "ask" && <Ask name={buddy.name} onSend={send} />}
          {at.task === "gift" && <Give voyage={voyage} name={buddy.name} onSend={send} />}
          {at.task === "proud" && <ShowThings voyage={voyage} buddy={buddy} onSend={send} />}
          {at.task === "sky" && canShow(voyage) && <ShowSky voyage={voyage} name={buddy.name} onSend={send} />}
          {at.task === "sail" && <Sail voyage={voyage} buddy={buddy} change={change} onSend={send} motion={motion} />}
        </>
      ) : (
        <NameMe name={buddy.name} onName={(name) => change({ do: "me", name })} />
      )}
      <Letters voyage={voyage} buddy={buddy} change={change} onAgain={onAgain} />
      <AboutBuddy voyage={voyage} buddy={buddy} change={change} />
    </div>
  )
}

function NameMe({ name, onName }: { name: string; onName: (me: string) => void }) {
  const id = useId()
  const [me, setMe] = useState("")
  return (
    <form
      className="raven-friends__form"
      onSubmit={(e) => {
        e.preventDefault()
        if (cleanName(me)) onName(me)
      }}
    >
      <label htmlFor={id}>What does {name} call you?</label>
      <input id={id} value={me} maxLength={MAX_NAME} onChange={(e) => setMe(e.target.value)} autoComplete="off" />
      <button type="submit" disabled={!cleanName(me)}>
        That’s me
      </button>
      <p className="raven-panel__giver">It goes on everything you send.</p>
    </form>
  )
}

const AT_ONCE = 3

function WriteNote({ first, name, onSend }: { first?: string; name: string; onSend: (c: Contents) => void }) {
  const id = useId()
  const [kind, setKind] = useState<NoteKind | null>(() => (first && noteKind(first)) || null)
  const [text, setText] = useState("")
  const [from, setFrom] = useState(0)
  const box = useRef<HTMLTextAreaElement>(null)
  /** Ready words are only a start: they never replace anything the player wrote. */
  const start = (words: string) => {
    const untouched = !text.trim() || NOTE_KINDS.some((k) => k.words.includes(text))
    setText(untouched ? words : `${text.trimEnd()}\n${words}`.slice(0, MAX_TEXT))
    box.current?.focus()
  }
  return (
    <form
      className="raven-friends__form"
      onSubmit={(e) => {
        e.preventDefault()
        if (kind && cleanText(text)) onSend({ k: "note", h: kind.id, x: text })
      }}
    >
      <h5 id={`${id}-kind`}>What would you like to send?</h5>
      <div className="raven-where raven-where--small" role="group" aria-labelledby={`${id}-kind`}>
        {NOTE_KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            aria-pressed={kind === k}
            onClick={() => {
              setKind(k)
              setFrom(0)
            }}
          >
            <span aria-hidden="true">{k.icon} </span>
            {k.name}
          </button>
        ))}
      </div>
      {kind && (
        <>
          <h5 id={`${id}-words`}>{kind.id === "thanks" ? "Some ways to say it" : "If you’d like a start"}</h5>
          <ul className="raven-friends__words" aria-labelledby={`${id}-words`}>
            {Array.from({ length: Math.min(AT_ONCE, kind.words.length) }, (_, i) => kind.words[(from + i) % kind.words.length]).map((w) => (
              <li key={w}>
                <button type="button" onClick={() => start(w)}>
                  {w}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setFrom((from + AT_ONCE) % kind.words.length)}>
            Show me others
          </button>
          <label htmlFor={id}>Your note to {name}</label>
          <textarea ref={box} id={id} rows={4} maxLength={MAX_TEXT} value={text} onChange={(e) => setText(e.target.value)} />
          <button type="submit" className="raven-panel__primary" disabled={!cleanText(text)}>
            Wrap it up
          </button>
        </>
      )}
    </form>
  )
}

function Ask({ name, onSend }: { name: string; onSend: (c: Contents) => void }) {
  const id = useId()
  const [kind, setKind] = useState<string | null>(null)
  const [text, setText] = useState("")
  return (
    <form
      className="raven-friends__form"
      onSubmit={(e) => {
        e.preventDefault()
        if (kind) onSend({ k: "ask", h: kind, ...(cleanText(text) && { x: text }) })
      }}
    >
      <h5 id={`${id}-kind`}>What would help?</h5>
      <div className="raven-where raven-where--small" role="group" aria-labelledby={`${id}-kind`}>
        {ASK_KINDS.map((k) => (
          <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>
            {k.name}
          </button>
        ))}
      </div>
      <label htmlFor={id}>Anything you’d like {name} to know (you can leave this empty)</label>
      <textarea id={id} rows={3} maxLength={MAX_TEXT} value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="raven-panel__primary" disabled={!kind}>
        Wrap it up
      </button>
      <p className="raven-panel__giver">The message says plainly what would help, so {name} can read that part without opening anything.</p>
    </form>
  )
}

function Give({ voyage, name, onSend }: { voyage: Voyage; name: string; onSend: (c: Contents) => void }) {
  const id = useId()
  const have = purse(voyage)
  const shop = stock(voyage).filter((x) => !x.pair)
  const can = shop.filter((x) => x.price <= have)
  const [ware, setWare] = useState("")
  const [text, setText] = useState("")
  const chosen = can.find((x) => x.id === ware)
  if (!can.length)
    return (
      <p>
        You have {doubloonWords(have)}, and the presents start at {Math.min(...shop.map((x) => x.price))}. Bob brings some home from every journey. A note costs nothing.
      </p>
    )
  return (
    <form
      className="raven-friends__form"
      onSubmit={(e) => {
        e.preventDefault()
        if (chosen) onSend({ k: "gift", w: chosen.id, ...(cleanText(text) && { x: text }) })
      }}
    >
      <p>You have {doubloonWords(have)}.</p>
      <label htmlFor={`${id}-ware`}>Something for {name}’s cabin</label>
      <select id={`${id}-ware`} value={ware} onChange={(e) => setWare(e.target.value)}>
        <option value="">Choose a present</option>
        {can.map((x) => (
          <option key={x.id} value={x.id}>
            {x.icon} {x.name}, {x.price}
          </option>
        ))}
      </select>
      {can.length < shop.length && <p className="raven-panel__giver">Things that cost more than you have aren’t listed.</p>}
      {chosen && (
        <>
          <ul className="raven-treasures">
            <WareRow ware={chosen}>
              <span className="raven-doubloons__yours">{doubloonWords(chosen.price)}</span>
            </WareRow>
          </ul>
          <label htmlFor={id}>A note to go with it (you can leave this empty)</label>
          <textarea id={id} rows={3} maxLength={MAX_TEXT} value={text} onChange={(e) => setText(e.target.value)} />
          <button type="submit" className="raven-panel__primary">
            Wrap it for {doubloonWords(chosen.price)}
          </button>
          <p className="raven-panel__giver">It’s paid for when you wrap it, and it can’t be unwrapped. If {name} already has one, it turns into {doubloonWords(chosen.price)} for them.</p>
        </>
      )}
    </form>
  )
}

// ── Showing a constellation ────────────────────────────────────────────

const canShow = (v: Voyage) => pathOn(v, "voyage") && !!v.sky?.length

/** A constellation as a friend sees it: a name and a shape, and nothing else. */
function SharedStars({ name, shape }: { name: string; shape: string }) {
  const kind = sharedShape(shape)
  if (!kind) return null
  return (
    <div className="raven-friends__stars">
      <SkyShape legend={kind} />
      <p>
        <strong>{name}</strong>
        <span className="raven-panel__giver"> Seven stars in the shape of {kind.name}</span>
      </p>
    </div>
  )
}

function ShowSky({ voyage, name, onSend }: { voyage: Voyage; name: string; onSend: (c: Contents) => void }) {
  const id = useId()
  const sky = [...constellations(voyage)].reverse()
  /** The player's own name for it. Captain Otto's would say too much, so those start empty. */
  const own = (until: string) => {
    const mine = sky.find((c) => c.until === until)?.name ?? ""
    return isOttosName(mine) ? "" : mine
  }
  const [until, setUntil] = useState(sky[0].until)
  const [title, setTitle] = useState(() => own(sky[0].until))
  // Any shape to begin with, so that even the first one shown says nothing.
  const [shape, setShape] = useState(() => SHARED_SHAPES[Math.floor(Math.random() * SHARED_SHAPES.length)].id)
  const [text, setText] = useState("")
  const ottos = isOttosName(title)
  const ok = !!cleanSkyName(title) && !ottos
  return (
    <form
      className="raven-friends__form"
      onSubmit={(e) => {
        e.preventDefault()
        if (ok) onSend({ k: "sky", c: cleanSkyName(title), s: shape, ...(cleanText(text) && { x: text }) })
      }}
    >
      {sky.length > 1 && (
        <>
          <label htmlFor={`${id}-which`}>Which constellation?</label>
          <select
            id={`${id}-which`}
            value={until}
            onChange={(e) => {
              setUntil(e.target.value)
              setTitle(own(e.target.value))
            }}
          >
            {sky.map((c) => (
              <option key={c.until} value={c.until}>
                {c.name ?? "Not named yet"}, {longDay(c.day)}
              </option>
            ))}
          </select>
        </>
      )}
      <label htmlFor={`${id}-title`}>What shall {name} know it as?</label>
      <input id={`${id}-title`} value={title} maxLength={MAX_SKY_NAME} onChange={(e) => setTitle(e.target.value)} autoComplete="off" aria-describedby={`${id}-about`} />
      <p id={`${id}-about`} className="raven-panel__giver" role="status">
        {ottos
          ? "That’s one of Captain Otto’s names. They each go with a part of life, so it would hint at what your stars were for. Pick another for this."
          : `${name} sees this name exactly as it is here, so leave out anything you’d rather keep. Yours doesn’t change.`}
      </p>
      <h5 id={`${id}-shape`}>How does it look from {name}’s ship?</h5>
      <div className="raven-friends__shapes" role="group" aria-labelledby={`${id}-shape`}>
        {SHARED_SHAPES.map((s) => (
          <button key={s.id} type="button" aria-pressed={shape === s.id} onClick={() => setShape(s.id)}>
            <SkyShape legend={s} />
            {s.name.replace(/^an? (.)/, (_, c: string) => c.toUpperCase())}
          </button>
        ))}
      </div>
      <p className="raven-panel__giver">Stars line up differently from somewhere else. The shape in your own window stays with you, because it hints at which part of life they came from.</p>
      <label htmlFor={id}>A note to go with it (you can leave this empty)</label>
      <textarea id={id} rows={3} maxLength={MAX_TEXT} value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="raven-panel__primary" disabled={!ok}>
        Wrap it up
      </button>
    </form>
  )
}

/** Every constellation friends have shown the player. */
function TheirSky({ voyage, change }: { voyage: Voyage; change: Change }) {
  const all = skiesHad(voyage)
  const [shown, setShown] = useState(SHOWN)
  if (!all.length) return null
  return (
    <section aria-labelledby="raven-their-sky" className="raven-panel__card raven-panel__card--sky">
      <h3 id="raven-their-sky">Your friends’ sky</h3>
      <ul className="raven-friends__letters">
        {all.slice(0, shown).map(({ day, parcel }) => (
          <li key={parcel.i}>
            <SharedStars name={parcel.c} shape={parcel.s} />
            <div className="raven-panel__row raven-panel__row--split">
              <span className="raven-panel__giver">
                From {senderName(voyage, parcel)}, {longDay(day)}
              </span>
              <button type="button" aria-label={`Take down ${parcel.c}, from ${senderName(voyage, parcel)}`} onClick={() => change({ do: "forget", i: parcel.i })}>
                Take down
              </button>
            </div>
          </li>
        ))}
      </ul>
      {all.length > shown && (
        <button type="button" onClick={() => setShown(shown + SHOWN)}>
          Show older ones
        </button>
      )}
    </section>
  )
}

// ── Achievements, and liking them ──────────────────────────────────────

function Thing({ id, children }: { id: string; children?: ReactNode }) {
  const it = achievementOf(id)
  if (!it) return null
  return (
    <li>
      <span className="raven-treasures__icon" aria-hidden="true">
        {it.icon}
      </span>
      <span>
        <strong>{it.name}</strong> {it.kind}
        {children}
      </span>
    </li>
  )
}

function ShowThings({ voyage, buddy, onSend }: { voyage: Voyage; buddy: Buddy; onSend: (c: Contents) => void }) {
  const id = useId()
  const all = myAchievements(voyage)
  const before = shownTo(voyage, buddy.id)
  const [picked, setPicked] = useState<string[]>([])
  const [shown, setShown] = useState(SHOWN)
  const [text, setText] = useState("")
  const fullUp = picked.length >= MAX_SHOWN
  return (
    <form
      className="raven-friends__form"
      onSubmit={(e) => {
        e.preventDefault()
        if (picked.length) onSend({ k: "proud", a: picked, ...(cleanText(text) && { x: text }) })
      }}
    >
      <fieldset className="raven-friends__things">
        <legend>What would you like {buddy.name} to see?</legend>
        {all.slice(0, shown).map((x) => (
          <label key={x.id}>
            <input type="checkbox" checked={picked.includes(x.id)} disabled={fullUp && !picked.includes(x.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, x.id] : picked.filter((p) => p !== x.id))} />
            <span aria-hidden="true">{x.icon}</span>
            <span>
              <strong>{x.name}</strong>
              <span className="raven-panel__giver">
                {" "}
                {x.kind}
                {before.has(x.id) && ". Shown before"}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
      {all.length > shown && (
        <button type="button" onClick={() => setShown(shown + SHOWN)}>
          Show more
        </button>
      )}
      {fullUp && <p role="status">That’s {MAX_SHOWN}, which is as many as fit in one message.</p>}
      <p className="raven-panel__giver">{buddy.name} sees the names and pictures, and never what you did for them.</p>
      <label htmlFor={id}>A note to go with it (you can leave this empty)</label>
      <textarea id={id} rows={3} maxLength={MAX_TEXT} value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="raven-panel__primary" disabled={!picked.length}>
        Wrap it up
      </button>
    </form>
  )
}

/** What a friend showed, with a like for each. The likes travel together, in one message. */
function LikeThese({ parcel, voyage, change, onLike }: { parcel: Extract<Parcel, { k: "proud" }>; voyage: Voyage; change: Change; onLike: (a: string[]) => void }) {
  const liked = likedOf(voyage, parcel.p)
  const [picked, setPicked] = useState<string[]>([])
  const name = senderName(voyage, parcel)
  const going = picked.filter((id) => !liked.has(id))
  return (
    <>
      <ul className="raven-treasures">
        {parcel.a.map((id) => (
          <Thing key={id} id={id}>
            {liked.has(id) ? (
              <span className="raven-doubloons__yours">You liked this</span>
            ) : (
              <button type="button" className="raven-friends__like" aria-pressed={picked.includes(id)} aria-label={`Like ${achievementOf(id)?.name}`} onClick={() => setPicked(picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id])}>
                <span aria-hidden="true">{picked.includes(id) ? "♥" : "♡"}</span> Like
              </button>
            )}
          </Thing>
        ))}
      </ul>
      {/* Added from a parcel, so nobody has asked the player's own name yet. */}
      {going.length > 0 && !myName(voyage) && <NameMe name={name} onName={(me) => change({ do: "me", name: me })} />}
      {going.length > 0 && myName(voyage) && (
        <button type="button" className="raven-panel__primary" onClick={() => onLike(going)}>
          Wrap {going.length === 1 ? "your like" : "your likes"} for {name}
        </button>
      )}
    </>
  )
}

function Likes({ voyage }: { voyage: Voyage }) {
  const all = likesHad(voyage)
  const [shown, setShown] = useState(SHOWN)
  if (!all.length) return null
  return (
    <section aria-labelledby="raven-likes" className="raven-panel__card">
      <h3 id="raven-likes">Your friends liked these</h3>
      <ul className="raven-treasures">
        {all.slice(0, shown).map(({ id, by }) => (
          <Thing key={id} id={id}>
            <span className="raven-doubloons__yours">
              <span aria-hidden="true">♥ </span>
              {by.length > 1 ? `${by.slice(0, -1).join(", ")} and ${by.at(-1)}` : by[0]}
            </span>
          </Thing>
        ))}
      </ul>
      {all.length > shown && (
        <button type="button" onClick={() => setShown(shown + SHOWN)}>
          Show older ones
        </button>
      )}
    </section>
  )
}

/** Everything friends have shown the player. */
function TheirThings({ voyage, change, onLike }: { voyage: Voyage; change: Change; onLike: (to: string, a: string[]) => void }) {
  const all = shownHad(voyage)
  const [shown, setShown] = useState(SHOWN)
  if (!all.length) return null
  return (
    <section aria-labelledby="raven-their-things" className="raven-panel__card">
      <h3 id="raven-their-things">What your friends have shown you</h3>
      <ul className="raven-friends__letters">
        {all.slice(0, shown).map(({ day, parcel }) => (
          <li key={parcel.i}>
            <LikeThese parcel={parcel} voyage={voyage} change={change} onLike={(a) => onLike(parcel.p, a)} />
            <div className="raven-panel__row raven-panel__row--split">
              <span className="raven-panel__giver">
                From {senderName(voyage, parcel)}, {longDay(day)}
              </span>
              <button type="button" aria-label={`Take down what ${senderName(voyage, parcel)} showed you on ${longDay(day)}`} onClick={() => change({ do: "forget", i: parcel.i })}>
                Take down
              </button>
            </div>
          </li>
        ))}
      </ul>
      {all.length > shown && (
        <button type="button" onClick={() => setShown(shown + SHOWN)}>
          Show older ones
        </button>
      )}
    </section>
  )
}

// ── Voyages together ───────────────────────────────────────────────────

const daysOf = (n: number) => `${n} ${n === 1 ? "day" : "days"}`

function PairPrize({ sail, voyage }: { sail: TogetherSail; voyage: Voyage }) {
  const { icon, prize, about, line } = PAIR_VOYAGES[sail.w]
  const friend = buddyOf(voyage, sail.p)?.name ?? "your friend"
  return (
    <>
      <ul className="raven-treasures">
        <li>
          <span className="raven-treasures__icon raven-friends__prize" aria-hidden="true">
            {icon}
          </span>
          <span>
            <strong>{prize}</strong> {about} It’s in your cabin now, and {friend} has the other one.
          </span>
        </li>
      </ul>
      <Post lines={[line]} motion={false} />
    </>
  )
}

function Meter({ voyage, sail }: { voyage: Voyage; sail: TogetherSail }) {
  const n = sail.told ? sail.d : sailDays(voyage, sail)
  return (
    <div className="raven-meter" role="img" aria-label={`${n} of ${sail.d} days`}>
      {Array.from({ length: sail.d }, (_, i) => (
        <span key={i} className={i < n ? "raven-meter__on" : undefined} />
      ))}
    </div>
  )
}

function Sail({ voyage, buddy, change, onSend }: { voyage: Voyage; buddy: Buddy; change: Change; onSend: (c: Contents) => void; motion: boolean }) {
  const id = useId()
  const have = pairPrizes(voyage).map((p) => p.w)
  const [to, setTo] = useState(() => Math.max(0, PAIR_VOYAGES.findIndex((_, i) => !have.includes(i))))
  const [days, setDays] = useState<number>(TOGETHER_DAYS[0])
  const out = sailsWith(voyage, buddy.id)
  if (out.length) return out.map((s) => <Sailing key={s.t} sail={s} voyage={voyage} buddy={buddy} change={change} onSend={onSend} />)
  const { icon, prize, about } = PAIR_VOYAGES[to]
  return (
    <form
      className="raven-friends__form"
      onSubmit={(e) => {
        e.preventDefault()
        onSend({ k: "sail", t: newId(), w: to, d: days })
      }}
    >
      <p>You both set out for the same place. Any day you look after yourself counts, however small the thing was. When you’ve each done your days you both get half of the prize.</p>
      <label htmlFor={`${id}-to`}>Where to?</label>
      <select id={`${id}-to`} value={to} onChange={(e) => setTo(Number(e.target.value))}>
        {PAIR_VOYAGES.map((p, i) => (
          <option key={p.name} value={i}>
            {p.name}
            {have.includes(i) ? " (been there)" : ""}
          </option>
        ))}
      </select>
      <ul className="raven-treasures">
        <li>
          <span className="raven-treasures__icon" aria-hidden="true">
            {icon}
          </span>
          <span>
            <strong>{prize}</strong> {about}
          </span>
        </li>
      </ul>
      <h5 id={`${id}-days`}>How many days each?</h5>
      <div className="raven-panel__row" role="group" aria-labelledby={`${id}-days`}>
        {TOGETHER_DAYS.map((d) => (
          <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>
            {d} days
          </button>
        ))}
      </div>
      <button type="submit" className="raven-panel__primary">
        Ask {buddy.name} to come
      </button>
      <p className="raven-panel__giver">The days don’t need to be in a row, and you don’t need to finish at the same time. {buddy.name} only ever hears that you’ve done yours, never what you did.</p>
    </form>
  )
}

function Sailing({ sail, voyage, buddy, change, onSend }: { sail: TogetherSail; voyage: Voyage; buddy: Buddy; change: Change; onSend: (c: Contents) => void }) {
  const { name, icon, prize } = PAIR_VOYAGES[sail.w] ?? { name: "Somewhere new", icon: "⛵", prize: "Something for each of you" }
  const [sure, setSure] = useState(false)
  const about = { t: sail.t, w: sail.w, d: sail.d }
  const days = sailDays(voyage, sail)
  const done = myHalfDone(voyage, sail)
  return (
    <div className="raven-friends__sail">
      <h5>
        <span aria-hidden="true">{icon} </span>
        {name}
      </h5>
      {sail.day ? (
        <>
          <Meter voyage={voyage} sail={sail} />
          <p>
            {done ? "Your days are done." : `You’ve done ${daysOf(days)} of ${sail.d} since ${longDay(sail.day)}.`}{" "}
            {sail.theirs === "done" ? `${buddy.name} has done theirs.` : sail.theirs === "aboard" ? `${buddy.name} is aboard.` : `You haven’t heard from ${buddy.name} yet.`}
          </p>
          {done && !sail.told && (
            <button type="button" className="raven-panel__primary" onClick={() => onSend({ k: "home", ...about })}>
              {sail.theirs === "done" ? "Bring it home, and tell them" : `Tell ${buddy.name} you’ve done your half`}
            </button>
          )}
          {sail.told && <p>The prize comes when you open the message that says {buddy.name} has finished too. There’s no last day.</p>}
          {!done && <p className="raven-panel__giver">For {prize.toLowerCase()}. The days wait for you, and there’s no last one.</p>}
        </>
      ) : (
        <>
          <p>
            {buddy.name} has asked you along: {sail.d} different days each, for {prize.toLowerCase()}. {sail.theirs === "done" && "They’ve already done theirs, and you can still come."}
          </p>
          <button type="button" className="raven-panel__primary" onClick={() => onSend({ k: "aboard", ...about })}>
            Come along
          </button>
        </>
      )}
      <div className="raven-panel__row">
        {sure ? (
          <>
            <p>{buddy.name} won’t be told, so you may want to say something yourself.</p>
            <button type="button" onClick={() => change({ do: "leave", t: sail.t })}>
              {sail.day ? "Yes, leave it" : "Yes, not this one"}
            </button>
            <button type="button" onClick={() => setSure(false)}>
              Keep it
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setSure(true)}>
            {sail.day ? "Leave this voyage" : "Not this one"}
          </button>
        )}
      </div>
    </div>
  )
}

/** On Today: voyages with friends that are under way. */
export function TogetherNow({ voyage, onFriends }: { voyage: Voyage; onFriends: () => void }) {
  const out = sails(voyage).filter((s) => !s.home && PAIR_VOYAGES[s.w] && buddyOf(voyage, s.p))
  if (!out.length) return null
  return (
    <section aria-labelledby="raven-together" className="raven-panel__card">
      <h3 id="raven-together">With a friend</h3>
      {out.map((s) => {
        const friend = buddyOf(voyage, s.p)!.name
        return (
          <div key={s.t}>
            <p>
              <strong>{PAIR_VOYAGES[s.w].name}</strong>, with {friend}.{" "}
              {!s.day ? "They’ve asked you along." : s.told ? `Your half is done. Waiting for word from ${friend}.` : myHalfDone(voyage, s) ? "Your days are done." : `${sailDays(voyage, s)} of ${s.d} days so far.`}
            </p>
            {s.day && <Meter voyage={voyage} sail={s} />}
          </div>
        )
      })}
      <button type="button" onClick={onFriends}>
        Go to Friends
      </button>
    </section>
  )
}

// ── What a friend sent ─────────────────────────────────────────────────

function titleOf(parcel: Parcel, name: string): string {
  switch (parcel.k) {
    case "hello":
      return `${name} would like to be your buddy`
    case "note":
      return `A note from ${name}`
    case "ask":
      return `A message from ${name}`
    case "gift":
      return `A present from ${name}`
    case "sky":
      return `${name} has shown you a constellation`
    case "proud":
      return `${name} has something to show you`
    case "like":
      return `${name} liked what you showed them`
    case "sail":
      return `${name} has asked you on a voyage`
    case "aboard":
      return `${name} is coming`
    case "home":
      return `${name} has done their half`
  }
}

const Words = ({ children }: { children: string }) => <blockquote className="raven-friends__letter">{children}</blockquote>

/** For the friend who reads it. The words are the app's own, and nobody in the crew says them. */
function FriendInDanger({ name, help }: { name: string; help: ReactNode }) {
  return (
    <div className="raven-friends__danger">
      <h4>A word from the app</h4>
      <p>What {name} wrote sounds serious. Please don’t answer it with a note. Ring them now, or go to them if you can, and ask them straight out if they’re thinking about suicide. Asking doesn’t put the idea in anyone’s head.</p>
      <p>Stay with them, there or on the phone. The box below is for you to use as well.</p>
      {help}
    </div>
  )
}

function Arrived({ parcel, voyage, change, motion, help, onWrite, onShow, onJoin, onLike, onClose }: { parcel: Parcel; voyage: Voyage; change: Change; motion: boolean; help: ReactNode; onWrite: (buddy: string, kind?: string) => void; onShow: (buddy: string) => void; onJoin: (s: TogetherSail) => void; onLike: (a: string[]) => void; onClose: () => void }) {
  const buddy = buddyOf(voyage, parcel.p)
  const name = buddy?.name ?? parcel.n
  const words = "x" in parcel ? parcel.x : undefined
  const danger = soundsLikeDanger([parcel.k === "sky" ? parcel.c : "", words ?? ""].join("\n"))
  const kind = parcel.k === "note" ? noteKind(parcel.h) : undefined
  const ask = parcel.k === "ask" ? ASK_KINDS.find((a) => a.id === parcel.h) : undefined
  const sail = parcel.k === "sail" || parcel.k === "aboard" || parcel.k === "home" ? sails(voyage).find((s) => s.t === parcel.t) : undefined
  const ware = parcel.k === "gift" ? wareOf(parcel.w) : null
  const worth = voyage.friends?.in?.find((s) => s.parcel.i === parcel.i)?.worth
  const fresh = !buddies(voyage).length && !voyage.completed.length
  return (
    <section aria-labelledby="raven-arrived" className="raven-panel__card raven-panel__card--post">
      <CardTitle id="raven-arrived">{titleOf(parcel, name)}</CardTitle>
      {!danger && <Post lines={kind ? kind.post : POST[parcel.k as keyof typeof POST]} motion={motion} />}
      {kind && (
        <p className="raven-friends__kind">
          <span aria-hidden="true">{kind.icon} </span>
          {kind.name}
        </p>
      )}
      {ask && (
        <p>
          <strong>
            {name} {ask.told}
          </strong>
        </p>
      )}
      {ware && (
        <ul className="raven-treasures">
          <WareRow ware={ware}>{buddy && <span className="raven-doubloons__yours">{worth === undefined ? "In your cabin" : `You’ve already got one, so it came as ${doubloonWords(worth)}`}</span>}</WareRow>
        </ul>
      )}
      {parcel.k === "sky" && <SharedStars name={parcel.c} shape={parcel.s} />}
      {(parcel.k === "like" || (parcel.k === "proud" && (!buddy || danger))) && (
        <ul className="raven-treasures">
          {parcel.a.map((id) => (
            <Thing key={id} id={id} />
          ))}
        </ul>
      )}
      {parcel.k === "proud" && buddy && !danger && <LikeThese parcel={parcel} voyage={voyage} change={change} onLike={onLike} />}
      {words && <Words>{words}</Words>}
      {danger && <FriendInDanger name={name} help={help} />}
      {(parcel.k === "sail" || parcel.k === "aboard" || parcel.k === "home") && (
        <p>
          <strong>{PAIR_VOYAGES[parcel.w].name}.</strong>{" "}
          {sail?.home ? "" : `${parcel.d} different days of looking after yourselves, each of you in your own time. The prize is ${PAIR_VOYAGES[parcel.w].prize.toLowerCase()}, and there’s one for each of you.`}
        </p>
      )}
      {sail?.home && <PairPrize sail={sail} voyage={voyage} />}

      {!buddy ? (
        <>
          <p>You don’t have {parcel.n} as a buddy yet. If you know who this is, add them to keep it. If you don’t, close it, and nothing is kept.</p>
          {fresh && <p>If you already use The Raven somewhere else, such as from your home screen, close this and paste the whole message there instead. Your things are kept where you started.</p>}
          <button type="button" className="raven-panel__primary" onClick={() => change({ do: "open", parcel, add: true })}>
            Add {parcel.n} as a buddy
          </button>
        </>
      ) : (
        <div className="raven-panel__row">
          {parcel.k === "hello" && (
            <button type="button" className="raven-panel__primary" onClick={() => onWrite(parcel.p, "here")}>
              Say hello back
            </button>
          )}
          {(parcel.k === "note" || parcel.k === "gift" || parcel.k === "sky") && !danger && (
            <button type="button" className="raven-panel__primary" onClick={() => onWrite(parcel.p, "thanks")}>
              Say thank you
            </button>
          )}
          {parcel.k === "sky" && !danger && canShow(voyage) && (
            <button type="button" onClick={() => onShow(parcel.p)}>
              Show one of yours
            </button>
          )}
          {ask && !danger && (
            <button type="button" className="raven-panel__primary" onClick={() => onWrite(parcel.p, ask.reply)}>
              Send something back
            </button>
          )}
          {sail && !sail.day && !myName(voyage) && <NameMe name={name} onName={(me) => change({ do: "me", name: me })} />}
          {sail && !sail.day && myName(voyage) && (
            <button type="button" className="raven-panel__primary" onClick={() => onJoin(sail)}>
              Come along
            </button>
          )}
        </div>
      )}
      {buddy && ask && !danger && <p className="raven-panel__giver">A call or a text is just as good. You don’t have to have an answer for them.</p>}
      <button type="button" onClick={onClose}>
        Close
      </button>
    </section>
  )
}

// ── What has been said ─────────────────────────────────────────────────

const SHOWN = 10

const thingNames = (ids: readonly string[]) => ids.flatMap((id) => achievementOf(id)?.name ?? []).join(", ")

function letterName({ parcel, mine }: Letter): string {
  switch (parcel.k) {
    case "hello":
      return "An invitation to be buddies"
    case "note":
      return noteKind(parcel.h)?.name ?? "A note"
    case "ask":
      return `Asked for: ${(ASK_KINDS.find((a) => a.id === parcel.h)?.name ?? "something").toLowerCase()}`
    case "gift":
      return `A present: ${wareOf(parcel.w)?.name.toLowerCase() ?? "something for the cabin"}`
    case "sky":
      return `A constellation: ${parcel.c}`
    case "proud":
      return `Shown: ${thingNames(parcel.a)}`
    case "like":
      return `Liked: ${thingNames(parcel.a)}`
    case "sail":
      return `An invitation: ${PAIR_VOYAGES[parcel.w]?.name ?? "a voyage"}`
    case "aboard":
      return `Came along: ${PAIR_VOYAGES[parcel.w]?.name ?? "a voyage"}`
    case "home":
      return `${mine ? "Your" : "Their"} half done: ${PAIR_VOYAGES[parcel.w]?.name ?? "a voyage"}`
    default:
      return "Something from a newer version"
  }
}

function Letters({ voyage, buddy, change, onAgain }: { voyage: Voyage; buddy: Buddy; change: Change; onAgain: (p: Parcel) => void }) {
  const all = lettersWith(voyage, buddy.id)
  const [shown, setShown] = useState(SHOWN)
  if (!all.length) return null
  return (
    <details className="raven-panel__more">
      <summary>
        Between you and {buddy.name} ({all.length})
      </summary>
      <ul className="raven-friends__letters">
        {all.slice(0, shown).map((l) => {
          const words = "x" in l.parcel ? l.parcel.x : undefined
          const title = letterName(l)
          return (
            <li key={l.parcel.i}>
              <p>
                <strong>{l.mine ? "You" : buddy.name}</strong> · {title}
                <span className="raven-panel__giver"> {longDay(l.day)}</span>
              </p>
              {words && <Words>{words}</Words>}
              <div className="raven-panel__row">
                {l.mine && (
                  <button type="button" aria-label={`Send again: ${title}, ${longDay(l.day)}`} onClick={() => onAgain(l.parcel)}>
                    Send again
                  </button>
                )}
                {words && (
                  <button type="button" aria-label={`Throw away the words: ${title}, ${longDay(l.day)}`} onClick={() => change({ do: "forget", i: l.parcel.i })}>
                    Throw away
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {all.length > shown && (
        <button type="button" onClick={() => setShown(shown + SHOWN)}>
          Show older ones
        </button>
      )}
    </details>
  )
}

function AboutBuddy({ voyage, buddy, change }: { voyage: Voyage; buddy: Buddy; change: Change }) {
  const id = useId()
  const [name, setName] = useState(buddy.name)
  const [me, setMe] = useState(myName(voyage))
  const [sure, setSure] = useState(false)
  return (
    <details className="raven-panel__more">
      <summary>Names, or stop being buddies</summary>
      <form
        className="raven-friends__form"
        onSubmit={(e) => {
          e.preventDefault()
          change({ do: "rename", id: buddy.id, name })
          change({ do: "me", name: me })
        }}
      >
        <label htmlFor={`${id}-name`}>What you call them</label>
        <input id={`${id}-name`} value={name} maxLength={MAX_NAME} onChange={(e) => setName(e.target.value)} autoComplete="off" />
        <label htmlFor={`${id}-me`}>What your buddies call you</label>
        <input id={`${id}-me`} value={me} maxLength={MAX_NAME} onChange={(e) => setMe(e.target.value)} autoComplete="off" />
        <button type="submit" disabled={!cleanName(name) || !cleanName(me)}>
          Change the names
        </button>
      </form>
      {sure ? (
        <>
          <p>This takes {buddy.name} off your list, with every note between you and any voyage you haven’t finished. Presents and prizes stay in your cabin. {buddy.name} isn’t told, and keeps their own copy.</p>
          <div className="raven-panel__row">
            <button type="button" className="raven-panel__danger" onClick={() => change({ do: "drop", id: buddy.id })}>
              Yes, take {buddy.name} off
            </button>
            <button type="button" onClick={() => setSure(false)}>
              Keep them
            </button>
          </div>
        </>
      ) : (
        <button type="button" onClick={() => setSure(true)}>
          Stop being buddies
        </button>
      )}
    </details>
  )
}

/** One note at a time, any of them, never the same one twice running. */
export function ReadOne({ voyage, label = "Read me one" }: { voyage: Voyage; label?: string }) {
  const all = notesHad(voyage).filter((n) => !soundsLikeDanger(n.parcel.x))
  const [i, setI] = useState<string | null>(null)
  if (!all.length) return null
  const one = all.find((n) => n.parcel.i === i)
  const next = () => {
    const rest = all.length > 1 ? all.filter((n) => n.parcel.i !== i) : all
    setI(rest[Math.floor(Math.random() * rest.length)].parcel.i)
  }
  return (
    <>
      <div role="status">
        {one && (
          <>
            <Words>{one.parcel.x}</Words>
            <p className="raven-panel__giver">
              {senderName(voyage, one.parcel)}, {longDay(one.day)}
            </p>
          </>
        )}
      </div>
      {(!one || all.length > 1) && (
        <button type="button" onClick={next}>
          {one ? "Read me another" : label}
        </button>
      )}
    </>
  )
}

function NoteBox({ voyage, onWrite }: { voyage: Voyage; onWrite: (buddy: string, kind?: string) => void }) {
  const all = notesHad(voyage)
  const [only, setOnly] = useState<string | null>(null)
  const [shown, setShown] = useState(SHOWN)
  if (!all.length) return null
  const kinds = NOTE_KINDS.filter((k) => all.some((n) => n.parcel.h === k.id))
  const list = only ? all.filter((n) => n.parcel.h === only) : all
  return (
    <section aria-labelledby="raven-notebox" className="raven-panel__card">
      <h3 id="raven-notebox">Your box of notes</h3>
      <p>Everything your friends have written to you, for whenever you’d like to read it again.</p>
      <ReadOne voyage={voyage} />
      <details className="raven-panel__more">
        <summary>All of them ({all.length})</summary>
        {kinds.length > 1 && (
          <div className="raven-panel__row" role="group" aria-label="Which notes">
            <button type="button" aria-pressed={!only} onClick={() => setOnly(null)}>
              All
            </button>
            {kinds.map((k) => (
              <button key={k.id} type="button" aria-pressed={only === k.id} onClick={() => setOnly(k.id)}>
                <span aria-hidden="true">{k.icon} </span>
                {k.name}
              </button>
            ))}
          </div>
        )}
        <ul className="raven-friends__letters">
          {list.slice(0, shown).map((n) => (
            <li key={n.parcel.i}>
              <p>
                <strong>{senderName(voyage, n.parcel)}</strong> · {noteKind(n.parcel.h)?.name ?? "A note"}
                <span className="raven-panel__giver"> {longDay(n.day)}</span>
              </p>
              <Words>{n.parcel.x}</Words>
              <button type="button" aria-label={`Thank ${senderName(voyage, n.parcel)} for the note from ${longDay(n.day)}`} onClick={() => onWrite(n.parcel.p, "thanks")}>
                Say thank you
              </button>
            </li>
          ))}
        </ul>
        {list.length > shown && (
          <button type="button" onClick={() => setShown(shown + SHOWN)}>
            Show older ones
          </button>
        )}
      </details>
    </section>
  )
}
