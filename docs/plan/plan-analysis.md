# The Raven implementation plan: analysis

> **Archived 24 December 2026.** This is history, not a plan. The plan is [`current-plan.md`](current-plan.md).

Dec 19, 2026 · @bobdub

## Summary

Voyage 1 is ready to build. The new brief settles the star rules, the build order, the feature switch, reset and storage, which were the main blockers. Three small rules are still open, plus one new structural issue: Voyage 1 is being built in a separate `the-raven` repository, but the brief asks for boarding from the Brain and no separate app.

The art pack is usable but shapes the build. 205 of its 206 images are opaque illustrations (Lord Edworthy is the only cutout), and none show the cabin, galley or shower. Crew will appear as framed portraits or panels, and the cabin will be original 3D geometry lit to match the amber bridge.

The later voyages keep their open questions on farming, payout authority and legal review. They do not block anything while every reward stays simulated.

Top five recommendations now:

1. Plan how `the-raven` code moves into `swarm-space`. Keep rules, saves and the panel in folders that drop unchanged into `src/lib/raven/` and `src/components/brain/raven/`, behind a small boarding interface.
2. Settle the three open rules in the development document before ticket 2: Gold, the sixth goal and the day rollover hour.
3. Pick a small Voyage 1 art set (about ten images, a few MB) with an approved-for-game flag, and cache it for offline play.
4. Build content registries from day one (characters with their variants, scenes, quests, episodes, links), since the brief asks for new adventures without rewrites.
5. Keep a rewards and legal review on the roadmap before any real token.

Sources: the implementation plan, the Design Book, the DWMW guide, the newest brief (19 December) and the 206-image art pack. The file paths were not checked against the current `swarm-space` branch. Sections further down show what the Design Book and DWMW guide changed.

## Status of each finding

The 19 December brief resolves 11 of the earlier findings, leaves 6 open and adds 4 new ones. The sections below this one keep the original analysis for reference.

| Finding | Status | What settles it, or what is left |
| --- | --- | --- |
| Stars for split steps | Resolved | Each step earns a visible Green Star; the parent counts once towards a milestone. |
| Silver rule | Resolved | Five distinct parent goal occurrences earn one Silver Star and one simulated reward, not a finished trail. |
| Same goal on different days | Resolved | “Occurrences” count, so getting up on five days earns a milestone. Fine while simulated; revisit before real rewards. |
| Gold Star | Open | Player-chosen, confirmed. Still unclear whether Gold replaces the Green Star or sits beside it. |
| Build order | Resolved | HTML ship log before the 3D cabin. |
| Feature switch | Resolved | Required. Record its name and default (off) in the development document. |
| Reset | Resolved | Private reset-my-voyage is in scope. |
| Ticket 3 storage | Resolved | Clearly labelled demo storage with fictional data until secure private storage exists. |
| Offline | Resolved | Offline-capable is required, so a cold offline launch can no longer be a recorded limitation. Needs asset caching in Voyage 1. |
| Prototype drift | Resolved | Rules must match between prototype and game. Share one rules module and its tests. |
| Art clearance | Resolved | bobdub confirmed on 20 December that the artwork and content are LLM-generated and Creative Commons, and may be shared publicly, including in a public repository. Licence: CC BY 4.0. |
| Six or five morning goals | Open | Design Book adds “Take a break”. Decide default or optional. |
| Day rollover hour | Open | Needed for night workers and late risers; suggest 4 am local. |
| Goal editing actions | Open | The brief requires create, edit, reorder, repeat, replace and subdivide. Only finish and split have tickets; add one. |
| Cross-device progress | Open | Local-only saves mean phone and desktop show different voyages. State it as a known limit for the playtest. |
| Separate repository | New | The brief forbids a separate app and wants boarding from the Brain. A standalone repo cannot test boarding, the shared renderer or call preservation, so it needs a planned path into `swarm-space`. |
| Art coverage | New | One cutout among 206 images; no cabin, galley or shower art; 29 MB in total. Use framed portraits and original cabin geometry; ship a small cached subset. |
| Extensible content | New | The brief wants new episodes, adventures, characters and dimensions without rewrites. The plan defers a quest catalogue to Voyage 2; start the registries in Voyage 1. |
| Development document | New | The brief asks for a living record of decisions, features and remaining work. The plan only has a QA file. |
| Farming, payout authority, legal | Open | Not blocking while rewards are simulated. Needed before any real token. |
| Safeguarding | Open | Needed before Voyage 3’s company quests reach real players. |

