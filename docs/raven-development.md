# The Raven · development log

Living record of decisions, finished features and remaining work. Update it with every change to the game.

Last updated 19 December 2026 · Voyage 1 · branch `claude/project-thread-un61w4`

## Where the game lives for now

bobdub chose to keep Voyage 1 entirely in this repository for the first playtest, boarding from the stand-in village (`dock.html`). `bobdub/swarm-space` is untouched. Paths still mirror Swarm Space (`src/lib/raven/`, `src/components/brain/raven/`, `public/raven/`), so moving into the real Brain later is a copy plus the `RAVEN:` blocks in `RavenStandInScene.tsx`. PR 6 (an installable package) is a separate option for that step.

## How to play Voyage 1

```sh
npm install
npm run dev
```

- 3D: open `http://localhost:5173/dock.html`. Walk to the dock with the arrow keys, WASD or the on-screen pad (or press **Walk to The Raven’s dock**), then press **Board The Raven** or E.
- Ship log only (no 3D, works offline): `http://localhost:5173/raven`.
- Add `?member=anyname` to either address to play as a separate fictional crew member. Without it, the browser keeps one random local id.
- `npm run build && npx vite preview` serves the production build, which also works offline after one visit.

## Decisions

| Topic | Decision | Source |
| --- | --- | --- |
| Green Star | One for every completed action, including each step of a split goal. | bobdub, Voyage 1 brief |
| Split goals | Each step earns a visible Green Star. The parent goal counts once towards the milestone. | bobdub |
| Silver Star | Five distinct completed parent goal occurrences earn one Silver Star and one simulated reward, `Practice reward · 1 demo token · no value`. Progress carries across days. | bobdub |
| Gold Star | The player marks any completed goal Gold. The star on the chart turns Gold (it does not add a second star), counts and rewards are unchanged, and it can be removed. | bobdub (Gold for personally significant achievements); “replace or sit beside” was open, Claude proposed “the same star turns Gold” so Gold never inflates counts; bobdub confirmed it after the playtest (20 Dec). Easy to change in `markGold`. |
| Order of work | HTML ship log first, 3D cabin second, same props and save. | bobdub |
| Feature switch | `VITE_RAVEN=off` at build time, or `?raven=off` in a browser (remembered; `?raven=on` undoes it). Saves are never touched. | bobdub |
| Cabin extras | In the cabin, the star chart, slippers and clues, look around, talk to the crew, settings and reset are six separate folds. Each opens on its own and opening one closes the others, so only one is ever unfolded. The ship log page still shows them all as cards. | bobdub, after the playtest (20 Dec): opening them all at once was overwhelming. Look around and talk to the crew split in two at bobdub’s request. |
| Reset my voyage | In its own Reset fold (its own card on the ship log), two steps (“Reset my voyage”, then “Yes, reset my voyage”). Deletes only this member’s save and key on this device. | bobdub |
| Storage | Encrypted per-member IndexedDB save on the device. Where that is unavailable, a clearly labelled demo that resets on close. | bobdub; task 3 |
| New day | The member’s local day, rolling at 4 am local time (`DAY_STARTS_AT` in `voyage.ts`), so a late night still counts as the day it began. Nothing becomes overdue. | bobdub chose 4 am after the playtest (20 Dec), replacing the plan’s midnight. |
| “Take a break” | Not a default goal in Voyage 1 (the plan’s table has five). Players can add it with **Add my own goal**. | Claude’s default, confirmed by bobdub (20 Dec). |
| Story memory | Today’s routine props (bunk light, towels, hatch, Edworthy’s list) start fresh each morning. Discoveries (both slippers, the flower), Silver Stars and the course stay for good. | Claude, from the design book’s “no penalty” rule |
| Repeat days | Each goal has a first-time scene and three later scenes used in turn, so the routine never repeats one congratulation. | bobdub: avoid repetitive messages |
| Crew voices | Each character wants something different (see the header of `crew.ts`). No generic praise; a unit test rejects phrases like “great job”. | DWMW guide, “How to write the next scene” |
| Death | Only by invitation (“Invite Death for tea”). Never appears because of a missed goal or absence. | Design book |
| Art and sharing | The Raven's art and content are LLM-generated and Creative Commons, and may be shared publicly. Licence: CC BY 4.0 (see `LICENSE`). Other creators' channels need their own permission. | bobdub, 20 December 2026 |
| Storyella | Only says “oooooooooo”; meaning goes in the plain-text result. | Design book |
| Art | Crew portraits for Roger, Robert, Lord Edworthy, Dan, Death, Storyella and Botty are stills cropped from The-Raven-DWMW-Game-Art pack (640×360 WebP). Mike, Bob and Otto keep their clips. Scene art (hull, bridge, tavern) is in `public/raven/scenes/`. The repo is private; the pack’s guide notes the art does not imply clearance to redistribute, so check before making this repo public. | Art pack START-HERE.md |
| DWMW Raven clips | Only clips of 10 seconds or less come from bobdub's DWMW `The Raven` video folder; full-length videos stay out. Nine of its 15 short clips were already in the game as the crew and vortex clips. The new ones: a fourth Mike clip (`crew/dragon/4`), a third Otto clip (`crew/elder/3`), and three ship clips used as moving scene art (`ship/mtcg` for the first practice token, `ship/vortex-flight` for “A new morning”, `ship/cruise` for a long-absence welcome). `ship/umbrella` (an umbrella drifting past the bridge window) is in the repo but not used yet. All are 640×360, 24 fps, silent H.264. Scene clips play only when motion is on and the system allows it; otherwise the still shows. | bobdub, 20 December 2026 |
| Talking to the crew | Every talk shows the character’s picture (their portrait clips in turn when motion is on, otherwise the still) and never repeats. Each character first plays their story scenes, then pep talks built from ten stories, ten nudges and ten closing lines (`pep.ts`), a different combination every time for the first 1,000 talks. The talk count is kept in local storage (`talkCount.ts`), so it carries across visits. The nudges are funny and caring, about owning the next small job, finding the wallet (or whatever else is lost) and looking after yourself. Storyella still only says “oooooooooo” and Roger translates. | bobdub, 20 December 2026 |
| Porthole view | Looking out of the porthole shows the umbrella clip (`ship/umbrella`): a lone umbrella drifting past in space. | bobdub, 20 December 2026: “we do not have visuals for the porthole” |
| Bob aboard ship | The friendly green cat. The archer form is reserved for Roleplay Adventures. | Art pack continuity |
| Accidental double taps | For 0.6 s after a goal is ticked, further ticks and Gold taps are ignored (`TAP_GUARD_MS` in `RavenPanel.tsx`), so a double tap no longer ticks the next goal that appears under the finger. Every other button works straight away. | bobdub asked for it after the playtest (20 Dec). |

