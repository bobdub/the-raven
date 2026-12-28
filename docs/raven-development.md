# The Raven · development log

Living record of decisions, finished features and remaining work. Update it with every change to the game.

Last updated 25 December 2026 · Save and restore, the two paths and Join the crew · branch `claude/project-thread-jxlljs`

## Newest entries (25 December 2026)

- **The link for a friend is always on show** (bobdub, 28 December 2026: “when I make an invitation to my friend and click the send button it does not make me a link”).
  - **Why:** in a computer's browser that has a share box, **Send it to** opened it and did nothing else. If the box closed or listed no useful app, no link was left behind, and the only copy of it was inside “See the message”.
  - **Now:** invitations, notes, presents, constellations, achievements, likes and voyages all show their link with **Copy the link**. If the browser won't copy, the link is selected to copy by hand.
  - The device's share menu is only offered on phones and tablets (`share.ts`). That covers friend codes and fan stories too.
  - Browser check: `node scripts/invite-link-check.cjs`. The share box is simulated, so Windows' own hasn't been tried.
- **Friend codes, and liking each other's achievements** (bobdub, 28 December 2026: “allow the profile to assign a 8 digit id code that you can send to a friend so the you can like each other's achievements on the app”).
  - **The code** is on the You page and under “Add a friend by code” on Friends. It is eight digits, made on the device when somebody asks for one, and the last digit catches a slip. Two codes together make the friendship's id, so both apps reach the same one without a link, and only one of the two people has to type.
  - **What a code can't do:** there is no server, so it finds nobody and shows nothing, even to somebody who guesses it.
  - **Showing and liking:** “Show an achievement” wraps up to twelve prizes, treasures, ticket stubs, flags, trophies or Ember's ages. They travel in a link the player sends, as notes do, and so does the like that comes back. Likes say who and never how many, and earn nothing.
  - **In the link:** ids that the friend's app looks up, a note if there is one, and the friendship's id, which for these friendships contains both codes. Never goals, days or what a star was for. A numbered treasure does hint at roughly how many days somebody has been aboard, and the player chooses whether to show it.
  - **Put right on the way:** somebody added from a message, who had never given their own name, could press “Come along” and have nothing kept. They are asked for the name first now.
  - An older version of the app says that these messages came from a newer one. The save has one new optional field, `friends.code`.
  - Rules in `friendCode.ts`, `achievements.ts` and `friends.ts`. Browser check: `node scripts/friend-codes-check.cjs`.
- **Everyday help in the helpline box** (bobdub, 28 December 2026: “a list of helpful resources not just mental health, also parenting, finance or budgeting, mechanic, learning help and stuff”). Under the urgent help, the box lists money, parenting, cars, learning, work, home and food, rights, and who to ask when you're not sure.
  - Five countries, the same ones the old money links covered, and a short list for anywhere. The first country shown is a guess from the device's time zone. Nothing is looked up, sent or kept.
  - When words sound like danger, the box comes up with the urgent help alone.
  - Links and words in `localHelp.ts`, which only `RealHelp` may use. `selfContained.test.ts` checks that. How the links were checked: [`everyday-help.md`](everyday-help.md).
