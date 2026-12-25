/**
 * The Raven · the creator shelves: every channel in the directory, with its
 * credits, and a player that asks YouTube for nothing until something is chosen.
 */
import { useEffect, useRef, useState } from "react"
import { CREATOR_SHELVES, programmeUrl, uploader, type Programme, type Shelf } from "../../../lib/raven/creators"
import { afterEpisode, whereOnShelf } from "../../../lib/raven/episodes"
import { usePrefs } from "../../../lib/raven/prefs"
import type { RavenPanelProps } from "../../../lib/raven/voyage"
import { AfterEpisodes } from "./RavenEpisodes"

type Playing = { shelf: Shelf; programme: Programme; from: number }

export function CreatorShelves({ voyage, onAction, motion, reveal = 0 }: RavenPanelProps & { motion: boolean; reveal?: number }) {
  const [prefs] = usePrefs()
  const [open, setOpen] = useState<string>("dwmw")
  const [playing, setPlaying] = useState<Playing | null>(null)
  const [after, setAfter] = useState<{ videoId: string; n: number }>()
  const askAfter = (videoId: string) => setAfter((a) => ({ videoId, n: (a?.n ?? 0) + 1 }))
  const heading = useRef<HTMLHeadingElement>(null)
  const player = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!reveal) return
    heading.current?.scrollIntoView?.({ block: "start", behavior: prefs.motion ? "smooth" : "auto" })
    heading.current?.focus({ preventScroll: true })
  }, [reveal]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (playing) player.current?.scrollIntoView?.({ block: "nearest" })
  }, [playing])
  const shelf = CREATOR_SHELVES.find((s) => s.id === open)!
  const by = playing && uploader(playing.shelf, playing.programme)

  return (
    <>
      <section aria-labelledby="raven-creators" className="raven-panel__card raven-creators">
        <h3 id="raven-creators" ref={heading} tabIndex={-1}>
          The creator shelves
        </h3>
        <p className="raven-panel__giver">Free to watch whenever you like. Nothing needs doing first, and watching earns no stars.</p>
        <div className="raven-creators__shelves" role="group" aria-label="Creators">
          {CREATOR_SHELVES.map((s) => (
            <button key={s.id} type="button" aria-pressed={s.id === open} style={{ borderLeftColor: s.colour }} onClick={() => setOpen(s.id)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={s.sign} />
              </svg>
              {s.name}
            </button>
          ))}
        </div>
        {playing && by && (
          <div ref={player}>
            <iframe
              key={`${playing.programme.id}-${playing.from}`}
              className="raven-panel__player"
              src={programmeUrl(playing.programme, playing.from, true)}
              title={`${playing.programme.videos[playing.from].title}, by ${by.name}, on YouTube`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <p>
              Playing <strong>{playing.programme.videos[playing.from].title}</strong> by {by.name}. If nothing plays, you may be offline.
            </p>
            <div className="raven-panel__row">
              {afterEpisode(playing.programme.videos[playing.from].videoId) && (
                <button type="button" onClick={() => askAfter(playing.programme.videos[playing.from].videoId)}>
                  Its quest and quiz
                </button>
              )}
              <button type="button" onClick={() => setPlaying(null)}>
                Close the screen
              </button>
            </div>
          </div>
        )}
        <h4>{shelf.name}</h4>
        <p>{shelf.about}</p>
        {shelf.programmes.map((p) => (
          <div key={p.id}>
            <h5>{p.title}</h5>
            {p.on && (
              <p className="raven-panel__giver">
                On{" "}
                <a className="raven-panel__link" href={p.on.url} target="_blank" rel="noopener noreferrer">
                  {p.on.name}’s channel
                </a>
                .
              </p>
            )}
            <ul className="raven-creators__videos" aria-label={p.title}>
              {p.videos.map((x, i) => (
                <li key={x.videoId}>
                  <button type="button" aria-pressed={playing?.programme.id === p.id && playing.from === i} aria-label={`Play ${x.title}`} onClick={() => setPlaying({ shelf, programme: p, from: i })}>
                    <span aria-hidden="true">▶</span> {x.title}
                  </button>
                  {afterEpisode(x.videoId) && (
                    <button type="button" className="raven-creators__after" aria-label={`Quest and quiz: ${x.title}`} onClick={() => askAfter(x.videoId)}>
                      Quest and quiz
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {shelf.url ? (
          <a className="raven-panel__link" href={shelf.url} target="_blank" rel="noopener noreferrer">
            Open {shelf.name} on YouTube
          </a>
        ) : (
          <p className="raven-panel__giver">Channel link to come, once its creator confirms it.</p>
        )}
        <p className="raven-panel__giver">Videos belong to their creators and play from YouTube, so it sees that you’re watching. It never sees your goals or stars.</p>
      </section>
      <AfterEpisodes
        voyage={voyage}
        onAction={onAction}
        motion={motion}
        ask={after}
        onWatch={(videoId) => {
          const { shelf: on, programme, from } = whereOnShelf(videoId)
          setOpen(on.id)
          setPlaying({ shelf: on, programme, from })
        }}
      />
    </>
  )
}
