# The Raven · current plan

**This page wins.** If any other page in this repository says something different, follow this one, unless bobdub has said something newer. Last updated 25 December 2026, for `main` at pull request 77, which is live.

## What The Raven is

A free, private app for adults, with the crew of *Dude, Where's My Wallet?* for company. It opens at [bobdub.github.io/the-raven](https://bobdub.github.io/the-raven/). It has three paths. People can have any, all or none, and no path needs, rewards or advertises another.

| Path | What it's for | Where it stands |
| --- | --- | --- |
| **My voyage** | Looking after yourself, one small thing at a time | Built |
| **Join the crew** | Learning to use Swarm Space with a friend | Built. The words are drafts |
| **Dude, Where's My Wallet?** | Learning to look after a wallet and Creator Tokens by doing it | Thirteen activities, and a small token economy to practise in |

## Rules that hold everywhere

1. **bobdub decides** the direction and any change to Swarm Space. Since 25 December 2026, tested pull requests are merged when they are ready, and the app is published when it needs it, without waiting for bobdub. Nothing here changes `bobdub/swarm-space`.
2. **Private.** Everything stays encrypted on the person's device. No accounts or tracking, and the app sends nothing by itself. What somebody chooses to give a friend is wrapped as a link they send themselves, with nothing in it about their goals or check-ins, or what any star was for. Videos load from YouTube only when someone presses play.
3. **Nothing real is bought, sold, sent or minted.** Practice wallets use sample balances. SWARM is earned only in Swarm Space.
4. **No punishment.** No streaks, overdue lists, lost stars or disappointed crew.
5. **Saves are never lost.** Older saves and copies must always open.
6. **3D is never required.** Everything also works without it, offline, at 200% text and with motion off.
7. **Canon comes from [`../dwmw-canon.md`](../dwmw-canon.md).** New stories are welcome, and versions may disagree, as alternative timelines. Mike and blue Ember are separate. The wallet is never found for good.
8. **The app is self-contained** (bobdub, 26 December 2026). One box at the bottom of every page, “Find a local helpline”, is the only mention of help from outside. Since 28 December 2026 it also lists [everyday help](../everyday-help.md), such as money, parenting, cars and learning, under the urgent help (bobdub). The box is the only place for it, apart from the people somebody adds for themselves in the Sick Bay, which sits folded at the bottom of every page and is never suggested or commented on, and `selfContained.test.ts` checks that. A message that sounds like danger brings that same box up. The crew are clearly made up.

## What earns what

