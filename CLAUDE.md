# The Raven · instructions for Claude

Before any work in this repository, read [`docs/plan/current-plan.md`](docs/plan/current-plan.md). It wins over every other page here, and it says who may edit which files.

## The lore of DWMW is gospel

bobdub, 26 December 2026: "I really really want the lore of DWMW to be gospel." This is above every design idea, in every thread.

- Before writing any line, story, name, prize, picture or place, read [`docs/dwmw-canon.md`](docs/dwmw-canon.md). It holds the show's lore and says where each fact comes from.
- Nothing in the app may contradict the show. If a feature and the lore disagree, change the feature.
- Never pass off something new as the show's. If the lore is silent, leave the gap, or make the new thing small, list it under Proposed on that page in the same pull request, and let bobdub approve or strike it.
- Never invent a crew member's past, family, job or secret, or anything about where the wallet is.

## Working here

- Record decisions and finished features in [`docs/raven-development.md`](docs/raven-development.md), and remaining work only in the current plan.
- `bobdub/swarm-space` is the priority. Do not change or push to it from work on The Raven unless bobdub explicitly says so.
- All rewards are simulated. Nothing here talks to a server, peer or wallet.

## Agent skills

### Issue tracker

Issues and specs live in GitHub Issues for `bobdub/the-raven`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `CONTEXT.md` and `docs/adr/` at the repo root, created when first needed. See `docs/agents/domain.md`.
