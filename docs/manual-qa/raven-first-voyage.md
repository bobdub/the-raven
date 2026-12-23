# The Raven · first voyage manual QA

## Voyage 1 playable build (19 December 2026, branch `claude/project-thread-un61w4`)

Automated: `npm test` (110 tests) and `node scripts/voyage1-check.cjs` against `npx vite preview --port 4173` (24 browser checks, all passing in a cloud Chromium with SwiftShader WebGL). See the Checks section of `docs/raven-development.md`.

Resolved from the earlier notes below: the ship log now uses the private save (`useVoyage`), the cabin renders the same `RavenPanel`, a tick in the log is visible when boarding, crew text lives in `crew.ts`, and a cold offline launch works in production builds through `public/raven-sw.js`.

Not yet tested: real phones and tablets (only emulated Pixel 7 sizes), Safari and Firefox, screen readers beyond accessible-name checks, and real GPUs.

---

## Earlier record (task 5: ship log without WebGL)


Branch `claude/project-thread-cz5wjj`, based on `main` at `76217a2`. Checked 19 December 2026 in a cloud container.

## Baseline before changes

- `npm test`: 1 file, 15 tests passed.
- `npm run build`: passed.
- Lint: the project has no lint script, so there is nothing to compare.

## Automated checks after changes

| Command | Result |
| --- | --- |
| `npm test -- src/lib/raven src/components/brain/raven` | 2 files, 24 tests passed (15 voyage + 9 ship log) |
| `npm run build` | Passed. The log is its own lazy chunk (`RavenLog-*.js`, about 13 kB) and contains no three.js code. |

Before the panel existed, `RavenPanel.test.tsx` failed because the module was missing.

`RavenPanel.test.tsx` covers: starting without a canvas; ticking the bunk, seeing one Green Star and the slipper clue, then the shower offer; the whole morning by keyboard; Make it smaller, back to the usual and Later with no lost stars; the whole list with a star rank, Move up, Rename and Split; changing the goal ("Start my day"); Otto's course choice once a Silver Star exists; every button having a text name; and `/raven` lazy-loading the log with no canvas.

## Manual checks (Playwright Chromium, `vite preview`, WebGL disabled)

Chromium was launched with `--disable-webgl --disable-3d-apis`, and `getContext("webgl")` returned null.

| Check | Result |
| --- | --- |
| 360 px wide screen | Pass. No horizontal scroll. |
| Keyboard only | Pass. Tab reaches "Get out of bed", Enter ticks it, and the live status announces the slipper clue. All controls are native buttons with visible focus outlines. |
| Reduced motion | Pass. With `prefers-reduced-motion: reduce` the star pop animation is `none`. There is no auto-play and no required dialogue. |
| 200% text at 360 px | Pass. The whole list reflows with no horizontal scroll. Buttons stay at least 2.75 rem tall. |
| Loaded app loses connectivity | Pass. After going offline, the shower tick still worked (2 Green stars). |
| Cold offline launch | **Fails, as expected.** There is no service worker or offline cache, so `/raven` cannot load from cold with no network (`ERR_INTERNET_DISCONNECTED`). Swarm Space's own offline shell would need to cover this after the port. |

## Not tested yet, or waiting on other tasks

- **Saving (task 3).** `/raven` keeps the voyage in memory and says so on the page ("Temporary demo… not saved yet"). Swap in `useVoyage(owner)` when it lands. Until then, a tick made in the log **does not** show when the player boards, and loading, locked and save-error states are not shown.
- **Silver Star, split and course (task 2).** `applyAction` still ignores `split` and `chooseCourse` on `main`. The panel already sends both actions and shows Otto's choice when a Silver Star exists. The full morning-to-course run needs task 2 merged. Crew clue text is held in `RavenPanel.tsx` for now and should move to `crew.ts`.
- **3D cabin (task 4).** The cabin should render this same `RavenPanel` above the canvas. Board-and-reboard with a tick made in the log is not tested.
- **Swarm Space port.** This repo has no Planner page and no Brain error boundary. After the port, add a link to `/raven` from `src/pages/Planner.tsx` and from the Brain failure screen's existing error boundary, without copying invite fragments into it.
- Real screen readers (VoiceOver, NVDA, TalkBack), real phones and browser zoom (rather than root font size) were not tried.

## How to turn it off

Build with `VITE_RAVEN_LOG=off`. `/raven` then redirects home and the home link is hidden.
