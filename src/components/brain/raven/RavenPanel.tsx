/**
 * The Raven · ship log.
 *
 * The accessible HTML panel for the whole voyage. It is drawn on its own (the
 * /raven log route, or when WebGL cannot start) and above the 3D cabin with
 * the same props, so both views stay in step and a tick in one is already
 * visible in the other.
 *
 * Rules: no canvas, no three.js, no peers, no network (the one exception is the
 * YouTube player, loaded only when someone presses play). Every game change goes
 * out through `onAction` as a `VoyageAction`; the parent owns the voyage. The
 * first goal is always the first control after the heading, so a tired player
 * can tick it in one action with no dialogue or animation in the way.
 */
import { Fragment, createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useReducer, useRef, useState, type FormEvent, type ReactNode } from "react"
import {
  gentleOn,
  isComplete,
  isStepDone,
  labelFor,
  localDay,
  STAR_CHOICES,
  lookOf,
  rankLabel,
  type Completion,
  type Goal,
  type Rank,
  type GoalId,
  type RavenPanelProps,
  type Route,
  type Star,
  type Voyage,
} from "../../../lib/raven/voyage"
import {
  COURSES,
  COURSE_EPILOGUE,
  DEFAULT_PREFS,
  askLines,
  courseOffered,
  giverFor,
  sceneCues,
  slippers,
} from "../../../lib/raven/crew"
import { clusterInToday, practiceRewards, progress, rewardFor, silverTarget } from "../../../lib/raven/rewards"
import { Logbook } from "./RavenLogbook"
import { Doubloons, SupplyBoat } from "./RavenDoubloons"
import { Friends, MyCode, ReadOne, TogetherNow, useWaitingParcel } from "./RavenFriends"
import { JourneyToday, JourneysCard, PrizeCard, SailingPanel, SailingsCard } from "./RavenSailings"
import { IDEAS } from "../../../lib/raven/goalIdeas"
import { HELP_ANYWHERE, HELP_PLACES, LOCAL_HELP, guessPlace, type HelpPlace, type HelpTopic } from "../../../lib/raven/localHelp"
import { SHELF_PLACES, treasures, type Treasure } from "../../../lib/raven/treasures"
import { paceSuggestion } from "../../../lib/raven/pace"
import { PORTRAITS } from "../../../lib/raven/portraits"
import { SCENE_ART, openingScene, responseFor, welcomeScene, type Scene, type SceneArt } from "../../../lib/raven/scenes"
import { CREW_ROSTER, LOOK_TARGETS, lookAt, lookTargets, talkArt, talkLines, type CrewId, type LookTarget } from "../../../lib/raven/talk"
import { CHAPTERS, chapterStates, progressText, type ChapterState } from "../../../lib/raven/chapters"
import { LAST_PAGE, SHIP_ROOMS, keyHint, roomState, type ShipRoomState } from "../../../lib/raven/rooms"
import { editionFor, goalLabel, searchStarBook, sheets, starBook, starCount, starName, starTotals, type Sheet, type StarEntry, type StarPage } from "../../../lib/raven/starBook"
import { canTurnLastPage, hasBrassKey, roomOpen, type ShipRoom } from "../../../lib/raven/voyage"
import { CLUES_TO_FINALE, DAY_PARTS, MAX_GOALS, dueOn, repeatOf, weekStart, type DayPart, type Repeat } from "../../../lib/raven/voyage"
import { chartStars } from "../../../lib/raven/sky"
import { unnamed } from "../../../lib/raven/constellations"
import { COMPANY_GOAL, COMPANY_LABEL } from "../../../lib/raven/company"
import type { CompanyControls } from "../../../lib/raven/useCompany"
import type { Crewmate } from "../../../lib/raven/lights"
import { lowToday, friendLabel } from "../../../lib/raven/care"
import { nextTalk } from "../../../lib/raven/talkCount"
import { PROGRAMMES, programmeUrl, uploader } from "../../../lib/raven/creators"
import { DWMW_CHANNEL, SCREENING_LINES, episodesPlayerUrl } from "../../../lib/raven/screenings"
import { allKnown, introduced, introducing, knows, pageOpen } from "../../../lib/raven/intro"
import { OTTO_ASKS, OTTO_DONES } from "../../../lib/raven/introLines"
import { MORE, PAGES, barFor, pagesFor, type Page, type TuckId } from "../../../lib/raven/pages"
import { lastPath, pathOn, rememberPath, shipPage } from "../../../lib/raven/paths"
import { journeyStates, sailingStates } from "../../../lib/raven/sailings"
import { wayBack } from "../../../lib/raven/longRun"
import { usePrefs } from "../../../lib/raven/prefs"
import { RavenSkinPicker } from "./RavenSkinPicker"
import { speaksAt, talkativeOf, talkativePrefs, TALKATIVE } from "../../../lib/raven/talkative"
import { CrewPortrait, usePrefersReducedMotion } from "./CrewPortrait"
import { Speaker } from "./CrewLine"
import { CompanyCard, CompanyNow, friendsShown } from "./CompanyPanel"
import { NameSky, SkyCard } from "./RavenSky"
import { LifeAboard } from "./RavenLife"
import { CreatorShelves } from "./RavenCreators"
import { FanStories } from "./RavenStories"
import { RavenChat, startChats } from "./RavenChat"
import { CompanyFirst, BobCard, BobWelcome, Breathing, FriendNote, MoodCheckIn, Reflections } from "./RavenCare"
import { BackupCard, CopyReminder, type Restore } from "./RavenBackup"
import { JoinCrew } from "./RavenJoin"
import { PathsCard } from "./RavenPaths"
import { IntroCard, OttoCard } from "./RavenIntro"
import { FindAnything, MorePages, Tuck, type TuckState } from "./RavenTuck"
import { AfterNote, GoalLongRun, OffTheList, PaceAsk, WayBack, paceNote } from "./RavenGoals"
import { CalendarCard } from "./RavenCalendar"
import { PracticeWallet } from "./RavenWallet"
import { RemindersNow, SickBay } from "./RavenSickBay"
import { HeardDanger, useDangerHeard } from "./RavenDanger"
import { QuestOffers, Sigils, StarMark, Trails, WhereTo } from "./RavenTrails"
import "./RavenPanel.css"

/** Something the player looked at or a crew member they spoke to, e.g. from a click in the 3D cabin. */
export type Inspect = { kind: "look"; target: LookTarget } | { kind: "talk"; crew: CrewId }

export interface RavenLogProps extends RavenPanelProps {
  /**
   * "log" shows everything; "aboard" keeps the next task and crew scene up front and folds the rest.
   * "app" is the self-care app: its pages follow the player's paths (paths.ts), with no practice tokens.
   */
  layout?: "log" | "aboard" | "app"
  /** Where the voyage is kept, shown plainly to the player. */
  storage?: "private" | "demo"
  /** Private "reset my voyage". Hidden when not provided. */
  onReset?: () => void | Promise<void>
  /** Puts a saved copy in place of this voyage. Opening one is hidden when not provided. */
  onRestore?: Restore
  /** A look or talk request from outside the panel (the 3D cabin). `nonce` changes on every click. */
  inspect?: (Inspect & { nonce: number }) | null
  /** The people a light can go to: the player's own connections. Lights are hidden when not provided. */
  crewmates?: readonly Crewmate[]
  /** Company with people the player knows (useCompany.ts). Hidden when not provided. */
  company?: CompanyControls
  /** The player's local day, for the welcome-back line. Defaults to today. */
  today?: string
  /** Aboard with 3D: which room the view shows, and a way to walk between them. Hidden when not provided. */
  room?: Room
  onRoom?: (room: Room) => void
  /** The page the self-care app is on, now and whenever it changes. */
  onPage?: (page: Page) => void
}

/** The rooms the 3D view can show. In the self-care app they are all open from the first visit. Elsewhere the tavern opens with its chapter, and the control room and galley with Voyage 2. */
export type Room = "cabin" | "tavern" | "bridge" | "galley"

/** The cabin screen opens the screening wall instead of a look-around scene. It is a look, not a new kind, so hosts already pass it on. */
const isScreen = (what: Inspect) => what.kind === "look" && what.target === "screen"
/** The tavern's screen plays over the whole window straight away. */
const isTavernScreen = (what: Inspect) => what.kind === "look" && what.target === "tavernScreen"

export type { Page } from "../../../lib/raven/pages"

const ROOM_HEADINGS: Record<Room, string> = { cabin: "Your cabin", tavern: "The tavern", bridge: "The control room", galley: "The galley" }

const SHIP_ROOM_IDS: readonly ShipRoom[] = ["bridge", "galley"]

const ROUTES: ReadonlyArray<{ route: Route; label: string }> = [
  { route: "smaller", label: "Make it smaller" },
  { route: "alt", label: "Another route" },
  { route: "stretch", label: "Give me a stretch" },
]


/** Harder jobs get a bigger star. */
const rankClass = (rank: Rank | null | undefined) => (rank ? ` raven-star--rank${rank}` : "")

/** An international directory of helplines. Opened only when the player follows the link. */
const HELPLINES = "https://findahelpline.com"

/** How long after a goal is ticked further ticks are ignored, so a double tap earns one star. */
export const TAP_GUARD_MS = 600

/** Drops a second tick that lands on the goal that just moved under the finger. */
function useTapGuard(onAction: RavenPanelProps["onAction"]): RavenPanelProps["onAction"] {
  const last = useRef(-Infinity)
  const latest = useRef(onAction)
  latest.current = onAction
  return useCallback((action) => {
    if (action.type === "finish") {
      const now = performance.now()
      if (now - last.current < TAP_GUARD_MS) return
      last.current = now
    }
    latest.current(action)
  }, [])
}

