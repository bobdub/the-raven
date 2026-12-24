# The Raven • Swarm Space game implementation plan for Claude

> **Archived 24 December 2026.** This is history, not a plan. The plan is [`current-plan.md`](current-plan.md).

**Brief from bobdub · 19 December 2026 · Design and engineering handoff**

> **Claude, build The Raven as a game inside the existing Swarm Space Brain in `bobdub/swarm-space`. Start with Voyage 1 below. Inspect your current branch first and keep the 3D work you already have. Deliver a playable morning aboard The Raven, with a repeatable test and a short demonstration. Use fictional test data and simulated rewards. Stop after Voyage 1 for playtesting before expanding the economy.**

**The Raven is the ship that carries us.** Use **The Raven** as the title of the game and the name of the spaceship. The player belongs to the crew from the moment they board. When they need to rest, the ship carries on and their place aboard is secure.

**Goal**  
A person can get out of bed, tick that one achievement, see a star light up on their cabin door and discover that something aboard the spaceship has changed. The same game lets them work towards fitness, independence, friendship and creative participation at their own pace.

**Architecture**  
Add The Raven to the Brain’s village scene. Present a private ship interior in the existing renderer, with accessible HTML controls above it. One player-owned game state feeds the cabin, crew, quick list and star book. Keep the private log separate from public world state, social messages and the economy.

**Stack**  
Use the repository’s React, TypeScript, React Three Fiber, Drei, Three.js, React Router, IndexedDB and Vitest setup. Use existing account, P2P mesh, wallet and game interfaces. No second app, server, login, physics engine, currency or renderer.