## Finished in Voyage 1

1. **Board from the village.** Dock beacon with a miniature Raven (dark plated hull, hooked beak, amber eyes and engines). Boarding needs a tap or E and is refused with a reason on a boat, during a build, in a room or while typing.
2. **Enter the cabin.** Private layer in the same Canvas: curved ribs, overlapping wall plates, amber strip lights, bunk, Bob asleep on the only clean towel, the cabin door covered in star charts, a porthole over the village, Edworthy’s desk and flask, the galley hatch, and an intercom showing the next quest giver.
3. **Tick Get out of bed immediately.** It is the first button after the goal line in both views. No questionnaire, cutscene or animation first.
4. **First star and the crew’s response.** Roger, Mike and Captain Otto play the canonical exchange; the Green Star lands in the scene card, on the HTML chart and on the cabin door.
5. **The first slipper** appears under the bunk, with Bob’s observation that slippers usually come in twos.
6. **The morning quests**: Bob and the towels (damp paw prints), Robert and the galley hatch (yesterday’s washing-up flickers back), Lord Edworthy’s list (rolls up), Dan’s flower.
7. **Interact with the characters.** Every cabin prop and Bob are clickable; the intercom talks to the next quest giver. The log has the same looks as buttons plus **Talk to** for nine crew and **Invite Death for tea**.
8. **Star chart.** Each star says what it was for and when (screen readers and tooltips). The cabin door shows the newest 15.
9. **First simulated reward** at five goals: Silver Star, Botty’s accounts and Lord Edworthy’s approval.
10. **The other slipper** is under Edworthy’s flask when work starts.
11. **Choose what happens next.** Captain Otto offers the paw prints to the tavern or Dan planting the flower. The choice changes the cabin for good (a glowing paw-print trail, or a flowering porthole) and sets the next voyage’s heading. The wallet is still missing.
12. **Leave and return.** Progress is saved privately after every action. Coming back gives Roger’s welcome (same day, a new morning, or a long absence, never a list of what was missed).

