# The Raven · instructions for Claude

Before any work in this repository, read [`docs/plan/current-plan.md`](docs/plan/current-plan.md). It wins over every other page here, and it says who may edit which files.

## The lore of DWMW is gospel, and it has room for everyone

bobdub, 26 December 2026, in this order:

1. "I really really want the lore of DWMW to be gospel."
2. "its ok for us to add to the story and make new stories"
3. "its ok for there to be contradictions and alternative timelines - everything can be accommodated - treat it as an open source project"

- Before writing any line, story, name, prize, picture or place, read [`docs/dwmw-canon.md`](docs/dwmw-canon.md). Start from the show's lore, and know it well enough to choose when to differ.
- New stories are welcome and don't need bobdub's yes first. List them under "New for The Raven" on that page in the same pull request, and don't say that they came from an episode.
- Versions may disagree. Both can be true, in different timelines. Don't delete one to make room for another, and don't ask bobdub which is right.
- Within one story, stay consistent.
- bobdub's own rulings about the characters still hold everywhere. They are listed on that page.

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
