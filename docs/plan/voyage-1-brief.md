# Claude — Let's build The Raven

> **Archived 24 December 2026.** This is history, not a plan. The plan is [`current-plan.md`](current-plan.md).

_bobdub's brief of 19 December 2026, copied as sent. It accompanied the DWMW world guide (`dwmw-world-guide.pdf`) and the game art pack (206 images, not stored in this repository)._

I have now supplied the missing creative and visual context for The Raven.

You have the following resources available to you.

* The Raven implementation plan and your previous technical analysis.
* The-Raven-DWMW-Guide-for-Claude.pdf — the illustrated world guide, character references, lore, dialogue, creative direction and complete game design book.
* The-Raven-DWMW-Game-Art.zip — 206 images organised into collections, including a visual catalogue and machine-readable asset manifest.
* Your existing work on Swarm Space and the 3D environment of the Brain.

Read the entire design book, extract the ZIP and examine the artwork before beginning development. Familiarise yourself with the characters, their personalities, their relationships, their different incarnations and the worlds they inhabit.

## 1. Understand what we are building

The Raven is the ship that carries us.

The Raven is a self-care, personal development and social support game that lives inside Swarm Space.

It takes place within the universe of Dude, Where's My Wallet? — DWMW.

DWMW encompasses the original adventures, The Swarm, Roleplay Adventures, the various dimensions we visit, the characters, the community and its associated creative projects.

The Raven is the spaceship that connects these worlds.

Every player becomes a member of her crew.

Some days we take the helm. Some days we barely make it out of our bunks. We are members of the crew either way.

The ambition is to create something sophisticated enough to accompany a person from a state of profound difficulty functioning through to independence, physical fitness, personal responsibility, creativity, social participation and ultimately helping others.

The game must accommodate all those circumstances simultaneously.

## 2. The fundamental gameplay

My own first achievement of the day is usually getting out of bed.

I tick that goal and immediately I have achieved something.

From there, I follow a trail through showering, getting dressed, cleaning the kitchen, starting work, sending greetings and attending to the various responsibilities and pleasures of my life.

I want this experience aboard The Raven.

Every real-world achievement should have a consequence within the game.

* Characters respond to me.
* Stars appear on my charts.
* The environment changes.
* Stories progress.
* New opportunities become available.
* I accumulate rewards.
* I develop relationships with the characters and other members of the community.

The player must be able to complete a goal with a single action, even when they have very little energy.

The adventure should always be available to them, and they should always be free to simply tick their list.

## 3. The DWMW universe

The characters are the heart of the game. They are quest givers, companions, teachers, fellow adventurers and occasionally the cause of considerable inconvenience.

Become familiar with:

* Captain Otto
* Mike
* Bob the Green Cat
* Lord Edworthy
* Roger
* Robert the Wizard
* Dan / SatoriD
* Botty
* Sandwich
* Browkoski
* Death
* Storyella
* Quantous
* Berry
* Dungeon Master Mason
* The wider cast and community

Preserve their established personalities, appearances, humour and relationships.

Mike is mellow. Bob is female. Death is a man who sometimes wears a World's Best Dad apron. Roger has different forms in different adventures. Robert and Roger are different characters. Bob's roleplaying incarnation is a green cat-person archer.

Study the supplied references carefully.

The dialogue should feel like an episode of DWMW. Preserve the absurdity, philosophical curiosity, affectionate teasing, unexpected consequences and recurring mystery of the missing wallet.

Avoid generic motivational language and repetitive congratulatory messages.

For example, when the player gets out of bed:

Roger: One member of the crew has successfully left their bunk.
Mike: Dude. How far did they get?
Roger: As far as the floor.
Captain Otto: Log the distance.

That is the spirit of the game.

## 4. Roleplay Adventures

Roleplay Adventures is an integral part of DWMW.

Study the 98 images in its collection and the corresponding sections of the design book.

The adventures provide an enormous opportunity for expanding the game through:

* Character development
* Party formation
* Cooperative quests
* Dungeon exploration
* Puzzles and riddles
* Magical objects
* Treasure and collectibles
* Alternative solutions to problems
* Story progression through real-world achievements

Mason is the Dungeon Master.

Eventually, players should be able to embark on adventures individually or with other members of Swarm Space.

The things they accomplish in their everyday lives can help them progress through these extraordinary worlds.

Design the underlying architecture so that new episodes, adventures, characters, dimensions and quests can be added without rewriting the game.

## 5. The Raven and the Brain

You have already been developing the Brain. Build upon that work.

Inspect the current repository and determine how best to integrate The Raven into the existing 3D environment.

I want to be able to visit and board The Raven, explore her interior and interact with the crew.

The eventual ship should accommodate spaces such as:

* My personal cabin
* The bridge
* The galley
* The bathroom and shower
* Sick Bay
* Exercise and recreation facilities
* The screening room
* The mission room
* The star chart collection
* The crew quarters
* The portal to other adventures and dimensions