## What the Design Book changes

The Design Book settles some open rules, adds two new conflicts with the plan, and raises one risk.

| Topic | Design Book says | Effect on this review |
| --- | --- | --- |
| Split goals | “Breaking up one goal earns more visible stars while keeping the original payment limit.” | Settled: each step earns a star, the parent counts once. The ticket 2 test is right; the release check’s “five action stars” applies only to an unsplit run. |
| Silver Star | “Silver for finishing a chosen trail.” | New conflict: the plan gives Silver after five goals. Pick one. |
| Gold Star | Gold for “an intention the player identifies as personally important”. | Still open whether Gold replaces or adds to the Green Star. |
| Milestone | “Five chosen goals per paid milestone. Progress carries over between days.” | Confirms the cross-day count, but not whether the same goal on two days counts twice. |
| Morning list | Six goals, adding “Take a break” with Mike. Greeting row offers “save it for later”. | New conflict: the plan has five goals. Decide whether break is a default or optional. |
| Give me a stretch | Defined as “offers more”. | Confirms it needs an action and test in the plan. |
| Offline | First check: whole trail on a phone in airplane mode, restart after the first tick. | Stricter than ticket 5, which allows a cold offline launch to be a recorded limitation. Needs an offline-caching decision for Voyage 1. |
| Rewards | A capped Labor Credit award through the achievement system for each milestone. | Raises the farming risk: Credits convert to SWARM through the Market Vault (about 100 per SWARM), so self-reported ticks gain real value even before Voyage 4. |
| Payout authority | “For a first pilot, let a sponsor approve claims from a reserved budget.” | Eases the Voyage 4 feasibility concern: manual sponsor approval is workable for a pilot, though not at scale. |
| Creators | Creator controls, confirmed handles only, nothing live until rights and backing are confirmed. | Covers the process for creator agreements; an owner and timeline are still missing. |
| Terms | Defines DWMW, MintMe, bobdubbloon, Labor Credits and the wallet. MTCG appears only as a token. | Clarity gap mostly closed. |

On linking YouTube channels, MintMe pages, the white paper and other docs: the Design Book already does this safely. It links only confirmed handles, keeps YouTube links free of any reward, and pins Swarm Space links to one reviewed commit. A single data file of channels and links, each with a confirmed flag, would let the game show them without code changes.

## What the DWMW guide changes

The DWMW world guide is mostly creative direction. It touches the engineering plan in eight places, and agrees with this review that the open rule questions stay open until agreed.

| Topic | DWMW guide says | Effect on this review |
| --- | --- | --- |
| Art and voices | Illustrations are production references from bobdub’s collection. They “do not imply clearance to redistribute the files or a performer’s voice”. | Superseded: bobdub confirmed the art is LLM-generated and Creative Commons, so the supplied images can be used and shared. Placeholders are only needed where no image fits. |
| Scene records | For every scene, record setting, cast, visual variant and source. | New requirement. Add these fields to the scene and dialogue data in `crew.ts`. |
| Character variants | Mike, Bob, Roger and others have different looks per world (ship, clay tavern, roleplay). | The scene record needs a visual variant field so the cabin uses the ship versions. |
| Episode continuity | The wallet is under a floorboard in Episode 4 and under a teapot in a later script. A quest must name the episode and scene. | Voyage 5 quest data needs episode and scene fields; an answer can be right on one night and wrong on another. |
| Channel links | Store an empty URL for unconfirmed channels; never publish guessed links. Episodes, playlists and channels are separate entries. | Confirms the single links data file suggested above, with separate entry types. |
| Demonstration | Show one morning in both the quick log and the cabin, one visible story consequence, and the return after resting. | Defines the Voyage 1 demo the plan left loosely as “short demonstration”. |
| Ship exterior | Dark low hull, hooked beak, amber eye, overlapping plating. | Gives the ticket 4 dock miniature a target; simple geometry should still read as this silhouette. |
| Dialogue | Each crew member wants something different; the “cover the names” test. | A useful review check for `crew.ts` copy; no engineering impact. |

