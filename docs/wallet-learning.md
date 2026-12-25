# Dude, Where's My Wallet? · learning programme

Thirteen short activities on the wallet path. The player does something first, and only then is told what it's called. Every balance is a sample. Nothing here sends, mints, buys or connects to anything.

The design is in [the programme document](https://claude.ai/artifact/2SLjitkco85z3bfNdcNun5). The code is `src/lib/raven/wallet.ts` (list, words, saving), `src/lib/raven/walletLessons.ts` (the sums) and `RavenWallet*.tsx`.

## The activities

| Group | Activity | What the player does | The word, afterwards |
| --- | --- | --- | --- |
| Your wallet | Pockets | Gives out an address, then gets one letter wrong | address |
| | Lose it on purpose | Loses the wallet and gets it back from paper | recovery phrase |
| | Who's asking? | Answers four messages, or doesn't | scam |
| | Which network? | Makes three deliveries, each on a different network | gas |
| Your Creator Token | Name it | Names a token and sees that nobody has asked for one | supply |
| | Put some effort in | Makes the third picture from Dan's two | earning |
| | Keep your promise | Promises something for a token, then has to do it | backing |
| Trading | There and back | Swaps tokens for beans and back | fee |
| | Name your price | Waits for a buyer who may never come | asking price |
| | Seven strange days | Makes seven choices, then sees them in a different week | risk |
| The purse | Three jars | Splits twenty tokens, then has a week | budget |
| | Not enough for everyone | Votes, then sees the same votes counted another way | council |
| | Ask for it yourself | Writes a proposal and answers one awkward question | proposal |

Trading uses Botty's beans, so nothing suggests what a real token is worth.

## Names and networks

bobdub, 26 December 2026: “use all the correct names for tokens we will encounter in the ecosystem … but indicate that they are practice ones by using an image”. The list is in `walletNetworks.ts`. **The names you’ll meet**, on the wallet page, shows the real spelling beside the practice one.

| Network | Tokens, as written in practice |
| --- | --- |
| Swarm Space | SW🐝RM, Cr🎮dits, and the player’s own Creator Token |
| MintMe | M🌿NTME, DW👛W, bobdubbl🪙on, Ott🎙️ken, Sat🌼riD, Emb🔥rs, Quantum G🌌thering, MT🃏G |
| Ethereum | E🔷H, US💵C, MT🃏G |
| Bitcoin | B🍕C |

- A practice amount is never written with letters only. A test checks that each picture replaces exactly one letter, and that no two tokens share a picture.
- A screen reader says “practice”, then the real name.
- No prices, and no token is recommended. The page says they are names to know, not things to buy.
- Where the names came from, on 26 December 2026: Swarm Space’s wallet and donate page (release 0.311, `4fdd469`), the bounty boards in the [design book](plan/design-book.md), and each token’s page on MintMe. MTCG’s page lists an address on Ethereum and one on MintMe, so it is the one that teaches “same name, two networks”.
- MintMe’s fee of 1 M🌿NTME matches what Swarm Space holds back for a withdrawal. Ethereum’s is made up, and the page says so.

## What Raven Gems are for

Botty's shelf, on the wallet page, has six small things for the practice wallet: three for the pocket and three covers. They change how it looks and nothing else. All six cost 180 gems and there are 130 to earn, so there is a choice to make. Anything can go back for exactly what it cost. The code is `src/lib/raven/walletShelf.ts`.

## The tavern: a token economy to practise in

bobdub, 25 December 2026: “we need to bring the system onboard so we can start learning what it means to be part of a token economy”. It is on the wallet page, under **The tavern's token economy**. Rules are in `walletTavern.ts`, pages in `RavenWalletTavern.tsx`.

The token is **SW🐝RM**. The bee stands in for a letter so that nobody takes it for SWARM, and a screen reader says “practice SWARM”. There is 1,000 of it and no more is made. All of it is always with the player, with the crew, in the vault or locked for a bounty, and a test checks that over thousands of random moves.

| Part | What the player does | What it shows |
| --- | --- | --- |
| Take a turn | Does something with one of the crew, once a week. Both are paid | A token reward is for taking part, and it takes two |
| The bounty board | Reads what counts as done, hands work in, and is accepted or declined | Pay is locked first. Read the terms. The last place can go to somebody else. One offer in week 2, and every third week after, is a trap that asks for a recovery phrase |
| Put up a bounty of your own | Locks their own Creator Token, says what done means, then judges three pieces of work | A loose ending brings arguments. What isn't paid comes back |
| The donation board | Gives to the vault or buys a round. Counts the board by amount, or by how much people had | A gift buys nothing. Spending isn't giving. Rankings depend on how you count |
| Where every token went | Reads the record | A ledger shows where a token went, and can't make anybody want one |

When the vault runs low, some of the crew's bounties can't go up. Giving is what brings them back, and at least one is always up.

**What it copies from Swarm Space** (release 0.310, `574a98b`, read on 25 December 2026): the pay locked before a bounty goes up, a task and “done when”, places, accept or decline, trying again after a decline, one payment for each person, the rest going back, notes that every peer can read, and drinks filling the vault without counting as gifts.

**Where it is simpler:** the crew answer at once, where a real maker may take a while. The crew's bounties are paid in SW🐝RM from the vault, where a real one is paid by a creator in their own Creator Token. Real donations support the Market Vault and don't pay for bounties directly. Airdrops, drops and mining aren't in it.

## Real money help

The page links to a public or not-for-profit service for New Zealand, Australia, the United Kingdom, the United States and Canada. The American and Canadian pages explain how to find a counsellor, and some of those charge, so the links say so. Checked on 25 December 2026. Look at them again before a public release.

## Acceptance tests

Unit tests: `npx vitest run src/lib/raven/wallet src/components/brain/raven/RavenWallet`.
Browser: `node scripts/wallet-check.cjs [base] [screenshot folder] phone|desktop|large`, against `npx vite preview --port 4173`. `large` is 360 px wide with 200% text.

1. No activity has more than 25 words from the crew before the first press.
2. The word is never on screen before the thing is done.
3. No recovery words are ever typed in. Cards are used instead.
4. No price, launch cost or unlock rate from Swarm Space is stated, and no gain is promised.
5. A trophy and its ten Raven Gems are given once. Stars never change. Gems spent on the shelf always come back in full.
6. Only the trophies, the wallet's address and cards, the token's name and things from the shelf are saved. Poems, lines and proposals are not.
7. At the tavern, no SW🐝RM is ever made or lost, it is never shown as plain SWARM, nobody can give or lock what they haven't got, and what somebody hands in is never saved.
8. Nothing contacts another server.
9. Everything can be played on a phone, on a desktop and with large text, without scrolling sideways.

Still to do by hand: a real phone, a screen reader, and people who have never used a wallet.

## Where the Swarm papers and the source disagree

Read on 24 December 2026 from `bobdub/swarm-space` at `d7aaf00` (Release 0.258). Nothing there was changed.

| Rule | White paper | Guides | Source |
| --- | --- | --- | --- |
| Launching a Creator Token | 1,000 Credits | 25 Credits **and** 5 SWARM, rising with the pool | 100 SWARM **or** at least 10,000 Credits. A comment also mentions 50 SWARM |
| Tokens opened by contributing | 10 for each Credit | 100 for each 1,000 Credits | 100 for each 1,000 Credits |
| Credits into SWARM | Fixed 100 to 1, through a queue | No button for it | A market vault, never under 100 and dearer when SWARM is scarce |
| Mining rewards | 0.1 for a transaction and 0.05 for hosting in one place, 50 for a block in another | | Blocks only: 50, halving every 210,000 blocks, 5% to the pool, half for a hollow block |
| Mining alone | Blocked with no peers | | Some actions pass alone once weighted coins reach 50 |
| Voting on shared money | | "Governance Rights" is a future idea | Not built |

They agree on 10,000 as the most a Creator Token can have, with 4,000 open at the start and 100 for its creator (guides and source), the halving, and the 5% to the pool.

## Rules still to settle

None of these holds up the activities. They matter before anybody is shown a real step.

1. **What launching costs.** The source is what people would really be charged, so the papers need to match it, or the other way round.
2. **How fast tokens open up.** The white paper is 100 times more generous than the source.
3. **Whether Credits turn into SWARM**, and at what rate. The guide and the source say opposite things.
4. **Whether one person can earn alone.** The app says it takes two, which fits earning by taking part together.
5. **How a real council would count votes**: by head, by tokens or some other way. The activity shows both and recommends neither.
