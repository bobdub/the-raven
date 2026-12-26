# From Bob’s Raven to Swarm Space

> **Archived 24 December 2026.** This is history, not a plan. The plan is [`current-plan.md`](current-plan.md).

24 December 2026. What bobdub has decided is listed near the end. **The rest is Claude's design. The Raven's half is built, in a pull request for bobdub to review; the lesson words are drafts, and nothing in Swarm Space has changed.** The live version, with its diagram, is [here](https://claude.ai/artifact/92pXNKQJJq2w26fzi7cN11). Update this copy when it changes.

**Bob’s Raven is for adults and has two separate paths: My voyage, for looking after yourself, and Join the crew, for learning to use Swarm Space with friends.** A person can choose either one or both, and neither waits for the other. Join the crew teaches seven small skills, then a friend who is already in Swarm Space sends a link. The first visit needs no account.

Swarm Space is ready for a first try: the link, private messages, private projects and account recovery all worked. It doesn’t yet teach people that nobody can reset their password, that the first chat is public, or that both friends must be online.

Two problems should be fixed soon. Bob’s Raven has no way to save a copy of someone’s stars, and Swarm Space’s **Offline Mode** still connects people to others.

## Swarm Space today

Swarm Space already has what two friends need: a link that connects them, private messages, private projects and account recovery. All four worked when tested in release 0.258. That test ran on one computer with a local connection server, so it says nothing about real phones or home Wi-Fi.

| Part | What it does | What was seen | What it asks of a newcomer |
| --- | --- | --- | --- |
| Account | Name and password, made on the device. No email. | Worked | There is no password reset |
| Connect link | Opening it joins you to the person who sent it, as a guest, with no account | Joined in 3 seconds | The sender must have Swarm Space open |
| Private messages | One to one and encrypted, under Chat, then Peers | Arrived | Both people must be online for one to arrive |
| Private project | A feed, members, planner and chat for people the owner invites | An invited member could open it, and could not before | Finding the switch: new projects start public |
| Recovery | Other people’s devices hold a locked copy of your account | A brand new browser got the account back | Your recovery link, your password, and someone online who holds the copy |
| Village and ship (the Brain) | A 3D world with voice chat. The shared Raven stands in its public village | Only the entry screen was opened | Choosing a character, and meeting whoever is there |
| Posts and Explore | A shared feed | Empty for a new account | Knowing that posts are copied to other devices |
| Wallet, mining and tokens | Credits, SWARM, creator tokens, and real MintMe deposits | Read in the code, not tried | Nothing. A newcomer can ignore it |

**What makes it different from other apps:** there is no company server holding your things. Your device keeps them, and your friends’ devices help. That is why people need to arrive with a few skills.

## Where a newcomer gets stuck

The hard part is what happens around the connection: strangers arrive first, and nobody explains what can’t be undone. Most serious first:

| What happens | Why it matters | Who can fix it |
| --- | --- | --- |
| Choosing **Offline Mode** at sign-up still puts you online. In the test, that account connected to someone else’s within seconds. | Someone who asked to be left alone isn’t | Swarm Space (a bug) |
| Chat opens on **Brain Chat · Global**. A first “hello” goes to everyone connected, not to your friend. | Private words can go public by accident | Teach it now; Swarm Space can change the default |
| Nothing after sign-up prompts you to save your recovery link. It is in Settings, under Security. | Lose the device and the link, and the account may be gone | Teach it now; Swarm Space can add a step |
| New projects start as public | A space meant for two is open to anyone | Teach it now; Swarm Space can change the default |
| After sign-up you land in the 3D world, not beside your friend | The first thing you meet is a public place | Go in by a friend’s link instead |
| The guided tour never starts, and its text calls the app “Flux Mesh” | There is no introduction at all | Swarm Space |
| Words like node, mesh, peer, custodian, shell and entangle | They sound like things you must understand before you begin | The Raven can use plain words |
| The terms set no minimum age | People could be meeting strangers by voice | bobdub and Q |

**One gap is in Bob’s Raven itself.** Stars are saved only in the browser, and there is no way to make a copy. Safari deletes a website’s saved data after 7 days without a visit, unless the app was added to the Home Screen ([WebKit’s policy](https://webkit.org/tracking-prevention/)). Someone on an iPhone could take a week off and come back to nothing, which breaks the promise that a star stays for good.

## The onboarding design

**My voyage** and **Join the crew** run side by side in the same app. Someone can come only to look after themselves, only to learn Swarm Space, or for both. Nobody arrives in Swarm Space alone: a friend who is already there brings them in.

**My voyage**, for looking after yourself: the Today, Care and Stars pages. No order and no finish line.

**Join the crew**, for learning to use Swarm Space with friends: five stages. The first two are in the app, and the rest are in Swarm Space with people you chose.

1. **Learn seven things.** Short lessons from the crew, in any order. Skip any.
2. **Choose one friend.** Someone you already know. Agree a time together. The friend sends a link.
3. **Visit.** Say hello privately. No account yet.
4. **Make it yours.** An account and a private project.
5. **The shared ship.** Go together, then bring someone else.

### Choosing, adding and leaving a path

| When | What happens |
| --- | --- |
| First visit | Before boarding, one line says The Raven is for adults, with a button to confirm being 18 or over. It asks for no date of birth. Then Bob says hello and asks, “What would you like to do here?” There are two buttons, **My voyage** and **Join the crew**, each with a line saying what it is for. Pick one or both, or press **Just look around**. |
| After choosing | Bob’s welcome covers only what was picked. Someone who picked only **Join the crew** isn’t asked about their mood or given a task. |
| Every visit | **My voyage** has the **Today**, **Care** and **Stars** pages. **Join the crew** has one page of its own. **Crew**, where the characters are, and **You** are for everyone. With both paths, the app opens on the one used last. |
| Adding a path later | **You** has a switch for each path. The new one starts straight away, whatever has or hasn’t been done on the other. |
| Leaving a path | Switch it off. Its pages are put away and nothing is deleted. Switching it back on returns to the same place. |
| People already using the app | They confirm once that they are 18 or over, then stay on **My voyage** with everything as it was. The **Join the crew** switch appears on **You**, with no pop-up. |

### Where the first design leaned on self-care

Four parts did. Each is now changed:

| Before | Now |
| --- | --- |
| Looking after yourself was stage 1 of the way to Swarm Space | It is its own path, with no stages and no end |
| Captain Otto mentioned Swarm Space after the first constellation, which takes weeks of self-care | It is offered on the first visit, and stars never trigger it |
| Botty’s lesson used the chest in the control room, which opens only with a key from the self-care story | Botty brings a small box of its own |
| Lessons were crew jobs in the control room, beside the self-care jobs | They sit on the **Join the crew** page and are open from the first day |

None of the seven lessons needs a star, a finished task or a check-in.

### Rules for both paths

- **Always a choice.** Someone can stay on either path for years and never try the other. No countdown, no “you’re ready”, no disappointed crew.
- **Neither path pushes the other.** The app can name Swarm Space openly, because it is part of it all. Lessons still never appear among the day’s tasks, and tasks never appear on the **Join the crew** page.
- **No test.** Lessons can be skipped and repeated. Each person decides when they’re ready.
- **Nothing private crosses.** Goals, moods, writing and stars stay in the app. The only thing that travels is an ordinary web link.
- **No reward for crossing.** A finished lesson raises a signal flag on the **Join the crew** page. It earns no star, and tokens are never offered as a prize.
- **Help stays close.** **Find a local helpline** is on every screen, whichever path someone is on.

### Join the crew, stage 1: the seven lessons

Each lesson should take about three minutes and end with something useful. They can be done in any order, and someone whose friend is ready now can skip straight to the first visit.

| Lesson | Crew member | What you do | What you can do afterwards |
| --- | --- | --- | --- |
| Keep your own log | Roger | Save a copy of what the app keeps for you as a file, then open it again | Get your things back on a new phone |
| Lock the box | Botty | Lock a note in a small box from Botty with a practice phrase, and open it another day | Choose a phrase you can keep, knowing nobody can reset it |
| Who can read this? | Lord Edworthy | Sort six letters: only me, one friend, everyone | Check who will see something before you send it |
| Not today | Mike | Practise saying no, muting, blocking and leaving | Leave any conversation without giving a reason |
| Hail one friend | Captain Otto | Pick someone you know, write to them, agree a time | Arrange to be online together |
| When it doesn’t work | Robert | Try four things in order: are you both online, reload, ask for a fresh link, phone them | Sort out a failed connection calmly |
| Look, don’t buy | Bob | Look at a practice wallet while Bob asks, “Do you need any of it to say hello?” | Leave money alone, and never share a recovery phrase |

Botty’s lesson uses a phrase made up for practice, never a real password. Forgetting it is part of the lesson: Botty brings a new box and nothing is lost.

Roger’s lesson is the one thing both paths share. Saving a copy also sits on **You** for everyone, because it protects stars as well as lessons. Someone using both paths gets one file with both in it, and Roger says so first, because it can hold private writing.

### Join the crew, stages 2 and 3: a friend and a first visit

Choose someone you already know and agree a time. The visit works in Swarm Space as it is today. Allow about 20 minutes, with both people online.

1. The friend opens Swarm Space, presses the connection symbol at the top, copies the **connect link** and sends it the way they normally message.
2. The newcomer taps the link and waits for **You’re in!**
3. They type the name they want to be seen by and press **Save**.
4. They open the menu, then **Chat**, then **Peers**, and choose their friend. **Peers** is the private side. The first thing shown is the public room.
5. They say hello. That is the whole visit. Closing the page ends it.

### Join the crew, stage 4: make it yours

On another day, if they want to come back:

1. Create an account, with a long password that isn’t used anywhere else.
2. While the friend is online, open **Settings**, then **Security**, and check that the friend is listed as holding the recovery copy.
3. Download the identity file and keep it somewhere other than this device.
4. Prove it works: open the recovery link in a different browser and get back in.
5. The friend makes a project, switches **Public Project** off, and adds the newcomer from **Members** by typing their name.

### Join the crew, stage 5: the shared ship

This is where people graduate to, and it only ever depends on this path. Go aboard together the first time. The crew should say plainly what is different there:

- It is a public village, with voice chat. The microphone is optional.
- Hunger, air and power run down, and you can become a ghost, though food always brings you back.
- Tasks pay real Swarm Space Credits. In Bob’s Raven nothing runs out and nothing is paid.

Later, someone who has crossed can bring one other person over. That is the **lieutenant** role already in the plan.

## What to build, in order

1. **Try the crossing by hand.** bobdub and Otto follow stages 2 to 4 on their own phones. Nothing needs building, and it shows where real people stumble.
2. **Save a copy and open it again**, on the **You** page. It protects real stars today and becomes Roger’s lesson later.
3. **The choice of paths:** the adults-only line, Bob’s question, the two switches on **You**, and a **Join the crew** page with the first-visit steps and a message to copy to a friend. The path is useful from here, before the other lessons exist.
4. **The other six lessons**, on the **Join the crew** page.
5. **Ask Q about the Swarm Space changes**: make Offline Mode stay offline, add a recovery step after sign-up, open Chat on private messages, start projects as private, and repair or remove the old tour. Nothing in Swarm Space changes until bobdub says so.

**The test for step 1:** Otto gets from the link to a private hello in five minutes without help, gets the account back in another browser, and can say who will see a message before sending it.

## What bobdub decided

- **Names:** the paths are **My voyage** and **Join the crew**.
- **Swarm Space:** it is part of it all, so the app can name it.
- **Age:** adults only. Claude has read this as the whole app, both paths, at 18 or over.

## How this was checked

Swarm Space was read and run at release 0.258 on 24 December 2026, using made-up accounts on one computer. Not tested: real phones, different networks, the 3D world, voice, and anything involving real money. The two separate paths, their names, naming Swarm Space and adults only are bobdub’s decisions. How someone chooses, the lessons, their order and the other wording are Claude’s proposals, and none of it is built.