Also: make it smaller, another route, stretch, later, reorder, rename, split, Gold, change the day’s goal, **add and remove your own goals**, crew dialogue and motion switches (reduced-motion systems start with motion off), WebGL fallback to the full ship log, offline play from cache.

**Fixed 20 December 2026:** the ship log's look-around and talk buttons sit at the bottom of the log while their scene appears near the top, so on a long log a click seemed to do nothing. The scene card now scrolls into view and takes focus (`RavenPanel.tsx`, with a test).
**Fixed 20 December 2026:** turning **Motion on** while aboard threw you out of the ship. The cabin only asked about the system's reduced-motion setting while motion was on, so switching it changed React's hook order, the cabin crashed and its safety net sent you ashore. The check now runs every time (`RavenCabin.tsx`). Checked in a browser: board, switch motion off and on, and you stay aboard.

**Changed 20 December 2026:** The Raven over the dock is now ship-sized, about 38 m from beak to engines, hovering 22 m up with a faint amber beam below her (`RAVEN_SHIP_SCALE`, `RAVEN_SHIP_HEIGHT`). New `shipOffset` and `shipHeading` props let the host keep her clear of the jetty, the fishing boat and paths; bobdub asked that she never interfere with either. She is decoration only: no collision or physics.

**Changed 20 December 2026:** scene art can now carry a silent clip (`SceneArt.video`). The ship log plays it in place of the still when motion is allowed. The first practice token, a new morning and a long-absence welcome now show The Raven in flight, and Mike and Otto each gained a clip. Checked in a browser: the MTCG clip plays on the fifth goal, and switching Motion off shows its still.

## Code map

| File | What it does |
| --- | --- |
| `src/lib/raven/voyage.ts` | Rules and actions (now with `add` and `remove`). |
| `src/lib/raven/rewards.ts` | Milestones and practice rewards. |
| `src/lib/raven/crew.ts` | Quest dialogue, repeat-day lines, discoveries, courses, scene cues, slipper story. |
| `src/lib/raven/scenes.ts` | What the crew says and shows after any action, on first boarding and on return. |
| `src/lib/raven/talk.ts` | Crew roster, talk lines and things to look at. |
| `src/lib/raven/prefs.ts` | Dialogue and motion switches. |
| `src/lib/raven/feature.ts` | Reversible feature switch. |
| `src/lib/raven/useVoyage.ts`, `save.ts`, `useShipLog.ts` | Private saves, reset, new-day refresh, status messages. |
| `src/lib/raven/offline.ts`, `public/raven-sw.js`, `build/raven-precache.js` | Offline cache for production builds. |
| `src/components/brain/raven/RavenPanel.tsx` | Ship log, in `log` and `aboard` layouts. |
| `src/components/brain/raven/RavenCabin.tsx` | 3D cabin and the aboard HTML layer. |
| `src/components/brain/raven/RavenStandInScene.tsx` | Stand-in village, boarding, WebGL fallback. |

