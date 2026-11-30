# Phase Report — Prayer and ablution learning candidate

## Objective

Begin the owner-approved interactive learning modules using the revised Arabic scripts, separate narration/recitation and no visible eyes. Functional local candidate implemented. The owner subsequently rejects its clay graphics; photographic replacements are the current visual direction. Overall teaching/media publication remains incomplete.

## Scope completed

- Native Learn entry and stable guide/stage routes for 14 wudu and 19 prayer stages.
- Approved script copied deterministically without production notes; exact canonical and Quran identities retained.
- Device-only normalized continuation and co-learning preference, independent of worship records and sync.
- Explore, ordering practice with explanatory recovery, unrestricted step review and protected source sheet.
- Lazy on-demand Three.js prototype, three camera views, finite manual replay/pause, hidden/offscreen cleanup, still/text alternatives and no eye geometry. Owner has rejected this visual style.
- Exact existing devotional recordings and full-surah playback reuse the single audio controller. Learning context bypasses devotional completion; cancelled requests cannot start after navigation. An unavailable source-specific recording is not substituted.
- Owner script/free-model approval and actual failed provider attempts recorded. No generated media/R2 object is claimed.

## Files changed

- `src/app/learning/`: worship content, identity, pose model, renderer and tests; existing `learningState.ts` extended through normalization.
- `src/app/components/`: `WorshipGuideCards`, `WorshipLessonScene`, `WorshipPractice`, scoped CSS and practice test.
- `src/app/screens/`: new `WorshipGuideScreen`; Learn entry and availability test updated.
- `src/app/hooks/`: new `useWorshipAudio` and its real-registry tests; routing state extended.
- `src/app/i18n/worship.ts`, `src/app/{App,routing,types}`, `src/app/audio/audioTypes.ts`.
- `e2e/worship-learning.spec.ts`, production-availability coverage in `e2e/learning-production.spec.ts`.
- `package.json`, lockfile, Vite lazy chunks, feature browser selection and isolated-test registration.
- Authoring/approval/provider records in `docs/audio/learn-narration/`; phase/decision/index and domain documentation.

## Components added or modified

Added the guide cards, shared lesson scene/still, ordering exercise and guide screen. Reused ScreenContainer, Button, icons, ResponsiveSheet/SheetHeader and the existing media owner. Added Three.js 0.187.0 as the only runtime dependency for the original prototype; reassess/remove it when replacing rejected graphics.

## User-visible changes

Development/review builds expose the two guides with continuation and complete Arabic text. Explanation and words to say are separate. New narration displays a truthful pending state; existing exact recordings can play once. Ordinary production excludes the guides. No release notes, main merge, commit, push or deployment was performed.

## Accessibility work

Native buttons/radios/progress/list semantics; keyboard alternatives to gesture-only interaction; labelled camera controls; visible focus; source-sheet focus recovery; stable text; local status/error announcements; app/OS still alternatives. Chromium axe and 320px/200% text checks passed. This does not establish full WCAG compliance or physical-device assistive-technology acceptance.

## Tests added or updated

Approved bytes/source identity, all stage-route round trips and malformed identities, old/new normalized state, pose/title mapping, ordering feedback/recovery, exact audio identity, single-play learning context, stale-request cancellation and preservation of unrelated audio. Browser checks cover real first-frame pixels, finite replay, still mode, route reload/Back, local continuation, protected sources, enlarged RTL and production withholding.

## Commands run

