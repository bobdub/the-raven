# The Raven · instructions for Claude

Before any work in this repository, read [`docs/plan/current-plan.md`](docs/plan/current-plan.md). It wins over every other page here, and it says who may edit which files.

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
