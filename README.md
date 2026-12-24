# The Raven

**The Raven is a self-care app**: one small thing at a time, with the crew of a slightly lost spaceship for company. No accounts, no tokens. Everything stays on the person's own device.

Run `npm install` and `npm run dev`, then open `http://localhost:5173/`. The plan is [`docs/self-care-app.md`](docs/self-care-app.md).

You arrive in a meadow at dusk with The Raven overhead, step through the portal into your own 3D cabin, and walk to the control room and the galley. Devices that can't draw 3D get the same pages without it.

The rest of this page describes the earlier game this grew from, which is still in the repository.

## The earlier game

Standalone prototype of **The Raven**, the morning-voyage game planned for Swarm Space.
It uses the same stack as `bobdub/swarm-space` (React, TypeScript, React Three Fiber, Drei,
Three.js, React Router, IndexedDB, Vitest) and mirrors its paths, so `src/lib/raven/` and
`src/components/brain/raven/` can be copied across later.

All rewards are simulated. Nothing here talks to a server, peer or wallet, except that DWMW episodes play from YouTube when you ask for them.

**The plan lives in [`docs/plan/`](docs/plan/README.md).** Start there: it holds the brief, the implementation plan, the design book, the DWMW world guide, and which document wins when they disagree.

## Play Voyage 1 · Dude, Where’s My Other Slipper?

```sh
npm install
npm run dev
```

- Board from the stand-in village: `http://localhost:5173/dock.html` (walk to the dock, then **Board The Raven** or E).
- Ship log without 3D: `http://localhost:5173/raven`.
- `?member=anyname` plays as a separate fictional crew member. `?raven=off` switches the game off in that browser, `?raven=on` back on.

Decisions, finished features and remaining work are in [docs/raven-development.md](docs/raven-development.md).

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
route changes, edit, star rank (`rankGoal`) and the main goal (`setMainGoal`). Dispatch every UI change through `applyAction`.

## Parallel tracks (Voyage 1)

Each track works on its own branch from `main` and stays inside its own files.

| Track | Owns | May touch in voyage.ts |
| --- | --- | --- |
| 2 · Stars and course | `src/lib/raven/rewards.ts`, `rewards.test.ts`, `crew.ts` | Silver milestones in `finish`; the `split` and `chooseCourse` cases of `applyAction` |
| 3 · Private saves | `src/lib/raven/save.ts`, `save.test.ts`, `useVoyage.ts` | nothing |
| 4 · Board the 3D ship | `src/lib/raven/boarding.ts`, `src/components/brain/raven/RavenDock.tsx`, `RavenCabin.tsx`, `boarding.test.ts` | nothing |
| 5 · Ship log without WebGL | `src/components/brain/raven/RavenPanel.tsx`, `RavenPanel.test.tsx`, `src/pages/RavenLog.tsx`, routing in `src/App.tsx`, `docs/manual-qa/raven-first-voyage.md` | nothing |

Shared dependencies for all tracks are already installed, so `package.json` should not need changes.
Track 4 has no Brain village here: mount `RavenDock` in a small stand-in scene.

## Using The Raven inside the 3D Brain

The Raven runs on its own here and is also a package the Swarm Space Brain can install, so both
use the same code and the same rules. In `bobdub/swarm-space`:

```sh
npm install github:bobdub/the-raven
```

```tsx
import { RavenDock, RavenAboard, RavenPanel, useVoyage } from "the-raven"
import "the-raven/style.css"
```

The Brain mounts `RavenDock` in its village, the cabin inside its existing Canvas and `RavenPanel`
as HTML above it, and passes in a boarding callback. Raven code stays out of
`BrainUniverseScene.tsx` internals. `src/index.ts` is the public entry; `RavenStandInScene`,
`src/dock.tsx`, `src/App.tsx` and `src/main.tsx` only run things locally and are not exported.
`npm run build:lib` builds the package into `dist-lib/` (installing from GitHub runs it automatically).

`docs/prototype/index.html` is a single-file playable sketch of the whole first morning
(cabin art, dialogue, stars, course choice). Use it as a design reference, not as code to port.

## Crew portraits

`src/lib/raven/portraits.ts` maps crew names (as `crew.ts` writes them) to a still and short silent
clips in `public/raven/crew/<look>/`. Mike (the dragon), Bob the Green Cat and Captain Otto (the elder)
are in. `CrewPortrait` shows them in the ship log and cabin HUD; the cabin's intercom screen plays the
next quest giver's clip, or the bridge view (`public/raven/ship/vortex`) for crew without a portrait yet.
Reduced-motion systems get stills. To add a character, drop `<n>.webp` + `<n>.mp4` (640×360, H.264,
no audio) into a new folder and add one entry to `PORTRAITS`. Copy `public/raven/` along with
`src/lib/raven/` when moving to Swarm Space.

## Licence

The Raven, including its art, text and code, is shared under [Creative Commons Attribution 4.0](LICENSE) (CC BY 4.0). Credit: The Raven · Dude, Where's My Wallet? (DWMW), by bobdub and the DWMW crew.