### Adding content without rewriting the game

- **A new quest for a default goal**: add lines in `CREW` (ask, done, doneMore, step, result, cues).
- **A new character**: one entry in `PORTRAITS` (still or clip) and one in `CREW_ROSTER` with its `TALK` lines.
- **A new thing to look at**: a `LookTarget`, a label in `LOOK_TARGETS` and a case in `lookAt`; wrap the 3D prop in `Pickable`.
- **A new course or voyage**: `Course` in `voyage.ts`, its entry in `COURSES`, and the cabin prop it changes in `cabinScene`.

## Checks

- `npm test`: 8 files, 121 tests.
- `npm run build`: passes. The ship log chunk has no three.js.
- `node scripts/voyage1-check.cjs`: 25 browser checks against `vite preview` (Chromium with SwiftShader WebGL): boarding, first tick and crew lines, a double tap earning one star, the cabin extras opening one at a time, leaving and reloading, welcome back, the whole morning, one practice reward, the course persisting, the log and the cabin sharing a save, reset (and it sticking), a second member starting clean, a cold offline start of the log and the 3D dock, ticks offline, the no-WebGL fallback, 360 px, reduced motion, 200% text and a first tick from the phone cabin.

## Remaining work

**Needs bobdub’s judgement**
- More visuals for looking around: the bunk, towels, slippers, desk, galley hatch, star chart and intercom still have text only. Death and Storyella have a still each but no clips. Roger, Robert, Edworthy, Dan and Botty have stills only too.
- Approval of the new dialogue and the art crops, and whether Dan’s masked image is right for his shipboard look (the guide leaves it open).

**Next steps for the game**
- Port into the real Brain (`BrainUniverseScene.tsx`) once the playtest is done: copy `src/lib/raven/`, `src/components/brain/raven/` and `public/raven/`, mount the dock near The Green Cat & Red Dragon, pass real boat, build, room and call state, and feed `configureSaves({ keys })` from Swarm Space accounts.
- Voyage 2: more rooms (bridge, galley, bathroom, Sick Bay, exercise, screening room, mission room, crew quarters, portal), the star book with search, quest catalogue and trails by life area.
- Walking around the ship (planned direction, bobdub 20 December 2026): as the ship grows, the player will move around inside her, so the on-screen joystick stays visible aboard and is not hidden. It is currently inert in the fixed cabin view. Keep a one-tap route to every goal through the ship log, so a low-energy day never needs walking.
- Proper 3D crew models instead of portraits on the intercom; Bob is the only modelled character so far.
- The tavern course scene in the tavern itself (the existing Swarm Space venue).
- Real economy, sponsored screenings and bounties stay out of scope until funding, security and payment rules are settled.

**Ideas for later voyages**

Borrowed from [Finch's new user guide](https://help.finchcare.com/hc/en-us/articles/42149821015693-New-User-Guide), a self-care pet game. Added 20 December 2026 at bobdub's request. None of these is built or decided yet.

- **Crew who remember what you like.** In Finch the pet comes back from adventures with likes and dislikes it remembers. Aboard The Raven, a crew member could remember a choice you made (Dan remembers you picked “a moth”, Robert remembers your favourite cup) and bring it up later. Keep these memories private on the device, like the rest of the save.
- **Gentle consistency, not streaks.** Finch has streaks with free repairs. The Raven's standing rule is no broken streaks and no penalty after an absence, so a streak that can break, even with repairs, would clash with it. A version that fits: a count of days aboard that only ever goes up, and a crew welcome back that never mentions the gap. bobdub to decide.
- **Encouragement between crew.** Finch friends send each other encouragement. Players could send a free star or a one-tap note (“You stayed while I got started”), as in Voyage 3's company quests: opt-in, never showing private goals, with no reward for sending or a reply required.