Use the supplied artwork to inform the geometry, materials, lighting, atmosphere and character designs.

Preserve the distinctive appearance of The Raven.

The Green Cat & Red Dragon already belongs in Swarm Space. Examine the existing implementation and develop its relationship with the game.

Maintain the different artistic traditions of DWMW, including cinematic science fiction, clay animation, illustrated fantasy, graphic novels and satoridelic imagery.

## 6. Rewards and the Swarm Space economy

Read the relevant sections of the design book and examine the current Swarm Space white paper, wallet, trading system, marketplace, existing star charts and donation leaderboard implementations.

The long-term game must support:

* Green, Silver and Gold achievement stars
* Many additional collectible MintMe-inspired stars
* Personal star charts and completed collections
* Character-specific rewards
* Sponsored quests and bounties
* SWARM and participating community tokens
* Gifts between players
* Purchases at The Green Cat & Red Dragon
* Personal possessions and cabin decorations
* Community donations and recognition
* Creator participation
* Episode screening quests
* Participation in the wider MTCG economy

Design the reward system around positive reinforcement, autonomy, achievable progress, social connection and the satisfaction of becoming increasingly capable.

People should be able to reward themselves and one another.

There must be no punishment for becoming ill, missing days, struggling with a task or needing to begin again.

Keep all financial rewards simulated during the first development stage. Preserve the ability to integrate the real economy once the funding, security and payment rules have been resolved.

## 7. The screening room and creative community

The Raven should eventually connect players with our creative ecosystem, including:

* Dude, Where's My Wallet?
* DWMW Underground
* Mescaline City Blues
* Sloppy Jo Videos
* Wonderful World of Weirdness
* Navakavada
* Other participating creators and MTCG members

Players should be able to discover episodes, participate in story-related activities, solve puzzles, collect stars and complete authorised sponsored screening quests.

Follow the distinction in the design book between voluntary YouTube viewing and independently hosted, authorised reward activities within Swarm Space.

## 8. Self-care and personal development

Plan for an extensive and expandable range of activities.

* Personal hygiene and grooming
* Household management
* Healthy eating and optional portion guidance
* Exercise and physical fitness
* Sleep and rest
* Medication reminders and personal health records
* Emotional wellbeing
* Social connection
* Personal responsibility
* Employment and productivity
* Learning and creativity
* Community participation
* Acts of kindness and mutual support

Allow players to create, edit, reorder, repeat, replace and subdivide their own goals.

Keep sensitive information private by default. Never make medical decisions, weight loss, food restriction or disclosure of private information conditions of financial reward.

The player remains in control.

## 9. Begin development — Voyage 1

Revisit your previous technical analysis now that you have the complete design book and visual references.

Resolve the implementation ambiguities you identified using the following initial decisions.

* Award a Green Star for each completed action.
* Subdivided tasks can earn additional visible stars, while the parent goal counts once towards a reward milestone.
* Five distinct completed parent goal occurrences earn one Silver Star and one simulated reward.
* Gold Stars recognise personally significant achievements chosen by the player.
* Build the accessible HTML ship log before the 3D cabin.
* Use a reversible feature switch.
* Include a private reset-my-voyage function.
* Keep the initial build local and offline-capable. Use clearly labelled demo storage with fictional information if secure private storage is not yet available.
* Keep progression rules consistent between any existing prototype and the integrated game.

### Build the first playable adventure

Voyage 1 — Dude, Where's My Other Slipper?

Implement the first morning aboard The Raven as described in the implementation plan and design book.

The player should be able to:

1. Board The Raven from the Brain.
2. Enter their cabin.
3. Tick Get out of bed immediately.
4. Receive their first star and experience the crew's response.
5. Discover the first slipper.
6. Follow the remaining morning quests.
7. Interact with the characters.
8. See their achievements accumulate on their cabin star chart.
9. Earn their first simulated reward.
10. Discover the other slipper.
11. Choose what happens next.
12. Leave and return with their progress preserved.

Make this first experience beautiful, funny, rewarding and recognisably DWMW.

Use the supplied artwork wherever appropriate. Where proper 3D assets are required, construct them using the existing rendering architecture and the visual references provided.

## 10. Development instructions

You already have my approval to begin implementing Voyage 1.

Inspect the current branch, preserve existing work, follow the repository's conventions and implement the game incrementally.

Do not create a separate application, account system, server, currency or competing 3D engine.

Do not connect real financial transactions, broadcast private self-care information or deploy to production during this stage.

Test the experience on desktop and mobile, including offline operation, persistence, accessibility, duplicate reward prevention and the fallback when WebGL is unavailable.

Keep an updated development document recording decisions, completed features and remaining work.

When Voyage 1 is playable, show me how to enter The Raven and demonstrate the experience so we can playtest it together.

I am asking you to begin building now. I already have the plan.

Remember the central principle of everything we are creating.

The Raven is the ship that carries us.