export function RavenPanel({ voyage, onAction: rawAction, layout = "log", storage, onReset, onRestore, inspect, today, room, onRoom, onPage, crewmates, company }: RavenLogProps) {
  const onAction = useTapGuard(rawAction)
  const [prefs] = usePrefs()
  const app = layout === "app"
  const [{ list: listed }, setPref] = usePrefs()
  const view = listed ? "all" : "next"
  const setView = (to: "next" | "all") => setPref({ list: to === "all" })
  const [fold, setFold] = useState<string | null>(null)
  const scene = useCrewScene(voyage, today ?? localDay(new Date()), inspect ?? null, app)

  // A new page starts at its top, without the last page's scene.
  const home = shipPage(voyage)
  const mine = pathOn(voyage, "voyage")
  // On a Rough or Low day the list waits until it's asked for.
  const low = app && mine ? lowToday(voyage) : null
  const [listFor, setListFor] = useState<string | null>(null)
  const resting = low !== null && listFor !== low
  // Back after a break: whatever else has news waits until they've said how they'd like to start.
  const starting = app && mine && wayBack(voyage)
  const [page, setPage] = useState<Page>(() => {
    // Captain Otto waits on the first page, so that's where somebody new starts each time.
    if (introducing(voyage)) return home
    const last = lastPath()
    return last !== "voyage" && pathOn(voyage, last) ? (last === "crew" ? "join" : "wallet") : home
  })
  const { bar, behind } = barFor(voyage, page)
  const tabs: { id: Page }[] = [...pagesFor(voyage), MORE]
  // After Bob's welcome, or if this page's path has gone, start from the first page.
  const met = !!voyage.care?.met
  const wasMet = useRef(met)
  const opened = useRef(false)
  useEffect(() => {
    // The welcome's last button has gone, so a keyboard or screen reader needs a place to carry on from.
    if (met && !wasMet.current) pageTitle.current?.focus({ preventScroll: true })
    if ((met && !wasMet.current) || !tabs.some((t) => t.id === page)) setPage(home)
    // The opening scene is about the bunk and the first job, so it waits on My voyage.
    if (met && !opened.current) {
      opened.current = true
      if (app && (!mine || page === "join" || page === "wallet" || low || introducing(voyage))) scene.clear()
    }
    wasMet.current = met
  }) // eslint-disable-line react-hooks/exhaustive-deps
  const tellPage = useRef(onPage)
  tellPage.current = onPage
  useEffect(() => {
    tellPage.current?.(page)
    const path = PAGES.find((p) => p.id === page)?.path
    if (app && met && path) rememberPath(path)
  }, [page, met, app])
  // Half-written pages survive a look at another page.
  const [draft, setDraft] = useState("")
  /** What Captain Otto hasn't got to yet waits off the page, for somebody new (intro.ts). */
  const has = (id: Parameters<typeof introduced>[1]) => introduced(voyage, id)
  // What was said to the crew: only ever here in memory, never in the save.
  const [chats, setChats] = useState(() => startChats())
  const pageTitle = useRef<HTMLHeadingElement>(null)
  /** The id of a heading that Find is on its way to. */
  const sought = useRef<string | null>(null)
  const [, look] = useReducer((n: number) => n + 1, 0)
  const turnTo = (to: Page) => {
    if (to === page) return
    sought.current = null
    scene.clear()
    setWatch(0)
    setJourneys(0)
    setPage(to)
    window.scrollTo(0, 0)
    pageTitle.current?.closest("[data-raven-log]")?.scrollTo?.(0, 0)
    pageTitle.current?.focus({ preventScroll: true })
  }

  // What's folded away stays as it was left, on every page, until the app is closed.
  const [folds, setFolds] = useState<Partial<Record<TuckId, boolean>>>({})
  const tucks: TuckState = { is: (id) => !!folds[id], set: (id, open) => setFolds((f) => ({ ...f, [id]: open })) }
  // A voyage under way or a story waiting to be finished opens its fold by itself, once. Closing it is up to the player.
  const under = app && sailingStates(voyage).some((s) => s.sailing)
  const storyWaits = app && (canTurnLastPage(voyage) || (hasBrassKey(voyage) && !voyage.chestOpen))
  useEffect(() => {
    setFolds((f) => ({ ...(under && { harder: true }), ...(storyWaits && { jobs: true }), ...f }))
  }, [under, storyWaits])
  /** Goes to one thing by name: its page, its fold if it has one, and its heading. */
  const find = (to: { page: Page; at?: string; tuck?: TuckId }) => {
    turnTo(to.page)
    if (to.page === "today") setListFor(low)
    if (to.tuck) tucks.set(to.tuck, true)
    sought.current = to.at ?? null
    look() // it may be on this very page, where nothing else would change
  }
  useEffect(() => {
    // Looked for after every change, because a page can take a moment to have everything on it.
    const heading = sought.current && document.getElementById(sought.current)
    if (!heading) return
    sought.current = null
    if (heading.parentElement instanceof HTMLDetailsElement) heading.parentElement.open = true
    if (heading.tabIndex < 0) heading.tabIndex = -1 // a heading can't take the focus without it
    heading.scrollIntoView?.({ block: "start" })
    heading.focus({ preventScroll: true })
  })

  // A friend's link opened the app: go to the page that opens it.
  const parcel = useWaitingParcel()
  useEffect(() => {
    if (app && met && parcel) turnTo("friends")
  }, [app, met, parcel]) // eslint-disable-line react-hooks/exhaustive-deps

  // The screen in the cabin was clicked: open the screening wall and bring it into view.
  const [watch, setWatch] = useState(0)
  /** Presses of “See the journeys” on Today, to land on them on the Crew page. */
  const [journeys, setJourneys] = useState(0)
  const watchNonce = inspect && isScreen(inspect) ? inspect.nonce : 0
  useEffect(() => {
    if (!watchNonce) return
    if (app) {
      turnTo("crew")
      tucks.set("watch", true)
    }
    setFold("screening")
    setWatch(watchNonce)
  }, [watchNonce]) // eslint-disable-line react-hooks/exhaustive-deps

  // The screen in the tavern was clicked: play over the whole window.
  const [cinema, setCinema] = useState(false)
  const cinemaNonce = inspect && isTavernScreen(inspect) ? inspect.nonce : 0
  useEffect(() => {
    if (!cinemaNonce) return
    setFold((f) => (f === "screening" ? null : f)) // never two players at once
    setCinema(true)
  }, [cinemaNonce])

  // The crew react to what the player does, not to one voyage taking another's place.
  const restore: Restore | undefined =
    onRestore &&
    (async (v) => {
      scene.settle()
      await onRestore(v)
    })

  const undone = voyage.goals.filter((g) => !isComplete(voyage, g.id))
  const open = undone.filter((g) => dueOn(g, voyage.day))
  const otherDays = undone.filter((g) => !dueOn(g, voyage.day))
  // Weekly goals never stand in the way of today: they wait below for a day that suits.
  const weekly = open.filter((g) => g.every === "week")
  const next = open.find((g) => g.every !== "week")

  const listDone = <p>{voyage.goals.length ? "That’s today logged. Nothing is owed tomorrow." : "Nothing on the list yet. Add whatever you’d like on it, whenever you like."}</p>
  const nextTask = (
    <section aria-labelledby="raven-next" className="raven-panel__card raven-panel__card--next">
      <h3 id="raven-next">{view === "next" ? "Next" : "Today’s list"}</h3>
      {view === "next" ? (
        next ? (
          <>
            <GoalControls key={next.id} voyage={voyage} goal={next} onAction={onAction} calm={app} />
            <CrewAsk voyage={voyage} goal={next.id} motion={prefs.motion} />
          </>
        ) : (
          <>
            {listDone}
            {!voyage.goals.length && <AddGoal voyage={voyage} onAction={onAction} />}
            {weekly.length > 0 && (
              <>
                <h4>This week, if a day suits</h4>
                {weekly.map((g) => (
                  <GoalControls key={g.id} voyage={voyage} goal={g} onAction={onAction} />
                ))}
              </>
            )}
          </>
        )
      ) : (
        <>
          {open.length ? (
            <GoalList voyage={voyage} goals={open} onAction={onAction} />
          ) : (
            listDone
          )}
          {otherDays.length > 0 && (
            <details className="raven-panel__more">
              <summary>For other days ({otherDays.length})</summary>
              <ul className="raven-panel__list" aria-label="For other days">
                {otherDays.map((g, i) => (
                  <li key={g.id} className="raven-panel__item">
                    <GoalControls voyage={voyage} goal={g} above={otherDays[i - 1]} below={otherDays[i + 1]} onAction={onAction} full />
                  </li>
                ))}
              </ul>
            </details>
          )}
          <AddGoal voyage={voyage} onAction={onAction} />
          {app && has("robert") && <Trails voyage={voyage} onAction={onAction} />}
        </>
      )}
      <div className="raven-panel__row raven-panel__row--views" role="group" aria-label="Show tasks">
        <button type="button" aria-pressed={view === "next"} onClick={() => setView("next")}>
          One task
        </button>
        <button type="button" aria-pressed={view === "all"} onClick={() => setView("all")}>
          Whole list
        </button>
      </div>
      <OffTheList voyage={voyage} onAction={onAction} />
      {view === "all" && <DoneToday voyage={voyage} onAction={onAction} tokens={!app} />}
    </section>
  )

  const chapters = chapterStates(voyage)
  const pawsLead = chapters.some((c) => c.open && c.chapter.course === "tavern")
  // The app's tavern is open to everyone. Its floorboard story is a separate matter.
  const tavernOpen = pawsLead || (app && !!onRoom)
  const roomsOpen = roomOpen(voyage)
  // In the self-care app the doors are open from the first visit. The jobs behind them still wait for Voyage 2.
  const doorsOpen = roomsOpen || (app && !!onRoom)
  const here: Room = room ?? "cabin"
  const ways: { to: Room; label: string }[] = [
    ...(here !== "cabin" ? [{ to: "cabin" as const, label: "Back to your cabin" }] : []),
    ...(doorsOpen ? SHIP_ROOM_IDS.filter((r) => r !== here).map((r) => ({ to: r, label: SHIP_ROOMS[r].walk })) : []),
    ...(tavernOpen && here !== "tavern" ? [{ to: "tavern" as const, label: pawsLead ? "Follow the paw prints to the tavern" : "Take the teleporter to the tavern" }] : []),
  ]
  const walk =
    onRoom && ways.length && (doorsOpen || tavernOpen) ? (
      <div className="raven-panel__row" role="group" aria-label="Walk">
        {ways.map((w) => (
          <button key={w.to} type="button" onClick={() => onRoom(w.to)}>
            {w.label}
          </button>
        ))}
      </div>
    ) : null

  // Walking into the control room or the galley: describe it and open its fold.
  const arrived = useRef(here)
  useEffect(() => {
    if (arrived.current === here) return
    arrived.current = here
    if (here === "bridge" || here === "galley") {
      setFold(`room-${here}`)
      scene.show({ kind: "look", target: here })
    } else if (here === "tavern" && app) scene.show({ kind: "look", target: "hearth" })
  }, [here]) // eslint-disable-line react-hooks/exhaustive-deps

  const rooms = roomsOpen ? SHIP_ROOM_IDS.map((r) => roomState(voyage, r)) : []

  const waitingName = unnamed(voyage)
  const naming = waitingName && <NameSky key={waitingName.until} constellation={waitingName} onAction={onAction} />
  // Worth showing from the first star cluster, or if somebody has sent a light.
  const sky = (progress(voyage).milestones > 0 || !!voyage.lanterns?.length) && <SkyCard voyage={voyage} onAction={onAction} crewmates={crewmates} standalone={app} onFriends={app ? () => turnTo("friends") : undefined} />

  // From the first star cluster, so nothing social meets a new player on their first morning.
  const friends = company && friendsShown(voyage) && <CompanyCard voyage={voyage} company={company} onAction={onAction} />

  // Somebody who can’t get enough of them finds the crew out on the page, except on a hard day.
  const nonstop = !resting && !low && speaksAt(prefs, "nonstop")

  const pages: Record<Page, ReactNode> = {
    today: (
      <>
        {!resting && !starting && has("voyages") && <SupplyBoat voyage={voyage} onAction={onAction} motion={prefs.motion} onChest={() => turnTo("stars")} />}
        {!resting && has("voyages") && (
          <JourneyToday
            voyage={voyage}
            onAction={onAction}
            motion={prefs.motion}
            onChoose={() => {
              turnTo("crew")
              tucks.set("journeys", true)
              setJourneys((n) => n + 1)
            }}
          />
        )}
        {!resting && <TogetherNow voyage={voyage} onFriends={() => turnTo("friends")} />}
        {has("bob") && <BobCard voyage={voyage} onAction={onAction} motion={prefs.motion} onCare={() => turnTo("care")} />}
        {!resting && !starting && <PaceAsk voyage={voyage} onAction={onAction} motion={prefs.motion} />}
        {app && !resting && !starting && <CopyReminder voyage={voyage} />}
        {!starting && naming}
        {courseOffered(voyage) && has("voyages") && <Milestone voyage={voyage} onAction={onAction} tokens={false} />}
        {!resting && has("voyages") && sailingStates(voyage).length > 0 && (
          <Tuck id="harder" title="Voyages that go further" tucks={tucks}>
            <SailingsCard voyage={voyage} onAction={onAction} motion={prefs.motion} />
          </Tuck>
        )}
        {!resting && has("robert") && (
          <Tuck id="start" title="Not sure where to start?" tucks={tucks}>
            <WhereTo voyage={voyage} onAction={onAction} motion={prefs.motion} onCare={() => turnTo("care")} />
          </Tuck>
        )}
        {has("roger") && nonstop && <LifeAboard day={voyage.day} motion={prefs.motion} />}
        {has("roger") && <Tuck id="ship" title="Around the ship" tucks={tucks}>
          {!nonstop && <LifeAboard day={voyage.day} motion={prefs.motion} />}
          <LookAround
            voyage={voyage}
            onPick={scene.show}
            onWatch={() => {
              turnTo("crew")
              tucks.set("watch", true)
              setWatch((n) => n + 1)
            }}
          />
        </Tuck>}
      </>
    ),
    friends: <Friends voyage={voyage} onAction={onAction} motion={prefs.motion} help={<HelpBroughtUp />} />,
    join: <JoinCrew voyage={voyage} onAction={onAction} motion={prefs.motion} onFriends={() => turnTo("friends")} />,
    wallet: <PracticeWallet voyage={voyage} onAction={onAction} motion={prefs.motion} />,
    care: (
      <>
        <MoodCheckIn voyage={voyage} onAction={onAction} motion={prefs.motion} />
        <Breathing onAction={onAction} motion={prefs.motion} />
        {has("dan") && <Reflections voyage={voyage} onAction={onAction} motion={prefs.motion} draft={draft} onDraft={setDraft} />}
      </>
    ),
    crew: (
      <>
        <RavenChat
          chats={chats}
          onChats={setChats}
          onTalk={(crew) => onAction({ type: "care", change: { do: "talk", crew } })}
          motion={prefs.motion}
          help={<HelpBroughtUp />}
          met={(crew) => knows(voyage, crew)}
        />
        <MeetCrew
          voyage={voyage}
          onPick={(what) => {
            scene.show(what)
            if (what.kind === "talk") onAction({ type: "care", change: { do: "talk", crew: what.crew } })
          }}
        />
        {/* Finished chapters fold away with the other jobs, once there is nothing left to choose in them. */}
        {mine && has("voyages") && chapters.filter((c) => !chapterClosed(c, voyage)).map((c) => <ChapterCard key={c.chapter.course} state={c} voyage={voyage} onAction={onAction} harder motion={prefs.motion} />)}
        {mine && has("voyages") && journeyStates(voyage).length > 0 && (
          <Tuck id="journeys" title="Go somewhere with one of them" tucks={tucks}>
            <JourneysCard voyage={voyage} onAction={onAction} motion={prefs.motion} ask={journeys} />
          </Tuck>
        )}
        {/* The cabin's tapes open the shelves for anybody. */}
        {(has("storyella") || folds.watch) && (
          <Tuck id="watch" title="Something to watch" tucks={tucks} stops>
            <CreatorShelves voyage={voyage} onAction={onAction} motion={prefs.motion} reveal={watch} />
          </Tuck>
        )}
        {has("storyella") && (
          <Tuck id="stories" title="Stories by fans, and yours" tucks={tucks}>
            <FanStories voyage={voyage} onAction={onAction} motion={prefs.motion} />
          </Tuck>
        )}
        {/* Jobs and their stories belong to My voyage, where the list is. */}
        {mine && has("voyages") && (
          <Tuck id="jobs" title="The crew’s jobs and stories" tucks={tucks}>
            {chapters.filter((c) => chapterClosed(c, voyage)).map((c) => (
              <ChapterCard key={c.chapter.course} state={c} voyage={voyage} onAction={onAction} harder motion={prefs.motion} />
            ))}
            {rooms.map((r) => (
              <RoomCard key={r.info.room} state={r} voyage={voyage} onAction={onAction} />
            ))}
            <Aboard voyage={voyage} />
          </Tuck>
        )}
      </>
    ),
    stars: (
      <>
        {naming}
        <Milestone voyage={voyage} onAction={onAction} tokens={false} />
        <Logbook voyage={voyage} />
        <PrizeCard voyage={voyage} motion={prefs.motion} />
        <TreasureShelf voyage={voyage} />
        <Doubloons voyage={voyage} onAction={onAction} motion={prefs.motion} />
        <Pace voyage={voyage} onAction={onAction} />
        <Tuck id="charts" title="Every star, and your marks" tucks={tucks}>
          <StarChart voyage={voyage} />
          <Sigils voyage={voyage} />
          {sky}
          {voyage.chestOpen && <StarBook voyage={voyage} />}
        </Tuck>
      </>
    ),
    more: (
      <>
        <MorePages pages={behind} onTurn={turnTo} />
        <FindAnything voyage={voyage} onFind={find} />
      </>
    ),
    you: (
      <>
        <IntroCard voyage={voyage} onAction={onAction} />
        {/* Until Otto has been through them, only somebody who has changed a path has a use for the switches. */}
        {(has("swarm") || voyage.paths) && <PathsCard voyage={voyage} onAction={onAction} />}
        <Settings storage={storage} voyage={voyage} onAction={onAction} ship />
        {pageOpen(voyage, "friends") && (
          <section aria-labelledby="raven-my-code" className="raven-panel__card">
            <h3 id="raven-my-code">Your friend code</h3>
            <MyCode voyage={voyage} change={(change) => onAction({ type: "friends", change })} />
          </section>
        )}
        {has("edworthy") && <CalendarCard />}
        <BackupCard voyage={voyage} onRestore={restore} />
        {!behind.length && <FindAnything voyage={voyage} onFind={find} />}
        {onReset && (
          <Reset
            onReset={async () => {
              await onReset()
              setChats(startChats())
            }}
          />
        )}
      </>
    ),
  }

  const rest = (
    <>
      {naming}
      <Milestone voyage={voyage} onAction={onAction} />
      <PaceAsk voyage={voyage} onAction={onAction} motion={prefs.motion} />
      <Pace voyage={voyage} onAction={onAction} />
      {chapters.map((c) => (
        <ChapterCard key={c.chapter.course} state={c} voyage={voyage} onAction={onAction} />
      ))}
      {rooms.map((r) => (
        <RoomCard key={r.info.room} state={r} voyage={voyage} onAction={onAction} />
      ))}
      {voyage.chestOpen && <StarBook voyage={voyage} />}
      <StarChart voyage={voyage} />
      {friends}
      {sky}
      <Aboard voyage={voyage} />
      <LookAround voyage={voyage} onPick={scene.show} />
      <TalkToCrew onPick={scene.show} />
      <Screening reveal={watch} />
      <Settings storage={storage} voyage={voyage} onAction={onAction} />
      {onReset && <Reset onReset={onReset} />}
    </>
  )

  const menu = useMenuRoom()
  const { heard, hush, listening } = useDangerHeard(page)
  /** How many places have brought the helpline box up. While one has, it isn't at the bottom too. */
  const [helpUp, moveHelp] = useReducer((n: number, by: 1 | -1) => n + by, 0)
  const pageInfo = PAGES.find((p) => p.id === page) ?? MORE
  if (app && !voyage.care?.met) return <BobWelcome voyage={voyage} onAction={onAction} motion={prefs.motion} help={<RealHelp />} onRestore={restore} />

  return (
    <HelpMoved.Provider value={moveHelp}>
    <section className={`raven-panel raven-panel--${layout}`} aria-labelledby="raven-log-title" {...listening}>
      {app && (
        <nav ref={menu} className="raven-app__bar" aria-label="Pages">
          {bar.map((p) => (
            <button key={p.id} type="button" aria-current={p.id === page ? "page" : p.id === "more" && behind.some((b) => b.id === page) ? "true" : undefined} onClick={() => turnTo(p.id)}>
              <span aria-hidden="true">{p.icon}&#xFE0E;</span>
              {p.label}
            </button>
          ))}
        </nav>
      )}
      <header className="raven-panel__head">
        <h2 id="raven-log-title" ref={pageTitle} tabIndex={-1}>
          {app ? (pageInfo.title ?? pageInfo.label) : layout === "log" ? "Ship log" : ROOM_HEADINGS[here]}
        </h2>
        {(!app || (page === "today" && !resting && has("mike"))) && <DayGoal voyage={voyage} onAction={onAction} />}
      </header>

      <p role="status" aria-live="polite" className="raven-panel__said">
        {scene.current?.announce ?? ""}
      </p>

      {app && page === home && <RemindersNow voyage={voyage} onAction={onAction} />}
      {(!app || page === "today") &&
        (resting ? <CompanyFirst voyage={voyage} motion={prefs.motion} onWrite={() => turnTo("crew")} onBreathe={() => turnTo("care")} onList={() => setListFor(low)} friend={<ReadOne voyage={voyage} label="Read something a friend wrote" />} /> : (
          <>
            <WayBack voyage={voyage} onAction={onAction} />
            {nextTask}
          </>
        ))}
      {app && page === home && !resting && (
        <OttoCard
          voyage={voyage}
          onAction={onAction}
          motion={prefs.motion}
          onTalk={() => {
            scene.show({ kind: "talk", crew: "otto" })
            onAction({ type: "care", change: { do: "talk", crew: "otto" } })
          }}
          onGo={find}
        />
      )}
      {app && page === home && has("roger") && walk}
      {heard && <HeardDanger onClose={hush} help={<HelpBroughtUp />} toFriend={page === "friends"} />}
      {company && friendsShown(voyage) && <CompanyNow voyage={voyage} company={company} />}
      {scene.current && <CrewScene scene={scene.current.scene} voyage={voyage} onAction={onAction} motion={prefs.motion} onClose={scene.clear} reveal={scene.reveal} />}
      {cinema && <Cinema onClose={() => setCinema(false)} />}

      {app ? (
        <>
          {pages[page]}
          {!mine && page === home && has("roger") && (
            <Tuck id="ship" title="Around the ship" tucks={tucks}>
              <LookAround voyage={voyage} onPick={scene.show} />
            </Tuck>
          )}
        </>
      ) : layout === "aboard" ? (
        <>
          <p className="raven-panel__summary">
            {chartStars(voyage).length} {chartStars(voyage).length === 1 ? "star" : "stars"} on the chart
            {voyage.sky?.length ? ` · ${voyage.sky.length} ${voyage.sky.length === 1 ? "constellation" : "constellations"} in your sky` : ""} · slippers found: {slippers(voyage).found} of 2
            {courseOffered(voyage) ? " · Captain Otto is waiting for your choice" : ""}
            {voyage.lanterns?.length ? " · someone left a lantern in your cabin" : ""}
            {chapters.map((c) => (c.open ? ` · ${c.found.length} ${c.chapter.unit === "clue" ? "clue" : "bloom"}${c.found.length === 1 ? "" : "s"} found` : ""))}
          </p>
          {walk}
          {courseOffered(voyage) && <Milestone voyage={voyage} onAction={onAction} />}
          <PaceAsk voyage={voyage} onAction={onAction} motion={prefs.motion} />
          {naming}
          <div className="raven-panel__folds">
            {chapters.map((c) => (
              <Fold key={c.chapter.course} id={`chapter-${c.chapter.course}`} title={c.chapter.title} open={fold} onOpen={setFold}>
                <ChapterCard state={c} voyage={voyage} onAction={onAction} />
              </Fold>
            ))}
            {rooms.map((r) => (
              <Fold key={r.info.room} id={`room-${r.info.room}`} title={r.info.title} open={fold} onOpen={setFold}>
                <RoomCard state={r} voyage={voyage} onAction={onAction} />
              </Fold>
            ))}
            {voyage.chestOpen && (
              <Fold id="star-book" title="Star book" open={fold} onOpen={setFold}>
                <StarBook voyage={voyage} />
              </Fold>
            )}
            <Fold id="chart" title="Star chart" open={fold} onOpen={setFold}>
              {!courseOffered(voyage) && <Milestone voyage={voyage} onAction={onAction} />}
              <Pace voyage={voyage} onAction={onAction} />
              <StarChart voyage={voyage} />
            </Fold>
            {friends && (
              <Fold id="company" title="Company" open={fold} onOpen={setFold}>
                {friends}
              </Fold>
            )}
            {sky && (
              <Fold id="sky" title="Your sky" open={fold} onOpen={setFold}>
                {sky}
              </Fold>
            )}
            <Fold id="slippers" title="Slippers and clues" open={fold} onOpen={setFold}>
              <Aboard voyage={voyage} />
            </Fold>
            <Fold id="look" title="Look around" open={fold} onOpen={setFold}>
              <LookAround voyage={voyage} onPick={scene.show} />
            </Fold>
            <Fold id="crew" title="Talk to the crew" open={fold} onOpen={setFold}>
              <TalkToCrew onPick={scene.show} />
            </Fold>
            <Fold id="screening" title="Watch DWMW" open={fold} onOpen={setFold}>
              <Screening reveal={watch} />
            </Fold>
            <Fold id="settings" title="Settings" open={fold} onOpen={setFold}>
              <Settings storage={storage} voyage={voyage} onAction={onAction} />
            </Fold>
            {onReset && (
              <Fold id="reset" title="Reset" open={fold} onOpen={setFold}>
                <Reset onReset={onReset} />
              </Fold>
            )}
          </div>
        </>
      ) : (
        rest
      )}
      {/* On every page, folded shut, and nothing else ever points at it (bobdub, 26 December 2026). */}
      {app && <SickBay key={page} voyage={voyage} onAction={onAction} motion={prefs.motion} />}
      {!helpUp && <RealHelp />}
    </section>
    </HelpMoved.Provider>
  )
}

