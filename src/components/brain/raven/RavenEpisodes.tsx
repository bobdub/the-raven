/**
 * The Raven · after an episode: a small quest from its story, three silly
 * questions, and the ticket stubs. The words are in episodeLines.ts and the
 * rules in episodes.ts.
 */
import { useEffect, useRef, useState } from "react"
import { askLines } from "../../../lib/raven/crew"
import { AFTER_EPISODES, type AfterEpisode } from "../../../lib/raven/episodeLines"
import { questStanding, stubsOf, whereOnShelf } from "../../../lib/raven/episodes"
import { usePrefs } from "../../../lib/raven/prefs"
import { MAX_GOALS, type RavenPanelProps } from "../../../lib/raven/voyage"
import { Speaker } from "./CrewLine"
import "./RavenEpisodes.css"

/** The episodes, under the names of the lists they're in. */
const GROUPS = [...new Set(AFTER_EPISODES.map((e) => whereOnShelf(e.videoId).programme.title))].map((title) => ({
  title,
  episodes: AFTER_EPISODES.filter((e) => whereOnShelf(e.videoId).programme.title === title),
}))

export function AfterEpisodes({ voyage, onAction, motion, ask, onWatch }: RavenPanelProps & { motion: boolean; /** An episode somebody asked for on the shelves. */ ask?: { videoId: string; n: number }; onWatch: (videoId: string) => void }) {
  const stubs = stubsOf(voyage)
  const [chosen, setChosen] = useState(() => (AFTER_EPISODES.find((e) => !stubs.includes(e)) ?? AFTER_EPISODES[0]).videoId)
  const heading = useRef<HTMLHeadingElement>(null)
  const go = useRef(false)
  useEffect(() => {
    if (!ask) return
    go.current = true
    setChosen(ask.videoId)
  }, [ask])
  useEffect(() => {
    if (!go.current) return
    go.current = false
    heading.current?.scrollIntoView?.({ block: "start", behavior: motion ? "smooth" : "auto" })
    heading.current?.focus({ preventScroll: true })
  }, [ask, chosen]) // eslint-disable-line react-hooks/exhaustive-deps
  const episode = AFTER_EPISODES.find((e) => e.videoId === chosen)!

  return (
    <section aria-labelledby="raven-after-episodes" className="raven-panel__card raven-after">
      <h3 id="raven-after-episodes">Episode quests and quizzes</h3>
      <p className="raven-panel__giver">A small quest from the story, and three silly questions that each teach something real. You don’t need to have seen the episode.</p>
      <label htmlFor="raven-after-pick">Which episode?</label>
      <select id="raven-after-pick" value={chosen} onChange={(e) => setChosen(e.target.value)}>
        {GROUPS.map((g) => (
          <optgroup key={g.title} label={g.title}>
            {g.episodes.map((e) => (
              <option key={e.videoId} value={e.videoId}>
                {whereOnShelf(e.videoId).title}
                {stubs.includes(e) ? " (stub kept)" : ""}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <h4 ref={heading} tabIndex={-1}>
        {whereOnShelf(chosen).title}
      </h4>
      <p>{episode.story}</p>
      <div className="raven-panel__row">
        <button type="button" onClick={() => onWatch(chosen)}>
          <span aria-hidden="true">▶</span> Watch it
        </button>
      </div>
      <Quest episode={episode} voyage={voyage} onAction={onAction} motion={motion} />
      <Quiz key={chosen} episode={episode} kept={stubs.includes(episode)} motion={motion} onDone={() => onAction({ type: "episodes", change: { do: "stub", episode: chosen } })} />
      {stubs.length > 0 && (
        <details className="raven-panel__more">
          <summary>
            Your ticket stubs ({stubs.length} of {AFTER_EPISODES.length})
          </summary>
          <ul className="raven-stubs" aria-label="Your ticket stubs">
            {stubs.map((e) => (
              <li key={e.videoId}>
                <Stub episode={e} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}

const Stub = ({ episode }: { episode: AfterEpisode }) => (
  <span className="raven-stub">
    <strong>{whereOnShelf(episode.videoId).title}</strong> <span>{episode.stub}</span>
  </span>
)

function Quest({ episode, voyage, onAction, motion }: { episode: AfterEpisode; motion: boolean } & RavenPanelProps) {
  const [prefs] = usePrefs()
  const { quest } = episode
  const standing = questStanding(voyage, episode)
  const full = voyage.goals.length >= MAX_GOALS
  const before = voyage.completed.some((c) => c.goal === quest.id)
  return (
    <div role="group" aria-label="A small quest">
      <h5>A small quest</h5>
      <ul className="raven-panel__lines" aria-label="What the crew say about the quest">
        {askLines(quest.id, prefs).map((l) => (
          <Speaker key={l.text} line={l} motion={motion} />
        ))}
      </ul>
      <p>
        <strong>{quest.label}.</strong> Or something smaller: {quest.smaller.charAt(0).toLowerCase() + quest.smaller.slice(1)}.
      </p>
      {before && <p>{quest.result}</p>}
      {standing === "on-list" ? (
        <p className="raven-panel__giver">It’s on your list, on Today.</p>
      ) : standing === "no-list" ? (
        <p className="raven-panel__giver">Do it whenever you like. Nobody keeps track.</p>
      ) : (
        <div className="raven-panel__row">
          <button type="button" disabled={full} onClick={() => onAction({ type: "acceptQuest", id: quest.id })}>
            {standing === "done" ? "Do it again: add" : "Add"} “{quest.label}” to my list
          </button>
          {full && <span className="raven-panel__giver">Your list is full. Take something off first.</span>}
        </div>
      )}
    </div>
  )
}

function Quiz({ episode, kept, motion, onDone }: { episode: AfterEpisode; kept: boolean; motion: boolean; onDone: () => void }) {
  const [at, setAt] = useState(0)
  const [tried, setTried] = useState<number[]>([])
  const words = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  useEffect(() => {
    if (moved.current) words.current?.focus()
    moved.current = false
  }, [at])
  const turn = (to: number) => {
    moved.current = true
    setTried([])
    setAt(to)
  }
  const question = episode.quiz[at]
  if (!question)
    return (
      <div role="group" aria-label="Three silly questions" ref={words} tabIndex={-1}>
        <h5>That’s all three</h5>
        <p>Your ticket stub:</p>
        <p>
          <Stub episode={episode} />
        </p>
        <div className="raven-panel__row">
          <button type="button" onClick={() => turn(0)}>
            Ask me again
          </button>
        </div>
      </div>
    )
  const last = question.answers[tried.at(-1) ?? -1]
  const right = question.answers.findIndex((a) => a.right)
  const solved = tried.includes(right)
  return (
    <div role="group" aria-label="Three silly questions">
      <h5>Three silly questions</h5>
      {at === 0 && !tried.length && <p className="raven-panel__giver">{kept ? "You’ve got the stub for this one. Go again if you like." : "Nobody’s keeping score. Try the wrong ones too."}</p>}
      <div ref={words} tabIndex={-1} className="raven-quiz__ask">
        <p className="raven-panel__giver">
          Question {at + 1} of {episode.quiz.length}
        </p>
        <ul className="raven-panel__lines">
          <Speaker line={question.ask} motion={motion} />
        </ul>
      </div>
      <div className="raven-quiz__answers" role="group" aria-label={question.ask.text}>
        {question.answers.map((a, i) => (
          <button
            key={a.text}
            type="button"
            aria-pressed={tried.at(-1) === i}
            className={solved && i === right ? "raven-quiz__right" : undefined}
            onClick={() => {
              if (i === right && !solved && at === episode.quiz.length - 1) onDone()
              setTried((t) => [...t, i])
            }}
          >
            {a.text}
            {solved && i === right && " ✓"}
          </button>
        ))}
      </div>
      <div role="status">
        {last && (
          <ul className="raven-panel__lines" aria-label="What the crew say to that">
            <Speaker key={last.text} line={last.reply} motion={motion} />
          </ul>
        )}
        {last && !solved && <p className="raven-panel__giver">Not that one. Have another go.</p>}
        {solved && (
          <p className="raven-quiz__fact">
            <strong>The real bit.</strong> {question.fact}
          </p>
        )}
      </div>
      {solved && (
        <div className="raven-panel__row">
          <button type="button" onClick={() => turn(at + 1)}>
            {at === episode.quiz.length - 1 ? "Take my ticket stub" : "Next question"}
          </button>
        </div>
      )}
    </div>
  )
}