| Thing | Comes from | Can become |
| --- | --- | --- |
| Stars | Every goal, however small | Nothing else. A reminder of effort |
| Clusters, constellations, treasures, marks | Different days in My voyage, never the number of goals. At most one cluster a day from 27 December 2026 | Nothing else |
| Ember growing up | Different days of caring for her, never how much was done | Nothing else. Caring for her earns no star, treasure or dubbloon |
| Prizes in two halves | Voyages together: both friends' days in My voyage | Nothing else |
| Ticket stubs | Finishing an episode’s quiz, never watching | Nothing else |
| Flags | Join the crew lessons | Nothing else |
| Dubbloons (PR 58) | Bob's journeys, harder voyages and journeys with the crew brought home, never single self-care tasks, and never kindness to a friend | Things for the cabin, or gifts |
| Raven Gems and trophies | Wallet activities | Gems: small things for the practice wallet (PR 75) |
| SW🐝RM, the practice token | The wallet path’s tavern: taking a turn with the crew, and the crew’s bounties. Never goals, stars or self-care | Gifts to the tavern’s vault, or a round of drinks. It works only in here, and never becomes SWARM |
| SWARM and Creator Tokens | Swarm Space only. The wallet path has sample Creator Tokens for practice, which stay in the app | See [the open rules](#only-bobdub-can-decide) |

## Who is doing what

| Workstream | Branch | Its own files |
| --- | --- | --- |
| App reliability, and putting the three together | `claude/raven-reliability` | Every shared file below |
| DWMW world and presentation | `claude/raven-world` | Artwork, rooms, crew interactions, `docs/dwmw-canon.md` |
| Wallet learning | `claude/project-thread-ohlnko` | `wallet*.ts`, `RavenWallet*.tsx`, `docs/wallet-learning.md` |

### The build under way: parts A to D

From 25 December 2026, while these four parts are being built, this split replaces the shared-files rule below for the files it names. bobdub chose suggestions 1 and 3 to 12 from [How The Raven could improve](https://claude.ai/artifact/3GYfmfTfZKJWuS4dwFBjNr). Number 13 (five people try it) is not being built. Number 2 (a way in for people who know nobody) wasn't chosen then, and the guide to the Swarm community now covers it (bobdub, 26 December 2026).

| Part | Suggestions | Only this part edits |
| --- | --- | --- |
| A. Community | 1 recheck the Swarm Space steps, 3 practice visit, 4 host's guide, 5 after the first visit, 6 groups lesson | `RavenJoin.tsx`, `lessons.ts`, `paths.ts` |
| B. Calmer pages | 7 show less at the start | `RavenPanel.tsx` until its pull request merges, `RavenPaths.tsx`, `RavenSailings.tsx`, `RavenDoubloons.tsx` and the styles for those pages |
| C. Goals | 8 calendar reminders, 9 a way back and retiring goals, 10 tie a goal to a routine, 11 ask before the pace rises | `voyage.ts`, `pace.ts`, `rewards.ts`, `scenes.ts`, `RavenSickBay.tsx`, and `RavenPanel.tsx` once B has merged |
| D. Saves | 12 protect stars from being lost | `save.ts`, `RavenBackup.tsx`, `useVoyage.ts` |

- `backup.ts` checks the shape of a saved copy, so any part that adds something to the save adds its own line there. New saved fields are optional, so older saves and copies still open.
- Each part edits only its own lines in this page, `docs/raven-development.md` and the shared check scripts. New crew lines go in new files and are listed under Proposed in the canon reference.
- Each part merges when its checks pass and does not publish. One last check of everything together comes before the app is published.

### The rest of the time

Only the first workstream edits the shared files: `RavenPanel.tsx`, `voyage.ts`, `save.ts`, `useVoyage.ts`, `backup.ts`, `paths.ts`, the shared check scripts, `docs/raven-development.md` and the plan documents. The others send it the line they need. PR 60 is an agreed exception.

## Remaining work

This is the only list. Everything in the first four groups can go ahead without waiting for bobdub, unless the line says so.

**App reliability**
- [x] Open a saved copy when the save on the device is damaged (PR 62)
- [x] Leave a black room for the plain pages when 3D goes away (PR 62)
- [x] Ask if someone is 18 or over at the earlier game's addresses too (PR 67)
- [x] Run every check on `main` with everything merged, and on the live page after publishing
- [x] Keep a screen reader's place on arrival, at Bob's question and while saving or opening a copy (PR 62)
- [x] Open the newest version when offline, not the first one visited (PR 73)
- [x] Make every page usable on very small and sideways phones and with large text (PR 74)
- [ ] Hear those pages with a real screen reader (VoiceOver, TalkBack). So far only what Chromium hands to one has been checked

**Improvements from the research** (numbers from the suggestions above)
- [x] A. Community: 1, 3, 4, 5, 6. The steps were tried on Swarm Space 0.302, on one computer ([what was tried](swarm-space-steps.md))
- [x] B. Calmer pages: 7. New pages go in `pages.ts`, which also holds the list behind “Find anything in the app”
- [x] Bob, then Captain Otto, then the rest of the crew and the app a little at a time over four weeks (bobdub, 28 December 2026). A new part of the app needs a place in `INTRO_STEPS` or a line saying why it's there from the first day
- [x] C. Goals: 8, 9, 10, 11 (PR 94 and the one that put them on the pages)
- [x] D. Protect stars from being lost: 12. Tried only in Chromium, with the browser's answers simulated
- [x] Check all four parts together, including that older saves open (`scripts/everything-check.cjs`), then publish

**DWMW world**
- [x] Pictures for the five places (PR 64)
- [x] Something of their own to do with Dan, Robert and Otto; Storyella and the sky charts in the tavern (PR 64)
- [x] A sign on each creator shelf, and Captain Otto as a 3D figure in the tavern (PR 65)
- [x] Mike in the control room and Dan in the tavern as 3D figures (PR 66)
- [x] 3D figures for Roger, Robert, Edworthy and Death (PR 69)
- [x] Videos on the shelves for Mescaline City Blues, The Wonderful World Of Weirdness and Navakavada (PR 70)
- [x] Death's own videos on the shelves (PR 71)
- [x] The crew's chat and pep talks rewritten in the DWMW style (PR 81). New lines follow “How the crew talk” in the canon reference
- [x] Harder versions of all seven voyages, with bigger prizes and more backstory (bobdub, 25 December 2026). The stories, numbers and prizes are Proposed
- [x] Made to last for years at about twenty goals a day: bigger rewards follow days, a long list is quick to set up and repeat, Look back, the supply boat, grand things for the cabin, and stories that carry on (bobdub, 25 December 2026). The words, numbers and prices are Proposed
- [x] Caring for Ember, who grows up over about two years and takes after how you look after yourself (bobdub, 25 December 2026). Her ages, natures, words and pictures are Proposed
- [x] A Friends page: buddies, notes of support and thanks, asking for support, presents, and voyages together (bobdub, 25 December 2026). The words and prizes are Proposed
- [x] A journey with each of the other nine crew members, each good for one strength (bobdub, 25 December 2026). The places, jobs, stories and prizes are Proposed
- [x] Six other timelines to visit with the crew, and ten shorter ones after them, retold from scripts that were never made (bobdub, 25 December 2026). The words, jobs and prizes are new for The Raven
- [x] A small quest and a funny quiz after 18 episodes (bobdub, 25 December 2026). See [episode quests](../episode-quests.md)
- [x] A way for fans to write crew stories and send them to bobdub, who chooses ([how it works](../fan-stories.md))
- [x] Co-Pilot, Navigator and Life Support, three ways to help somebody new, on the Join page (bobdub, 25 December 2026). The words are new for The Raven
- [x] Showing a friend a constellation by a name and shape, and never the goals behind it (bobdub, 25 December 2026). The words and shapes are Proposed
- [x] A guide to joining the Swarm Space community, by yourself or with a friend, at the top of the Join page (bobdub, 26 December 2026). The words are new for The Raven
- [x] A lighter ship, five skins to choose from, and Mood lights to change them from any page (bobdub, 28 December 2026). The skins’ names and words are new for The Raven
- [x] Choosing how much the crew talk, in four levels (bobdub, 28 December 2026). The overheard scenes are new for The Raven
- [x] Friend codes of eight digits, showing friends achievements, and liking them (bobdub, 28 December 2026). The words are new for The Raven
- [x] Check the six new parts together, with a save from the version before, then publish
- [ ] The creators' own logos, if they would like them used
- [x] Moving clips for Roger, Robert, Edworthy, Dan, Botty, Death and Storyella (PR 77)
- [x] More to do in the cabin, control room and galley, from the canon (PR 77)
- [ ] Hear Otto's bass, and try the new figures, on a real phone

**Wallet learning**
- [x] A use for Raven Gems: small things for the practice wallet, on Botty's shelf (PR 75)
- [x] Links to money advice in five countries (PR 75). Taken out on 26 December 2026, because the app is self-contained
- [x] Token rewards, bounties and the donation board, to practise with (bobdub, 25 December 2026). The words and numbers are Proposed. How it follows Swarm Space is in [`../wallet-learning.md`](../wallet-learning.md#the-tavern-a-token-economy-to-practise-in)
- [ ] The checklist for the real steps in Swarm Space, after bobdub and a friend have done them by hand
- [ ] The small pilot, once bobdub has chosen who and when

**Needs a person**
- [ ] Buddy up from two real phones, one of them an iPhone with the app on its home screen. Only Chromium has been tested
- [ ] Add a calendar reminder from an iPhone, in the browser and from the home screen, and from an Android phone. Only the file itself has been checked
- [ ] Save a copy and open it on an iPhone. Only Chromium has been tested
- [ ] Play the thirteen wallet activities on a real phone and with a screen reader. Only Chromium has been tested
- [ ] bobdub and Otto make a first visit to Swarm Space together
- [ ] Ask Q about Swarm Space's Offline Mode, which still connected people at release 0.258

## Only bobdub can decide

None of these stops the work above.

1. **The words.** The lessons, the wallet activities, dubbloon names and prices, and everything marked Proposed in the canon reference.
2. **Swarm Space's token rules.** Its papers and code disagree on what launching a Creator Token costs, how fast tokens open up, whether Credits become SWARM, and whether one person can earn alone. The wallet path states no launch cost, unlock rate or exchange rate. It does say earning SWARM takes two people, as bobdub described it. How a council would count votes is also open, because voting isn't built.
3. **A web address of the app's own** before a public release. Moving later leaves saves behind. See [the privacy review](../sick-bay-privacy.md).

## Replaced decisions

Kept so nobody brings them back by mistake.

| It used to say | Now | Since |
| --- | --- | --- |
| The Raven is a game to move into Swarm Space | It's bobdub's own app. The Swarm Space ship is separate | 24 December 2026 |
| No 3D | The 3D ship is home, and never required | 24 December 2026 |
| Demo tokens with each Silver Star, 5 credits a day, sponsors, bounties | No real token rewards in the app. Since 25 December 2026 the wallet path has practice ones, with bounties and a donation board, so people can learn them before Swarm Space. Goals and stars still never earn tokens | 24 December 2026, and 25 December 2026 |
| No mention of Swarm Space in the app | Join the crew teaches it | 24 December 2026 |
| Self-care leads on to Swarm Space | Separate paths, either or both | 24 December 2026 |
| The 18+ question at the main address only | Everywhere, the old game too. Asked once in each browser, with no birthday kept | 24 December 2026, in PR 67 |
| Ranks for how hard a task is, and Silver Stars given automatically | People choose gold, silver or green themselves, for their own reasons. Five goals make a cluster at the starting pace | 24 December 2026, in PR 60 |
| Ember is Mike when he was little | Two separate characters | 24 December 2026 |
| The tavern opens with the floorboard story | Its door is a teleporter, open from the first visit | 24 December 2026 |
| “Pretend tokens” | Creator Tokens. “Practice” goes on the wallet | 24 December 2026 |
| Company and lights between players, with pretend crewmates | Left out of the app. Still in the earlier game. Real friends have the Friends page instead | 24 December 2026, and 25 December 2026 |

## Archived pages

Good for the history, the voice and the reasons. They are not plans any more.

- [`voyage-1-brief.md`](voyage-1-brief.md), [`implementation-plan.md`](implementation-plan.md), [`design-book.md`](design-book.md) and [`plan-analysis.md`](plan-analysis.md): the earlier game.
- [`swarm-space-integration.md`](swarm-space-integration.md): moving the game into Swarm Space.
- [`onboarding-to-swarm-space.md`](onboarding-to-swarm-space.md): the design behind Join the crew, now built.