The guide also introduces Storyella the Fairy, who speaks only “oooooooooo”, so any instruction from her must appear in the ship’s log as text.

## Clarity

The brief is unusually clear about intent, tone and boundaries. The opening instruction, the five-row quest table and the ground rules leave little doubt about what the first playable morning should feel like. Each ticket names files, function signatures, a failing test and a commit message.

The ambiguities sit in the game rules and the sample tests:

| Where | What is unclear | Why it matters |
| --- | --- | --- |
| Ticket 2 test | `finish(v, "cup")` passes a step ID to a function typed for goal IDs. The test title says “many stars”, but the release check expects exactly five action stars. | The Design Book settles it: each step earns a star, the parent counts once. The release check should say so. |
| Payoff and ticket 2 | “Five distinct completed goal occurrences” with a “four-plus-one run across midnight”. | Does yesterday’s bed plus today’s bed count as two? If so, five days of getting up earns a milestone without the other goals. |
| Gold | “Anyone can mark Gold” and “Gold must leave the count unchanged”. | Not stated whether Gold replaces the Green Star or is added beside it. |
| Ticket 4 | `canBoard` takes four fields, but the ticket asks for tests on range, project rooms and chat focus. | Those cases cannot be expressed with that signature. |
| Ticket 5 | `VoyageAction` lists edit, reorder, replace, defer, markGold and setIntention. | Only finish, split and chooseCourse have a reducer and tests in tickets 1 and 2. |
| Ground rules | “Make it smaller, Another route, Give me a stretch, Later, Done”. | “Give me a stretch” has no matching action. |
| Ticket 3 test | First write uses expected revision 0 and returns a number. | Fine, but the revision convention (0 means new) should be written down. |
| Names | Bob is the Green Cat, a test identity and part of the requester’s handle. Robert is also a character. | The DWMW guide asks for separate performer, character and account fields and neutral test identities (Crew A, Crew B). The ticket 3 test should drop “alice” and “bob”. |

Terms such as DWMW, MintMe, Labor Credits and bobdubbloon are defined in the Design Book, not in the plan, although the plan claims to stand alone. MTCG (Minds The Card Game) is defined in the DWMW guide.

## Feasibility

Voyage 1 is feasible as one handoff, with two heavy tickets. Voyages 2, 3 and 5 are feasible with more design work. Voyages 4 and 6 are feasible only with decisions the plan has not yet made.

| Part | Feasibility | Main constraint |
| --- | --- | --- |
| Ticket 1 · morning trail | High | Pure functions, easy to test. |
| Ticket 2 · stars and course | High once the counting rule is fixed | Rules ambiguity (see Clarity). |
| Ticket 3 · private saves | Medium | Asks for “reviewed local encryption”, but the plan also says device-local key protection is still to be assessed. Per-user isolation in a shared browser needs a key derived from the account, not the device. Likely ends in the demo fallback unless decided first. Adds `fake-indexeddb` as a test dependency. |
| Ticket 4 · 3D boarding | Medium to low | Edits the large `BrainUniverseScene.tsx`; needs a private camera layer, input and camera save-restore, and live call preservation. The observed baseline shows WebGL failing in a cloud browser, so a cloud session cannot verify it without a GPU-capable or software-WebGL browser. |
| Ticket 5 · HTML ship log | High | Independent of the scene; mostly UI and routing. |
| Voyage 2 · life aboard | Medium | Large content load (eight characters, fourteen trails, Sick Bay). Data-driven design helps. |
| Voyage 3 · company | Medium | Depends on reliable peer presence and moderation beyond mute and block. |
| Voyage 4 · funded rewards | Low as written | “The same sponsor authority must serialise reservations across devices” needs a single online authority. The Design Book’s sponsor-approved pilot makes this workable at small scale; it does not scale without one designated signer. |
| Voyage 5 · screenings | Medium | Needs authorised media files and creator agreements. |
| Voyage 6 · shop and gifts | Medium to low | Inherits all Voyage 4 risks plus real trades. |
| Voyage 7 · pilot | High | Process work once the rest exists. |

