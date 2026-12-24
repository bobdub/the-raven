# Dude, Where's My Wallet? · learning programme

Twelve short activities on the wallet path. The player does something first, and only then is told what it's called. Every balance is a sample. Nothing here sends, mints, buys or connects to anything.

The design is in [the programme document](https://claude.ai/artifact/2SLjitkco85z3bfNdcNun5). The code is `src/lib/raven/wallet.ts` (list, words, saving), `src/lib/raven/walletLessons.ts` (the sums) and `RavenWallet*.tsx`.

## The activities

| Group | Activity | What the player does | The word, afterwards |
| --- | --- | --- | --- |
| Your wallet | Pockets | Gives out an address, then gets one letter wrong | address |
| | Lose it on purpose | Loses the wallet and gets it back from paper | recovery phrase |
| | Who's asking? | Answers four messages, or doesn't | scam |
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

## What Raven Gems are for

Botty's shelf, on the wallet page, has six small things for the practice wallet: three for the pocket and three covers. They change how it looks and nothing else. All six cost 180 gems and there are 120 to earn, so there is a choice to make. Anything can go back for exactly what it cost. The code is `src/lib/raven/walletShelf.ts`.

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
7. Nothing contacts another server.
8. Everything can be played on a phone, on a desktop and with large text, without scrolling sideways.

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