- **How much the crew talk** (bobdub, 28 December 2026, passing on a user's suggestion: “you should be able to choose the level of talkativeness of the crew”). Four levels in Settings on the You page, in place of the old “Crew dialogue” switch: Only if I ask, A few words, Chatty (as before, and the default) and Never stop.
  - The rules are in `talkative.ts`. It changes only what the crew say by themselves. Chats, stories, lessons and journeys come in full at every level, and the danger replies and the helpline box never look at it.
  - An exchange is told whole or not at all. “A few words” keeps one exchange for each thing done. “Never stop” adds one overheard from the next room, and puts “Aboard just now” out on Today, but not on a Rough or Low day.
  - Wrap a new unasked line in `Unasked` (`CrewLine.tsx`), with plain words in `instead` if it carries news.
  - Kept in this browser with the motion switch, not in the save. Somebody who had dialogue off now has “Only if I ask”.
- **Meeting the crew a little at a time** (bobdub, 28 December 2026: “perhaps we are starting with too much information down the side of the app - perhaps we start off with being greeted by bob and then she introduces you to Otto and he takes care of you and slowly over the next two to four week he introduces you to the rest of the crew and other tasks”). Bob says hello and hands over to Captain Otto. The first day has Today, Care and You, with one task. Then Otto's card on the first page introduces one person or thing at a time.
  - **The order, by day aboard:** the star door 2, Bob's adventures 3, Mike and the Crew page 5, Roger and looking round the ship 7, Dan and somewhere to write 9, Friends 11, Lord Edworthy and calendar reminders 13, Robert and two easy ways to start 15, Storyella with videos and stories 17, Botty and the practice wallet 19, Death (mentioned, never present) 21, the crew's jobs and journeys 23, Swarm Space 25. The numbers are in `INTRO_STEPS`.
  - **At most one a day, and never late.** After time away the next one is simply next. “Not today” asks again another day. On a Rough or Low day it waits.
  - **Nothing is locked.** “I’d rather look round by myself” in the welcome leads to the paths and the full tour as before, and **Show me everything now** is on Otto's card and the You page. The 3D doors stay open, and walking up to somebody counts as meeting them.
  - **From the first minute:** the helpline box, the Sick Bay, the mood check-in, breathing, and saving a copy.
  - **Nobody who was here before is affected.** The optional `intro` in the save is only added by the new welcome, and goes when Otto has finished. Without it, everything is open.
  - Until somebody has been introduced, Otto and Bob say the lines on Today that would have been theirs. Botty and the last introduction ask whether to add the wallet and Swarm Space paths, once, and no is an answer.
  - Rules in `intro.ts`, words in `introLines.ts`, screen in `RavenIntro.tsx`. Browser check: `node scripts/intro-check.cjs`.

- **The crew's screen is on the other side of the cabin** (bobdub, 28 December 2026: “in the cabin put the screen to talk to crew on the opposite side of the room”). It hangs over the desk, between the porthole and the galley door, and **Watch DWMW** stays by the bunk. It is about three quarters of its old size, to fit that gap. The globe of sea with three fish, for those who have it, moved to the crew screen's old place so that it isn't in front of it.
- **Your people, in the Sick Bay** (bobdub, 26 December 2026: “a place there for someone to record all theri numbers”). Each person has a name, what they are to the player, a number to press and a note, and appointments that also show in the reminders. Kept as the optional `sickBay.people`, and `who` on a reminder, so older saves and copies open as before. The suggested roles in `ROLES` are the one place outside the helpline box that names people like doctors. See [the privacy review](sick-bay-privacy.md).
  - It moved from the Care page to the bottom of every page, on every path, so “people always have it withinn eyesight”. No line, crew member or notice points at it: “we will not harass people about it” (bobdub, 26 December 2026).
- **The app is self-contained** (bobdub, 26 December 2026: “apart from the one box at the bottom of the page that offers to find a local helpline - there must be no other mentions of external help”).
  - **Taken out:** doctors and pharmacists in the crew's replies, breathing, the Sick Bay and Life Support; Bob's pointer after a low check-in; the closed box beside a heavy chat; emergency numbers and helplines in the helpers' guides and beside a friend's worrying note; money advice links; scam reporting links and “tell your bank”.
  - **Changed to fit:** asked about medicine, the crew say they don't know and won't guess. Life Support's message about tablets is now about washing-up, because there was no safe answer to give without sending somebody elsewhere.
  - **Kept, on Claude's recommendation:** words that sound like danger are still noticed, on the device. The character answers in their own voice, and the one box comes up open. Don't remove it without asking bobdub.
  - `selfContained.test.ts` fails if any other part of the app mentions outside help.

- **A guide to joining the Swarm community** (bobdub, 26 December 2026: “we want to make it so that we have a guide to joining the swarm community on swarm-space”). Six steps at the top of the Join page: make an account, save the way back in, look round, say hello, join a project, and come back.
  - It works for somebody who knows nobody there. The visit with a friend is still below it, one button away.
  - The sign-up link goes to Swarm Space's own form and then its shared feed, not the 3D world.
  - A tick keeps somebody's place, in the optional `paths.community`. It earns nothing and can be taken off.
  - Words in `community.ts`, screen in `RavenCommunity.tsx`. Every step was tried first ([what was tried](plan/swarm-space-steps.md)). Browser check: `node scripts/community-check.cjs`.

- **The menu is at the top** (bobdub, 26 December 2026: “the menu should be at the top”). Today, Care, Crew, Stars and More sit above the page instead of under it, and stay in view while the page scrolls. Beside the 3D room they are at the top of the pages, and on a phone at the top of the half under the room. With the keyboard and a screen reader the menu now comes before the page. Whatever scrolls keeps room for it, so a heading that Find lands on isn't behind it. Browser check: `scripts/menu-check.cjs [base] [folder]`.
- **Episode quests and quizzes** (bobdub, 25 December 2026: “a little quiz that is funny and teaches something”). 18 videos on the creator shelves each have a quest from their story and three questions, open to everyone from the first visit. Watching still earns nothing and isn't asked about. Quests are catalogue jobs with the room `episode`, kept in `episodeLines.ts` and found by `catalogueQuest`. A finished quiz adds its video id to the optional `episodes.stubs`. Facts and their sources are in [`episode-quests.md`](episode-quests.md). Browser check: `scripts/episodes-check.cjs`.

**Everything together again (25 December 2026).** The helpers, shared sky, episode quests, timelines, fan stories and practice token economy were checked as one app, with a save made by the version before.

- A quest from an episode leaves the list the day after it's done. Before, trying all 18 would have left 18 more goals on every day's list. It can be taken on again.
- A one-off goal somebody had done on an earlier day stays until it's done again. It used to vanish overnight.
- Two years with every quest done twice bring the same treasures and dubbloons as two years without (`longVoyage.test.ts`).
- **Published:** `6b2c39b` (up to pull request 114) on 25 December 2026. On the live page, the goals, paths, small screens, reliability, wallet, together, episodes, helpers, shared sky, stories, timelines and friends checks pass.

### Other timelines

bobdub said yes to “crew journeys from your unmade scripts, where things went differently”.

- **Six timelines, four journeys each:** Bob and the bees (being good company for yourself), Mike and the prison full of wallets (the jobs that never stay done), Captain Otto and the wooden Raven (getting ready), Roger and the river (taking your time to answer), Botty and the story machine (saying what you'd like), and Dan with Mike's machine that's never wrong (not knowing how it'll turn out). Each has its own job. After the fourth, each journey is a short visit to another timeline, from ten more scripts.
- **When they open:** once the first ordinary journey with the crew is home, for whoever has been talked to, and Bob. They're under the journeys on Crew.
- **Same rules** as journeys with the crew, and still one person at a time. Each brings 10 dubbloons, however long, because six more places to begin would otherwise pay faster than staying with one friend. Never stopping for two years brings about 1,800, and the shop still holds more than that and Bob's together (`timelines.test.ts`).
- **Prizes** stand on a ledge over the cabin desk.
- **Death isn't in any of them.** The river and the people having tea touch on souls in the scripts, and here they don't.
- Words in `timelineLines.ts`, jobs in `timelineJobs.ts` (room `timeline`), rules in `sailings.ts`. Saved in `sailings`, with no new fields. Check: `node scripts/timelines-check.cjs [base] [folder] [phone|large|ship]`.

### Stories by fans

bobdub said yes to “a way for fans to write a crew adventure and send it to you. You'd choose which ones go in”.

- **On Crew**, in a fold of its own: stories to read, a place to write one, and a box to open one somebody sent. Everyone has it, whichever paths they chose.
- **Writing:** scenes, who speaks and what they say, characters of your own, and a choice for the reader if you like. “How the crew talk” is there to help. Drafts are kept with the voyage.
- **Sending:** still no server. The app turns the story into plain words, and the writer copies it, shares it or saves it as a file. The first place to post one is the comments under [the fan stories video](https://www.youtube.com/watch?v=zoVeuwdDSG4) (bobdub, 26 December 2026), with a button that copies the story and opens it. The writer picks the name to show, and has to tick the permissions first.
- **Saying yes:** bobdub tells Claude which one, and it is added as one text file. The steps, credit and permission are in [`fan-stories.md`](fan-stories.md).
- Writing one earns nothing, on purpose. The example, “The Extra Door”, was written for the app.

### Calmer first screens

bobdub picked suggestion 7, “show less at the start”. Things are folded away or shown once they're reached. Nothing was removed.

| Things to press, with all three paths on | Before | Now |
| --- | --- | --- |
| Today, first day | 38 | 12 |
| Today, after a month | 47 | 17 |
| Crew, first day | 61 | 25 |
| Crew, after a month | 75 | 34 |
| Buttons in the bar | 8 | 5 |

- **The bar has at most five buttons.** Today and Care, then the paths somebody chose, then Crew and Stars while there's room. The rest are on **More**. Paths that need five pages or fewer have no More.
- **Find anything in the app**, on More (or on You when there's no More), lists everything by name and goes straight to it. What hasn't been reached yet says how it arrives.
- **Folds:** “Not sure where to start?” (What would you like?), “Around the ship” (Aboard just now, Look around), “Voyages that go further”, “Go somewhere with one of them”, “Something to watch”, “The crew's jobs and stories”, and “Every star, and your marks”. Each stays as it was left until the app closes. A harder voyage under way opens its own, and so does the key or the last page of Botty's story.
- **One task** shows Make it smaller and Later. The other choices are behind More choices.
- The invitation to go on journeys is on Today until the first one is finished, then on Crew.
- Pages, bar and finder: `pages.ts`. Folds and More: `RavenTuck.tsx`. A new part of the app needs a line in `FINDS`; `RavenTuck.test.tsx` follows every line to where it leads.

### Goals that last

bobdub chose suggestions 8 to 11 of [“How The Raven could improve”](https://claude.ai/artifact/3GYfmfTfZKJWuS4dwFBjNr) on 25 December 2026.

- **Asking before the pace rises (11).** This replaces the pace that rose by itself, from 21 December. Two steady weeks now only make Captain Otto ask, and the card says what would change. A yes starts the next morning. “Not now” is left alone for 30 days, and “Keep it gentle” means he never asks. Easing is still automatic.
- **Nothing earned changes.** Each save notes the day after its last one under the old rule (`pace.from`), and every day before that keeps the rises it had. `longRun.test.ts` checks tiers, stars and clusters on both sides.
- **A way back (9).** After 7 days with nothing logged: carry on, just three things, or a fresh list. Goals taken off this way rest, whole, under “Off the list”, and come back one at a time or together.
- **Second nature (9).** A goal done 10 times or more can be retired, with a small send-off. It isn't suggested, only offered in the goal's own menu.
- **After something you already do (10).** “After I put the kettle on” shows above the goal. The app says new habits often take months, from [a review that found about two months at the middle of the range](https://pmc.ncbi.nlm.nih.gov/articles/PMC11641623/).
- **Reminders (8).** The app makes a calendar file on the device, and the calendar does the ringing. It starts with plain words, because a calendar can be shared, and nothing in it names The Raven. The app keeps no note of it, so it can't change or remove one later.
- **Where they are:** the question about the pace and the way back show on Today only when there is something to answer, and never on a Rough or Low day unless the list is asked for. The rest is in a goal's own menu, under “Off the list” below the list, and under Reminders on You. Check: `node scripts/goals-check.cjs [base] [folder] [phone|large]`.
- Rules in `longRun.ts`, `pace.ts` and `calendar.ts`, words in `goalLines.ts`, cards in `RavenGoals.tsx` and `RavenCalendar.tsx`. Saved as `pace`, `aside`, `back` and a goal's `after`, all optional.

### Practising a token economy (25 December 2026)

bobdub: token rewards, bounties and the donation board will be real in Swarm Space, “so we need to bring the system onboard so we can start learning what it means to be part of a token economy”. This changes the 24 December decision for practice only.

- **On the wallet page:** take a turn, the bounty board, a bounty of your own, the donation board, and a record of where every token went. Weeks pass only when pressed.
- **The token is written SW🐝RM**, and read out as “practice SWARM”. bobdub: “for the practice tokens you can replace a letter with a emoji or picture” (26 December 2026). Players can put a picture in their own token too. **Every other token uses its real name with a picture in it,** by network, from “use all the correct names for tokens we will encounter in the ecosystem … but indicate that they are practice ones by using an image” (26 December 2026). There is a new activity, Which network?, and a list of the names. See [the wallet page](wallet-learning.md#names-and-networks). It works only in the app and can’t become SWARM. Goals, stars and self-care never earn it, and nothing on the page says a token will be worth anything.
- Saved as `paths.purse.tavern`, optional. One that doesn't add up starts again, and the rest of the save is kept.
- What it copies from Swarm Space, and where it is simpler, is in [`wallet-learning.md`](wallet-learning.md). Check: `node scripts/wallet-check.cjs [base] [folder] [phone|desktop|large]`.

### Showing a friend a constellation (25 December 2026)

bobdub said yes to the shared sky: show a friend a constellation by its name and shape, and never the goals behind it.

- **How it goes:** on the Friends page, “Show a constellation” wraps a name, a shape and a note if they like. It travels as the same kind of link as a note. What friends have shown stays under “Your friends’ sky” until it's taken down. It brings no star or dubbloon.
- **What would have told:** a constellation's legend comes from the part of life most of its stars came from, and everybody's app holds the same legends. So the shape in the window, and every name Captain Otto offers, says which part of life it was. The Kettle is always food and drink.
- **So the friend gets another shape.** The player picks one of twelve that belong to no part of life and are in nobody's own sky. The first one offered is chosen at random. Captain Otto's names aren't filled in or accepted, in any numbering or spelling with the same letters. A name the player made up is filled in for them to check, because only they know what it gives away.
- **In the link:** two random ids, the player's name, the constellation's name and the shape, with the note if there is one. Not the day it formed, its number, its legend or its stars. The friend does learn that the player has a constellation, which takes seven different days.
- Shapes and the check on names in `sharedSky.ts`, the rest in `friends.ts` and `RavenFriends.tsx`. Saved with `friends`; older saves open as before. An older app says that the message is from a newer version.
- The link code is now in `wrap.ts`, for any part of the app that needs one.
- Check: `node scripts/shared-sky-check.cjs [base] [folder] [phone|large|desktop]`, 15 checks with two people in two browsers.

### The lore is gospel (26 December 2026)

bobdub: “I really really want the lore of DWMW to be gospel.” The rule is at the top of [`dwmw-canon.md`](dwmw-canon.md) and in `CLAUDE.md`. Every line in the app was read against the show's own episode descriptions, and what disagreed was changed: Mythtropica is a golden planet with glass bridges and eyes in its clouds, Death and Storyella are married, his tutorial is four minutes long, and dubbloons have Bob's face on them. Harder voyages and crew journeys now say that they are new stories and not from the show. No saved name or id changed. Histories the show doesn't have, such as the tavern's fire and The Raven's builders, came out of the stories for a morning, and went back in when bobdub asked for the old versions. Botty's last note used to say the wallet was with a friend. bobdub chose to change it, and it now says that nobody knows, and to bring a friend. bobdub then said “its ok for us to add to the story and make new stories”, so new stories no longer wait for a yes. They are listed on the canon page under New for The Raven. Later the same day bobdub said “its ok for there to be contradictions and alternative timelines - everything can be accommodated - treat it as an open source project”, so the rule no longer bans contradicting the show, and nobody needs to pick the true version. bobdub also said the app may use story from all their scripts, released or not, and the canon page now has what those say.

**Everything together (25 December 2026).** Suggestions 1 and 3 to 12 were built side by side, then checked as one app. A save made by the version before opens whole. Two things needed changing:

- Ember is in “Find anything in the app”.
- Coming back after a break asks one question first. The supply boat, a constellation to name and the suggestion to save a copy wait until it's answered.
- **Published:** `17ec459` (pull requests 90 to 102, and 104) on 25 December 2026. On the live page, a copy in the older format opened, and the goals, paths, small screens, reliability, wallet, together, sailings, trips, Ember and friends checks pass.

**Journeys with every crew member.** bobdub: “are there journeys with any of the other crew members?”, then “yes, build both” (the other is caring for Ember).

- **Who and where:** nine journeys, each good for one strength. Otto's desert (carrying on when you can't see the end), Mike round the hull (dealing with things while they're small), Roger's missing deck (noticing), Robert's castle (having a go), Lord Edworthy's east wing (facing what you dread), Dan's meadow (patience), Storyella and the light (enjoying something unearned), Botty's help desk (asking for help), and Death fetching milk (being there for somebody). Bob keeps the five places she already goes.
- **How they go:** one small job on 3 different days, then 4, 5 and 7, then a day longer each time up to 12. The same rules, sizes, plans and “Keep it gentle” as harder voyages, from the first one. Each day that counts brings a small scene from the road.
- **When they open:** once the person has talked to that crew member, and Death's only once he's been invited. His never leaves an ordinary road with people living on it, on purpose: a self-care app shouldn't invite anybody to travel somewhere far off with Death.
- **One person at a time.** Another can be left for now and picked up later with its days kept.
- **Rewards:** 10, 15, 20 and then 25 dubbloons, a page of the story, and a prize for a new ledge over the bunk. Never stopping for two years brings about 2,000, less than half of what Bob brings home, and the shop still holds more than both together (`trips.test.ts`).
- Words in `tripLines.ts`, jobs in `questCatalogue.ts` (room `journey`), rules in `sailings.ts`, pages in `RavenSailings.tsx`. Saved with `sailings`; older saves open as before. Check: `node scripts/trips-check.cjs [base] [folder] [phone|large|ship]`.

**Friends.** bobdub said yes to presents and voyages together, and asked for “a way to buddy up and give support - not seeing each other live - but being able to get notes and send encouragement or love or strength - a whole range of emotional support actually - and lots of gratitude - so it should be third party but contact”.

- **How it travels.** There is still no server and no account. The app wraps things as a link that the player sends however they normally talk, and the friend's app opens it, from the link or by pasting the message. The contents come after the `#`, which browsers don't send to a website. The link isn't locked, so whoever has the message can read it, and the page says so. Each friendship has its own random id.
- **Notes:** twelve kinds, with thanks first and with the most ready words. Ready words are only a start, and never replace what somebody has written. Every note had goes in a box to read again, and Today offers one on a Rough or Low day.
- **Asking:** seven things to ask for. The message says it plainly, so the friend needn't open the app to help.
- **Presents:** anything in the shop, paid for in full by the sender. If the friend already has one it becomes its dubbloons, so no treasure is made or lost. A thing from a later supply boat brings only itself.
- **Voyages together:** 5, 10 or 20 different days each, any size of job. The friend only hears that the days are done. Both get half of a prize, whoever finishes first. Twelve places, and they can be made again.
- **Nothing is counted.** Notes bring no star or dubbloon, and nobody is shown who hasn't written back.
- **Danger.** The player's own notes are checked as everywhere else, with a line asking them to ring their friend too. When a friend's words sound serious, the crew stay out of it and the app says how to help.
- **What it can't do:** tell somebody that a note has come, or show that one was opened. That needs a server or Swarm Space, and is bobdub's decision. On an iPhone, a link opens in the browser and not in the home screen copy, so the message says to paste it there.
- Rules in `friends.ts`, words in `friendLines.ts`, page in `RavenFriends.tsx`. Saved as `friends`; older saves open as before. Check: `node scripts/friends-check.cjs [base] [folder] [phone|large|desktop|ship]`, with two people in two browsers.

**Made to last for years.** bobdub: “people could be using the app for 2 or more years - so they need an ongoing involvement”, and “a person could have 20 small self care goals a day … I don't want rewards to become so plentiful that they are not worth getting … it should be long term not a superficial fad”.

- **Before:** at the starting pace, twenty goals a day brought 4 clusters and 4 treasures a day, so all 14 treasures were gone in under four days. Bob's 15 stories and the 10 cabin things ran out within months.
- **Rewards follow days.** Every goal still earns its star. From 27 December 2026 there is at most one cluster a day (`DAY_RULE_FROM` in `rewards.ts`), and treasures come after so many different days, two for the first and then a day longer each time up to three weeks (`treasureGap`). Three goals a day and twenty bring the same treasures and dubbloons. Earlier days keep the old rule, so nobody loses anything.
- **What carries on for good:** 44 treasures over about two years of days, then Robert's teaspoons. Bob's adventures: 84 happenings with 29 ways of setting off, and 20 return visits to the show's places. Friendship levels at 30, 100, 250 and 500 days, each with something new to hear. A light round a finished mark every 30 days. Twelve uncharted voyage stories instead of four.
- **The shop:** six grand things that change the cabin itself, from 150 to 1,500 dubbloons, and a supply boat with one new thing every 30 days. Boats that came while somebody was away left their things too. The boat also says what the last 30 days held.
- **A long list:** several goals at once, one on each line, or from a page of ideas; every day, some days, once a week or just once; sorted by morning, afternoon and evening if the person wants; one line each with everything else behind one button. It holds 60 goals. The app remembers whether the whole list or one task was showing.
- **Look back** (Stars): a calendar by month, what was in each day, how often each goal has been done, every month so far, and a year ago today. No percentages, scores or comparisons. A goal taken off the list keeps its name in the log, from now on.
- **From Finch:** its [approach](https://help.finchcare.com/hc/en-us/articles/37935669335309-Our-Approach-to-Self-Care) is small daily actions, a companion that grows with the person, and a routine they can shape. Those are kept. Its [streaks](https://help.finchcare.com/hc/en-us/articles/37780736136205-Understanding-Streaks) and limited-time events aren't, because of the rules in the plan.
- **Checked** by playing 730 days at 20 goals and at 3 (`longVoyage.test.ts`), and in a browser from a two-year save (`node scripts/years-check.cjs [base] [folder] [phone|large|ship]`). Long saves were made faster: the scene after a tick and the star book no longer slow down with the number of stars.
- Still finite: wallet trophies and Raven Gems. That path is a course, and is meant to finish.

**Harder voyages.** bobdub: “after each journey is done another more difficult journey version must replace the journey - or voyage - so they are repeatable and each one gives better rewards - bigger and more colourful with more backstory and more difficult to earn - all aimed at strengthening willpower and resilience while receiving encouragement and motivation”.

- **Which voyages:** the seven with something for the player to do: the two story chapters and the five places Bob goes. Her ten other adventures have no job, so they stay as they were.
- **How hard:** 3 different days at any size, then 5 at the usual size, then 7 with 2 at the bigger size. After the fourth they go on for good, a day longer each time up to 12. The chapters ask for different jobs too. “Keep it gentle” lets every size count.
- **Willpower and resilience:** from the third, the player picks an “if this gets in the way, I’ll do that” plan before setting out. Days needn't be in a row, nothing runs out, and coming back after a gap is noticed.
- **Rewards:** a prize that gets bigger and gains colours, 15, 25, 40 and then 10 more dubbloons each time, and another page of the story. Prizes stand on the cabin shelf and on Stars.
- **Encouragement** is the app's own voice and only says what the player really did. The crew keep to their scenes.
- Rules in `sailings.ts`, words in `sailingLines.ts`, pages in `RavenSailings.tsx`. Saved as `sailings`; older saves open as before, with a harder version waiting for whatever is already finished. Check: `node scripts/sailings-check.cjs [base] [folder] [phone|large|ship]`.

**The crew talk like the show again.** A visit as somebody having a hard week found the chat asking counsellor's questions and giving advice. Of 700 chat replies, 7 had a second crew member in them. bobdub said it was off course and agreed the style from three samples. Now:

- All ten characters' chat replies are small scenes between the crew, in `chatLines.ts`. There are fewer of them, and each is a scene.
- “What is this app?” and “I lost my job” have answers of their own.
- Every nudge in the pep talks is rewritten, with the stories that gave somebody an invented past and the lines that read like a poster (`pep.ts`).
- Five crew job lines that were mottoes are rewritten (`questCatalogue.ts`). The other scenes were checked and kept.
- The style and bobdub's examples are in [`dwmw-canon.md`](dwmw-canon.md), “How the crew talk”. `chatStyle.test.ts` checks the parts a test can.
- The app's own words about danger are unchanged.
- He is always “Lord Edworthy”, in every line, label and button (bobdub, 26 December 2026).
- bobdub said to publish on 26 December 2026 (PR 81).

**Danger in other words (PR 79).** The app notices more ways of saying it, in every box people write in. Published as `36d7158` on 25 December 2026.

**A clearer welcome, and company first (26 December 2026).** bobdub asked for all three.

- The first screen says what the app is, in one line, on phones too.
- The check-in uses plain words for adults: Rough, Low, So-so, Good, Great. The weather names and pictures are gone. Older check-ins show the new words, and saves are unchanged.
- After Rough or Low, the crew offer company, and Today puts the list and its jobs away until “Show my list” is pressed. Reminders the person set still show. Sitting with the crew earns nothing and isn't kept (`COMPANY` in `careLines.ts`).

## Entries from 24 December 2026

- **Three workstreams.** bobdub asked for one short current plan, archived decisions, one remaining-work list, and three workstreams on separate branches. The plan is [`plan/current-plan.md`](plan/current-plan.md). Nothing merges or publishes without bobdub's approval.
- **Published:** `2889983` (pull request 57, the first three wallet activities) went live when bobdub asked for it. The paths check passes on the live page.
- **Offline play moves on with the app (PR 73).** The worker's own file never changed between publishes, so browsers never replaced it, and offline people got the first version they ever visited with their newer save. The build now stamps it. A new version is only used once its pages and scripts have all arrived, the one before is kept for tabs left open, and a page that takes over five seconds opens from the device. Check: `node scripts/update-check.cjs [build folder] [an earlier build folder]`, which serves the builds itself.
- **Awkward screens (PR 74).** Bigger links for Find a Helpline and the top of `/raven`, no sideways scroll on You at 200% text, and a loading line that can be read. Check: `scripts/small-screens-check.cjs`.
- **Raven Gems and money advice (PR 75).** Gems buy small things for the practice wallet from Botty's shelf, and the wallet path links to money advice in five countries.
- **Published:** `3ea51d7` (pull requests 76 and 77) on 25 December 2026. On the live page, a save from 24 December opened with its star, the new version opened offline, and the hands, paths and small screens checks pass.
- **Danger said in other words.** Trying the live app as somebody having a hard week, “I wish I could go to sleep and never wake up” got a joke about a kettle and “I just want it all to stop” got small talk. `chat.ts` now hears many more ways of saying it, for all ten crew. The same check covers every other box people can write in (`RavenDanger.tsx`), except secret phrases. It still matches English phrases, so it can still miss things.
- **Things to press aboard (PR 77).** Six buttons in the control room (one does nothing, and Roger won't say which), a kettle that Botty answers from, the bread bin and cups in the galley, and a brass speaker in the cabin. They work in the ship and under “Press something aboard” on Today. Nothing is scored or saved (`roomThings.ts`). Roger, Robert, Edworthy, Dan, Botty, Death and Storyella have silent moving pictures made from their approved stills by `scripts/art/move-portraits.py`, about 1.8 MB more for offline play. New lines are Proposed in `docs/dwmw-canon.md`.
- **Published:** `57f39ea` (pull requests 73 to 75) on 25 December 2026. On the live page, a browser that opened an old version offline before the publish opened the new one after it. A save from 24 December opened with its star, and the small screens, wallet, paths and reliability checks pass.
- **Merging and publishing.** bobdub, 25 December 2026: “merge the PRs when they are ready - so not wait on me” and “publish when it needs publishing”. The app reliability workstream does the publishing.
- **Published:** `c2f6c99` (pull requests 71 and 72, Death's videos) went live on 25 December 2026 when bobdub said yes.
- **Published:** `44932a9` (pull requests 68 to 70) went live on 25 December 2026 when bobdub asked for it. On the live page, a save made on 24 December opened with its star, and the paths, reliability and hands checks pass.
- **Published:** `a8b5f7d` (pull requests 58 to 67) went live when bobdub asked for it. The checks passed on `main` first, except the together check, whose result was only read on the live page. On the live page, a save made in the version before opened with its star and paths, and the paths, wallet, reliability, together and hands checks pass.
- **A damaged save can be replaced by a copy (PR 62).** `replaceDamaged` in `save.ts` moves the damaged record aside in the same step as storing the new one, and `DamagedSave` in `RavenBackup.tsx` is the screen. Starting again deletes the records set aside too. `LostScene` in `RavenWalk.tsx` opens the plain pages when 3D goes away for four seconds. Check: `scripts/reliability-check.cjs [base] [folder] [phone|desktop]`.
- **Screen readers and keyboards keep their place (PR 62).** `useBoardingFocus.ts` starts at the ship's name on coming aboard. The first page after Bob's welcome, and each step of saving or opening a copy, takes the focus when the button just used goes away. A phrase that won't do sends the player back to its box with the reason attached. Portraits beside a speaker's name are no longer read out. Check: `scripts/reliability-check.cjs`.
- **Saved copies check the player's own token (PR 62).** A copy from the wallet path still opens with its token, and one with a broken token is refused.
- **Star choice (PR 60).** “all self care tasks are marked achieved with a gold or a silver or a green star - the user assigns their own start to the goal they choose according to their own criteria which are not shared” (bobdub). It replaces star ranks and the automatic Silver Star, which is now the star cluster and is saved as before. Check: `scripts/own-stars-check.cjs`.
- **Bob (PR 60).** “bob goes and lies down after she greets a new user” (bobdub).
- **Wallet activities (PR 61).** Nine more, making twelve. What to accept, and where the Swarm papers and code differ, are in `docs/wallet-learning.md`. Check: `scripts/wallet-check.cjs`.
- **Adults only, everywhere (PR 67).** bobdub chose “Everywhere, old game too”. `AdultGate.tsx` asks at `/raven` and `/dock.html` before anything is drawn or any save is opened. The parts Swarm Space can use, such as `RavenDock`, don't ask. Check: `scripts/reliability-check.cjs`.
- **DWMW world (PR 64).** Pictures of Bob in the five places, shown with her stories. In the crew chat: hand Dan two things, ask Robert's orb for a puzzle or give up, play Otto's bass (sound only when a string is pressed). None of it is saved or scored. Storyella flies in the tavern, which gains a fire with a pot, candles, mugs and the four sky charts. Check: `scripts/hands-check.cjs` (phone, or ship as the third argument). The wording and drawings are Proposed in `docs/dwmw-canon.md`.
- **DWMW world (PR 65).** Captain Otto sits by the tavern fire with his bass as a 3D figure, and pressing him starts a talk. Each creator shelf has a plain sign on its spine and beside its name in the ship log, drawn for the app and not the creators' logos.
- **DWMW world (PR 66).** Mike stands in the control room and Dan sits in the tavern as 3D figures, after their approved pictures. The approved pictures and screens stay.
- **DWMW world (PR 69).** bobdub loves the 3D Otto, Dan and Mike, so Roger, Robert, Edworthy and Death follow in the same style. Death is in the galley only once the player has talked to him.
- **Creator shelves (PR 70).** bobdub gave the channel addresses for Mescaline City Blues, The Wonderful World Of Weirdness (now spelled the channel's way) and Navakavada. Their shelves have videos. Conspiracy and horror series were left off, because this is a self-care app.
- **Death's videos (PR 71).** bobdub: Death is central to the show, so his videos belong on the shelves. Adds the Death's Throne series and six Mescaline City Blues songs that PR 70 left off for their titles.

## The self-care app (24 December 2026)

This repository is now bobdub's own self-care app. The plan is [`self-care-app.md`](self-care-app.md); where older sections of this log disagree with it, it wins. Those sections describe the earlier game, which still runs at `/dock.html` and `/raven`.

**First version, finished:** the app opens at `/` with five pages (Today, Care, Crew, Stars, You), a treasure with each Silver Star, no tokens, and no mention of Swarm Space. It can be added to a phone's home screen and works offline after one visit. It uses the same private save as before, so stars carry over.

**Bob, care and Ember, finished:** Bob's welcome and adventures, the mood check-in, breathing, reflections, friendships, and Ember from egg to hatching. Rules in `src/lib/raven/care.ts` (saved as `voyage.care`), words in `careLines.ts`, screens in `RavenCare.tsx`. Ember links to four of MindsGaming's Embers books on Wattpad.

**Caring for Ember, finished (25 December 2026):** bobdub: “can you care for Ember and evolve her by caring for her?” Rules in `src/lib/raven/ember.ts`, saved as the optional `voyage.care.ember`; words in `emberLines.ts`; the card in `RavenEmber.tsx`; her pictures drawn from numbers in `RavenEmberPicture.tsx`; the cabin figure in `RavenEmberFigure.tsx`. Her nature is worked out on the device from the goals' life areas and a few English words in the player's own goals, and only the result is kept, so later changes to the list don't change who she was. The numbers, natures, words and pictures are Claude's, for bobdub to approve. Check: `scripts/ember-check.cjs [base] [folder] [phone|large|ship]`.

**The ship is back, finished:** arriving in the meadow (`RavenMeadow.tsx`, `RavenArrival.tsx`), the portal, and the 3D cabin, control room and galley (`RavenShip.tsx`, using the earlier `RavenCabin.tsx` with its new `home` option). Treasures and Ember have places in the cabin (`RavenKeepsakes.tsx`). The Crew page shows everyone in their own picture, with six more from bobdub's art pack. The 3D loads separately, so the pages still open without it. Browser checks: `scripts/ship-check.cjs [base] [folder] [desktop|phone]` for the ship and `scripts/app-check.cjs` for the pages alone.

**Voyage 2, finished (published 24 December 2026 from af569b8):** crew jobs (`trails.ts`, catalogue room `trail`), what would you like (`intentions.ts`), marks (`sigils.ts`), star editions and sheets (`starBook.ts`), the last page (`LAST_PAGE` in `rooms.ts`, saved as `voyage.lastPage`) and the Sick Bay (`sickBay.ts`, saved as `voyage.sickBay`). Screens are in `RavenTrails.tsx` and `RavenSickBay.tsx`. Both save fields are optional: a save made by the published version `831ffc6` opened unchanged. What it does is in [`self-care-app.md`](self-care-app.md), and the review is in [`sick-bay-privacy.md`](sick-bay-privacy.md).

**Writing to the crew, finished (24 December 2026, waiting for bobdub to try it):** a chat on the Crew page with Otto, Mike, Bob, Roger, Robert, Edworthy, Dan, Storyella, Death and Botty. `src/lib/raven/chat.ts` works out what a message is about (about 30 subjects) and keeps the conversation; `chatLines.ts` has every reply, by character; `RavenChat.tsx` is the screen. The danger check runs before everything else and is tested in `chat.test.ts`. It matches English phrases, so it can miss things said another way. Remaining: bobdub to approve the lines, which are Claude's.

**DWMW continuity pass, finished (24 December 2026, in a pull request, waiting for bobdub):** the reference is [`dwmw-canon.md`](dwmw-canon.md), with the audit of nine files, what is only proposed, and the questions still open for bobdub.
- Mike is himself again. He is sometimes a dragon, but never Ember (bobdub, 26 December 2026). Ember is her own little blue dragon with her own pictures.
- Botty is one of ten friends, with talks, and stands beside his chest and on the tavern bar (`RavenBotty.tsx`).
- Invented histories, wallet hints and lecturing lines are out of `pep.ts`, `careLines.ts` and `chatLines.ts`.
- Otto's philosophy, Edworthy's advertising, Robert's puzzles (`PUZZLES`) and Dan's third thing (`THIRD_THING`).
- The tavern door is a teleporter, open once Bob has met the player (`RavenTavernDoor.tsx`). The floorboard, its jobs and the paw prints still wait for the chapter.

**More of the show aboard, finished (same pull request):** the creator shelves (`creators.ts`, `RavenCreators.tsx`, the rack in `RavenBridge.tsx`, and a chooser on the tavern screen), Bob's five places (`places.ts`, `PLACE_TRIPS` in `careLines.ts`, catalogue room `place`), and life aboard (`shipLife.ts`, `RavenLife.tsx`). Places and keepsakes are worked out from the adventures heard and the jobs done, so the save has no new fields. A save made by the published version `af569b8` opened with its stars, friendship and egg, and Bob's next adventure was Pirate Bay.
- **Combined with pull request 51** on `claude/project-thread-trrbbk`, and everything checked together. Merge 51 first, then 52.
- **Resume at:** bobdub's answers to the questions in the canon reference, then links for the last three shelves, then pictures for the five places.

**Bob's greeting, finished:** Bob gets up and greets each arrival (`RavenBob.tsx`, used by the cabin's `home` option). She used to lie facing away from the player.

**Hosting, live:** last published 24 December 2026 from `7ba8eb9` (Creator Tokens wording), and before that from `256bcd2` (save and restore, the two paths, Join the crew, and the DWMW work), each when bobdub said “publish”. The paths, app and ship checks pass on the live page, and a save made in the version before it opened intact in this one. First published the same day from `831ffc6`; the ship checks pass on the live page at computer and phone sizes. It is its own page on GitHub Pages, linked from the Bob's Raven project in Swarm Space (bobdub, 24 December 2026). `.github/workflows/publish.yml` puts `main` at `https://bobdub.github.io/the-raven/`. It only runs when started by hand, and needs Pages switched on first (Settings, Pages, Source: GitHub Actions). The app was checked from a `/the-raven/` folder, online and offline.

**What the app is for, decided:** it teaches people to be self-sufficient enough to use Swarm Space with their friends, and the shared ship there is for people who graduate from it (bobdub, 24 December 2026).

**Two separate paths, decided:** “the self care and the onboarding are separate issues and a user can choose one or both - they run together but seperately” (bobdub, 24 December 2026). Neither path waits for, rewards or pushes the other.

**Names, Swarm Space and age, decided:** “its adults only swarm space is part of it all we can call it my voyage and join the crew” (bobdub, 24 December 2026). Self-care is **My voyage** and learning Swarm Space is **Join the crew**. The app can name Swarm Space. Claude has read “adults only” as the whole app, at 18 or over. None of this is in the app yet.

**Save and restore, built (24 December 2026, waiting for bobdub's review):** **You**, then **Save a copy**. The file holds the whole save, written pages and Sick Bay notes included, so it is always locked with a phrase (AES-GCM, with a PBKDF2 key). Only the date it was made can be read without it, and nobody can reset it. Opening a copy says what is inside, replaces nothing until asked, keeps the old voyage unless the new one is safely stored, and can be undone until the page is left. It works offline, and from Bob's first hello (**I've been here before**). Rules in `lockbox.ts` and `backup.ts`, `replace` in `useVoyage.ts`, screens in `RavenBackup.tsx`. Parts a newer save adds are kept, but add their shape to `voyageShape` in `backup.ts`.

**Keeping stars from being lost, built (25 December 2026, suggestion 12):** two things, both in `RavenBackup.tsx`.
- **The browser is asked to keep the voyage** as soon as a change is saved with a star in it, once in each visit (`askToKeepQuietly` in `save.ts`). Chrome, Edge and Safari answer without showing anything. Firefox shows its own question, so there it is only asked after a press: **Ask this browser to keep my voyage** on the You page, saving a copy, or opening the Sick Bay. The You page says plainly whether the browser agreed. A yes doesn't cover someone clearing the data or losing the device, and nothing found says it stops Safari's clearing after 7 days without a visit, so that warning stays.
- **`CopyReminder`** suggests saving a copy a week after the first star, if there is something from at least three different days. It then rests for 90 days after a copy, a “Not now” or opening a copy. The dates stay in this browser, not in the save. The numbers are at `copyDue` in `backup.ts`. It is on Today, just after Bob's card, and never on a Rough or Low day.

**Adults only and the two paths, built (waiting for review):** the first press on a device says the player is 18 or over (kept as `raven.adult` in the browser, with no date of birth). Bob then asks which path or paths they want, **You** has a switch for each, and switching one off hides its pages and deletes nothing. Older saves stay on **My voyage**. Rules in `paths.ts` (saved as `voyage.paths`), screens in `RavenPaths.tsx`.

**Join the crew, built (words are drafts for bobdub):** the first-visit steps and eight optional lessons, from Roger's copy to Bob's pretend wallet. A finished lesson raises a flag and earns no star. Nothing opens an account, connects or sends. The lessons follow [`plan/onboarding-to-swarm-space.md`](plan/onboarding-to-swarm-space.md); words in `lessons.ts`, screens in `RavenJoin.tsx`. Its facts about Swarm Space are from release 0.302 ([what was tried](plan/swarm-space-steps.md)). Tokens made by creators are called **Creator Tokens**, never pretend tokens, “because the creator earns them by putting effort into the community” (bobdub, 24 December 2026). In a simulated example the word **practice** goes on the wallet or the maker, not on the token, and a line says it isn't connected to a real wallet.

**Getting ready for a community, built (25 December 2026, suggestions 1 and 3 to 6; the words are Proposed):** all of it on the **Join** page.
- **The steps** were tried again, because Swarm Space had moved from 0.258 to 0.302. They now warn about **Start exploring** and **Join live chat**, which come before the private chat.
- **Practise it here first** (`RavenPractice.tsx`): the same five steps with Captain Otto. Every other button says what the real one does. The name and message are never saved.
- **For the friend who hosts** (`RavenHost.tsx`): seven short points to copy and send along with the message.
- **I’ve been. What now?** (`RavenAfter.tsx`): Mike asks how it went, then there is one small next step. Leaving it there is always one of them.
- **A very friendly group** (`RavenGroups.tsx`): the eighth lesson. The advice is in the app's own plain words. The links for reporting a scam came out on 26 December 2026.
- `voyage.paths.visit` keeps whether the practice was done and how the first visit went. It is optional, unlocks nothing and earns nothing. Words in `visitLines.ts` and `lessons.ts`.
- There is still no way in for someone who knows nobody there. bobdub hasn't chosen that one.

**Helping somebody new, built (25 December 2026):** on the **Join** page, after the lessons. “Lieutenants change to Co-Pilot, Navigator, Life Support” (bobdub, 25 December 2026). Claude read that as three kinds of helper, not three ranks. Rules and words in `helpers.ts`, screens in `RavenHelpers.tsx`.
- **Co-Pilot** sits beside somebody the first time, **Navigator** answers when they're lost, and **Life Support** keeps them company when things are heavy. Anyone can be one, two or all three.
- **Practice first.** Three messages everybody does once (a password, a message in the night, and somebody in danger), then three for the seat they chose. Every answer says what it leads to, any of them lets the practice carry on, and nothing is scored. The advice on danger is what one friend can do for another: ask plainly, stay, don't carry it alone, and check the next day. Until 26 December 2026 it also gave emergency numbers and helplines.
- **Then a guide** to keep or copy, a patch to wear, and a message offering to help. **I’d like a helper myself** writes the question for a newcomer. The app sends nothing and has no list of helpers, so it only works between people who already know each other.
- Helping earns no star, gem or dubbloon, like kindness on the Friends page. This replaces the earlier game's one star a day for helping.
- `voyage.paths.helper` keeps which practices are done and which patches are on. It is optional, and nothing about it leaves the device.

**Three things players noticed, fixed (24 December 2026, waiting for bobdub's review):**
- *You couldn't walk in the cabin, but could in the other rooms.* The pad, WASD and arrow keys now work in the cabin too, and the doors can still be pressed.
- *The chest wouldn't open, and nothing said why.* Pressing it now brings Botty, who says it is locked and that there is no hurry. Under it is the plain next step towards the brass key, whatever stage someone is at (`keyHint` in `rooms.ts`). It is also under **Look around** from the first day. bobdub suggested that a crew member explain; Botty's words are drafts.
- *Two screens on the left of the cabin* (since 28 December 2026 the small one is on the right). The big one plays episodes. The small one is the intercom, showing whoever has the next job. It now has a sign, such as TALK TO ROGER, and **Look at the intercom** explains both.

What remains is in [the current plan](plan/current-plan.md#remaining-work).

**Dude, Where's My Wallet?, first part built (24 December 2026, waiting for bobdub's review):** a third optional path where people do each thing first and hear its name afterwards. [The design](https://claude.ai/artifact/2SLjitkco85z3bfNdcNun5) has twelve five-minute activities, then the same skills for real in Swarm Space, in twos. It builds on [the learning plan](https://claude.ai/artifact/3NA6mkdoGGi4JqYmLNkh27).

- **Built:** the switch, the **Wallet** page, a practice wallet, and the first three activities. **Pockets** (hand over an address, then get one letter wrong), **Lose it on purpose** (twelve picture cards and a piece of paper) and **Who's asking?** (seven messages in two rounds, some of them fine). Rules and words in `wallet.ts`, screens in `RavenWallet.tsx`, saved as `voyage.paths.purse`. The path is off for everyone until they choose it.
- **Rewards:** 10 Raven Gems and one trophy for each activity, the first time only. They stay in the game and can't be sold or turned into SWARM. Self-care earns neither. The name is one constant, `GEMS`. Gems have nothing to be spent on yet.
- **Firm rules:** no stars or treasures. No box for typing a recovery phrase, not even a made-up one. The market, when it comes, moves only when someone presses. Nobody finds Mike's wallet.
- **Shared with Join the crew:** that path keeps the account, password, recovery and first visit, and “Look, don't buy”. The Wallet page shows `FIRST_VISIT` from `lessons.ts`. Bob's question there now says “one, or a few”.
- **Remaining:** in [the current plan](plan/current-plan.md#remaining-work).
- **Waiting for bobdub:** the real launch price of a Creator Token, before the checklist teaches it. The path's name and the crew's parts are proposals.

**Dubbloons, built (24 December 2026, waiting for bobdub's review):** pirate treasure for the self-care app, in **Your sea chest** on the Stars page and as a chest in the 3D cabin.

- **Found on journeys.** Each of Bob's adventures brings 5 once its story is heard, and one to a place from the show brings 10. The first time a place's job is done there are 10 more under its keepsake. Goals, moods and check-ins bring none, so self-care is never paid. Found dubbloons are worked out from the save, so journeys made earlier count, and they can't be lost.
- **Spent** on ten things for the cabin, 10 to 40 dubbloons each, 210 for all of them. Each is bought once. No timers, sales, limited stock or luck.
- **Given** to the crew, 1 or 5 at a time. They say something and it changes no friendship. Or to a real friend: the app makes a code for 5, 10 or 20, and the player sends it themselves. It holds no name, works once in each save, and can't be opened by whoever made it.
- **Known limit:** nothing checks a code against a server. One code could be opened by several friends, and somebody who read the source could make one up. That is acceptable only because dubbloons are worth nothing outside the game. They must never turn into Raven Gems, SWARM or any token.
- **Remaining:** bobdub to approve the names, prices and lines.

Files: `src/pages/RavenApp.tsx`, the `app` layout in `RavenPanel.tsx`, `src/lib/raven/treasures.ts`, `ShipLogNotices.tsx`, `public/manifest.webmanifest`, `public/icons/`.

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
| What the wallet is for | “dude where is my wallet” is a device to get people setting up a wallet and minting their own token, to practise financial responsibility. MintMe is an important tool in the universe. Community (DAO) governance should reward people for what they do well, in practice. | bobdub, 24 December 2026. How it fits the token-free app is [a proposal](https://claude.ai/artifact/3NA6mkdoGGi4JqYmLNkh27); nothing is built |
| Recording a pilot | A small pilot of the wallet, minting and council idea is worth recording. | bobdub, 24 December 2026. The six-week outline and what to record are proposed in [the same plan](https://claude.ai/artifact/3NA6mkdoGGi4JqYmLNkh27); people and start date are not chosen |
| SWARM | SWARM is the native token of Swarm Space, earned by taking part. “It is not real money but it takes real effort and so it is valuable.” | bobdub, 24 December 2026. The plan now proposes earned SWARM as the pilot's reward, with MintMe after it |
| Purpose of the token economy | “we are not trying to make money - we are trying to teach money and trading skills through a token economy which we build by mining in participation.” | bobdub, 24 December 2026 |
| Creator Tokens | They are called creator tokens, not pretend tokens, “because the creator earns them by putting effort into the community.” | bobdub, 24 December 2026. Inside this app the word “practice” goes on the wallet, never on the token |
| A hands-on wallet programme | “design a separate thread that can run alongside the self care app and the onboarding pathway that will be a Dude Where's My Wallet familiarizing technique programme to enlighten and empower people by doing not talking.” | bobdub, 24 December 2026. [The design](https://claude.ai/artifact/2SLjitkco85z3bfNdcNun5) is Claude's. The first part is built, for bobdub to review |
| Where people earn | “people can earn swarm in the swarmspace by participating together - check the documentation for the ethos - a user can earn rewards and coins and in game trophies on the raven app which is the onboarding.” | bobdub, 24 December 2026. So SWARM is earned only in Swarm Space, and what the app gives stays in the app |
| Raven Gems | What the wallet path pays. They “stay inside the game and can't be turned into SWARM - maybe use gems instead of coins”. | bobdub, 24 December 2026. “Raven Gems” in full, because Swarm Space's Trading Stand sells a good called Gem. The full name is Claude's suggestion |
| Swarm Space papers read | The plan now follows the white paper, token guides and neural network paper. New SWARM only comes from mining, which needs other people connected. The papers and code disagree on what a Creator Token costs to launch (white paper 1,000 Credits; guides 25 Credits plus 5 SWARM; code 100 SWARM or at least 10,000 Credits) and how fast it unlocks. | Asked for by bobdub, 24 December 2026. Nothing was changed in Swarm Space |
| Canon answers | “Dan”. Robert has an orb and no wand. “Sucked into the Feed”. Dan's masked picture is his look aboard. MindsGaming is happy for Ember. | bobdub, 24 December 2026 |
| Dubbloons | “add doubloons - I think pirate treasure is an important part of the raven game - finding them on journeys buying things with them and giving them to others.” | bobdub, 24 December 2026. The amounts, prices, cabin things and friend codes are Claude's design, waiting for review |
| Spelling: dubbloons | “Dubbloons please - to fit in with bobdubbloons on MintMe.” Only the name changed. They are still treasure in the game, not the bobdubbloon token. The code and the save keep the field name `doubloons`, so older saves, saved copies and friends' codes still work. | bobdub, 25 December 2026 |
| Mike and Ember | Entirely separate. Mike is an adult, mellow, lava-cracked reptilian humanoid, and sometimes a dragon. Ember is the little blue dragon who arrives after Bob's welcome. | bobdub, 24 December 2026: “Mike was never Ember” |
| Botty | A full friend like the other crew, distinct from Browkoski. | bobdub, 24 December 2026: “Add him properly” |
| The tavern | Its door is a teleporter, open independently of the floorboard quest. | bobdub, 24 December 2026: “unlocking clues is a separate matter” |
| New lore | Small jokes stay. New lore is labelled as proposed and isn't canon until bobdub approves it. Nobody aboard knows where the wallet is. | bobdub, 24 December 2026 |
| Creator shelves | Six shelves with credits, free to view with no tasks, no reward for views, subscriptions or comments. Channels are linked only when confirmed; bobdub sent three. | bobdub, 24 December 2026 |
| Bob's places | Bob goes to five places from the show, with small optional jobs and keepsakes based on actual episodes. | bobdub, 24 December 2026. The stories, jobs and keepsakes are Claude's, for bobdub to approve |
| Merging | Work stays in pull requests. No automatic merge and no live deployment. | bobdub, 24 December 2026 |
| Chat replies | People can type to each DWMW character and get an answer in that character's voice. Replies come from lines on the device, not a live AI service. | bobdub, 24 December 2026: “each of the DWMW characters has its own personality and a user should be able to enter a comment and get a comment back as if it were a chat”, then chose “On the device” |
| Chat and danger | A message that sounds like danger gets a short, warm answer from the character, with no joke, and the “Find a local helpline” box comes up from the bottom of the page, open. An ordinary heavy message doesn't move the box. Conversations are not saved. | Changed 26 December 2026. Keeping this is Claude's recommendation, not something bobdub asked for |
| What this is | bobdub's own self-care app for people to use. Not a collaboration. It was first going to be without 3D; that changed the same day (see **The ship in the app**). | bobdub, 24 December 2026: “my version is not going to be a 3D version it is going to be my own self care app that people can use”, “this is my own thing” |
| What the app is for | Like Finch, with DWMW themes and characters, as the way in for people who may later join the full community in Swarm Space. The Swarm Space ship built with Q continues separately. | bobdub, 24 December 2026: “I see my app as the version for people who are onbaoarding to a full community experience” |
| Companions and care | Bob is the companion and welcomes people; the crew can be befriended; mood check-ins, breathing exercises and written reflections; a little dragon called Ember is earned, and will lead into the Ember stories and MintMe. | bobdub, 24 December 2026. The rules and numbers in `care.ts` and the words in `careLines.ts` are Claude's, for bobdub to approve |
| Real help and moods | A Rough or Low check-in no longer points to “Find a local helpline” (26 December 2026). The box only opens, with a word from Bob, when something typed outside the chat sounds like danger. The words are checked on the device as they are sent, and nothing records that it happened. | Claude's default, changing the 23 December rule that nothing in the log affects it |
| App rewards | Stars and treasure items, no tokens. One treasure per Silver Star, 14 in all, worked out from the stars and not saved, so it is easy to change. | bobdub, 24 December 2026: “maybe we just use stars and treasure items in this game”. A direction, not final. One per Silver Star, the number and the items are Claude's, for bobdub to approve |
| Testing and release | bobdub and Otto test it through a Swarm Space project, then it is released to the public. A Swarm Space project can't run an app itself (it has a feed, members and a planner), so the app has its own page on GitHub Pages and the project links to it. The shared ship with Q is for people who graduate from this app. | bobdub, 24 December 2026: “I want otto and I to be able to access it to do testing and development and then release the app to the public” |
| Other players in the app | Left out for now: company and lights only have pretend crewmates, which would mislead real users. | Claude's default |
| The ship in the app | The 3D interior is the app's home, entered by arriving at The Raven and going through a portal. The doors to the control room and galley are open from the first visit. Rewards are kept in the cabin. The arrival and cabin follow bobdub's screenshots of 21 December. | bobdub, 24 December 2026: “bring that version back”, “with the 3D room we had a place to put all the rewards we earned from looking after ourselves”. Bob walking to the ship with you, the doors open from the start, the shelf and the cushion are Claude's, for bobdub to approve |
| Where testers open it | Built here, entered through the Bob's Raven project in Swarm Space, and with a web page of its own. Which kind of page is still to be chosen. | bobdub, 24 December 2026: “we build the app here but then we enter it through the swarm space project page for testing”, “it will need its own webpage” |
| Green Star | One for every completed action, including each step of a split goal, **at the starting pace**. As the crew's pace rises, steps and then the smaller version stop earning their own star (see “The crew's pace”). | bobdub, Voyage 1 brief; changed by bobdub's sliding scale, 21 December 2026 |
| Split goals | Each step earns a visible Green Star. The parent goal counts once towards the milestone. | bobdub |
| Silver Star | Five distinct completed parent goal occurrences at the starting pace (6, 7, 8 and 10 at the higher paces) earn one Silver Star and one simulated reward, `Practice reward · 1 demo token · no value`. Progress carries across days. | bobdub |
| Star rank | The player can rank any task by how hard it is for them now: ★ Easy now, ★★ Takes effort, ★★★ Hard for me now. A **Rank** button on every task, open or done today, opens a small popup that says how and why, with the three choices. The rank can be changed or cleared at any time and carries from day to day. Changing it after a task is done updates today's star; earlier days keep the rank they were logged at (for a weekly goal, the current week updates). Harder stars are drawn bigger on the chart, the cabin door and in the star book, which can search by rank. It never changes how many stars, Silver Stars or tokens are earned. | bobdub, 22 December 2026: “rank all tasks according to stars and change the rank when they want to”, with “a little popup instruction on how and why”. The three levels are the ones in the agreed rewards plan (**Star levels**). Bigger stars, no extra reward and opening the popup only when asked are Claude's choices. |
| Gold Star | Retired: star ranks replace **Mark Gold**, so there is one way to say a task was hard. Stars already marked Gold in older saves stay gold. | bobdub asked why the button existed (22 December 2026); replacing it is Claude's reading of the star rank request |
| Finished goals | On **Whole list**, a finished goal leaves the list and drops to the bottom of the card as a small footnote under “Done today”, in the order logged, with its reward beside it (its Green Star and rank, how many if it was split, and the Silver Star and demo token on the goal that brought them). Tapping a footnote shows its **Rank** and **Take off the list**. Move up and Move down skip finished goals. | bobdub, 22 December 2026; hiding the two buttons until a tap is Claude’s choice, to keep footnotes small |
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
| Talking to the crew | Every talk shows the character’s picture (their portrait clips in turn when motion is on, otherwise the still) and never repeats. Each character first plays their story scenes, then pep talks built from twenty stories, twenty nudges and twenty closing lines (`pep.ts`). The first twenty pep talks share no line at all, and the first 8,000 are all different combinations. No pep line repeats a story-scene line. (21 Dec: bobdub still heard repeats. The cause was the Swarm Space experiment running a `dist-lib` built before this feature. The pools were also doubled from ten.) The talk count is kept in local storage (`talkCount.ts`), so it carries across visits. The nudges are funny and caring, about owning the next small job, finding the wallet (or whatever else is lost) and looking after yourself. Storyella still only says “oooooooooo” and Roger translates. | bobdub, 20 December 2026 |
| Porthole view | Looking out of the porthole shows the umbrella clip (`ship/umbrella`): a lone umbrella drifting past in space. | bobdub, 20 December 2026: “we do not have visuals for the porthole” |
| Bob aboard ship | The friendly green cat. The archer form is reserved for Roleplay Adventures. | Art pack continuity |
| Voyage 2 order | The tavern chapter first (the paw-print course), with Dan's flower chapter alongside so every player's course leads somewhere. Ship rooms and quests, the star book, Sick Bay and surprise rewards come in later slices. | bobdub, 21 December 2026 (decision card) |
| “Day 2” | Voyage 2 opens on the morning after the course is chosen (`setOffDay`, the next local day). **Set off now** opens it the same day. Saves from before Voyage 2 open straight away. Waiting costs nothing. | Claude's reading of bobdub's “what happens on day 2?”, stated in the thread |
| Chapter quests | Crew quests come from a catalogue (`questCatalogue.ts`). Taking one adds it to the end of the list as an ordinary goal (`q-…` id), so stars, Silver, routes, splits, ranks and Later all apply. All optional; they stay on the list until removed. | Implementation plan, Voyage 2 (data-driven quests) |
| Clues and blooms | A quest's first completion adds its clue (tavern) or bloom (flower), for good, even if the quest is later removed. Three bring the finale; further ones still count. Story is derived from completions, so it can't be lost or farmed. | Claude, from the “no penalty” rule |
| The finales | Tavern: the third board from the hearth comes up; under it a brass key and Botty's note “WALLET MOVED FOR SAFEKEEPING. LOCATION: SAFE.” Flower: the porthole becomes a garden; a petal lands on the tavern. After either, Otto offers the other heading (`laterCourse`). The wallet stays missing; the safe and key wait for the next slice. | Claude's story, for bobdub to approve |
| Life areas | Each catalogue quest has a private area from the design book's trails (rest, personal care, galley, movement, home, work, connection, creative). Shown only to the player; ready for the proposed reward classes. | Design book trails |
| Stand-in tavern | The Green Cat & Red Dragon is a Swarm Space venue this repo can't touch, so `RavenTavern.tsx` stands in for it in the same private 3D layer as the cabin. Replace it with the real venue when porting. | Standing rules |
| Walking aboard | The tavern, the control room and the galley can be walked around: WASD, arrows or the on-screen pad move the view (arrow keys inside the ship log still scroll it). The pad shows in every room, above the log on phones (the cabin since 24 December 2026). The ship log keeps a one-tap route to every goal. | bobdub's walking-around direction (20 Dec) |
| The crew's pace | Five paces: Finding your sea legs, Steady hand, Able crew, Bosun, First mate. The pace rises one step only after a genuine trend: 14 days since the last change, 5 of the last 7 days active, last week's effort over the pace's bar, the week before at three quarters of it, and last week holding or rising. Effort per job: smaller 0.5, usual or another route 1, stretch 1.5. It eases one step, quietly, when last week's effort falls below the pace's floor (at most every 3 days), so an absence brings the easy seas back. Stars already earned never change. A rise is announced on the next visit with the new rules in plain words; easing is only noted on the pace card. | bobdub, 21 December 2026: “a sliding scale of achievement of stars”. The tiers, bars and rules are Claude's numbers (`PACE` in `pace.ts`), for bobdub to tune. |
| Ship rooms | The control room (the bridge) and the galley open with Voyage 2, whatever course was chosen, so a flower-first player has somewhere to go too. Each offers three optional crew jobs from the catalogue (`room`, no `chapter`). A job's first completion changes the room for good: a console lamp, the stove, a mug or a list jar on the shelf. | bobdub, 21 December 2026: “let us build the control room now” and “we need a galley” |
| The way to the tavern | Bob's paw prints go through the control room: out of the cabin door, across the control room floor to a TAVERN door, and on from the tavern door to the floorboard. The tavern's door leads back to the control room. The ship log keeps its one-tap **Follow the paw prints to the tavern**. Before the tavern course is taken, the TAVERN door is there with a dark lamp and says when it opens. | bobdub, 22 December 2026: “there should be pawprints on the other side of the door and another door in the control room that leads to the tavern”; the closed door is Claude's default |
| The chest | Botty's old sea chest stands in the control room with SAFE stencilled on the lid, which is what his note under the floorboard meant. The brass key from the tavern finale opens it (**Open the chest with the brass key**, or click the chest in 3D). Set once and kept (`chestOpen`). Without the key it stays locked and says where the key is. Inside: the star book and Botty's second note, “WALLET MOVED FOR SAFEKEEPING. LOCATION: SAFER.” The wallet stays missing. | bobdub, 21 December 2026: “there should be a chest for the brass key”. The story is Claude's, for bobdub to approve. |
| The star book | Kept in the chest, so it comes out when the chest opens. Every star ever earned, newest first, on the design book's charts: First Steps, Shipshape, Galley, Miles Travelled, Promises Kept, Friends Aboard, First Poems, Your own heading and Silver Stars. Search by job, date (a month like `2026-12` works), crew member, chart or colour. Private, on the device only; pages never run out. The cabin door chart stays as it was. | bobdub, 21 December 2026: “there must be a star book”. Which charts and the chart for each life area are Claude's (`CHARTS` in `starBook.ts`). |
| A game for life | The Raven is something people can do forever. Someone may start out needing support and later become a supporter who guides others. What knocked a person off course is not relevant and the game doesn't ask; everyone takes part at their own level of self-care. | bobdub, 23 December 2026 |
| Passenger and crew | People take part as a **passenger** (nothing is asked of them) or as **crew**, and can change any day in either direction. A **lieutenant** welcomes newcomers and helps them find their way (since 25 December 2026: Co-Pilot, Navigator or Life Support). **Shipmate** (keeps someone company) is proposed. None of them is a rank. | bobdub, 23 December 2026: “maybe passenger and crew model is better”, replacing “carried”, and “perhaps lieutenant?”, replacing “guide”; shipmate is Claude's proposal |
| Keep it gentle | A switch in Settings holds the crew's pace at its easiest for as long as the player likes. On starts today; off starts tomorrow, and the trend then counts afresh. Stars already earned never change. | First piece of the long-run plan; details are Claude's default |
| Weekly goals | Any goal can be once a week (Monday to Sunday), on any day. It is never shown as the next task, so it can't stand in the way of finishing a day, and an unfinished week leaves nothing owed. One completion a week counts towards stars. | First piece of the long-run plan; details are Claude's default |
| Real help | **Find a local helpline** sits at the bottom of every view, outside the story. Until 26 December 2026 it was called “Talk to a real person” and sat below the next task. It says to call the local emergency number in danger, links [Find a Helpline](https://findahelpline.com) (free helplines by country) and suggests a doctor or someone trusted. It never opens or changes because of anything in the log. When something typed sounds like danger, the same box comes up beside it, open, and there is never a second one at the bottom. | First piece of the long-run plan. The name and place are bobdub's, 26 December 2026; the words inside are Claude's, for bobdub to approve |
| Support between players | Starts only between people who already know each other. Helping someone counts towards stars, at most once a day. Anyone who has done a short practice scene can offer to be a lieutenant. A new voyage every month or two. | Ticked in the long-run plan, 23 December 2026, on Claude's suggestions |
| Next phase | Voyage 3, “Give and receive support”, built in this repository with pretend crewmates. `bobdub/swarm-space` is untouched; it gets copied across once bobdub says so. | bobdub, 23 December 2026: “shall we move on to the next phase of the development plan”; that this means Voyage 3, and doing it here first, is Claude's reading |
| Company: consent | Nobody can be asked until they set a signal for the day (**Company welcome**, **I can help**), and it switches off when the day ends. Both must say yes; either can leave at once, without a reason. An unanswered invitation goes after 5 minutes. After a no or no answer the same person can't be asked again until tomorrow, checked on both sides. Someone blocked sees only “no signal”. | Implementation plan, Voyage 3; the numbers and the one-day signal are Claude's (`company.ts`) |
| Company: what counts | One Green Star a day under “Company”, at every pace, for the first of: asking, offering, saying yes, or saying “not today”. The other person's answer never matters, and ignoring an invitation neither earns nor costs. | “Counts towards stars, at most once a day” is ticked in the long-run plan; giving a no the same star is Claude's choice, so nobody is pressed into a yes |
| Free stars between friends | One per person per day, with an optional line, to someone whose signal is on or who kept company that day. They count towards nothing. | Implementation plan, Voyage 3; the limit is Claude's |
| A night out | Opens with the first constellation: go with the crew, or invite one person, who is told only that you're going to look at the stars. The Raven never records a sighting; the Cat, Dragon, Pirate Ship and Flask still have to be spotted in Swarm Space. | Implementation plan, Voyage 3 |
| When company appears | From the first Silver Star, so nothing social meets a new player on their first morning. | Claude's default |
| Constellations | Seven Silver Stars from seven different days join into a constellation of the player's own, named with Captain Otto (three ideas, or their own name). It hangs in the control room window and the cabin door starts a fresh chart; no star is lost. Each has a legend, a star-hunt hint and one optional light for one person. | bobdub, 23 December 2026: “I really love it that stars turn into constellations and that Otto helps name them”. The numbers are Claude's proposal and **still open to change**: they are three constants at the top of `sky.ts`. |
| Constellations stay formed | The save records the Silver Star that completed each one, so changing the numbers later only affects the next constellation, never an existing sky. | Claude, from the “nothing is lost” rule |
| Accidental double taps | For 0.6 s after a goal is ticked, further ticks are ignored (`TAP_GUARD_MS` in `RavenPanel.tsx`), so a double tap no longer ticks the next goal that appears under the finger. Every other button works straight away. | bobdub asked for it after the playtest (20 Dec). |
| Pressing people and objects on the Swarm Space ship | Stays as it is: hold E, or press and hold the on-screen prompt, to talk, open the ship log or use a station. Clicking the person or object itself was considered and dropped, because Swarm Space made talking aboard a hold so that a quick press does nothing. | bobdub, 24 December 2026, chose “Leave it as it is” |
| Tavern door and DWMW screen on the Swarm Space ship | bobdub asked for both, to be built here rather than by the lead dev, and approved pushing them after Swarm Space PR 647. The bridge gets a door to the real pub and back, with green paw prints on both sides; the bunk room gets a screen that plays DWMW. bobdub's rule: the door is a teleporter that works wherever the ship is, in space too, so anyone can leave or join a journey late with no penalty. (Claude first limited it to when she had landed; that was wrong.) She still has seven places, so an eighth person is refused; bobdub has not said otherwise. [Swarm Space PR 649](https://github.com/bobdub/swarm-space/pull/649) had the old limit; [PR 652](https://github.com/bobdub/swarm-space/pull/652) removed it. Both are merged. |
| DWMW episodes | A **Watch DWMW** fold in the cabin (a card on the ship log page) plays the show's episodes and Mythtropica as one list, oldest first, in YouTube's own player and links to [the channel](https://www.youtube.com/@DudeWheresMyWallet), which the home page links to as well. In 3D, a screen on the cabin wall opens it. Always available, from the first morning. No star, credit or token for watching, and nothing about it is saved: YouTube's rules forbid rewarding views. The player loads only when someone presses **Watch episodes here**, from YouTube's privacy-enhanced address; it is the one part of the game that talks to a server. | bobdub, 22 December 2026: “there should be a link somewhere in the game to DWMW on youtube and people should be able to view episodes”. On 23 December he added Mythtropica, then: “do not separate them”. The place and wording are Claude's. |
| The tavern screen | The screen left of the CONTROL ROOM door in the tavern plays DWMW, with the same player and episode list as the screening wall. One click fills the window and starts playing; **Back to the tavern** or Escape closes it. It used to be a screen for talking to Captain Otto; he is still in **Talk to the crew** and on the control room console. | bobdub, 23 December 2026: “remove the click on the screen as a talk to otto option and make it a play DWMW option and I think that it should maximize when you click it” |
| Rewards and credits | Surprise rewards on top of predictable stars: a 1 in 3 chance per goal once a day (×1.5 / ×2 for star levels 2 and 3, ×1.5 for a class not done in 7 days), a guaranteed reward after 4 empty goals, five equal kinds (encouragement, credits, quests or stories, unique conversations, player tokens), and at most 5 simulated credits a day with no carry-over. Details in **Rewards and Swarm Space credits**. | bobdub approved the merged plan on 21 December 2026, “fine for now, we can change them later”. |
| Tokens are for using | Players should be able to spend mined SWARM in the game (drinks, clothes, lures, tool upgrades, gardens, flower seeds and more), reward each other and trade with each other. Each member can also make their own token. The aim is prosocial behaviour and connection: “the tokens are a tool to use to promote mentally healthy interactions”. How it works is a proposal, not decided: see **Next steps for the game**. | bobdub, 23 December 2026 |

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

Also: make it smaller, another route, stretch, later, reorder, rename, split, star ranks (Gold until 22 December 2026), change the day’s goal, **add and remove your own goals**, crew dialogue and motion switches (reduced-motion systems start with motion off), WebGL fallback to the full ship log, offline play from cache.

**Fixed 20 December 2026:** the ship log's look-around and talk buttons sit at the bottom of the log while their scene appears near the top, so on a long log a click seemed to do nothing. The scene card now scrolls into view and takes focus (`RavenPanel.tsx`, with a test).
**Fixed 20 December 2026:** turning **Motion on** while aboard threw you out of the ship. The cabin only asked about the system's reduced-motion setting while motion was on, so switching it changed React's hook order, the cabin crashed and its safety net sent you ashore. The check now runs every time (`RavenCabin.tsx`). Checked in a browser: board, switch motion off and on, and you stay aboard.

**Changed 20 December 2026:** The Raven over the dock is now ship-sized, about 38 m from beak to engines, hovering 22 m up with a faint amber beam below her (`RAVEN_SHIP_SCALE`, `RAVEN_SHIP_HEIGHT`). New `shipOffset` and `shipHeading` props let the host keep her clear of the jetty, the fishing boat and paths; bobdub asked that she never interfere with either. She is decoration only: no collision or physics.

**Changed 20 December 2026:** scene art can now carry a silent clip (`SceneArt.video`). The ship log plays it in place of the still when motion is allowed. The first practice token, a new morning and a long-absence welcome now show The Raven in flight, and Mike and Otto each gained a clip. Checked in a browser: the MTCG clip plays on the fifth goal, and switching Motion off shows its still.

## Finished in Voyage 2 (first slice, 21 December 2026)

1. **Day 2 opens the chapter.** The morning after the course, Roger's welcome is replaced by the chapter opening until a job is taken on. Before then, the chapter waits with **Set off now**.
2. **Under the floorboard** (paw prints): Bob leads the crew to The Green Cat & Red Dragon. Six jobs: Robert (eat something), Mike (move for five minutes), Lord Edworthy (open one letter), Bob (brush your teeth), Dan (listen to a song), Captain Otto (choose tomorrow's first job). Each has smaller, other and stretch versions, a first-time scene with its clue and two later-day scenes.
3. **Flower-Song** (flower): Dan's flower goes to seed. Six jobs: Dan (notice one thing you like), Lord Edworthy (send someone a kind line), Mike (rest by a window), Robert (drink a glass of water), Bob (get some fresh air), Captain Otto (note one thing that went right). Each opens its own flower on the porthole frame.
4. **The finales** and the other heading, so a player can play both chapters.
5. **A 3D tavern you can walk around**: timber floor and beams, the hearth with a flickering fire and the dragon skull, tables, the bar, Mike, Robert, Edworthy and Otto on screens, Bob moving to the warm board once clues start, the board glowing more with each clue and coming up at the finale with the key in the gap. Bob's green paw trail in the cabin leads there by way of the control room (since 22 December); the tavern door leads back to the control room. Floorboard and hearth are new things to look at.
6. **Ship log**: a chapter card (fold aboard) with the crew's offers, clues found, a meter to three, keepsakes and the other heading; **Follow the paw prints to the tavern** and **Back to your cabin** aboard.

Files: `questCatalogue.ts`, `chapters.ts`, `voyage2.test.ts` (new), Voyage 2 rules in `voyage.ts`, scenes in `scenes.ts`, `RavenTavern.tsx` (new), rooms and walking in `RavenCabin.tsx` and `RavenStandInScene.tsx`, the chapter card in `RavenPanel.tsx`, `scripts/voyage2-check.cjs` (new).

## Finished in Voyage 2 (second slice: ship rooms, 21 December 2026)

1. **The control room.** After `bridge-crew.webp` and `bridge-portal.webp`: a wide window onto stars and a violet band of galaxy (the umbrella drifts past when motion is on), a long console of amber screens, Captain Otto's chair with two control sticks, Bob on the second chair, Otto and Roger on the console screens. You can walk around it. Three jobs: Captain Otto (pick one thing for this week), Roger (set one reminder), Lord Edworthy (look at one letter or bill you've been putting off). Each lights a lamp on the console.
2. **Botty's chest.** Against the starboard wall, brass corners, SAFE on the lid. With the brass key the keyhole glows; opening it plays the crew's scene, the lid swings back and the star book shines inside.
3. **The star book** in the ship log (a fold aboard, a card on the log page) once the chest is open, with a search box.
4. **The galley.** Through the hatch from the cabin: counter, sink, two-ring stove and kettle, a shelf, Robert's orb by the bread bin, Bob in the sink, Robert and Mike on screens. You can walk around it. Three jobs: Robert (cook something simple), Mike (make a hot drink and sit down with it), Bob (write a shopping list). Each lights the stove or puts something on the shelf.
5. **Getting there.** Once Voyage 2 opens, the cabin has lit signs over the door (CONTROL ROOM) and the hatch (GALLEY); click either, or the hatch itself. Each room has a door back to the cabin. The ship log has **Go to the control room**, **Go through the hatch to the galley**, **Back to your cabin** and the tavern route, from any room. Walking in describes the room and opens its fold.
6. Three new things to look at: the control room, the chest, the galley.
7. **Pictures of the chest** (22 December 2026). bobdub clicked the chest and got a broken frame captioned as the control room. The chest had been borrowing the control room picture, and that file did not load. The chest now has its own three stills, locked, key to hand and open (`chestArt.ts`, `src/lib/raven/art/`). They are bundled into the library build, so a host app has nothing extra to copy. Any scene picture that can't load is now left out. Botty's second note was hidden inside the 3D chest and now lies beside the star book.

Files: `rooms.ts`, `starBook.ts`, `rooms.test.ts`, `RavenBridge.tsx`, `RavenGalley.tsx` and `scripts/voyage2-rooms-check.cjs` (new); six jobs in `questCatalogue.ts`; `openChest`, `roomOpen`, `roomFinds` and `hasBrassKey` in `voyage.ts`; room props in `boarding.ts`; the chest scene in `scenes.ts`; looks in `talk.ts`; rooms, signs and per-room walking limits in `RavenCabin.tsx` and `RavenStandInScene.tsx`; room cards and the star book in `RavenPanel.tsx`.

**Fixed 22 December 2026:** bobdub could not get back from the control room to the cabin. The CABIN door was on the side wall behind the view, and the view never turns, so it could not be seen; the ship log's **Back to your cabin** sat below the arrival scene. Now:
- The control room has a CABIN door and a TAVERN door either side of the console, both in view on arrival. The galley's and the tavern's doors had the same fault and have moved into view too.
- **Back to cabin** sits in the top bar in every room but the cabin.
- The green paw prints carry on across the control room to the TAVERN door (`RavenBridge.tsx`), and start at the door in the tavern. The chest moved a little nearer to make room.
- New thing to look at: the tavern door, while it is closed.

## Voyage 3 · Give and receive support (first slice, 23 December 2026)

1. **Company**, a card in the ship log (a fold aboard): today's signal, **No advice**, who is around with their signals, and **Offer company** or **Ask for company** where a signal allows it.
2. **Mike's quiet company.** Ten minutes, each doing something of their own. Neither sees the other's list or is asked what they're doing. Then Roger asks whether to keep the channel open, close it or send a star.
3. **Free stars** with a line, kept under **Stars from friends** until put away.
4. **A night out under the stars** after a constellation, with the crew or one person.
5. **Safety:** blocking from every place a person appears, with unblock; a blocked person's lights stop too. The company card says plainly that players are company, not carers, and points to **Find a local helpline**.
6. **Pretend crewmates** answer by themselves (`companyLink.ts`): Fern would like company and says yes, Moss helps and says yes, Juniper says “not today”, Wren (new) is having a quiet day. Set your own signal and Moss or Fern comes to you.

**Playing both sides:** open `/raven` in one tab and `/raven?member=fern` in another, in the same browser. A real tab takes the pretend crewmate's place.

**Known limits:** company lives only while the page is open, so reloading or closing the tab ends it for both. The save keeps who, the day and the outcome, encrypted on the device; only company that happened is ever shown.

**When porting to Swarm Space:** copy `company.ts`, `companyDesk.ts`, `useCompany.ts` and `CompanyPanel.tsx` too, and write a `CompanyLink` over the mesh in place of `companyLink.ts`. Without a `company` prop on `RavenPanel`, all of this stays hidden. The link must vouch for who sent each message, pass on only people the player already knows, and feed Swarm Space's own mute and block lists in.

**Not built from the plan:** showing constellations to a friend in a shared sky, lieutenants and their practice scene, and scheduled or group company.

## The crew's pace (adaptive stars, 21 December 2026)

bobdub asked for a sliding scale: really easy and encouraging at first, then, as a genuine trend shows in the player's abilities, more suggested jobs, more demanding feedback that expects more emotionally, and stars that are harder to earn.

| Pace | Silver every | Steps earn a star | Smaller version earns a star | Crew's suggestion for today | Crew's extra line after a job |
| --- | --- | --- | --- | --- | --- |
| 1 · Finding your sea legs | 5 | yes | yes | none | none: the usual warm scenes |
| 2 · Steady hand | 6 | yes | yes | 4 jobs, one stretch | a notch bigger tomorrow |
| 3 · Able crew | 7 | no, one star when every step is done | yes | 5 jobs, one stretch | how did it feel, name the hard part |
| 4 · Bosun | 8 | no | no, it is logged and counts towards Silver | 6 jobs, two stretches | that's the floor now, do the full version |
| 5 · First mate | 10 | no | no | 7 jobs, three stretches | steer, help someone, say what it means to you |

- **Rising** needs 20, 21, 28 and 36 effort in the last week (with the trend rules in the Decisions table), so the earliest a player reaches First mate is about two months in.
- **Easing** happens below 7, 11, 16 and 22 effort in the last week. Nobody comments on it; the pace card says “The crew have eased the pace for now.”
- **Silver Stars** each take the count of the pace on the day their first goal was logged. If the pace eases before one is reached, the easier count applies straight away; a harder one waits for the next Silver Star. A day's pace depends only on the days before it, so past stars and Silver Stars never change.
- **Suggestions**: the ship log's star chart (a fold aboard, a card on the log page) has a **The crew's pace** card with the rules in plain words, today's suggested number of jobs, up to three goals logged on 3 or more of the last 7 days with **Try the stretch**, and a prompt to add a job when the list is shorter than the suggestion. All optional.
- **Rise scene**: the first visit after a rise opens with Otto, Roger and others announcing the new pace and exactly what changes, before the usual welcome.
- **Honest results**: a job logged without a star says why (“At the bosun pace, the smaller version earns no Green Star; the usual version or a stretch does.”), and so does a step at the able crew pace.

Files: `src/lib/raven/pace.ts` (new: paces, trend replay, suggestions, lines), `pace.test.ts` (new), star rules in `voyage.ts`, Silver counting in `rewards.ts`, scenes in `scenes.ts`, the pace card in `RavenPanel.tsx`.

Rules this keeps: no lost stars, no streak that breaks, no disappointed crew after an absence (the pace simply eases), and star ranks untouched. It changes the brief's “a Green Star for each completed action” at the higher paces, at bobdub's request.

## Rewards and Swarm Space credits (agreed plan)

**Status: agreed, not built yet.** bobdub approved this plan and its numbers on 21 December 2026 “for now”; they can be changed later. Until The Raven moves into Swarm Space, credits and player tokens stay simulated like every other reward here: the game only counts them and labels them `Practice credits · simulated · no value`.

**Where it came from.** The Brain's developer suggested rewarding Raven players with Swarm Space credits (20 December 2026). bobdub's aims: no limit on people who genuinely change their lives by following a plan, but no farming. Several accounts per person is already handled by the Swarm, so this plan does not design for it. After the first draft, bobdub asked for (21 December 2026): surprise rewards, so nobody knows when a reward comes or what it is; encouragement counting as much as credits; at most 5 credits a day, arriving intermittently; star levels a player can change as a goal gets easier; classes of goals, with extra pull towards the ones done less often; and other players able to give their own token as a reward.

### Two layers: stars you can count on, rewards that surprise

- **Stars stay predictable.** Every goal still earns its Green Star straight away, every five goals a Silver Star. The player always knows where they stand.
- **Rewards are surprises.** After a goal is ticked, the crew may bring a reward. The player doesn't know whether one will come or what kind it will be.

### Kinds of reward

All kinds are equal in standing. Credits are one kind among five, not the prize the others lead up to.

| Kind | What it is | Example |
| --- | --- | --- |
| **Encouragement** | A crew line written for this moment, or a note another player sent to “someone doing a hard goal today” (never naming the goal) | Roger, quietly: “Logged. I didn't say anything because you didn't need me to.” |
| **Credits** | Swarm Space credits, simulated for now | Botty, delivering 1 credit as if it were a ransom |
| **A fun quest or story** | A short extra quest or story scene, unlocked for good | Robert's washing-up theory; a wallet clue on Roger's map; a constellation story for the cabin door |
| **A unique conversation** | A one-off talk with a crew member that never repeats | Death asks for a second cup of tea and talks about gardening; Storyella tells a whole story in “oooooooooo” |
| **A player's token** | A reward another player or creator has funded in their own token | 5 bobdubbloon from a giver who backs “first exercise goal of the week” |

Cabin items (a second towel, a hat, a choice of tea), star chart finds and crew who remember your choices come as part of quests, stories and conversations.

### How a surprise is decided

Each completed goal occurrence (`${day}:${goal}`) gets one chance, once a day. Unticking and ticking again, splitting into steps or changing a rank never gives a second chance.

| Rule | Proposed number |
| --- | --- |
| Base chance of a reward per goal | **1 in 3** |
| Star level of the goal (below) | Level 1: ×1 · Level 2: ×1.5 · Level 3: ×2 |
| Class done less often (below) | ×1.5 for a class not done in the last 7 days |
| Never left waiting | If 4 goals in a row bring nothing, the 5th always brings a reward. The player isn't told this. |
| Kind of reward | Picked at random: encouragement 35%, story or quest 20%, conversation 20%, credits 20%, player token 5% (only when one is funded). Once the day's credits are reached, the credit share goes to the others. |
| Credit amount | 1 credit, now and then 2 |
| **Credit cap** | **5 credits a day**, from the game's day (rolling at 4 am local time). An unused day doesn't carry over, so nobody can save up and rush. |

5 credits a day is 5 times the first draft. It is more than a Swarm Space post earns (`POST_CREATE: 1`), so the Swarm Space lead developer should agree it before credits are real.

### Star levels

**Choosing, showing and changing a level was built on 22 December 2026 as the star rank** (see Decisions). Still to come with surprise rewards: the higher chance for harder levels, and a crew member asking once whether a goal still feels as hard. When that chance is built, the popup's wording must mention it.

When a player adds or edits a goal, they choose how hard it is for them now:

- **Level 1 · Easy now** (one-point star)
- **Level 2 · Takes effort** (two-point star)
- **Level 3 · Hard for me now** (three-point star)

The level shows on the Green Star, and the star chart keeps the level each star was earned at. Changing a level is always allowed and never changes stars already earned. After about two weeks of ticking a goal most days, a crew member may ask, once, whether it still feels as hard. The player can ignore it. Nobody is ever moved down a level automatically, and dropping a goal because it is now easy is celebrated, not counted as a loss.

Players rate their own goals, so someone could mark everything Level 3. That only raises the chance of a surprise; it can't pass the 5-credit daily cap, so farming gains little.

### Goal classes and the sliding scale

Each goal belongs to one class, chosen when it is added (default goals come pre-sorted):

**Rest and waking** (get out of bed) · **Hygiene** (wash) · **Nutrition** · **Exercise** · **Home** (galley) · **Work and learning** · **Connection** (greet someone) · **Your own** (anything else)

The sliding scale: a class the player hasn't done in the last 7 days gets the ×1.5 chance above, and its reward is more likely to be a story or conversation tied to that class (Dan wants company on a walk, Robert has a recipe). The pull is gentle and invisible; nothing ever says a class has been neglected.

Classes are private. They stay in the save on the device and never reach credits, transactions, other players or telemetry.

**Nutrition and body goals** follow the brief's rule: never reward food restriction, weight loss or a medical choice. Nutrition goals are things done (eat breakfast, drink water, cook something), never things avoided.

### Rewards from other players

A player or creator can fund a reward in their own token, for example MTCG or bobdubbloon:

- The giver picks the token, the amount per reward, how many rewards, and who it is for, by class and level only (“anyone finishing a Level 3 exercise goal”). They never see who received it or what the goal was.
- The full amount is set aside from the giver's balance before the offer starts. When it runs out the offer stops; anything not given returns to the giver.
- The reward shows who gave it and in which token. Each token stays in its own denomination.
- A giver can add a short encouragement note, which goes through the same check as crew lines (no generic praise, nothing about bodies or weight).
- Simulated in this repository. Real tokens need Swarm Space's wallet, the lead developer's agreement and the design book's claim rules.

### Rules it must keep

- **No streaks that break.** Days aboard only go up. No streak bonus, no multiplier that resets, nothing lost after an absence.
- **Surprises without gambling.** Nothing can be spent or staked for a chance, there is no near-miss animation, and a surprise can only add, never take away. Rewards come only from finished goals.
- **No catch-up pressure.** The crew never mentions credits not earned, days missed or a class left alone.
- **Private stays private.** Credit transactions read “The Raven · day aboard”. No goal text, class, level, care or health entry reaches transactions, achievements, posts or metadata.
- **Offline still counts.** Rewards earned offline are recorded in the private save and paid when the player is next connected, the way Swarm Space already holds pending credits.
- **Simulated until Swarm Space.** No real credits or tokens are paid from this repository. In the Brain, payment would go through Swarm Space's credits system (`src/lib/credits.ts`) to signed-in accounts, after the lead developer agrees.

### For the Swarm side to check

- A changed device clock could fake extra days. The Brain should pay at most one day's credits (5) per real day for each account.
- The surprise draw should be made where the player can't replay it, for example by the Brain when credits are paid, so reloading the game can't reroll a reward.
- Whether 5 credits a day suits the Labor Credit pool.

## Stars that turn into constellations

**Status: built on 23 December 2026 with the proposed numbers, which bobdub can still change.** The design below is what was built. The details it left open:

- **More than seven Silver Stars** in seven days all go into the same constellation; none are left over or wasted.
- **Ties.** Someone who does the same five goals each morning has a tie between areas, so the area that has named the fewest constellations goes first.
- **Names** are three per star-book chart, 24 in all (`legends.ts`), each with its own seven-star shape and story. Once all three for a chart are used, they come back as “The Second Kettle”. With a name of the player's own, the legend is Otto's first idea.
- **The window** shows the newest five. **Your sky** in the ship log lists all of them, with the stars in each by day.
- **Naming can wait** for as long as the player likes. The card sits below the next task.
- **The star-hunt hints** go round the Cat, the Dragon, the Pirate Ship and the Flask in turn.
- **Lights are simulated** between three fictional crewmates (Fern, Moss, Juniper) through this browser's storage (`lights.ts`). Open `?member=fern` to find the lantern in Fern's cabin. A lantern can be put away, and the sender isn't told. A week runs Monday to Sunday.
- **Saves from before this** join up their Silver Stars the next time a goal is finished.

**Where it came from.** bobdub, 22 December 2026: stars stacking up each day is good, but so many stars would become cumbersome and meaningless. Can they accumulate and convert into something else, under the rules that stop gaming? Rewards should be enough to make someone happy, but not worth aimless clicking, and keep Swarm Space's peer-to-peer, one-to-one ethos even in a big game.

### What the Swarm Space documentation says

Read on 22 December 2026 from `bobdub/swarm-space` (Release 0.205): `docs/SECURITY_MODEL.md`, `docs/SECURITY_AUDIT_2026-03-28.md`, `docs/security/`, the white paper and terms pages, `docs/Achievement-Goalpost.md`, `docs/PROFILE_TOKEN_SYSTEM.md`, `docs/SWARM_BLOCKCHAIN_ARCHITECTURE.md` and `docs/WEIGHTED_COINS_UQRC.md`.

- **The economy's guards** (security audit, layer 4 “Credit/Economic Security”): one-time genesis credits, comment credits capped at 2 a day, transfers limited to 5 a minute and 5,000 credits a day, balance checks, and the **MineHealth gate**: anything that moves value (wrapping credits into SWARM, token swaps, coin deployment) needs an active mining session and live peers.
- **Rewards follow real participation** (white paper): a peer connection alone earns nothing, blocks made without real content earn half, and new SWARM only ever comes from mining. Credits wrap into SWARM at 100 to 1 through the community pool.
- **The caps run on each person's device.** Credit limits are kept in the browser's local storage (`src/lib/credits.ts`); the security model lists rate limiting and peer reputation across the mesh as still planned. In a peer-to-peer network there is no server to police clicking, so the real protection is that each click is worth very little.
- **The ethos** (terms): “The network operates on mutual trust.” Value moves person to person; there are no global rankings in the security or economy documents.
- **Swarm Space already has a sky game**: four constellations (the Cat, the Dragon, the Pirate Ship and the Flask) and a star hunt from the tavern's charts (`docs/features/constellations.md`).

What this means for The Raven: stars should never convert into credits or tokens. That would open a second tap beside the agreed 5 credits a day, and the only real guard against clicking is keeping each click nearly worthless. So stars convert into meaning instead: a story, a picture of the player's own effort, and something to give one other person.

### The ladder: Green Star, Silver Star, constellation

- **Green Stars** work as now, under the crew's pace.
- **Silver Stars** work as now: one for every 5 to 10 distinct goals, depending on the pace.
- **New: a constellation.** **7 Silver Stars, earned on at least 7 different days**, join up into a constellation of the player's own. Captain Otto names it with them, from the life area most of its stars came from (“the Kettle” for galley jobs, “the Long Walk” for exercise), and the player can rename it.

The 7-day rule means nobody can rush a constellation: the fastest is about one a week, however many goals someone ticks. The days don't need to be in a row, and a gap loses nothing.

### What converting does to the display

- **The cabin door** shows only the chart being filled now. When a constellation forms, its stars lift off the door and appear in the control room's window as one shape. The door starts a fresh chart.
- **Nothing is lost.** Converting changes the display, not the record. The star book keeps every Green, Silver and Gold Star, and a constellation opens to show the stars it was made from and when. That keeps the rule that stars are never taken away.
- The window fills slowly with a player's own sky: a few shapes in the first months, which mean far more than a wall of 500 stars.

### What a constellation gives

1. **A story.** The crew tell the constellation's legend in DWMW style (Dan's version, Roger's correction). Written once per life area, with a few versions each so two players rarely hear the same one.
2. **A star-hunt hint.** It points to one of Swarm Space's own sky figures (the Cat, the Dragon, the Pirate Ship or the Flask), as the design book suggests. Finding it still means going outside in the Brain at night. Nobody sees the private constellation that led there.
3. **A light to pass on.** The one-to-one part. With each constellation the player may send one **light** to one person: a crewmate they are already connected with in Swarm Space. It is a small lantern that appears in that person's cabin, with a line the sender chose or wrote (“You stayed while I got started”).
   - The light carries no credits, no stars and nothing that counts towards the receiver's own constellations, so it can't be farmed by passing lights back and forth.
   - Sending is optional and never asked for. Nobody is told when someone didn't send one, and no reply is needed (the design book's helping rules).
   - It goes directly to that one person over the mesh. There is no public count of lights sent or received, and no leaderboard.
   - At most one light to the same person each week, so it stays a personal gesture.
   - Simulated in this repository between fictional crew members (`?member=`), like every other social feature.

### Rules it keeps

- **Not worth aimless clicking.** Constellations come from Silver Stars, which count each goal only once a day and stop counting steps at higher paces. The 7-day rule caps the pace. Nothing on this ladder has a price.
- **Credits stay where they are.** The only credits are the surprise rewards' 5 a day. A constellation never pays credits or tokens.
- **No streaks, no loss, no catch-up pressure.** Days don't need to be in a row, and an unfinished constellation waits for as long as it takes.
- **Private stays private.** A constellation's name, stars and life area stay in the save on the device. Only a light leaves the device: its line and the sender's name, never a goal.
- **Fits Swarm Space.** Swarm Space's own constellations are untouched. The player's constellations live in The Raven's private layer.

### Still open for bobdub to change

- 7 Silver Stars (`SILVERS_PER_CONSTELLATION`) on 7 different days (`DAYS_PER_CONSTELLATION`).
- One light to the same person each week (`LIGHTS_PER_PERSON_PER_WEEK`), and whether the light should exist. Without a `crewmates` prop on `RavenPanel`, sending is hidden.
- Where the sky shows: the control room window (built), the porthole, or both.

## Code map

| File | What it does |
| --- | --- |
| `src/lib/raven/voyage.ts` | Rules and actions (now with `add` and `remove`). |
| `src/lib/raven/rewards.ts` | Milestones (sized by the pace) and practice rewards. |
| `src/lib/raven/pace.ts` | The crew's pace: the five paces, the trend that raises or eases it, what earns a star, today's suggestions and the crew's lines. |
| `src/lib/raven/crew.ts` | Quest dialogue, repeat-day lines, discoveries, courses, scene cues, slipper story. |
| `src/lib/raven/scenes.ts` | What the crew says and shows after any action, on first boarding and on return. |
| `src/lib/raven/talk.ts` | Crew roster, talk lines and things to look at. |
| `src/lib/raven/questCatalogue.ts` | Voyage 2 crew quests as data: giver, room, life area, wording, lines, clue. |
| `src/lib/raven/chapters.ts` | Voyage 2 chapters: openings, finales, keepsakes, the other heading, and each chapter's state. |
| `src/components/brain/raven/RavenTavern.tsx` | Stand-in 3D tavern for the tavern chapter. |
| `src/lib/raven/rooms.ts` | Ship rooms: the control room and galley, Botty's chest and its scenes. |
| `src/lib/raven/starBook.ts` | The star book: charts, which chart each star goes on, and search. |
| `src/components/brain/raven/RavenBridge.tsx`, `RavenGalley.tsx` | 3D control room (with the chest) and galley. |
| `src/lib/raven/sky.ts` | Constellations and lights: the numbers, when one forms, naming, sending a light, lanterns. |
| `src/lib/raven/constellations.ts`, `legends.ts` | Each constellation read back from the save (stars, area, Otto's names, hint), and the 24 legends and shapes. |
| `src/lib/raven/lights.ts` | Pretend crewmates and letterbox, standing in for Swarm Space connections. |
| `src/components/brain/raven/RavenSky.tsx` | Naming card and Your sky, in the ship log. |
| `src/lib/raven/company.ts` | Company: the numbers, signals, who may ask whom, what counts for a star, the records and the crew's lines. |
| `src/lib/raven/companyDesk.ts`, `useCompany.ts` | The live side: invitations, the ten minutes, messages between two players. Nothing here is saved. |
| `src/lib/raven/companyLink.ts` | Stand-in for real connections: other tabs of this browser, and pretend crewmates. |
| `src/components/brain/raven/CompanyPanel.tsx` | The company card, and the invitation or company under way. |
| `src/lib/raven/screenings.ts` | The DWMW channel, its episode player address and the crew's lines about the show. |
| `src/lib/raven/creators.ts`, `src/components/brain/raven/RavenCreators.tsx` | The six creator shelves, their credits and videos. |
| `src/lib/raven/places.ts` | The DWMW places Bob has been to and her keepsakes, worked out from the save. |
| `src/lib/raven/shipLife.ts`, `RavenLife.tsx` | What the crew are doing at this time of day. |
| `src/lib/raven/doubloons.ts`, `RavenDoubloons.tsx` | Dubbloons: what is found, the things for the cabin, gifts, friend codes and thank-you lines. |
| `src/lib/raven/prefs.ts` | Dialogue and motion switches. |
| `src/lib/raven/feature.ts` | Reversible feature switch. |
| `src/lib/raven/useVoyage.ts`, `save.ts`, `useShipLog.ts` | Private saves, reset, new-day refresh, status messages. |
| `src/lib/raven/offline.ts`, `public/raven-sw.js`, `build/raven-precache.js` | Offline cache for production builds. |
| `src/components/brain/raven/RavenPanel.tsx` | Ship log, in `log` and `aboard` layouts. |
| `src/components/brain/raven/RavenCabin.tsx` | 3D cabin and the aboard HTML layer. |
| `src/components/brain/raven/RavenStandInScene.tsx` | Stand-in village, boarding, WebGL fallback. |

### Adding content without rewriting the game

- **A new quest for a default goal**: add lines in `CREW` (ask, done, doneMore, step, result, cues).
- **A new chat reply**: a line in that character's list in `VOICES` (`chatLines.ts`). A new subject is a rule in `RULES` (`chat.ts`) and a list for everyone.
- **A new character**: one entry in `PORTRAITS` (still or clip) and one in `CREW_ROSTER` with its `TALK` lines.
- **A new thing to look at**: a `LookTarget`, a label in `LOOK_TARGETS` and a case in `lookAt`; wrap the 3D prop in `Pickable`.
- **A new course or voyage**: `Course` in `voyage.ts`, its entry in `COURSES`, and the cabin prop it changes in `cabinScene`.
- **A new crew quest in a chapter**: one entry in `QUEST_CATALOGUE` (id starting `q-`). For a flower bloom, add its colour and place in `BLOOMS` in `RavenCabin.tsx`.
- **A new chapter**: a `Course`, an entry in `CHAPTERS`, and its quests in the catalogue.
- **A new job in a ship room**: one entry in `QUEST_CATALOGUE` with its `room` and no `chapter`.
- **A new ship room**: a `ShipRoom` in `voyage.ts`, an entry in `SHIP_ROOMS`, a 3D room beside `RavenBridge.tsx` with its bounds and start, and its `RoomId`.
- **A new video on a creator shelf**: its title and id in a programme in `creators.ts`. A channel's address goes in `url` only when its creator confirms it.
- **A new place for Bob**: an adventure with a `place` in `ADVENTURES`, after the egg, and its job in `QUEST_CATALOGUE` with room `place`. Add it to the canon reference as Proposed.
- **A new scene aboard**: a line in `SHIP_LIFE` in `shipLife.ts`.
- **A new episode on the screening wall**: its title and YouTube video id at the end of `DWMW_CHANNEL.episodes` in `screenings.ts`. If bobdub makes one YouTube playlist with everything in it, the player can use that instead and needs no more changes here.
- **A new legend**: an entry in `LEGENDS` with its name, seven points, lines and story.
- **A new chart in the star book**: an entry in `CHARTS` and the life areas or goals that go on it, and its legends in `LEGENDS`.

## Checks

- `npm test`: 745 tests.
- `node scripts/intro-check.cjs [base] [folder]`: Bob, Otto and all thirteen introductions lived over four weeks, on a phone and with 200% text, and the first day beside the 3D room.
- `node scripts/helpers-check.cjs [base] [folder]`: 17 browser checks for helping somebody new, on a phone and a desktop: the practices, the guide, the patch after a reload, asking for a helper, and 200% text.
- `node scripts/doubloons-check.cjs [base] [folder] [phone|ship]`: 24 browser checks for dubbloons: three journeys, buying, giving to Mike, a code from one player opened once by another, 200% text, and the sea chest in the 3D cabin.
- `node scripts/talkative-check.cjs [address] [screenshot folder]`: 36 browser checks for how much the crew talk, at three sizes, one with 200% text.
- `node scripts/everything-check.cjs [build folder] [an earlier build folder]`: 31 browser checks for the whole app together: an earlier version’s save with something in every part, coming back after weeks, a rough day, a first day with all three paths, and every name in “Find anything in the app”.
- `node scripts/together-check.cjs`: 19 browser checks for the paths and the DWMW additions together: a copy holding friendships, trips, a keepsake and Ember opened on a new device, and a Join the crew only player in 3D and without it.
- `node scripts/world-check.cjs`: 34 browser checks for the creator shelves, life aboard and Bob's places, on a phone and a desktop, including reduced motion, 200% text and offline.
- `node scripts/voyage2-app-check.cjs`: 28 browser checks for Voyage 2 in the self-care app, including the Sick Bay and what its save leaves readable.
- `node scripts/app-check.cjs`: 27 browser checks for the self-care app: Bob's welcome, breathing, a low mood, pages, Bob's adventures, friendship, Ember hatching over several days, 360 px, 200% text and reduced motion.
- `node scripts/paths-check.cjs [base] [folder] [phone|desktop] [3d]`: up to 32 browser checks for the adults-only question, each path alone and both, all eight lessons, the practice visit, saving a copy offline, a damaged file, a wrong phrase, and opening the copy on a new phone.
- `node scripts/chat-check.cjs`: 24 browser checks for writing to the crew, on a phone and a desktop.
- `npm run build`: passes. The ship log chunk has no three.js.
- `node scripts/voyage2-check.cjs`: 20 browser checks for the first Voyage 2 slice: the chapter waiting, Set off now, three jobs, walking in the tavern, clues, the floorboard and Botty's note, back to the cabin, the flower chapter and garden, persistence after reload, the phone pad placement and no sideways scroll.
- `node scripts/voyage2-rooms-check.cjs`: 46 browser checks for the ship rooms: the signs, every door clicked in 3D, **Back to cabin**, a closed tavern door, the brass key, the control room (arriving, walking, a lamp), opening the chest, the star book and its search, the galley stove, persistence after reload, a flower-only player's locked chest, the control room on a phone, and the tavern's DWMW screen on a desktop and a phone.
- `node scripts/voyage2-sky-check.cjs`: 20 browser checks for constellations: seven days lived with the page's clock moved, naming one with Otto, its legend and stars, renaming, a light to Fern, the control room window, Fern's lantern on a phone, putting it away, and no sideways scroll.
- `node scripts/voyage3-company-check.cjs`: 25 browser checks for company, with two players in two tabs: signals, asking, ten minutes, a star, a no, blocking, a reload, the pretend crewmates on a phone, and the cabin.
- `node scripts/voyage1-check.cjs`: 25 browser checks against `vite preview` (Chromium with SwiftShader WebGL): boarding, first tick and crew lines, a double tap earning one star, the cabin extras opening one at a time, leaving and reloading, welcome back, the whole morning, one practice reward, the course persisting, the log and the cabin sharing a save, reset (and it sticking), a second member starting clean, a cold offline start of the log and the 3D dock, ticks offline, the no-WebGL fallback, 360 px, reduced motion, 200% text and a first tick from the phone cabin.

## The crew's order and Bob's name

bobdub, 26 December 2026: “Death and Storyella should be between bob and Roger” and “Bob is Bob the Cat”. `CREW_ROSTER` in `talk.ts` holds the order and the names, and the app's lists, the chat and the Swarm Browser page all follow it.

## Lighter, and skins to choose from (28 December 2026)

Two people's comments, passed on by bobdub: the app was too dark, not inviting and not a pleasant place to be, and the ship could have different skins. bobdub asked for a lighter, airier feeling, perhaps based on the ship in Swarm Space.

- **What came from that ship:** her big openings to the sky, honey-coloured beams and pale timber. She is brown herself, so the light comes from her windows by day rather than from her paint. Nothing in Swarm Space was changed.
- **Five skins:** Morning, which everybody starts with, Rosewood, Lamplight, which is close to how she looked before, Memory Garden and Sea of Green. They are in Settings, change straight away, and are kept with the other switches in `prefs.ts`, never in the save. They are free and earned by nothing.
- **Rosewood** (a user's idea, passed on by bobdub, 28 December 2026: “maybe a middle path, with a dark ship, a ship with lighter colours like burgundy and some pastels, and a bright cheery ship”). Burgundy timbers, pinks and a sunset. Lamplight is the dark one and Morning the bright one.
- **Mood lights** (the same user: “a mood button?”). A button beside “Leave the ship”, on every page, asks “What mood would you like the ship in?” and lists the skins by mood. bobdub had also asked where skins are changed. It is not the mood check-in on the Care page: neither affects the other, and nothing about it is kept with the voyage.
- **To add one:** a name, a mood and colours for the rooms, sky and meadow in `skins.ts`, colours for the pages in `RavenSkins.css`, and a picture for arriving without 3D (`arrive-<id>.webp`).
- **The rooms** share their daylight, sky and glass roof (`RavenLight.tsx`). The tavern stays an evening pub in every skin. Films still play on a dark page.
- **Not changed:** the crew's own portraits and the art pack's scenes, which are dark pictures.
- **Checks:** `node scripts/skins-check.cjs` measures every word on every page in every skin, on a new save. Only Chromium has been tested.

## The page in Swarm Browser

`swarm-page/the-raven.html` is a small working piece of The Raven, published as a Swarm Space site at `swarm://the-raven~6b85c57b9c1f50a5`. Version 1, on 26 December 2026, was only a front page. bobdub found nothing to do on it, so version 2 has five things to do.

- **What's there:** one small thing at a time, which lights a star in the picture's sky; breathing with Bob; how you are; the ten crew, with eight things to say to each; and seven quizzes with ticket stubs. It asks if you're 18 or over first, as everywhere else.
- **Buttons only.** There is no box to type in, so nobody can write something serious and be answered with a joke.
- **Nothing is kept, and the page says so.** A Swarm Space site is one file of at most 256 KB, with no network, saves or links out. The app stays at its own address, and nobody's save moves.
- **The words are the app's own.** `scripts/swarm-page.cjs` reads them from `careLines.ts`, `chatLines.ts` and `episodeLines.ts`, and puts them, the script and the pictures into one file. The page itself is `swarm-page/page.html` and `page.js`. Run the script after a change. It refuses a page that is too big, and there are about 10 KB left.
- **Checks:** `node scripts/swarm-page-check.cjs [folder]` plays all of it in a frame with Swarm Space's rules, at four sizes, one with 200% text and reduced motion. It was also tried in Swarm Space's own editor, run locally. Only Chromium has been tested.
- **Publishing is by hand**, from bobdub's account: Edit, replace the HTML, Publish changes. A change here doesn't reach Swarm Space until somebody does that.

### Running the full app inside Swarm Space

Looked into on 26 December 2026, at Swarm Space release 332. Nothing there was changed.

- **As a site: no.** Without 3D, the app's compressed code alone is about 390 KB, and the whole app is about 12 MB. Sites also can't save.
- **In a project's App Store: yes, today.** A project's Brain has an App Store that takes any https address. **Link** opens the app in a browser tab, with saves working as usual. **Embed** opens it inside Swarm Space, but its sandbox can't save: the app says so and starts afresh each time. Tried here with the same sandbox settings, not in a real project.
- **On the Apps page: only with a change by Q.** Its tiles are fixed in the code. A tile that opens the app's own address would be small. Keeping saves inside Swarm Space needs more: a private, encrypted place for an embedded app to keep its save, which The Raven would then have to use.

## Remaining work

Moved to [the current plan](plan/current-plan.md#remaining-work), which has the only list. What this section said about the earlier game is kept below as history, not as work to do.

<details>
<summary>The earlier game's list, archived 24 December 2026</summary>

**Needs bobdub’s judgement**
- Voyage 2 in the app: the 15 crew jobs, the six choices, the days for each line of a mark, and the ending “LOCATION: WITH A FRIEND”. Whether to get a web address of the app's own before the public release.
- The self-care app: the treasure list and its lines, whether the 3D code should be removed, and where people will open the app from.
- Swarm Space ship, now PR 652 is merged: check DWMW playback, the tavern door on a phone, and the door with people on separate internet connections. Two linked browsers on one machine went through it at once without trouble.
- More visuals for looking around: the bunk, towels, slippers, desk, galley hatch, star chart and intercom still have text only. Death and Storyella have a still each but no clips. Roger, Robert, Edworthy, Dan and Botty have stills only too. The full list of missing art is in [`dwmw-canon.md`](dwmw-canon.md).
- Approval of the Voyage 2 story (the brass key, Botty's note, the petal) and the twelve new jobs. Approval of the new dialogue and the art crops.
- Approval of the chest story (SAFE on the lid, “LOCATION: SAFER”), the six room jobs and the star book's charts. Whether the star book should wait in the chest or be there from the start for players who haven't reached the tavern.
- The numbers in **The crew's pace**: the five paces, the rise and floor bars, two weeks between rises, and from which pace steps and the smaller version stop earning stars.
- Which rewards from **Rewards and Swarm Space credits** to write first.
- The numbers and the light in **Stars that turn into constellations** (built, easy to change), and approval of the 24 legends.

- Voyage 3: the numbers at the top of `company.ts` (10 minutes, 5 minutes, one free star a day), whether a “not today” should earn the same star as a yes, and the new lines.

**Next steps for the game**
- Voyage 3, next slices: the shared sky for two people, then lieutenants (the practice scene first).
- The long run (a proposal, not decided): [The Raven for the long run](https://claude.ai/artifact/FnyWams5P8Fig14M4y2ccs) covers moving between needing and giving support, what keeps the game going for years, safety between players, and a build order. The first pieces (keep it gentle, weekly goals and the link to real help) and constellations are built.
- Spending, giving and trading (a proposal, not decided): [The Raven: spending, giving and trading tokens](https://claude.ai/artifact/Qmmeukqz4anEUv27YoA5Fj) moves the shop, gifts and trading from Voyage 6 into Voyage 4, all in pretend tokens, ahead of sponsor-paid claims. It includes a first privacy pass. Stars still never turn into credits or tokens. Nothing is built.
- Port into the real Brain (`BrainUniverseScene.tsx`) once the playtest is done: copy `src/lib/raven/`, `src/components/brain/raven/` and `public/raven/`, mount the dock near The Green Cat & Red Dragon, pass real boat, build, room and call state, and feed `configureSaves({ keys })` from Swarm Space accounts.
- When porting lights: replace `lights.ts` with real connections, send over the mesh to one person, and check the weekly limit on the receiving side too, since a sender's device can't be trusted to. Blocking someone must stop their lights.
- The screening room proper (its own room, shelves for other channels, screening quests with authorised files) is still to build; the screening wall only covers watching DWMW on YouTube.
- Voyage 2 is finished in the self-care app. Optional later: more rooms (bathroom, exercise, screening room, mission room, crew quarters), and a backup and restore for saves. Surprise rewards wait for bobdub's numbers.
- Walking around the ship (planned direction, bobdub 20 December 2026): the tavern, the control room and the galley so far. Extend it to the other rooms as they are built. Keep a one-tap route to every goal through the ship log, so a low-energy day never needs walking.
- Proper 3D crew models instead of portraits on the intercom; Bob is the only modelled character so far.
- Port the stand-in tavern's floorboard, crew and clues into the real Swarm Space venue.
- Real economy, sponsored screenings and bounties stay out of scope until funding, security and payment rules are settled.

**Ideas for later voyages**

Borrowed from [Finch's new user guide](https://help.finchcare.com/hc/en-us/articles/42149821015693-New-User-Guide), a self-care pet game. Added 20 December 2026 at bobdub's request. Only the last is built.

- **Crew who remember what you like.** In Finch the pet comes back from adventures with likes and dislikes it remembers. Aboard The Raven, a crew member could remember a choice you made (Dan remembers you picked “a moth”, Robert remembers your favourite cup) and bring it up later. Keep these memories private on the device, like the rest of the save.
- **Gentle consistency, not streaks.** Finch has streaks with free repairs. The Raven's standing rule is no broken streaks and no penalty after an absence, so a streak that can break, even with repairs, would clash with it. A version that fits: a count of days aboard that only ever goes up, and a crew welcome back that never mentions the gap. bobdub to decide.
- **Encouragement between crew.** Finch friends send each other encouragement. **Built in Voyage 3** as free stars and quiet company.

</details>
