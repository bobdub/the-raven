# Plan: bring The Raven into Swarm Space

> **Archived 24 December 2026.** This is history, not a plan. The plan is [`current-plan.md`](current-plan.md).

Dec 20, 2026 · @bobdub

## Now: a local experiment, not an integration

The Raven stays an MVP in `the-raven` until the Swarm Space lead developer agrees to integration. Nothing is pushed to `swarm-space`. To see the ship inside the real Brain, use a throwaway branch on your own computer:

1. In your local copy of swarm-space: `git switch -c raven-experiment`.
2. Install The Raven from the folder beside it: `npm install ../the-raven --legacy-peer-deps` (the flag gets past the Three.js version check for the experiment only).
3. Add the dock, cabin and panel behind the switch (steps 5 to 7 below), then `npm run dev` and open a project hub on localhost.
4. To undo: `git switch main`, then `git branch -D raven-experiment`, then `npm install`.

The project made on the live site may not show on localhost, because local dev keeps its own browser data; make a test project there. The steps below describe the full integration for later, once it is agreed.

## Running inside a project

Yes. A Swarm Space project hub (`/projects/:projectId/hub`) renders the same `BrainUniverseScene` as the public Brain, including the village and The Green Cat & Red Dragon. The only differences are a members-only gate, its own voice and chat room (`brain-project-<id>`), and its own world save (`project-<id>`). The Raven’s dock, cabin and ship log can mount there with no extra engine work.

Recommendation: run the first playtest in a dedicated private project called “The Raven”.

- **Opt-in crew for free.** Project membership is the pilot list, so nobody in the public Brain meets an unfinished ship.
- **Natural feature switch.** The dock shows only when the hub’s project ID is on an allow-list, plus a local override for testing. Default off everywhere else.
- **Privacy stays the same.** Each player’s voyage is still saved per member on their own device. Project members share the room, voice and world, never each other’s goals.
- **Easy to widen.** Adding the public lobby later is one entry on the allow-list.

This plan is read-only analysis of `bobdub/swarm-space` at `e07ad8f` (19 Dec, Release 0.186) and `bobdub/the-raven` at `628889f` (19 Dec, the package merge). No code was changed.

## How the pieces connect

*Diagram: Swarm Space installs The Raven and mounts it through one adapter (Integration architecture · package, switch, adapter, scene)*

The project hub hands its variant to the existing scene; the switch decides whether The Raven appears; the adapter supplies the signed-in account to the package’s save, which the 3D cabin and the `/raven` log share.

## Steps

The Raven stays a package built in `the-raven`; Swarm Space installs it and adds a thin adapter. Steps 1 to 3 happen in `the-raven`, steps 4 to 9 in `swarm-space`, each as one reviewable pull request behind the switch.

**In the-raven (make the package installable)**

1. **Widen the peer ranges.** The package asks for `three ^0.187.0`, but Swarm Space pins `three 0.160.0`. Change the peer range to `>=0.160.0`, run the tests against 0.160, and keep both apps on one copy of React, Three and React Three Fiber.
2. **Ship a prebuilt release.** Installing from GitHub runs `prepare`, which builds with Vite 8 and TypeScript 7 while Swarm Space uses Vite 5 and TypeScript 5. Tag a release with `dist-lib/` built (for example `v0.1.0`) and install that tag, so Swarm Space never runs the Raven build.
3. **Complete the public entry.** `src/index.ts` does not export `RavenAboard`, `CrewPortrait` or `portraits`, which the README tells the host to use. The portraits and ship clips in `public/raven/` (2.6 MB) are not in the package files either. Export them and either include the assets or give the host a base-URL setting.

**In swarm-space (mount it)**

4. **Install and pin.** `npm install github:bobdub/the-raven#v0.1.0`. The repo has both `package-lock.json` and `bun.lock`; update whichever the release workflow uses, ideally both.
5. **Add the switch.** New `src/lib/raven/flag.ts`: `isRavenEnabled(variant)` returns true when the hub’s project ID is on `RAVEN_PROJECT_IDS`, or a local `raven.enabled` override is set. Everything below is skipped when it is false.
6. **Add one adapter hook.** New `src/components/brain/raven/useRavenHost.ts` takes the `BrainVariant` and the signed-in user, and returns boarding state, the `useVoyage(owner)` result and the dock callback. The owner is the Swarm Space account ID, replacing the stand-in member ID.
7. **Mount in the scene with a small diff.** In `BrainUniverseScene.tsx` (3,113 lines), add the dock beside `<VillageProps>` inside the existing Canvas, render `RavenAboard`/`RavenCabin` in that same Canvas, and `RavenPanel` as an HTML sibling. Pause movement and world tools while aboard; never change the voice room.
8. **Add the ship log route.** Lazy `/raven` route in `App.tsx` using the same save. Link it from Planner and from the Brain’s WebGL error screen, so the game works when 3D cannot start.
9. **Create the playtest project.** A private project named “The Raven”, its ID added to `RAVEN_PROJECT_IDS`, playtesters added as members. Enter at `/projects/<id>/hub`, walk to the dock and board.

Tests to add in Swarm Space: switch off renders nothing; dock appears only in the allowed project; boarding is refused on a boat or while building; leaving restores camera and input; two accounts on one browser see separate voyages; the `/raven` log works with WebGL disabled. Swarm Space runs Vitest 3 and the package uses Vitest 5, so the package keeps its own tests and Swarm Space tests only the adapter.

## Blockers and risks

| Issue | Found in | Effect | Fix |
| --- | --- | --- | --- |
| Three.js version clash | Package peer `^0.187.0`; Swarm Space `0.160.0` | npm refuses the install, or two copies of Three load and the cabin breaks | Step 1: widen the range and test on 0.160 |
| Build toolchain gap | Package builds with Vite 8 and TypeScript 7 on install | Slow or failing installs in Swarm Space CI | Step 2: install a prebuilt tag |
| Missing exports and assets | `src/index.ts`, `files: ["dist-lib"]` | Host cannot show the aboard view or crew portraits | Step 3 |
| No offline support in Swarm Space | No service worker or PWA plugin in the app | The brief’s “offline-capable” holds only once the app is loaded; a cold offline launch fails | Separate decision: add a service worker to Swarm Space, or record it as a known limit for the playtest |
| Large scene file | `BrainUniverseScene.tsx`, 3,113 lines | Merge conflicts and regressions in the Brain | Keep the diff to the hook call and three mounts; all logic in the adapter |
| Shared project voice room | Project hubs bind voice to `brain-project-<id>` | Boarding must not move a player out of the call | Already a rule in ticket 4; add a test |
| No push access from this session | `swarm-space` is attached read-only here; the Voyage 1 build is staying in `the-raven` for now | This plan cannot be carried out from this thread yet | Confirm when to start the Swarm Space work, and attach that repository with write access |

The village is mounted for every Brain variant, so leaving the switch off is what keeps the dock out of the public lobby and other projects. Nothing in the package talks to peers, wallets or servers, so mounting it adds no new network traffic.