**Design reference**  
This brief stands alone. The companion Raven-Design-Book.md supplies extra dialogue, lore, MintMe examples and quest ideas. [Reviewed repository snapshot](https://github.com/bobdub/swarm-space/tree/e07ad8f07d21070d029a26313541d2660750837f). Paths below are relative to that repository. Use the current equivalent where the branch has moved.

## The first five minutes

**Roger**  One member of the crew has successfully left their bunk.  
**Mike**  Dude. How far did they get?  
**Roger**  As far as the floor.  
**Captain Otto**  Log the distance.

### Voyage 1 • Dude, Where’s My Other Slipper?

Board from the village near The Green Cat & Red Dragon. The ship is in orbit. Its cabin contains a bunk, a porthole, a door covered in paper star charts and an intercom. Bob the Green Cat is asleep on the only clean towel. The first action is visible immediately. No questionnaire, walk through the ship or cutscene stands between the player and the tick.

| Real-world action | Who gives the quest | Immediate consequence aboard the ship |
| --- | --- | --- |
| Get out of bed | Roger and Mike | The bunk light comes on. Under the bunk is one slipper. A Green Star lands on the cabin chart. |
| Shower and put on clean clothes | Bob | She relocates to the second towel. There is a trail of damp paw prints. |
| Clean the kitchen | Robert the Wizard | The galley hatch unjams. Robert reverses time and briefly brings back yesterday’s washing-up. |
| Start work | Lord Edworthy | His interminable list rolls up, revealing the other slipper on the desk. |
| Send a greeting | Dan | A flower appears in the slipper. The player can choose a greeting they have already sent elsewhere or an equally valid quiet alternative. |

**The payoff** — After five distinct completed goal occurrences, one Silver Star joins the five action stars. A single simulated reward becomes available, labelled “Practice reward · 1 demo token · no value”. Otto offers a choice. Follow the paw prints to the tavern or ask Dan to plant the flower. On return, the selected story persists as a paw-print trail or a flowering porthole. Your choice sets the course for The Raven’s next voyage. The wallet remains missing.

This is a proposed first story. The five-goal threshold, colour rules and reward amounts are tunable. The player may reorder, replace or shrink goals. The mystery still advances when they do. Anyone can mark a personally hard achievement Gold, including the first one. This adds recognition without multiplying payments.

## Ground rules for every voyage

- A player chooses an intention and a small next action. Completing it changes something they can see. A voluntary reflection can shape the next offer. No automatic assessment of somebody’s mental state.
- Each life area has its own difficulty. Offer **Make it smaller**, **Another route**, **Give me a stretch**, **Later** and **Done**. No lost stars, overdue pile, damaged ship, broken streak or disappointed crew after an absence.
- Earn stars offline. Keep personal goals, medical entries, hygiene records, notes, watch progress and unsent answers out of chat, shared achievements, NFTs, telemetry, public profiles, peer broadcasts and transaction metadata. Hide sensitive reminder text by default.
- Essential care stays available with zero balance, no peers and no social disclosure. A goal tick never sends a greeting, trades, purchases or signs a transaction.
- Paid screenings use independently supplied, authorised files inside Swarm Space. External YouTube links are for voluntary viewing. Never reward YouTube views, likes, comments, sharing or subscriptions. See [YouTube player policy](https://developers.google.com/youtube/terms/developer-policies/#f.-user-experience).
- Use the current project’s instructions and test conventions. Keep unrelated edits intact. Put development behind a reversible feature switch. Never commit real invite fragments, wallet data, personal records or private media.

## Where to build

| Existing file or area | What Claude should check and reuse |
| --- | --- |
| `src/App.tsx`, `src/pages/BrainUniverse.tsx`, `src/lib/brain/variants.ts` | Both Brain entry routes, the lobby wrapper and capabilities. Keep existing project and live-chat behaviour. |
| `src/components/brain/BrainUniverseScene.tsx` | VillageProps, the existing Canvas, controls, star log and modal mounting. Pass a small boarding callback and render a sibling panel. Keep quest logic outside this large file. |
| `src/components/brain/SurfaceBar.tsx`, `BarSignage.tsx` in the same directory | Follow the village’s shared anchor for a boarding point away from the door, jetty, darts and shop. Preserve donor and sky boards. |
| `src/lib/brain/AGENTS.md`, `src/lib/brain/sea/`, `src/lib/preview/guestAccess.ts` | Respect the invite coordinator, voice, mute/block state, boat stations and guest boundaries. The Raven is a spaceship. Leave the sea fleet and the existing raven avatar alone. |
| `src/pages/Planner.tsx`, `src/lib/fileEncryption.ts` | Use Planner only for a shortcut. Assess device-local key protection separately. Never pass care data through shared milestones, file manifests or backup queues. |
| `src/lib/raven/` and `src/components/brain/raven/` | Proposed new homes for rules and storage, then the 3D ship and accessible controls. Tests sit beside the files they exercise. |

## Acceptance risks to test first

1. **A slow or unavailable renderer.** The same morning quest must work when WebGL cannot start. Test in task 5.
2. **An account changes while a save is pending.** The new player must never see the old player’s tasks. Test in task 3.
3. **A double tap, reload or clock change.** Each completed occurrence contributes once. Test in tasks 1–3.
4. **A passenger or helmsman boards The Raven.** Prevent conflicting actions and preserve camera, crew role and call. Test in task 4.
5. **A peer reconnects during a payout.** The member can recover a receipt without receiving a second payment. Test in Voyage 4.

---

## Voyage 1 · Implementation tickets

**Before editing** — Read the active branch’s project guidance and scoped instructions. Run `git status --short --branch` and `git rev-parse HEAD`. Check for recent work on The Raven, game entry, renderer fallback or private saves. Record the baseline build and relevant failures. Use the project’s package manager. Commands below use its npm scripts. Work on a feature branch, with no production deployment.

Define the shared VoyageAction and panel props in task 1 so both the cabin and log can use them. Export the shared contracts from voyage.ts. Use a discriminated action union with a type field. The tests below specify behaviour. Add imports and fixtures in the named test files. For each ticket run the same focused test before and after implementation. Keep each passing change reviewable as one commit.

### 1 · Follow a trail

**Create** `src/lib/raven/voyage.ts` and `src/lib/raven/voyage.test.ts`. The ordered defaults use IDs `bed`, `wash`, `galley`, `work`, `greeting`. Give each scheduled occurrence a stable local day and ID. Initialise a default intention of “Start my day” that can be changed at any time. Keep past completions when the order changes.

```ts
it("remembers one tick and offers the next task", () => {
  const v = startVoyage("2026-12-19")
  const a = finish(v, "bed")
  expect(finish(a, "bed")).toEqual(a)
  expect(nextGoal(a)).toBe("wash")
  expect(rollDay(a, "2027-01-19").completed).toEqual(a.completed)
})
```

- [ ] Add this test and a case for a backward clock change that cannot recreate a previously completed occurrence.
- [ ] Run `npm test -- src/lib/raven/voyage.test.ts`. Verify the missing behaviour fails.
- [ ] Implement `startVoyage(day: string): Voyage`, `finish(v: Voyage, id: string): Voyage`, `nextGoal(v: Voyage): string | null` and `rollDay(v: Voyage, day: string): Voyage`. Export the serialisable Voyage type with version, day, ordered goals, intention, completed occurrences, stars and course. Use the member’s local calendar for routines, never the accelerated Brain sky clock.
- [ ] Repeat the test command. Expect a pass with no backlog after a month.
- [ ] Commit the rule and tests together as `Add Raven morning trail and calendar rollover`.

### 2 · Make the stars change the story

**Create** `src/lib/raven/rewards.ts`, `src/lib/raven/rewards.test.ts` and `src/lib/raven/crew.ts`. Extend `voyage.ts` to count distinct completed parent occurrences. The test uses a split galley goal whose two steps finish one parent.

```ts
it("gives many stars but only one milestone", () => {
  let v = splitGoal(startVoyage("2026-12-19"), "galley", ["cup", "bench"])
  for (const id of ["bed","wash","cup","bench","work","greeting","greeting"])
    v = finish(v, id)
  expect(progress(v)).toEqual({ goals: 5, milestones: 1, remainder: 0 })
  expect(v.stars.filter(s => s.colour === "silver")).toHaveLength(1)
  expect(chooseCourse(v, "flower").course).toBe("flower")
})
```

- [ ] Add this case plus an unsplit five-action run, a four-plus-one run across midnight, an alternative to greeting, and Gold on the first action. Assert one milestone across the day boundary. Gold must leave the count unchanged.
- [ ] Run `npm test -- src/lib/raven/rewards.test.ts`. Confirm the new assertions fail first.
- [ ] Add `splitGoal(v: Voyage, id: string, steps: string[]): Voyage`, `progress(v: Voyage): { goals: number, milestones: number, remainder: number }` and `chooseCourse(v: Voyage, course: "tavern" | "flower"): Voyage`. Persist the unique star source and parent occurrence. Offer each milestone once. Keep simulated awards out of all real balances and never convert them retrospectively.
- [ ] Put dialogue, printable action labels, smaller alternatives and visual cues in `crew.ts`. Use the table above and allow the player to turn dialogue and motion off.
- [ ] Run `npm test -- src/lib/raven`. Expect all cases green. Commit as `Connect Raven stars to the first branching quest`.

### 3 · Save one private game per member

**Create** `src/lib/raven/save.ts`, `src/lib/raven/save.test.ts`, `src/lib/raven/useVoyage.ts`. Use fake-indexeddb and two synthetic identities in tests. The player store must be independent of React component lifetime.

```ts
it("restores only the current member’s voyage", async () => {
  const a = finish(startVoyage("2026-12-19"), "bed")
  await writeVoyage("alice", a, 0)
  expect((await readVoyage("alice"))?.value).toEqual(a)
  expect(await readVoyage("bob")).toBeNull()
  await expect(writeVoyage("alice", a, 0)).rejects.toThrow("stale")
})
```

- [ ] Add fixtures for denied storage, stale writes, delayed loads after logout, unavailable keys and corrupt data. Assert no plaintext goal in the raw stored payload and zero calls to public post, mesh, file sharing and wallet paths.
- [ ] Run `npm test -- src/lib/raven/save.test.ts`. Confirm a failure before implementation.
- [ ] Implement `readVoyage(owner: string): Promise<{revision: number, value: Voyage} | null>` and `writeVoyage(owner: string, value: Voyage, expectedRevision: number): Promise<number>`. Compare the revision and write atomically. Reload and reapply a distinct pending tick on conflict. Isolate the store by member, schema version and device. Use reviewed local encryption with owner checks. A device key alone cannot isolate two users sharing a browser. If suitable protection is unavailable, use a clearly labelled temporary demo with sample goals only.
- [ ] Implement `useVoyage(owner: string | null)` as the shared UI entry. Return loading, ready, temporary, locked or save-error status, current voyage and action dispatcher. Clear state on account change, ignore stale async callbacks and preserve unreadable records. Offer retry. A guest gets a disposable demo. Do not silently replace a failed save with an empty voyage.
- [ ] Repeat the focused tests, then close and reopen with two test accounts. Commit as `Isolate local Raven saves and handle failed storage`.

### 4 · Board and leave the 3D spaceship

**Create** `src/components/brain/raven/RavenDock.tsx`, `RavenCabin.tsx`, `RavenPanel.tsx` and `boarding.test.ts` in that folder. Add `src/lib/raven/boarding.ts`. Modify `src/components/brain/BrainUniverseScene.tsx`. Reuse existing approved DWMW art or simple original 3D geometry for the first playtest.

```ts
it("never takes control from a boat or an active build", () => {
  const ready = { lobby: true, atDock: true, onBoat: false, placing: false }
  expect(canBoard(ready)).toBe(true)
  expect(canBoard({ ...ready, onBoat: true })).toBe(false)
  expect(canBoard({ ...ready, placing: true })).toBe(false)
})
```

- [ ] Add the test and cases for leaving range, project rooms, chat focus and repeated enter/exit. Run `npm test -- src/components/brain/raven/boarding.test.ts` and confirm failure.
- [ ] Implement `canBoard(s: {lobby: boolean, atDock: boolean, onBoat: boolean, placing: boolean}): boolean`. Require an explicit tap or keypress. Give a clear reason when boarding is unavailable. Do not change sailing state.
- [ ] Add a lobby-only `RavenDock({onBoard}: {onBoard: () => void})` to the village. Use a local-space boarding beacon with a visible miniature of the spacecraft. Compute proximity against the same anchor as the art. Verify its position in daylight and at night, clear of paths and existing interactions.
- [ ] Render `RavenCabin({voyage}: {voyage: Voyage})` in a private layer of the current Canvas with its own camera view. Present the bunk, hatch, desk, chart and porthole. Derive the props from completed actions and course. Keep the shared village and network session alive. Do not replicate cabin props or teleport the player’s public body.
- [ ] Add the HTML panel and touch targets. Stop movement and prevent clicks reaching world tools while aboard. Restore the earlier camera and input state on exit, unmount or error. Keep call status visible and offer mute. Do not activate a microphone or change room membership.
- [ ] Repeat the tests. On a WebGL device board, leave and reboard three times. Verify the same scenery changes, one renderer, no stuck joystick, no duplicate input handlers and no lost call. Commit as `Board The Raven within the Brain scene`.

### 5 · Let the player get straight to the first tick

**Create** `src/pages/RavenLog.tsx`, `src/components/brain/raven/RavenPanel.test.tsx` and `docs/manual-qa/raven-first-voyage.md`. Modify `src/App.tsx` and `src/pages/Planner.tsx`. Use the same RavenPanel and save as the ship. When WebGL is unavailable, keep the whole voyage playable with the same clues and choices in HTML. The proposed guarded route `/raven` opens only the game's ship log.

```tsx
it("lets the player begin without a canvas", () => {
  render(<RavenPanel voyage={startVoyage("2026-12-19")} onAction={vi.fn()} />)
  expect(screen.getByRole("button", { name: "Get out of bed" })).toBeEnabled()
  expect(document.querySelector("canvas")).toBeNull()
})
```

- [ ] Add this test and an interaction test that clicks the bunk action, sees the star and finds the shower next. Run `npm test -- src/components/brain/raven/RavenPanel.test.tsx` to verify failure.
- [ ] Finish wiring `RavenPanel({voyage, onAction}: {voyage: Voyage, onAction: (action: VoyageAction) => void})`. Use VoyageAction from voyage.ts with finish, edit, reorder, split, replace, defer, markGold, setIntention and chooseCourse actions. Support one task or the whole list. Give every control a text label and keyboard access. No auto-play or required dialogue.
- [ ] Lazy-load the log from the existing router. Link from Planner and from the Brain’s failure screen using its existing error boundary. Keep the log independent of Brain scene imports, drawing and peer availability. Never copy invite fragments into this link. A mark made in the log must already be visible when the player boards.
- [ ] Verify `npm test -- src/lib/raven src/components/brain/raven` and `npm run build`. Compare lint findings with baseline. Test a 360-pixel-wide screen, keyboard-only use, reduced motion and 200% text. Test a loaded app losing connectivity separately from a cold offline launch. If assets are unavailable after cold start, record that limitation explicitly.
- [ ] Write the evidence and untested cases in the QA file. Commit as `Expose the same ship log without WebGL`.

### Release check for the first playable build

| Check | Pass condition |
| --- | --- |
| Play the morning in the proposed order | Five action stars, one Silver Star, one simulated milestone, two course choices and no transfer. |
| Play only the first action, then return a month later | Original star survives. There is a fresh offer and no penalty. |
| Split cleaning into several jobs, replace the social action or decline company | Small actions feel rewarding. The parent counts at most once and the player can finish alone. |
| Try the other course in a fresh test save | The cabin or next encounter changes. Neither path depends on spending. |
| Enter via a fresh peer invite on two real devices | Verify the invited peer by the named connection, independently of the 3D render result. Confirm the world runs and neither peer sees the other’s goals. |
| Simulate WebGL failure | Explore and the game log remain usable. The app does not claim a peer joined without evidence. |

**Observed baseline** — In a cloud browser, Explore loaded. Both direct Brain entry and invitation entry displayed “Error creating WebGL context” on the first attempt and retry. The connection was unconfirmed. This observation does not diagnose the invitation service or anyone’s device. Reproduce on a WebGL-capable browser before attributing it to app code. Do not add a second peer dialler to solve a rendering error.

**End the first handoff here.** Report changed files, branch, exact checks and results, a short phone and desktop demo, unverified behaviour and how to disable the feature. Leave all real payments, public publishing and production changes for separate decisions.

---

## Further voyages · Full game roadmap

Keep these in scope. Each voyage gets its own branch and review after the preceding playtest. The work below describes the later deliverables and boundaries. Refresh the detailed implementation tickets against the working game before starting each one.

| Voyage | Depends on | Playable result | Lead responsibility |
| --- | --- | --- | --- |
| 1 · The missing slipper | Current Brain | Board, play the morning, collect stars, choose a course and return | Claude with bobdub playtesting |
| 2 · Life aboard The Raven | 1 | Crew quests, room progression and private care tools | Gameplay and privacy review |
| 3 · Can You Hear Me? | 1 and star book from 2 | Two players can offer company, exchange stars and follow a sky chart | Mesh and community testing |
| 4 · Dude, Where’s My Wallet? | 1 and privacy review | Capped claims, receipts and a practice shop | Wallet maintainer and sponsor |
| 5 · The transmission room | 3 and 4 for paid play | Creator screenings and interactive episode bounties | Creators and campaign reviewers |
| 6 · A night at the tavern | 3 and 4 | Shopping, gifts, community bounties and donor recognition | World and wallet maintainers |
| 7 · Crew pilot | 1–6 | Small opt-in release, support and rollback tested | bobdub and participating crew |

### Voyage 2 · Life aboard The Raven

- [ ] Add `src/lib/raven/questCatalogue.ts` and `src/lib/raven/intentions.ts`. Each quest has a giver, room, intention, plain action, smaller and larger options, alternative, private completion rule, scene consequence, star and optional campaign reference. Make new characters and content data-driven.
- [ ] Give **Otto** the bridge and long-term direction, **Mike** rest and movement, **Bob the Green Cat** hygiene and companionship, **Lord Edworthy** work and responsibility, **Dan** creative connection, **Roger** reminders and navigation, **Robert the Wizard** recipes and puzzles, and **Botty** practice trading. **Death** may visit by invitation for remembrance or quiet company. Sandwich and other DWMW characters can introduce special episodes.
- [ ] Build separate trails for washing, teeth, clean clothes, home care, meals, optional portions, movement, fitness, rest, work, financial responsibilities, friendship, creativity and learning. Let someone lead a gathering while still needing help with breakfast.
- [ ] Build Sick Bay separately after private-storage review. Offer manual readings with units and dates, symptoms, medication and appointment reminders, history, selective export and deletion. Exclude diagnosis, dosing advice and automatic disclosure. No tokens for eating less, hitting a body weight, a medication decision or a specific health result.
- [ ] Add living sigils, an optional journal and a choice-driven map. Test “I want company” leading to either a quiet visit or a creative invitation. Accept both. Retain only reflections the player chooses to save.
- [ ] Build the **star book** with unlimited completed sheets, optional animations and search by quest, date, episode, giver and friend. Separate earned, gifted and purchased stars. Start with Green, Silver and Gold plus pollen, paw, flask, spell and black-and-gold editions. Enable additional MintMe stars through a catalogue. A purchased star never creates claim eligibility.
- [ ] Verify one hundred stars across multiple charts, reopening a finished chart, two different difficulty settings in one day and deletion of a synthetic Sick Bay entry without changing wallet history.

### Voyage 3 · Give and receive support

- [ ] Add `src/lib/raven/company.ts` and `src/components/brain/raven/CompanyPanel.tsx`. Offer “Company welcome”, “No advice”, “I can help” and “Quiet today”. Use the existing peer, mute, block and invitation systems. Expire unanswered requests. Test disconnect, stop, decline and repeat invitations.
- [ ] Pilot Mike’s ten-minute quiet-company quest. Both players consent and either may leave. Reward asking, accepting, helping and respecting a boundary. No payout per message or requirement for a reply. A one-tap greeting may include a free star or a personal note.
- [ ] Link a completed private chart to an optional night out with the crew. Reuse `src/lib/brain/starHunt.ts` and `src/components/brain/StarLogPanel.tsx`. The Cat, Dragon, Pirate Ship and Flask still require actual in-world sightings. Verify a reward star cannot add a sighting and a peer sees no private reason for the invitation.

### Voyage 4 · Fund the adventure

- [ ] Inspect `src/lib/credits.ts`, `src/lib/blockchain/issuance.ts`, `marketVault.ts`, `marketVaultPricing.ts` in the blockchain folder and `src/components/wallet/MarketVaultPanel.tsx`. Labor Credits and SWARM have separate balances. Read the live quote, reserve and limits. The white paper’s 100-credit base is no guaranteed conversion. Goal completion cannot mint SWARM.
- [ ] Add `src/lib/raven/claims.ts` behind a test adapter. Try a capped, neutral Labor Credit award at the five-goal milestone. For actual token rewards reserve a sponsor’s existing supported balance. Show exact asset, amount, eligibility, expiry, remaining places and reviewer before accepting. Keep MintMe offers external unless an authorised, funded integration exists.
- [ ] Use one claim key per campaign, member and eligible milestone. For a screening allow one per member per campaign. The same sponsor authority must serialise reservations across devices. Test with a single designated approving wallet first. A disconnected client may record progress locally and must never promise payment or auto-sign on reconnect.
- [ ] Exercise available, reserved, submitted, pending, paid, expired and declined states. Reconcile a signed transfer by its existing ID before retrying. Never send a second transfer while settlement is uncertain. Release unused reservations exactly once. Keep private details out of the public receipt. Explain what a ledger can reveal before opt-in.
- [ ] **Test budget only** — With 100 fictional units and 5 per claim, 20 eligible claims exhaust funding. Simultaneous requests for the last place produce one paid receipt. A replay, purchased star, extra subtask or device switch pays zero extra. Verify the final sum of unreserved, reserved and settled units is 100. Run `npm run test:wallet` plus the tests for The Raven. Require a named sponsor, reviewed controls and reconciled balances before live use.

### Voyage 5 · Turn the audience into players

- [ ] Use `src/components/world/WallPostBillboard.tsx` as a reference for native media. Create `src/lib/raven/screenings.ts` and a transmission room with solo, invitation and scheduled group modes. Each channel owns its shelf, host, star chart, accessible alternatives, approved files and optional funding. Add channels through data. Keep unverified handles unlinked.
- [ ] Start with **Botty Learns Trading**. Show the offer, play the authorised copy or accessible transcript, then let the viewer find the wallet, explain Botty’s mistake privately or vote on its fate. Award an episode star and one eligible token claim. Let the choice change the next tavern scene. Neither praise nor a public comment is required.
- [ ] Test interrupted playback, a missing file, subtitles, transcript, no reward budget, replay, two devices, a paused campaign and loss of the host. Treat playback as evidence of activity only. Never claim proof of human attention.

| Programme | Proposed interaction | Collectable |
| --- | --- | --- |
| DWMW | Find the wallet in the episode | Missing Wallet |
| DWMW Underground | Reassemble a scene or invent another ending | Loose Floorboard |
| Mescaline City Blues | Pair an image from a song with one from the day | Amber Pollen |
| Sloppy Jo Videos | Give Sandwich a new last line | Red Heel |
| Wonderful World of Weirdness | Offer two explanations for an odd detail | Double Take |
| Navakavada | Choose one idea to put into practice | Golden Oar |
| Quantum Gathering and future MTCG contributors | Attend, discuss or present under the host’s terms | Host’s edition |

### Voyage 6 · Spend, give and contribute

- [ ] Extend The Green Cat & Red Dragon using `src/lib/pub/barOrders.ts`, `src/lib/world/tradingStand/pricing.ts` and `src/lib/blockchain/wallets/walletTips.ts`. Reuse applicable paths for actual trades. Add a separate inventory and inbox for cabin décor, hats, instruments, plants, tea, art, music and gifts. A drink order for oneself does not implement gifting.
- [ ] Build the board for bobdubbloon, Ottoken, DWMW, SatoriD, Embers and other MTCG creators. Cover gatherings, poems, presentations, welcome tasks, storytelling, voice acting, music, animation and community support. Clearly distinguish earning a bounty from spending tokens to recognise somebody’s work. Verify each offer with its creator.
- [ ] Keep the observed bobdubbloon Green 25, Silver 110 and Gold 275 as historical shop examples only. Confirm current terms before payment. Let the giver identify the work and include feedback. Preview recipient, asset, full cost and delivery conditions. Test a blocked recipient, cancellation, return and a dropped connection after payment.
- [ ] Reuse `src/lib/blockchain/infinity/donorLeaderboard.ts` and `src/components/brain/BarSignage.tsx`. Preserve the donation leaderboard and its drink exclusions. Add a separate count of sponsored places actually funded. Test that self-care, purchases, gift exchanges and simulated balances never enter the donor ranking.

### Voyage 7 · Test the promise

- [ ] Invite a small opt-in pilot once authorised. Try a difficult morning, an ordinary working day, helping a friend, watching an episode and returning after a long break. Ask “Did the crew help you get started?”, “Could you say no?” and “Did the reward feel fair?” Collect voluntary responses without health records.
- [ ] Test desktop and phone, real peer invitations, no peers, WebGL failure, two identities, low storage, clock changes and pending receipts. Review unwanted contact, repeated claims, privacy and accessibility separately.
- [ ] Practise disabling payments while the game remains available. Preserve private saves and pending receipts through rollback. Pause rollout for any cross-account exposure, duplicate payment or loss of a saved voyage.
- [ ] Review the pilot with bobdub. Tune challenge sizes, star frequency, character voices and limits from the results. Keep advancement open to people who never spend, donate, publish or join a call.

**Completion standard**  
A crew member can begin with a single achievable action, build their own routines, ask for or give company, create something, earn a funded reward and spend or gift it inside Swarm Space. The player chooses where that journey leads.
