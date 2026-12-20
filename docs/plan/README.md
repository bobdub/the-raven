# The Raven · plan

Everything that defines what The Raven is and how it gets built. Read this folder before starting any work in this repository.

## Which document wins

When two documents disagree, use the first one in this list.

1. **bobdub's newest instruction** in the conversation you are working from.
2. **[`../raven-development.md`](../raven-development.md)**: the living development log. Its Decisions table records every rule agreed since the plan was written.
3. **[`voyage-1-brief.md`](voyage-1-brief.md)**: bobdub's 19 December brief, with the decisions on stars, build order, the feature switch, reset and storage.
4. **[`implementation-plan.md`](implementation-plan.md)**, **[`design-book.md`](design-book.md)** and **[`dwmw-world-guide.pdf`](dwmw-world-guide.pdf)**: the engineering tickets, the game design, and the DWMW characters, worlds and voice.
5. **[`plan-analysis.md`](plan-analysis.md)** and **[`swarm-space-integration.md`](swarm-space-integration.md)**: Claude's review of the plan and the route into Swarm Space. These are advice, not decisions.

## The documents

| File | What it is |
| --- | --- |
| [`voyage-1-brief.md`](voyage-1-brief.md) | bobdub's brief for Voyage 1: what the game is, the DWMW universe, and the initial decisions |
| [`implementation-plan.md`](implementation-plan.md) | The engineering plan: Voyage 1 tickets, acceptance risks, and the roadmap for Voyages 2 to 7 |
| [`design-book.md`](design-book.md) | The game design: trails, stars, crew quests, screening room, bounty board and wallet |
| [`dwmw-world-guide.pdf`](dwmw-world-guide.pdf) | The illustrated DWMW guide: characters and their variants, the ship, the tavern, Roleplay Adventures, writing the next scene |
| [`plan-analysis.md`](plan-analysis.md) | Review of the plan: clarity, feasibility, gaps, risks, sequencing, and which findings are resolved. Some items marked open there have since been decided in the development log |
| [`swarm-space-integration.md`](swarm-space-integration.md) | How The Raven could run inside a Swarm Space project hub, starting with a local experiment |

Live, editable versions of the two Claude documents: [analysis](https://claude.ai/artifact/D8NKSkHYY3npafZ9YbSMp5) and [integration plan](https://claude.ai/artifact/9e1vkZ1z3SdbvkRszuHX3k). Their diagrams appear only in the live versions. Update the copies here when they change.

## Standing rules

- **Swarm Space comes first.** Nothing here may break `bobdub/swarm-space`. Integration waits for the Swarm Space lead developer's agreement; until then, test inside the Brain only on a local throwaway branch, and never push to `swarm-space`.
- **Everything must fit Swarm Space.** Same stack and the same paths (`src/lib/raven/`, `src/components/brain/raven/`, `public/raven/`). No separate account system, server, currency or 3D engine.
- **Sharing is allowed.** bobdub confirmed on 20 December 2026 that The Raven's art and content are LLM-generated and Creative Commons, and may be shared publicly, including in this repository. Other creators' channels and episodes still need their own permission. Licence: [Creative Commons Attribution 4.0 (CC BY 4.0)](../../LICENSE).
- **Rewards stay simulated.** No real payments, claims or token transfers.
- **Private stays private.** Goals, care and health entries never reach chat, peers, telemetry or transaction data.
- **No punishment.** No lost stars, streaks, overdue piles or disappointed crew after an absence.
- **Write like DWMW.** Each character wants something different; no generic praise.
- **Keep the development log current** with every change.