/**
 * The menu stays at the top while its page scrolls under it, so whatever scrolls
 * keeps that much room: a heading or button brought into view never lands behind it.
 */
function useMenuRoom() {
  const [menu, setMenu] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => {
    if (!menu) return
    const scroller = menu.closest<HTMLElement>("[data-raven-log]") ?? document.documentElement
    const measure = () => {
      scroller.style.scrollPaddingTop = `${Math.ceil(menu.getBoundingClientRect().height) + 8}px`
    }
    measure()
    const watching = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure)
    watching?.observe(menu)
    return () => {
      watching?.disconnect()
      scroller.style.scrollPaddingTop = ""
    }
  }, [menu])
  return setMenu
}

/** A finished chapter with its choice made. */
const chapterClosed = (c: ChapterState, v: Voyage) => !c.waiting && c.finale && !!v.laterCourse

interface ShownScene {
  scene: Scene
  announce: string
}

/**
 * The latest thing that happened aboard: a crew response to an action, a
 * welcome, or something the player looked at. Responses are computed by
 * comparing the voyage before and after, so actions from the cabin count too.
 */
function useCrewScene(voyage: Voyage, today: string, inspect: (Inspect & { nonce: number }) | null, standalone: boolean) {
  const [prefs] = usePrefs()
  const previous = useRef<Voyage | null>(null)
  // Bumped when the player looks at something or talks to the crew, so the
  // scene card (near the top of the log) is scrolled into view and focused.
  const [reveal, setReveal] = useState(0)
  const [current, setCurrent] = useState<ShownScene | null>(() => {
    // Captain Otto's card is the welcome, while he is still introducing everybody.
    if (standalone && introducing(voyage)) return null
    const s = welcomeScene(voyage, today, prefs) ?? openingScene(prefs)
    // In the self-care app the player has just walked past this picture on the way in.
    if (standalone) delete s.art
    return { scene: s, announce: "" }
  })

  useEffect(() => {
    const before = previous.current
    previous.current = voyage
    if (!before || before === voyage) return
    if (!voyage.completed.length && before.completed.length) {
      setCurrent({ scene: openingScene(prefs), announce: "Your voyage has been reset. A fresh cabin is waiting." })
      return
    }
    // He says it on his own card, and what he does isn't news as well.
    if (standalone && before.intro !== voyage.intro) return
    const s = responseFor(before, voyage, prefs, standalone)
    if (s && prefs.dialogue && !allKnown(voyage, s.lines)) s.lines = [...OTTO_DONES[voyage.completed.length % OTTO_DONES.length]]
    if (s) setCurrent({ scene: s, announce: s.result })
  }, [voyage]) // eslint-disable-line react-hooks/exhaustive-deps

  const show = (what: Inspect) => {
    if (isScreen(what) || isTavernScreen(what)) return
    setReveal((r) => r + 1)
    if (what.kind === "look") {
      const found = lookAt(what.target, voyage, prefs)
      const label = LOOK_TARGETS.find((t) => t.id === what.target)?.label ?? "Look around"
      setCurrent({ scene: { title: label, lines: allKnown(voyage, found.lines) ? found.lines : [], result: found.text, stars: [], reward: false, ...(found.art ? { art: found.art } : {}) }, announce: found.text })
    } else {
      const member = CREW_ROSTER.find((c) => c.id === what.crew)!
      // They were asked, so they answer however little they say by themselves.
      const asked = { ...prefs, dialogue: true }
      // Counted across visits, so the crew never says the same thing twice.
      let n = nextTalk(what.crew)
      // Stories with somebody they haven't met in them are passed over. After a few, a stranger may look in.
      for (let i = 0; i < 12 && !allKnown(voyage, talkLines(what.crew, voyage, n, asked).filter((l) => !member.name.startsWith(l.speaker))); i++) n = nextTalk(what.crew)
      const lines = talkLines(what.crew, voyage, n, asked)
      const art = talkArt(what.crew, n)
      const result = what.crew === "death" ? "Death came because you invited him. He’ll leave whenever you like." : `You spoke with ${member.name}.`
      setCurrent({ scene: { title: member.aboard ? `Talking with ${member.name}` : `Tea with ${member.name}`, lines, result, stars: [], reward: false, ...(art ? { art } : {}) }, announce: result })
    }
  }

  const nonce = inspect?.nonce
  useEffect(() => {
    if (inspect) show(inspect)
  }, [nonce]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Another voyage is about to take this one's place: close the scene and don't react to the change. */
  const settle = () => {
    previous.current = null
    setCurrent(null)
  }

  return { current, show, reveal, clear: () => setCurrent(null), settle }
}

/** A scene's illustration: its silent clip when motion is allowed, else the still. A still that can't load is left out. */
function SceneArtMedia({ art, motion }: { art: SceneArt; motion: boolean }) {
  const reduced = usePrefersReducedMotion()
  const [failed, setFailed] = useState(false)
  const [missing, setMissing] = useState(false)
  if (missing) return null
  if (art.video && motion && !reduced && !failed) {
    return (
      <video
        className="raven-panel__art"
        src={art.video}
        poster={art.src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        role="img"
        aria-label={art.alt}
        onError={() => setFailed(true)}
      />
    )
  }
  return <img className="raven-panel__art" src={art.src} alt={art.alt} decoding="async" onError={() => setMissing(true)} />
}

function CrewScene({ scene, voyage, onAction, motion, onClose, reveal = 0 }: { scene: Scene; motion: boolean; onClose: () => void; reveal?: number } & RavenPanelProps) {
  // The star can still be changed while its scene is up, so its colour is read from the goal.
  const goal = scene.stars.length ? voyage.goals.find((g) => g.id === scene.goal) : undefined
  const landed = scene.stars.map((c) => (goal && c !== "cluster" ? (goal.star ?? "green") : c))
  const card = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  // The look-around buttons sit at the bottom of the log, the scene near the
  // top: without this, a click changes a card the player cannot see.
  useEffect(() => {
    if (!reveal) return
    card.current?.scrollIntoView?.({ block: "nearest", behavior: motion ? "smooth" : "auto" })
    heading.current?.focus({ preventScroll: true })
  }, [reveal]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section ref={card} aria-labelledby="raven-scene" className={`raven-panel__card raven-panel__card--scene${scene.reward ? " raven-panel__card--reward" : ""}`}>
      <div className="raven-panel__row raven-panel__row--split">
        <h3 id="raven-scene" ref={heading} tabIndex={-1}>
          {scene.title}
        </h3>
        <button type="button" onClick={onClose} aria-label="Close this scene">
          Close
        </button>
      </div>
      {scene.art && <SceneArtMedia key={scene.art.src} art={scene.art} motion={motion} />}
      {landed.length > 0 && (
        <p className="raven-panel__landed">
          {landed.map((c, i) => (
            <StarMark key={i} look={c} />
          ))}{" "}
          {landed.map(starName).join(" and ")} on your chart
        </p>
      )}
      {goal && (
        <>
          <p className="raven-panel__giver">Which star is this one? You choose, for your own reasons.</p>
          <StarChoice goal={goal} onAction={onAction} />
        </>
      )}
      {scene.lines.length > 0 && (
        <ul className="raven-panel__lines" aria-label="What the crew says">
          {scene.lines.map((l, i) => (
            <Speaker key={`${i}-${l.text}`} line={l} motion={motion} />
          ))}
        </ul>
      )}
      <p className="raven-panel__result">{scene.result}</p>
      {scene.overheard && (
        <>
          <h4>Meanwhile, in the next room</h4>
          <ul className="raven-panel__lines" aria-label="What you overhear">
            {scene.overheard.map((l) => (
              <Speaker key={l.text} line={l} motion={motion} />
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

/** The quest giver's portrait, name and what they say about the next task. */
function CrewAsk({ voyage, goal, motion }: { voyage: Voyage; goal: GoalId; motion: boolean }) {
  const [prefs] = usePrefs()
  const usual = askLines(goal, DEFAULT_PREFS)
  // Captain Otto asks until whoever usually does has been introduced.
  const known = allKnown(voyage, [...usual, { speaker: giverFor(goal), text: "" }])
  const giver = known ? giverFor(goal) : "Captain Otto"
  const lines = !speaksAt(prefs, "chatty") ? [] : known ? usual : (OTTO_ASKS[goal] ?? [])
  return (
    <div className="raven-panel__crew">
      <CrewPortrait who={giver} clipKey={goal} motion={motion} />
      <div>
        <p className="raven-panel__giver">From {giver}</p>
        {lines.map((l) => (
          <p key={l.text} className="raven-panel__say">
            <strong>{l.speaker}</strong> · {l.text}
          </p>
        ))}
      </div>
    </div>
  )
}

/** The player-facing word is "goal" (bobdub's choice); voyage.ts stores it as `mainGoal`. */
function DayGoal({ voyage, onAction }: RavenPanelProps) {
  const [editing, setEditing] = useState(false)
  const id = useId()
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const text = new FormData(e.currentTarget).get("goal")
    onAction({ type: "setMainGoal", text: String(text ?? "") })
    setEditing(false)
  }
  if (!editing) {
    return (
      <p className="raven-panel__row">
        <span>
          Goal: <strong>{voyage.mainGoal}</strong>
        </span>
        <button type="button" onClick={() => setEditing(true)}>
          Change goal
        </button>
      </p>
    )
  }
  return (
    <form onSubmit={submit} className="raven-panel__row">
      <label htmlFor={id}>Goal</label>
      <input id={id} name="goal" defaultValue={voyage.mainGoal} maxLength={80} autoFocus />
      <button type="submit">Save goal</button>
      <button type="button" onClick={() => setEditing(false)}>
        Cancel
      </button>
    </form>
  )
}

function Milestone({ voyage, onAction, tokens = true }: { tokens?: boolean } & RavenPanelProps) {
  const rewards = practiceRewards(voyage)
  const { remainder, goals } = progress(voyage)
  const target = silverTarget(voyage)
  if (!rewards.length) {
    return (
      <section aria-labelledby="raven-progress" className="raven-panel__card">
        <h3 id="raven-progress">Towards your first star cluster</h3>
        <p>
          {remainder} of {target} goals logged. Every goal counts once, whichever day you log it.
        </p>
        <Meter value={remainder} max={target} label={`${remainder} of ${target} goals towards the next star cluster`} />
        {goals === 0 && <p className="raven-panel__giver">Every goal earns a star, and you choose which. Small steps can earn their own too. Nothing is lost by stopping.</p>}
        {remainder > 0 && target - remainder === 1 && <p className="raven-panel__giver">One more goal brings it.</p>}
      </section>
    )
  }
  return (
    <section aria-labelledby="raven-milestone" className="raven-panel__card raven-panel__card--milestone">
      <h3 id="raven-milestone">{tokens ? "Star clusters and practice rewards" : "Star clusters"}</h3>
      {tokens ? (
        <>
          <ul className="raven-panel__rewards">
            {rewards.map((r) => (
              <li key={r.source}>{r.label}</li>
            ))}
          </ul>
          <p className="raven-panel__giver">Simulated for this playtest. Not connected to any wallet, token or balance.</p>
        </>
      ) : (
        <p>
          {rewards.length} {rewards.length === 1 ? "star cluster" : "star clusters"} so far. Seven, from seven different days, make a constellation.
        </p>
      )}
      <p>{clusterInToday(voyage) ? "Today’s star cluster is in, and there’s one a day. Everything else you do today still earns its star." : `Next star cluster: ${remainder} of ${target} goals.`}</p>
      {voyage.course ? (
        <p>
          <strong>Course set: {COURSES[voyage.course].label.toLowerCase()}.</strong> {COURSES[voyage.course].result} {COURSE_EPILOGUE}
        </p>
      ) : (
        <>
          <div className="raven-panel__crew">
            <CrewPortrait who="Captain Otto" clipKey="course" />
            <p>Captain Otto offers a choice. Neither costs a thing.</p>
          </div>
          <div className="raven-panel__row">
            {(["tavern", "flower"] as const).map((c) => (
              <button key={c} type="button" className="raven-panel__choice" onClick={() => onAction({ type: "chooseCourse", course: c })}>
                {COURSES[c].label} <span className="raven-panel__giver">{COURSES[c].detail}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  )
}

/** The crew's pace: what earns a star now and what they suggest today. Hidden at the starting pace until a goal is logged. */
function Pace({ voyage, onAction }: RavenPanelProps) {
  const p = paceSuggestion(voyage)
  const gentle = gentleOn(voyage)
  if (p.rules.tier === 1 && !gentle && !voyage.completed.length) return null
  const goal = (id: GoalId) => voyage.goals.find((g) => g.id === id)
  return (
    <section aria-labelledby="raven-pace" className="raven-panel__card">
      <h3 id="raven-pace">The crew’s pace: {p.rules.name}</h3>
      <p>{p.rules.summary}</p>
      {gentle ? (
        <p className="raven-panel__giver">
          You’ve asked the crew to keep it gentle, so this pace stays for as long as you like. You can change it in Settings.
        </p>
      ) : (
        <p className="raven-panel__giver">
          {p.eased ? "The crew have eased the pace for now. " : ""}Stars already earned never change. {paceNote(voyage)}
        </p>
      )}
      {p.target !== null && (
        <p>
          Crew’s suggestion for today: {p.target} jobs{p.rules.stretches ? `, with ${p.rules.stretches === 1 ? "one stretch" : `${p.rules.stretches} stretches`}` : ""}. {p.doneToday} logged so far.
        </p>
      )}
      {p.stretch.length > 0 && (
        <ul className="raven-panel__rewards">
          {p.stretch.map((id) => {
            const g = goal(id)
            if (!g) return null
            return (
              <li key={id}>
                You’ve logged “{labelFor(g)}” most days this week.{" "}
                <button type="button" onClick={() => onAction({ type: "replace", id, route: "stretch" })}>
                  Try the stretch
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {p.addOne && <p>Your list is shorter than the crew’s suggestion. Add a job of your own or take one from the crew.</p>}
    </section>
  )
}

/** The self-care app's treasures, newest first. */
const NEWEST = 5

const TreasureList = ({ found, label }: { found: readonly Treasure[]; label: string }) => (
  <ul className="raven-treasures" aria-label={label}>
    {found.map((x) => (
      <li key={x.id}>
        <span className="raven-treasures__icon" aria-hidden="true">
          {x.icon}
        </span>
        <span>
          <strong>{x.name}</strong>
          <span className="raven-panel__giver"> {x.about}</span>
        </span>
      </li>
    ))}
  </ul>
)

function TreasureShelf({ voyage }: { voyage: Voyage }) {
  const found = [...treasures(voyage)].reverse()
  return (
    <section aria-labelledby="raven-treasures" className="raven-panel__card">
      <h3 id="raven-treasures">Your treasure shelf</h3>
      {found.length === 0 ? (
        <p>An empty shelf, dusted by nobody. The crew turn something up now and then, on a day you’ve looked after yourself. It doesn’t matter how much you did.</p>
      ) : (
        <>
          <TreasureList found={found.slice(0, NEWEST)} label="Newest treasures" />
          {found.length > NEWEST && (
            <details className="raven-panel__more">
              <summary>Everything before that ({found.length - NEWEST})</summary>
              <TreasureList found={found.slice(NEWEST)} label="Earlier treasures" />
            </details>
          )}
        </>
      )}
      {found.length >= SHELF_PLACES && <p className="raven-panel__giver">The cabin shelf shows the newest {SHELF_PLACES}. There’s always another one out there.</p>}
    </section>
  )
}

function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div className="raven-meter" role="img" aria-label={label}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < value ? "raven-meter__on" : undefined} />
      ))}
    </div>
  )
}

function StarChart({ voyage }: { voyage: Voyage }) {
  const [prefs, setPrefs] = usePrefs()
  const stars = chartStars(voyage)
  return (
    <section aria-labelledby="raven-chart" className="raven-panel__card">
      <h3 id="raven-chart">Cabin door star chart</h3>
      <p>{starTotals(stars)}</p>
      {!!voyage.sky?.length && <p className="raven-panel__giver">A fresh chart. Your earlier stars are in your sky, and every one is still yours.</p>}
      {stars.length > 0 && (
        <button type="button" aria-pressed={!!prefs.quiet} onClick={() => setPrefs({ quiet: !prefs.quiet })}>
          Quieter chart {prefs.quiet ? "on" : "off"}
        </button>
      )}
      {stars.length > 0 && !prefs.quiet && (
        <ul className="raven-panel__stars" aria-label="Stars on the chart">
          {stars.map((s) => (
            <li key={s.source} title={starTitle(s, voyage)}>
              <StarMark look={lookOf(s)} rank={s.rank} edition={s.colour === "green" && s.occurrence ? editionFor(s.occurrence.slice(11)) : null} />
              <span className="raven-visually-hidden">
                {starName(lookOf(s))}, {starTitle(s, voyage)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

/** What a star was for and when, so a star tapped a year later finds its day. */
function starTitle(s: Star, v: Voyage): string {
  if (!s.occurrence) return `number ${s.source.split(":")[1]}`
  const [day, goalId] = [s.occurrence.slice(0, 10), s.occurrence.slice(11)]
  const goal = v.goals.find((g) => g.id === goalId)
  const step = s.source.length > s.occurrence.length ? ` (${s.source.slice(s.occurrence.length + 1)})` : ""
  const rank = s.rank
  return `${goalId === COMPANY_GOAL ? COMPANY_LABEL : goal ? labelFor(goal) : goalLabel(v, goalId)}${step}, ${day}${rank ? `, ${rankLabel(rank).toLowerCase()}` : ""}`
}

function Aboard({ voyage }: { voyage: Voyage }) {
  const [prefs] = usePrefs()
  const cues = sceneCues(voyage, prefs)
  const story = slippers(voyage)
  return (
    <section aria-labelledby="raven-aboard" className="raven-panel__card">
      <h3 id="raven-aboard">Aboard The Raven</h3>
      <p>
        <strong>Dude, Where’s My Other Slipper?</strong> Slippers found: {story.found} of 2.
        {story.found === 2 ? " The wallet is still missing." : ""}
      </p>
      <ul className="raven-panel__clues">
        {cues.length === 0 ? <li>Bob the Green Cat is asleep on the only clean towel. The bunk is very comfortable.</li> : cues.map((c) => <li key={c.id}>{c.text}</li>)}
      </ul>
    </section>
  )
}

/**
 * Voyage 2: the chapter the course opened. Before its morning it waits (with
 * "Set off now"); once open, the crew's quests can be added to the list one by
 * one, and the clues or blooms they turned up are kept here for good.
 */
function ChapterCard({ state, voyage, onAction, harder = false, motion = false }: { state: ChapterState; /** The self-care app: once finished, a harder version takes its place. */ harder?: boolean; motion?: boolean } & RavenPanelProps) {
  const { chapter, found, finale, offers } = state
  const id = `raven-chapter-${chapter.course}`
  const other = chapter.course === "tavern" ? "flower" : "tavern"
  if (state.waiting) {
    return (
      <section aria-labelledby={id} className="raven-panel__card raven-panel__card--chapter">
        <h3 id={id}>{chapter.title}</h3>
        <p>{chapter.intro}</p>
        <p>The Raven sets off in the morning. Nothing is lost by waiting, and nothing is owed by going early.</p>
        <button type="button" className="raven-panel__choice" onClick={() => onAction({ type: "setOff" })}>
          Set off now <span className="raven-panel__giver">to {chapter.place}</span>
        </button>
      </section>
    )
  }
  const n = found.length
  const left = offers.filter((o) => !o.accepted)
  const clues = n > 0 && (
    <ul className="raven-panel__clues" aria-label={chapter.unit === "clue" ? "Clues found" : "Blooms in the porthole"}>
      {found.map((q) => (
        <li key={q.id}>{q.clue}</li>
      ))}
    </ul>
  )
  const kept = (
    <p>
      <strong>{chapter.unit === "clue" ? "The floorboard is up." : "The porthole is a garden."}</strong> You keep: {chapter.keepsake}
    </p>
  )
  const replaced = harder && finale
  return (
    <section aria-labelledby={id} className="raven-panel__card raven-panel__card--chapter">
      <h3 id={id}>{chapter.title}</h3>
      {replaced ? (
        <>
          <SailingPanel id={chapter.course} voyage={voyage} onAction={onAction} motion={motion} />
          <details className="raven-panel__more">
            <summary>The first time</summary>
            {kept}
            {clues}
          </details>
        </>
      ) : (
        <p>{chapter.intro}</p>
      )}
      {replaced ? null : finale ? (
        kept
      ) : (
        <>
          <p>{n ? progressText(chapter, n) : `No ${chapter.unit}s yet. Any ${CLUES_TO_FINALE} of the crew’s jobs will do, on any days you like.`}</p>
          <Meter value={n} max={CLUES_TO_FINALE} label={`${n} of ${CLUES_TO_FINALE} ${chapter.unit}s ${chapter.goal}`} />
        </>
      )}
      {!replaced && clues}
      {left.length > 0 && <QuestOffers offers={left} unit={chapter.unit} voyage={voyage} onAction={onAction} />}
      {finale && !voyage.laterCourse && voyage.course === chapter.course && (
        <button type="button" className="raven-panel__choice" onClick={() => onAction({ type: "chooseLaterCourse", course: other })}>
          {chapter.other.label} <span className="raven-panel__giver">{CHAPTERS[other].title}</span>
        </button>
      )}
      {finale && voyage.laterCourse && chapterStates(voyage).every((c) => c.finale) && (
        <p className="raven-panel__giver">
          Both chapters are done. {voyage.lastPage ? LAST_PAGE.done : voyage.chestOpen ? LAST_PAGE.ready : "Botty’s chest, marked SAFE, is waiting in the control room."}{voyage.lastPage ? "" : " The wallet is still missing."}
        </p>
      )}
    </section>
  )
}

/**
 * Voyage 2: the control room or the galley. Their jobs, what each has changed
 * in the room, and in the control room, Botty's chest and the brass key.
 */
function RoomCard({ state, voyage, onAction }: { state: ShipRoomState } & RavenPanelProps) {
  const { info, found, offers } = state
  const id = `raven-room-${info.room}`
  const left = offers.filter((o) => !o.accepted)
  return (
    <section aria-labelledby={id} className="raven-panel__card raven-panel__card--chapter">
      <h3 id={id}>{info.title}</h3>
      <p>{info.intro}</p>
      {info.room === "bridge" && (
        <div className="raven-panel__chest">
          {voyage.chestOpen ? (
            <>
              <p>
                <strong>Botty’s chest is open.</strong> The star book is inside, with every star you’ve earned.{voyage.lastPage ? "" : " Botty’s second note says the wallet has moved somewhere safer."}
              </p>
              <p>{voyage.lastPage ? LAST_PAGE.done : canTurnLastPage(voyage) ? LAST_PAGE.ready : LAST_PAGE.stuck}</p>
              {canTurnLastPage(voyage) && (
                <button type="button" className="raven-panel__choice" onClick={() => onAction({ type: "turnLastPage" })}>
                  Turn the last page <span className="raven-panel__giver">with Dan’s pressed petal</span>
                </button>
              )}
            </>
          ) : hasBrassKey(voyage) ? (
            <>
              <p>The brass key from under the tavern floorboard looks exactly the right size for the chest marked SAFE.</p>
              <button type="button" className="raven-panel__choice" onClick={() => onAction({ type: "openChest" })}>
                Open the chest with the brass key <span className="raven-panel__giver">Botty’s chest, marked SAFE</span>
              </button>
            </>
          ) : (
            <p>The chest marked SAFE is locked. Its keyhole is small and brass-shaped. {keyHint(voyage)}</p>
          )}
        </div>
      )}
      {found.length > 0 && (
        <ul className="raven-panel__clues" aria-label={info.room === "bridge" ? "Lamps lit on the console" : "On the galley shelf"}>
          {found.map((q) => (
            <li key={q.id}>{q.clue}</li>
          ))}
        </ul>
      )}
      {left.length > 0 && <QuestOffers offers={left} unit={info.unit} voyage={voyage} onAction={onAction} />}
      {!left.length && !found.length && <p className="raven-panel__giver">Every job here is on your list.</p>}
    </section>
  )
}

/** The star book from Botty's chest: every star on its chart, searchable. */
function StarBook({ voyage }: { voyage: Voyage }) {
  const [query, setQuery] = useState("")
  const inputId = useId()
  const pages = starBook(voyage)
  const shown = searchStarBook(pages, query)
  const searching = !!query.trim()
  const total = shown.reduce((n, p) => n + p.entries.length, 0)
  return (
    <section aria-labelledby="raven-star-book" className="raven-panel__card raven-panel__card--book">
      <h3 id="raven-star-book">The star book</h3>
      <p className="raven-panel__giver">
        From Botty’s chest. Every star you’ve earned, on its own chart. Private to you; pages never run out and nothing in here can be lost.
      </p>
      <div className="raven-panel__row">
        <label htmlFor={inputId}>Search the star book</label>
        <input id={inputId} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="A job, a date, a crew member or a colour" autoComplete="off" />
      </div>
      <p role="status" aria-live="polite">
        {searching ? `${starCount(total)} found.` : `${starCount(total)} on ${pages.length} ${pages.length === 1 ? "chart" : "charts"}.`}
      </p>
      {shown.map((p) => (
        <section key={p.chart.id} className="raven-book__page" aria-label={`${p.chart.title}: ${starCount(p.entries.length).toLowerCase()}`}>
          <h4>
            {p.chart.title} <span className="raven-panel__giver">· {p.chart.about} · {starCount(p.entries.length).toLowerCase()}</span>
          </h4>
          {searching ? <BookEntries entries={p.entries} /> : <Sheets page={p} />}
        </section>
      ))}
      {!pages.length && <p>The book is empty for now. The first star goes in as soon as it lands.</p>}
      {pages.length > 0 && !shown.length && <p>Nothing in the book matches that. Try a job, a date like 2026-12, a crew member or a colour.</p>}
    </section>
  )
}

const SHEETS_AT_ONCE = 10

/** The sheet being filled, then finished ones a few at a time, because two busy years make hundreds. */
function Sheets({ page }: { page: StarPage }) {
  const [shown, setShown] = useState(SHEETS_AT_ONCE)
  const [now, ...finished] = sheets(page)
  return (
    <>
      <BookEntries entries={now.entries} />
      {finished.slice(0, shown).map((sheet) => (
        <FinishedSheet key={sheet.number} sheet={sheet} />
      ))}
      {finished.length > shown && (
        <button type="button" onClick={() => setShown(shown + SHEETS_AT_ONCE)}>
          Older sheets ({finished.length - shown})
        </button>
      )}
    </>
  )
}

function FinishedSheet({ sheet }: { sheet: Sheet }) {
  const [open, setOpen] = useState(false)
  return (
    <details className="raven-panel__more" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        Finished sheet {sheet.number}
        {sheet.entries[0].day ? `, ${sheet.entries.at(-1)!.day} to ${sheet.entries[0].day}` : ""}
      </summary>
      {open && <BookEntries entries={sheet.entries} />}
    </details>
  )
}

const ENTRIES_AT_ONCE = 60

function BookEntries({ entries }: { entries: StarEntry[] }) {
  const [shown, setShown] = useState(ENTRIES_AT_ONCE)
  return (
    <>
    <ul className="raven-book__entries">
      {entries.slice(0, shown).map((e) => (
        <li key={e.source}>
          <StarMark look={e.look} rank={e.rank} edition={e.edition} />{" "}
          <span className="raven-visually-hidden">{starName(e.look)}: </span>
          {e.label}
          {e.step ? ` (${e.step})` : ""}
          <span className="raven-panel__giver">
            {e.day ? ` · ${e.day}` : ""}
            {e.giver ? ` · ${e.giver}` : ""}
            {e.edition ? ` · ${e.edition.name}` : ""}
            {e.rank ? ` · ${rankLabel(e.rank)}` : ""}
          </span>
        </li>
      ))}
    </ul>
    {entries.length > shown && (
      <button type="button" onClick={() => setShown(shown + ENTRIES_AT_ONCE)}>
        Show more ({entries.length - shown})
      </button>
    )}
    </>
  )
}

function LookAround({ voyage, onPick, onWatch }: { voyage: Voyage; onPick: (what: Inspect) => void; onWatch?: () => void }) {
  return (
    <section aria-labelledby="raven-look" className="raven-panel__card">
      <h3 id="raven-look">Look around</h3>
      <p className="raven-panel__giver">Optional. Nothing here is needed for a star.</p>
      <div className="raven-panel__row" role="group" aria-label="Look around the cabin">
        {lookTargets(voyage).map((t) => (
          <button key={t.id} type="button" onClick={() => onPick({ kind: "look", target: t.id })}>
            {t.label}
          </button>
        ))}
        {onWatch && (
          <button type="button" onClick={onWatch}>
            Open the creator shelves
          </button>
        )}
      </div>
      <p className="raven-panel__giver">{voyage.course ? COURSE_EPILOGUE : "The wallet is still missing. It usually is."}</p>
    </section>
  )
}

/** Which of each person's pictures introduces them best. The rest turn up as you talk. */
const FACE: Partial<Record<CrewId, number>> = { mike: 4, bob: 1 }

/** The self-care app's crew, each in their own picture, with your friendships. */
function MeetCrew({ onPick, voyage }: { onPick: (what: Inspect) => void; voyage: Voyage }) {
  return (
    <section aria-labelledby="raven-talk" className="raven-panel__card">
      <h3 id="raven-talk">Meet the crew</h3>
      <img className="raven-panel__art" src={SCENE_ART.milestone.src} alt={SCENE_ART.milestone.alt} decoding="async" />
      <p className="raven-panel__giver">Talk to anyone, as often as you like. Nothing here is needed for a star.</p>
      <ul className="raven-crew" aria-label="Crew">
        {CREW_ROSTER.filter((c) => knows(voyage, c.id)).map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => onPick({ kind: "talk", crew: c.id })}>
              <CrewPicture crew={c.id} />
              <strong>{c.aboard ? `Talk to ${c.name}` : `Invite ${c.name} for tea`}</strong>
            </button>
            <p className="raven-panel__giver">
              {friendLabel(voyage, c.id) && <strong className="raven-care__friend">{friendLabel(voyage, c.id)}. </strong>}
              {c.role}
            </p>
            <FriendNote voyage={voyage} crew={c.id} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** One crew member's whole picture. The button beside it names them, so it needs no text of its own. */
function CrewPicture({ crew }: { crew: CrewId }) {
  const clip = PORTRAITS.find((p) => p.id === crew)?.clips[FACE[crew] ?? 0]
  return clip ? <img src={clip.still} alt="" loading="lazy" decoding="async" style={{ objectPosition: clip.focus }} /> : null
}

function TalkToCrew({ onPick }: { onPick: (what: Inspect) => void }) {
  return (
    <section aria-labelledby="raven-talk" className="raven-panel__card">
      <h3 id="raven-talk">Talk to the crew</h3>
      <p className="raven-panel__giver">Optional. Nothing here is needed for a star.</p>
      <ul className="raven-panel__roster" aria-label="Crew">
        {CREW_ROSTER.map((c) => (
          <li key={c.id}>
            <CrewPortrait who={c.name} size={2.5} />
            <div>
              <button type="button" onClick={() => onPick({ kind: "talk", crew: c.id })}>
                {c.aboard ? `Talk to ${c.name}` : `Invite ${c.name} for tea`}
              </button>
              <p className="raven-panel__giver">{c.role}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function EpisodesPlayer({ className }: { className: string }) {
  return (
    <iframe
      className={className}
      src={episodesPlayerUrl(DWMW_CHANNEL)}
      title={`${DWMW_CHANNEL.name} episodes on YouTube`}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  )
}

/**
 * The tavern's screen, filling the window. A modal dialog, so it covers the 3D
 * view and the ship log in any host. Escape or the button closes it and stops
 * the episode. Keys stay in here, so Escape does not also leave the ship.
 */
function Cinema({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [on, setOn] = useState(0)
  const { shelf, programme } = PROGRAMMES[on]
  useEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
  }, [])
  return (
    <dialog
      ref={dialog}
      className="raven-cinema"
      aria-label={`${programme.title} on the tavern screen`}
      onClose={onClose}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <div className="raven-cinema__bar">
        <label>
          What’s on{" "}
          <select value={on} onChange={(e) => setOn(Number(e.target.value))}>
            {PROGRAMMES.map((p, i) => (
              <option key={p.programme.id} value={i}>
                {p.shelf.name}: {p.programme.title}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => dialog.current?.close()}>
          Back to the tavern
        </button>
      </div>
      <iframe
        key={programme.id}
        className="raven-cinema__player"
        src={programmeUrl(programme, 0, true)}
        title={`${programme.title} episodes on YouTube`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <p>By {uploader(shelf, programme).name}. Plays from YouTube, so it sees that you’re watching. It never sees your goals or stars. Watching earns no stars.</p>
    </dialog>
  )
}

/**
 * The screening wall: DWMW episodes in YouTube's own player, and the channel.
 * Nothing is requested from YouTube until the player presses the button, and
 * closing the wall (or its fold) stops the episode.
 */
function Screening({ reveal = 0 }: { reveal?: number }) {
  const [prefs] = usePrefs()
  const [playing, setPlaying] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!reveal) return
    heading.current?.scrollIntoView?.({ block: "start", behavior: prefs.motion ? "smooth" : "auto" })
    heading.current?.focus({ preventScroll: true })
  }, [reveal]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section aria-labelledby="raven-screening" className="raven-panel__card">
      <h3 id="raven-screening" ref={heading} tabIndex={-1}>
        The screening wall
      </h3>
      {playing ? (
        <>
          <EpisodesPlayer className="raven-panel__player" />
          <p className="raven-panel__giver">All {DWMW_CHANNEL.episodes.length} episodes, oldest first. The list button in the player jumps to any of them. If nothing plays, you may be offline.</p>
        </>
      ) : (
        <>
          <p>Episodes from {DWMW_CHANNEL.name}, the show this ship sailed out of.</p>
          {speaksAt(prefs, "chatty") && (
            <ul className="raven-panel__lines" aria-label="What the crew says about the show">
              {SCREENING_LINES.map((l) => (
                <Speaker key={l.text} line={l} motion={prefs.motion} />
              ))}
            </ul>
          )}
        </>
      )}
      <div className="raven-panel__row">
        <button type="button" onClick={() => setPlaying(!playing)}>
          {playing ? "Close the screen" : "Watch episodes here"}
        </button>
        <a className="raven-panel__link" href={DWMW_CHANNEL.url} target="_blank" rel="noopener noreferrer">
          Open the channel on YouTube
        </a>
      </div>
      <p className="raven-panel__giver">
        Just for fun: watching earns no stars. Episodes play from YouTube, so it sees that you’re watching. It never sees your goals or stars.
      </p>
    </section>
  )
}

/**
 * One part of the cabin's extras (star chart, crew, settings, reset) that the
 * player opens on its own. Opening one closes the others, so only one thing
 * is ever unfolded at a time.
 */
function Fold({ id, title, open, onOpen, children }: { id: string; title: string; open: string | null; onOpen: (id: string | null) => void; children: ReactNode }) {
  return (
    <details
      className="raven-panel__more"
      open={open === id}
      onToggle={(e) => {
        const now = e.currentTarget.open
        if (now && open !== id) onOpen(id)
        else if (!now && open === id) onOpen(null)
      }}
    >
      <summary>{title}</summary>
      {open === id && children}
    </details>
  )
}

function Settings({ storage, voyage, onAction, ship = false }: { storage?: "private" | "demo"; ship?: boolean } & RavenPanelProps) {
  const [prefs, setPrefs] = usePrefs()
  const gentle = gentleOn(voyage)
  const level = talkativeOf(prefs)
  return (
    <section aria-labelledby="raven-settings" className="raven-panel__card">
      <h3 id="raven-settings">Settings</h3>
      <div className="raven-panel__row" role="group" aria-label="Presentation">
        <button type="button" aria-pressed={prefs.motion} onClick={() => setPrefs({ motion: !prefs.motion })}>
          Motion {prefs.motion ? "on" : "off"}
        </button>
        {ship && (
          <button type="button" aria-pressed={prefs.ship !== false} onClick={() => setPrefs({ ship: prefs.ship === false })}>
            3D ship {prefs.ship !== false ? "on" : "off"}
          </button>
        )}
      </div>
      <RavenSkinPicker />
      <h4 id="raven-talkative">How much the crew talk</h4>
      <div className="raven-panel__row" role="group" aria-labelledby="raven-talkative" aria-describedby="raven-talkative-about">
        {TALKATIVE.map((t) => (
          <button key={t.id} type="button" aria-pressed={t.id === level} onClick={() => setPrefs(talkativePrefs(t.id))}>
            {t.label}
          </button>
        ))}
      </div>
      <p id="raven-talkative-about" className="raven-panel__giver" aria-live="polite">
        {TALKATIVE.find((t) => t.id === level)!.about} Chats, stories and anything important always come in full.
      </p>
      {(!ship || pathOn(voyage, "voyage")) && (
        <>
          <h4>The crew’s pace</h4>
          <div className="raven-panel__row">
            <button type="button" aria-pressed={gentle} onClick={() => onAction({ type: "keepGentle", on: !gentle })}>
              Keep it gentle {gentle ? "on" : "off"}
            </button>
          </div>
          <p className="raven-panel__giver">
            {gentle
              ? "The crew never ask for more, and every job and small step earns its star. If you turn this off, the change starts tomorrow."
              : "Holds the crew at their easiest pace: they never ask for more, and every job and small step earns its star. It starts today."}
          </p>
        </>
      )}
      {storage && (
        <p className="raven-panel__giver">
          {storage === "private"
            ? "Saved privately on this device only, encrypted. Your goals are never sent to anyone."
            : "Demo storage: this voyage is not saved and resets when you close the page. Use fictional goals."}
        </p>
      )}
    </section>
  )
}

/**
 * The helpline box, at the bottom of every page. It is the only place in the
 * app that mentions help from outside (bobdub, 26 December 2026), and
 * selfContained.test.ts checks that. It never opens or moves because of
 * anything in the player's log. When words sound like danger as they're typed,
 * or in a friend's note, HelpBroughtUp shows it there and open instead, with
 * the urgent help alone.
 */
export function RealHelp({ open = false }: { open?: boolean }) {
  return (
    <details className="raven-panel__more raven-panel__help" open={open || undefined}>
      <summary>
        Find a local helpline
        {!open && <span className="raven-help__also">and help with money, parenting, cars, learning and more</span>}
      </summary>
      <p>The crew are good company, but they’re made up. If things are too much, someone real can help.</p>
      <ul>
        <li>If you or someone else is in danger right now, call your local emergency number.</li>
        <li>
          <a href={HELPLINES} target="_blank" rel="noopener noreferrer">
            Find a Helpline
          </a>{" "}
          lists free helplines by country, to call, text or chat.
        </li>
        <li>A doctor or someone you trust is a good place to start too.</li>
      </ul>
      {!open && <EverydayHelp />}
      <p className="raven-panel__giver">{open ? "The link opens a separate website." : "Links open separate websites."} Nothing from your voyage goes with {open ? "it" : "them"}.</p>
    </details>
  )
}

/** Money, parenting, cars, learning and the rest. Under the urgent help, and never beside words that sound like danger. */
function EverydayHelp() {
  const id = useId()
  const [place, setPlace] = useState<HelpPlace>(guessPlace)
  return (
    <section className="raven-help" aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}>Everyday help</h3>
      <label htmlFor={`${id}-place`}>Where are you?</label>
      <select id={`${id}-place`} value={place} onChange={(e) => setPlace(e.target.value as HelpPlace)}>
        {HELP_PLACES.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>
      {place !== "other" && <HelpTopics topics={LOCAL_HELP[place]} />}
      <h4>Anywhere in the world</h4>
      <HelpTopics topics={HELP_ANYWHERE} />
    </section>
  )
}

function HelpTopics({ topics }: { topics: readonly HelpTopic[] }) {
  return (
    <ul className="raven-help__topics">
      {topics.map((t) => (
        <li key={t.topic}>
          <strong>{t.topic}</strong>
          {t.links.map((l) => (
            <p key={l.href}>
              <a href={l.href} target="_blank" rel="noopener noreferrer">
                {l.name}
              </a>
              <span>{l.about}</span>
            </p>
          ))}
        </li>
      ))}
    </ul>
  )
}

const HelpMoved = createContext<(by: 1 | -1) => void>(() => {})

/** The same box, brought up from the bottom of the page for as long as this is on screen. */
function HelpBroughtUp() {
  const move = useContext(HelpMoved)
  useLayoutEffect(() => {
    move(1)
    return () => move(-1)
  }, [move])
  return <RealHelp open />
}

function Reset({ onReset }: { onReset: () => void | Promise<void> }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  return (
    <section aria-labelledby="raven-reset" className="raven-panel__card">
      <h3 id="raven-reset">Start again</h3>
      <p className="raven-panel__giver">Private to you. Starting again is always allowed and costs nothing.</p>
      {confirming ? (
        <div className="raven-panel__row" role="group" aria-label="Confirm reset">
          <p>Erase every star and start a fresh voyage on this device? This cannot be undone, except by opening a copy you saved.</p>
          <button
            type="button"
            className="raven-panel__danger"
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              try {
                await onReset()
              } finally {
                setBusy(false)
                setConfirming(false)
              }
            }}
          >
            Yes, reset my voyage
          </button>
          <button type="button" onClick={() => setConfirming(false)}>
            Keep my voyage
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirming(true)}>
          Reset my voyage
        </button>
      )}
    </section>
  )
}

const PART_TITLE: Record<DayPart | "any", string> = { morning: "Morning", afternoon: "Afternoon", evening: "Evening", any: "Any time" }
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

/** Today's list. Sorted by part of the day once the player has used one, and nothing in it is ever late. */
function GoalList({ voyage, goals, onAction }: { goals: Goal[] } & RavenPanelProps) {
  const groups = [...DAY_PARTS, undefined].map((when) => ({ when, goals: goals.filter((g) => g.when === when) })).filter((g) => g.goals.length)
  const plain = groups.length === 1 && !groups[0].when
  return groups.map(({ when, goals: mine }) => (
    <Fragment key={when ?? "any"}>
      {!plain && <h4>{PART_TITLE[when ?? "any"]}</h4>}
      <ol className="raven-panel__list" aria-label={plain ? "Today’s tasks" : `Today’s tasks: ${PART_TITLE[when ?? "any"].toLowerCase()}`}>
        {mine.map((g, i) => (
          <li key={g.id} className="raven-panel__item">
            <GoalControls voyage={voyage} goal={g} above={mine[i - 1]} below={mine[i + 1]} onAction={onAction} full />
          </li>
        ))}
      </ol>
    </Fragment>
  ))
}

/** How often a goal comes round, and the part of the day it goes under. */
function RepeatFields({ every, when, onEvery, onWhen, locked = false }: { every: Repeat; when: DayPart | null; onEvery: (r: Repeat) => void; onWhen: (w: DayPart | null) => void; locked?: boolean }) {
  const id = useId()
  const days = Array.isArray(every) ? (every as number[]) : null
  return (
    <>
      <div className="raven-panel__row">
        <label htmlFor={`${id}-every`}>How often</label>
        <select id={`${id}-every`} disabled={locked} value={days ? "days" : (every as string)} onChange={(e) => onEvery(e.target.value === "days" ? [0, 2, 4] : (e.target.value as "day" | "week" | "once"))}>
          <option value="day">Every day</option>
          <option value="days">Some days</option>
          <option value="week">Once a week, any day</option>
          <option value="once">Just once</option>
        </select>
        <label htmlFor={`${id}-when`}>Part of the day</label>
        <select id={`${id}-when`} value={when ?? ""} onChange={(e) => onWhen((e.target.value || null) as DayPart | null)}>
          <option value="">Any time</option>
          {DAY_PARTS.map((p) => (
            <option key={p} value={p}>
              {PART_TITLE[p]}
            </option>
          ))}
        </select>
      </div>
      {days && (
        <div className="raven-panel__row" role="group" aria-label="Which days">
          {WEEKDAYS.map((d, n) => (
            <button key={d} type="button" disabled={locked || (days.length === 1 && days[0] === n)} aria-pressed={days.includes(n)} onClick={() => onEvery(days.includes(n) ? days.filter((x) => x !== n) : [...days, n].sort())}>
              {d}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

/** Saved in one go, so a goal doesn't jump to another part of the list while its days are being chosen. */
function RepeatForm({ goal, onAction, locked }: { goal: Goal; locked: boolean } & Pick<RavenPanelProps, "onAction">) {
  const [every, setEvery] = useState(() => repeatOf(goal))
  const [when, setWhen] = useState(goal.when ?? null)
  const same = String(every) === String(repeatOf(goal)) && when === (goal.when ?? null)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onAction({ type: "repeat", id: goal.id, every })
        onAction({ type: "when", id: goal.id, when })
      }}
    >
      <RepeatFields every={every} when={when} onEvery={setEvery} onWhen={setWhen} locked={locked} />
      {!same && (
        <button type="submit" className="raven-panel__primary">
          Save when it comes round
        </button>
      )}
    </form>
  )
}

function AddGoal({ voyage, onAction }: RavenPanelProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [every, setEvery] = useState<Repeat>("day")
  const [when, setWhen] = useState<DayPart | null>(null)
  if (voyage.goals.length >= MAX_GOALS) return <p className="raven-panel__giver">Your list has {MAX_GOALS} goals on it, which is all it holds. Take one off to make room.</p>
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)}>
        Add my own goals
      </button>
    )
  const have = new Set(voyage.goals.map(labelFor))
  return (
    <div className="raven-add">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const form = e.currentTarget
          onAction({ type: "add", label: String(new FormData(form).get("label") ?? ""), every, ...(when && { when }) })
          form.reset()
          form.querySelector("textarea")?.focus()
        }}
      >
        <label htmlFor={id}>New goals, one on each line</label>
        <textarea id={id} name="label" rows={3} placeholder={"Water the plant\nPhone my daughter"} autoFocus />
        <RepeatFields every={every} when={when} onEvery={setEvery} onWhen={setWhen} />
        <div className="raven-panel__row">
          <button type="submit" className="raven-panel__primary">
            Add to the list
          </button>
          <button type="button" onClick={() => setOpen(false)}>
            Finished adding
          </button>
        </div>
      </form>
      <details className="raven-panel__more">
        <summary>Pick from some ideas</summary>
        {IDEAS.map((g) => (
          <div key={g.title}>
            <h4>
              <span aria-hidden="true">{g.icon} </span>
              {g.title}
            </h4>
            <div className="raven-panel__row">
              {g.ideas.map((x) => (
                <button key={x.label} type="button" disabled={have.has(x.label)} onClick={() => onAction({ type: "add", ...x })}>
                  {have.has(x.label) ? "✓ " : "+ "}
                  {x.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </details>
    </div>
  )
}

/** Finished goals, as small footnotes under the list in the order they were logged. */
function DoneToday({ voyage, onAction, tokens = true }: { tokens?: boolean } & RavenPanelProps) {
  const week = weekStart(voyage.day)
  const notes = voyage.completed.flatMap((done) => {
    const goal = voyage.goals.find((g) => g.id === done.goal)
    if (!goal || (done.day !== voyage.day && !(goal.every === "week" && weekStart(done.day) === week))) return []
    return [{ done, goal }]
  })
  const groups = [
    { id: "raven-done", title: "Done today", notes: notes.filter((n) => n.done.day === voyage.day) },
    { id: "raven-done-week", title: "Done earlier this week", notes: notes.filter((n) => n.done.day !== voyage.day) },
  ].filter((g) => g.notes.length)
  if (!groups.length) return null
  return (
    <div className="raven-panel__done">
      {groups.map((g) => (
        <div key={g.id}>
          <h4 id={g.id}>{g.title}</h4>
          <ul aria-labelledby={g.id}>
            {g.notes.map(({ done, goal }) => (
              <Footnote tokens={tokens} key={done.occurrence} voyage={voyage} goal={goal} done={done} onAction={onAction} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

/** One finished goal and its reward on a single line. Tapping it shows its star and "Take off the list". */
function Footnote({ voyage, goal, done, onAction, tokens }: RavenPanelProps & { goal: Goal; done: Completion; tokens: boolean }) {
  const [open, setOpen] = useState(false)
  const label = labelFor(goal)
  const { stars, cluster } = rewardFor(voyage, done.occurrence)
  const colour = stars[0]?.colour ?? "green"
  return (
    <li>
      <button type="button" className="raven-panel__note" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>
          <span aria-hidden="true">✓ </span>
          {label}
        </span>{" "}
        <span className="raven-panel__earned">
          {stars.length > 0 ? (
            <span>
              <span className={`raven-star raven-star--${colour}${rankClass(done.rank)}`} aria-hidden="true">
                ★
              </span>{" "}
              {stars.length === 1 ? starName(colour) : `${stars.length} ${starName(colour)}s`}
            </span>
          ) : (
            <span>{done.gold ? "Logged · Gold" : "Logged"}</span>
          )}{" "}
          {done.rank && <span>{rankLabel(done.rank)} </span>}
          {cluster && (
            <span>
              <StarMark look="cluster" /> Star cluster{tokens && " · 1 demo token, no value"}
            </span>
          )}
        </span>
      </button>
      {open && (
        <div className="raven-panel__row" role="group" aria-label={`Arrange ${label}`}>
          <StarPicker goal={goal} onAction={onAction} />
          <button type="button" onClick={() => onAction({ type: "remove", id: goal.id })}>
            Take off the list
          </button>
        </div>
      )}
    </li>
  )
}

/** Gold, silver or green, side by side. What each one means is the player's own business. */
function StarChoice({ goal, onAction, onPicked }: { goal: Goal; onPicked?: () => void } & Pick<RavenPanelProps, "onAction">) {
  return (
    <div className="raven-panel__row" role="group" aria-label={`Star for ${labelFor(goal)}`}>
      {STAR_CHOICES.map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={(goal.star ?? "green") === c}
          onClick={() => {
            onAction({ type: "star", id: goal.id, colour: c })
            onPicked?.()
          }}
        >
          <StarMark look={c} /> {starName(c).replace(" Star", "")}
        </button>
      ))}
    </div>
  )
}

/** A goal's star, and the little popup for choosing it. It only opens when the player asks, so it never sits between them and a tick. */
function StarPicker({ goal, onAction }: { goal: Goal } & Pick<RavenPanelProps, "onAction">) {
  const [open, setOpen] = useState(false)
  const star = goal.star ?? "green"
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Star: <StarMark look={star} /> {star}
      </button>
      {open && <StarPopup goal={goal} onAction={onAction} onClose={() => setOpen(false)} />}
    </>
  )
}

function StarPopup({ goal, onAction, onClose }: { goal: Goal; onClose: () => void } & Pick<RavenPanelProps, "onAction">) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
  }, [])
  // Closing the element itself first hands focus back to the Star button.
  const close = () => {
    dialog.current?.close()
    onClose()
  }
  return (
    <dialog
      ref={dialog}
      className="raven-choose__popup"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-why`}
      onClose={onClose}
      // Escape closes the popup only; aboard, the same key would leave the ship.
      onKeyDown={(e) => e.stopPropagation()}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="raven-choose__body">
        <h3 id={`${id}-title`}>Which star is this one?</h3>
        <p>
          <strong>{labelFor(goal)}</strong>
        </p>
        <p id={`${id}-why`}>You decide what each star means. Nobody sees your reasons, the crew won’t ask, and all three count the same. Change it whenever you like, before or after you’ve done it.</p>
        <StarChoice goal={goal} onAction={onAction} onPicked={close} />
        <div className="raven-panel__row">
          <button type="button" onClick={close}>
            Close
          </button>
        </div>
      </div>
    </dialog>
  )
}

interface GoalControlsProps extends RavenPanelProps {
  goal: Goal
  /** The open goals either side on the whole list. Moving steps past any finished goals in between. */
  above?: Goal
  below?: Goal
  full?: boolean
  /** One task on its own: the easier ways stay beside it, and the rest wait behind one button. */
  calm?: boolean
}

function GoalControls({ voyage, goal, above, below, full, calm, onAction }: GoalControlsProps) {
  const [mode, setMode] = useState<"idle" | "edit" | "split">("idle")
  // On a long list, everything but the tick waits behind one button.
  const [more, setMore] = useState(false)
  const label = labelFor(goal)
  const steps = goal.steps ?? []
  const inputId = useId()

  const submitEdit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onAction({ type: "edit", id: goal.id, label: String(new FormData(e.currentTarget).get("label") ?? "") })
    setMode("idle")
  }
  const submitSplit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const list = String(new FormData(e.currentTarget).get("steps") ?? "")
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (list.length) onAction({ type: "split", id: goal.id, steps: list })
    setMode("idle")
  }

  const toggle = (m: "edit" | "split"): ReactNode => (
    <button type="button" aria-expanded={mode === m} onClick={() => setMode(mode === m ? "idle" : m)}>
      {m === "edit" ? "Rename" : "Split into small jobs"}
    </button>
  )

  return (
    <div className={`raven-panel__goal${full ? " raven-panel__goal--row" : ""}`}>
      {goal.every === "week" && <p className="raven-panel__giver">Once this week, any day you like</p>}
      {full && !!goal.on && <p className="raven-panel__giver">{goal.on.map((n) => WEEKDAYS[n]).join(", ")}</p>}
      <AfterNote goal={goal} />
      {steps.length ? (
        <fieldset className="raven-panel__steps">
          <legend>{label}</legend>
          {steps.map((s) =>
            isStepDone(voyage, goal, s) ? (
              <p key={s}>
                <span aria-hidden="true">✓ </span>
                {s} <span className="raven-visually-hidden">done</span>
              </p>
            ) : (
              <button key={s} type="button" className="raven-panel__primary" onClick={() => onAction({ type: "finish", id: s })}>
                {s}
              </button>
            ),
          )}
        </fieldset>
      ) : full && !dueOn(goal, voyage.day) ? (
        <p>
          <strong>{label}</strong>
        </p>
      ) : (
        <button type="button" className="raven-panel__primary" onClick={() => onAction({ type: "finish", id: goal.id })}>
          {label}
        </button>
      )}
      {full && (
        <button type="button" className="raven-panel__dots" aria-expanded={more} aria-label={`Change or move ${label}`} onClick={() => setMore(!more)}>
          <span aria-hidden="true">⋯</span>
        </button>
      )}

      {(!full || more) && <div className="raven-panel__row" role="group" aria-label={`Change ${label}`}>
        {ROUTES.filter((r) => r.route !== goal.route && (!calm || more || r.route === "smaller")).map((r) => (
          <button key={r.route} type="button" onClick={() => onAction({ type: "replace", id: goal.id, route: r.route })}>
            {r.label}
          </button>
        ))}
        {goal.route && (
          <button type="button" onClick={() => onAction({ type: "replace", id: goal.id, route: null })}>
            Back to the usual
          </button>
        )}
        <button type="button" onClick={() => onAction({ type: "defer", id: goal.id })}>
          Later
        </button>
        {(!calm || more) && <StarPicker goal={goal} onAction={onAction} />}
        {!full && (!calm || more) && !steps.length && toggle("split")}
        {calm && (
          <button type="button" aria-expanded={more} onClick={() => setMore(!more)}>
            {more ? "Fewer choices" : "More choices"}
          </button>
        )}
      </div>}

      {full && more && (
        <RepeatForm key={`${repeatOf(goal)} ${goal.when}`} goal={goal} onAction={onAction} locked={steps.some((x) => isStepDone(voyage, goal, x))} />
      )}
      {full && more && (
        <div className="raven-panel__row" role="group" aria-label={`Arrange ${label}`}>
          <button type="button" disabled={!above} onClick={() => above && onAction({ type: "reorder", id: goal.id, to: voyage.goals.indexOf(above) })}>
            Move up
          </button>
          <button
            type="button"
            disabled={!below}
            onClick={() => below && onAction({ type: "reorder", id: goal.id, to: voyage.goals.indexOf(below) })}
          >
            Move down
          </button>
          {toggle("edit")}
          {!steps.length && toggle("split")}
          <button type="button" onClick={() => onAction({ type: "remove", id: goal.id })}>
            Take off the list
          </button>
        </div>
      )}

      {(full || calm) && more && <GoalLongRun voyage={voyage} goal={goal} onAction={onAction} />}

      {mode === "edit" && (
        <form onSubmit={submitEdit} className="raven-panel__row">
          <label htmlFor={inputId}>New wording</label>
          <input id={inputId} name="label" defaultValue={goal.label ?? ""} placeholder={label} autoFocus />
          <button type="submit">Save wording</button>
        </form>
      )}
      {mode === "split" && (
        <form onSubmit={submitSplit} className="raven-panel__row">
          <label htmlFor={inputId}>Small jobs, separated by commas</label>
          <input id={inputId} name="steps" placeholder="Wash one cup, Wipe the bench" autoFocus />
          <button type="submit">Save small jobs</button>
        </form>
      )}
    </div>
  )
}