## Gaps

Voyage 1 gaps (worth closing before the build starts):

- **Feature switch.** “Reversible feature switch” has no name, default, storage location or owner.
- **Day boundary.** “Local calendar day” does not say when a day rolls over. Someone who gets up at 2 pm, works nights, or crosses time zones or a clock change needs a defined rollover hour.
- **Missing reducers.** Edit, reorder, replace, defer, markGold, setIntention and “Give me a stretch” have no ticket or test.
- **Cross-device progress.** Saves are isolated per device, so phone and desktop will show different voyages. That clashes with “one player-owned game state” and the phone-plus-desktop demo, and should be stated as a known limit.
- **Schema migration.** The Voyage type carries a version but no migration rule for the next voyage.
- **Reset and delete.** No way for a player to clear their voyage in Voyage 1; deletion only arrives with Sick Bay in Voyage 2.
- **Playtest feedback.** Voyage 1 ends in playtesting, but the questions and how answers are captured only appear in Voyage 7.
- **Sensitive reminder text.** “Hide sensitive reminder text by default” has no ticket in Voyage 1.
- **Art.** “Approved DWMW art” names no approver or asset list.
- **Prototype.** The plan does not mention the `raven-prototype` being built in this project. Its rules should match the Voyage 1 tests so the two do not drift.

Roadmap gaps (needed before the relevant voyage):

- **Farming and multiple accounts.** Ticks are self-reported. Once a tick can lead to a token claim (Voyage 4), caps limit cost but nothing stops one person running several accounts.
- **Payout authority.** Who runs the serialising sponsor wallet, when it is offline, and what happens to queued claims.
- **Legal and age.** Token rewards, gifts and shops may touch money transmission, gambling, tax, consumer and app-store rules, and the minimum age of players. The plan defers these to “separate decisions” but no voyage owns them.
- **Safeguarding.** A wellbeing game with quiet-company calls needs reporting, a response route for distressing messages and signposting to support, beyond mute and block.
- **Health data.** Sick Bay holds medication and symptom records. Even on-device, export and backup paths need a privacy review before build, which the plan notes but does not schedule.
- **Creator agreements.** Voyage 5 and 6 depend on named creators and channels agreeing terms; no owner or timeline.

## Risks

The plan’s own five acceptance risks are the right ones for Voyage 1. The table adds the others, highest first.