| Command                                                             | Result                                                                                                                                               |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`                                    | Passed before adding approved prototype dependency.                                                                                                  |
| Authoring `validate-review.mjs`                                     | PASS: 33 stages, 59 clips, 9 canonical texts, 11 Quran verses; no credentials found. Draft hold flags remain historical; later approval is separate. |
| Targeted route/state/practice tests                                 | 29 passed.                                                                                                                                           |
| Targeted audio tests, final                                         | 3 passed. Real registry is loaded before ownership assertions; no timeout/assertion/coverage threshold weakened.                                     |
| `pnpm check`, final                                                 | Passed, 150.9s; toolchain, build, typecheck, lint, format, audio/timing/type/motion checks, enforced unit coverage, bundle and CSS gates.            |
| `pnpm test:coverage`                                                | 401 files / 2,827 tests passed; enforced thresholds passed.                                                                                          |
| Wudu/prayer + production browser selection, Chromium/Firefox/WebKit | 12 passed. Cross-browser coverage is the tagged navigation/continuation journey, not every assertion on all engines.                                 |
| Existing learning library + initial guide browser run               | 10 passed / 1 new reduced-motion fixture failed; fixed by explicitly setting its intended OS preference.                                             |
| Final targeted guide browser run                                    | 3 passed, including first-frame pixel verification.                                                                                                  |
| `pnpm test:e2e:inventory`                                           | PASS: 4,690 assertions scheduled across all nine partitions, no missing/duplicate inventory. Full browser release matrix not run locally.            |
| `pnpm build:pages`                                                  | Passed with ordinary production guide gate intact.                                                                                                   |
| Review-build bundle check                                           | Failed total output: 13,189,256 bytes versus 12,582,912 ceiling. No ceiling/baseline raised.                                                         |
| `pnpm audit:prod`                                                   | No known vulnerabilities.                                                                                                                            |
| `git diff --check`                                                  | Passed.                                                                                                                                              |

The first complete gate failed two new async audio tests. A separate regression exposed and fixed a real pending-request navigation race. Real lazy imports also required an isolated registry and deterministic setup before ownership assertions. Subsequent complete coverage and the full gate passed. Existing intentional error-boundary/canvas diagnostic stderr remains visible; it is not a failing test.

## Visual/manual evidence

Actual prototype screenshots are in ignored local `output/playwright/prayer-desktop.png`, `wudu-desktop.png`, `prayer-mobile.png` and `prayer-mobile-after.png`. Desktop light/navy and phone captures were inspected. Blank initial canvas capture prompted preserved drawing-buffer rendering and a pixel regression. The owner rejects these clay figures; do not treat screenshots as accepted assets. Photographic references are the next visual review, with no production copy or paid generation submitted.

## Documentation updated

Phase plan, owner approval and provider status; decision log and active index; motion and audio architecture; authoring review notes and client-content builder. Existing religious source contracts and reviewed core content remain unchanged.

## Decisions recorded

Revised v2 script approved; Turbo Free explicitly authorized; provider quota is terminal for this attempt. Keep candidate isolated in `codex/learn-worship` at base `eb127a7c`. Latest owner direction supersedes clay graphics with photographic references and preserves no-visible-eyes presentation.

## Known limitations or remaining risks

1. HeyGen standard returns 402 (zero balance); Turbo Free returns terminal workspace daily-quota 429. Zero new audio files and zero R2 uploads. No key cycling or automatic retry.
2. Built-in image generation returns account usage-limit 429. Owner selects photographic references rather than paid Higgsfield generation.
3. Clay graphics are rejected. Replacement imagery needs visual acceptance and source/pose suitability checks before integration.
4. Activating the existing review runtime exceeds total deployment output. Photo-based replacement should reassess the renderer/dependency and delivery cost before publication.
5. Independent scholarly, pronunciation, pose and physical-device reviews remain unperformed. This prototype is not certification of anyone's worship.

## Out-of-scope findings

Concurrent dirty main release/book/reader work is preserved. Codex usage refreshed during work and no reset was redeemed by this agent; image-generation quota is separate. No account identifiers or credentials are recorded here.

## Recommended next step

Agree the photographic visual direction, then replace the rejected rendering path without weakening size gates. Resume authorized narration only when provider quota/credit permits, inspect exact files and publish immutable checksummed R2 review assets before audio activation. Run the release gate and required review/CI/production checks before any eventual deployment.
