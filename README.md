# The Raven

Standalone prototype of **The Raven**, the morning-voyage game planned for Swarm Space.
It uses the same stack as `bobdub/swarm-space` (React, TypeScript, React Three Fiber, Drei,
Three.js, React Router, IndexedDB, Vitest) and mirrors its paths, so `src/lib/raven/` and
`src/components/brain/raven/` can be copied across later.

All rewards are simulated. Nothing here talks to a server, peer or wallet.

```sh
npm install
npm test        # Vitest
npm run dev     # local app
npm run build   # typecheck + build
```

## Shared contract (task 1, done)

`src/lib/raven/voyage.ts` owns the serialisable `Voyage` type, the `VoyageAction` union,
`RavenPanelProps`, `RavenCabinProps` and the core rules: `startVoyage`, `finish`,
`nextGoal`, `rollDay`, `applyAction` (usable as a React reducer), plus reorder, defer,
route changes, edit, Gold and the main goal (`setMainGoal`). Dispatch every UI change through `applyAction`.

## Parallel tracks (Voyage 1)

Each track works on its own branch from `main` and stays inside its own files.

| Track | Owns | May touch in voyage.ts |
| --- | --- | --- |
| 2 · Stars and course | `src/lib/raven/rewards.ts`, `rewards.test.ts`, `crew.ts` | Silver milestones in `finish`; the `split` and `chooseCourse` cases of `applyAction` |
| 3 · Private saves | `src/lib/raven/save.ts`, `save.test.ts`, `useVoyage.ts` | nothing |
| 4 · Board the 3D ship | `src/lib/raven/boarding.ts`, `src/components/brain/raven/RavenDock.tsx`, `RavenCabin.tsx`, `boarding.test.ts` | nothing |
| 5 · Ship log without WebGL | `src/components/brain/raven/RavenPanel.tsx`, `RavenPanel.test.tsx`, `src/pages/RavenLog.tsx`, routing in `src/App.tsx`, `docs/manual-qa/raven-first-voyage.md` | nothing |

Shared dependencies for all tracks are already installed, so `package.json` should not need changes.
Track 4 has no Brain village here: mount `RavenDock` in a small stand-in scene under `src/dev/`.

## Transfer to the 3D Brain

This repository is a staging area. Everything under `src/lib/raven/` and `src/components/brain/raven/`
is written to be copied into `bobdub/swarm-space` unchanged. Anything under `src/dev/`, plus
`src/App.tsx`, `src/main.tsx` and the Vite setup, exists only to run and test the pieces here and is not
transferred. Keep Raven code free of imports from `src/dev/`, and keep it out of the swarm-space
`BrainUniverseScene.tsx` internals: the Brain passes in a boarding callback and mounts the panel.

`docs/prototype/index.html` is a single-file playable sketch of the whole first morning
(cabin art, dialogue, stars, course choice). Use it as a design reference, not as code to port.