| Risk | When | Impact | Mitigation |
| --- | --- | --- | --- |
| Self-reported ticks farmed for tokens, including through extra accounts | Voyage 4 | High | Labor Credits convert to SWARM, so this applies to the Design Book’s Credit award too. Keep goal ticks unpaid, or cap per verified identity; pay only for verifiable or sponsor-approved events. Decide before any real award. |
| Duplicate or lost payouts in a peer-to-peer setting | Voyage 4 | High | One designated signer, idempotent claim keys, reconcile before retry (already in the plan); add an offline-signer runbook. |
| Regressions in the Brain scene from ticket 4 | Voyage 1 | High | Keep scene edits to a callback and a sibling mount; add a scene smoke test; ship behind the switch, default off. |
| Encryption scope creep stalls ticket 3 | Voyage 1 | Medium | Decide demo-mode or account-derived key before starting; time-box. |
| 3D work cannot be verified in the cloud | Voyage 1 | Medium | Use a software-WebGL browser for automated checks, and bobdub’s device for the board-leave-reboard test. |
| Rule ambiguity causes rework between tickets 2 and 5 | Voyage 1 | Medium | Fix the counting rules and sample tests first (see Clarity). |
| Private goals leak through console logs, error reports or the router URL | Voyage 1 onward | Medium | Add a test that scans logs and URLs for goal text; never put goal text in route params. |
| Prototype and real build drift apart | Voyage 1 | Medium | Share the voyage rules module, or port the tests into the prototype. |
| Legal or app-store exposure from token rewards | Voyage 4 to 6 | High if live | Legal review as a gate in the roadmap table, not only “separate decisions”. |
| Content and character rights (DWMW, creator channels) | Voyage 2 and 5 | Medium | DWMW art and text are Creative Commons (bobdub, 20 December). Other creators’ channels and episodes still need their permission before their content ships. |
| Scope: seven voyages of large features | All | Medium | Keep the stop-after-each-voyage rule; re-plan each voyage against playtest results, as the plan already says. |

## Sequencing and parallelism

The plan’s order mostly works, but ticket 5 should come before the 3D part of ticket 4, and part of ticket 4 can start on day one.

*Diagram: Build the HTML ship log before the 3D cabin (Voyage 1 tickets · suggested order and parallel lanes)*

Tickets 1 to 3 form a chain only through the `Voyage` type, so freezing that type first lets saves (3) start alongside stars (2). The pure boarding rule and dock placement do not touch game state and can run from the start. Building the HTML log next proves acceptance risk 1 (no WebGL) early and gives bobdub something playable before the riskiest scene edits.

*Diagram: Start the rewards review early: it gates three voyages (Roadmap · voyage dependencies and the suggested rewards gate)*

Voyage 4 is the only voyage whose prerequisites are reviews rather than code, so its review can run while Voyage 2 is built. Without that, the critical path is 1, 2, 3, then 4’s review, then 5 and 6, then 7, with the review as the likely bottleneck.

## Suggestions

Before the Voyage 1 build starts:

- [ ] Write the star rules in one short block: what earns a star, whether split steps earn one each, whether a milestone needs five different goals or five occurrences, and whether Gold replaces or adds. Then correct the ticket 2 test and the release check to agree.
- [ ] Freeze the `Voyage` and `VoyageAction` types at the start of ticket 1, including every action the panel will send, so tickets 3 to 5 can start against a stable contract.
- [ ] Add a small reducer ticket (between 2 and 3) for edit, reorder, replace, defer, markGold, setIntention and stretch, with tests.
- [ ] Choose the ticket 3 path now: labelled demo mode for the first playtest, or an account-derived key with a named reviewer.
- [ ] Name the feature switch (for example `raven.enabled`, default off) and where it is read.
- [ ] Set a day-rollover rule, such as 4 am local, and a test for travel and clock changes.
- [ ] Widen the `canBoard` input to include range, room and chat-focus fields, or drop those cases from the ticket.
- [ ] Add “Reset my voyage” and a short playtest questionnaire to Voyage 1.
- [ ] Confirm the file paths against the current branch and the `raven-prototype`, and settle the Silver rule, the six-goal list and the airplane-mode requirement where the plan and Design Book differ.

For the roadmap:

- [ ] Add a “Rewards and legal review” gate before Voyage 4, covering farming, multiple accounts, payout authority, age and regulation. Start it during Voyage 2.
- [ ] Add a safeguarding owner and a reporting route before Voyage 3 goes to real players.
- [ ] Move the Sick Bay privacy review to a named step before Voyage 2’s build, not alongside it.
- [ ] Give each later voyage the same shape as Voyage 1: a stop point, five or fewer tickets, and its own release check.
