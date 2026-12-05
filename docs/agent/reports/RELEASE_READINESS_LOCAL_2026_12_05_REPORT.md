# Phase Report — Local release readiness, 5 December 2026

## Objective

Apply the final readiness recommendations while preserving the owner's independent sharing-card and Masbaha appearance work. Implementation and local verification proceed under an explicit publication hold. No commit, push, workflow dispatch, edge activation, private-content upload or deployment is performed.

## Scope completed

- Strict browser-test TypeScript checking is part of the full quality gate. Existing fixtures retain all assertions with explicit DOM/fixture types, UTF-8 decoding, supported context options and a real heading-level check.
- Local browser runs own their port, build snapshot, JSON report and failure output. Explicit overrides and the complete CI artifact/inventory contracts remain.
- Owning Learning/Quran/offline feature selections include the missing book, source, artwork, curriculum, Tafsir and Tajweed families.
- Compatible tooling/security resolutions use the pinned package manager and frozen graph. Vite 6.4.6, Vitest/coverage 4.1.12, Capacitor CLI 8.6.3 and explicit Node 24 types are installed. Playwright/axe/Prettier remain on their existing coordinated baseline. Narrow resolutions repair affected build dependencies; remaining `tar`/`cross-spawn`/`minimatch` updates await the seven-day quarantine decision below.
- The supported Vite/Terser production configuration, exact-value metadata compaction and build-generated gzip SVG pack recover bundle space without raising any ceiling. Development still imports authored SVGs directly. Every decoded production SVG byte matches its source; unused decorations stay available for authoring but are not decoded during export preparation. Missing optional artwork keeps text exports usable and retryable. No card composition or Masbaha design is replaced.
- Ordinary production hides unprovisioned full-page Tajweed until explicit activation. Development, source review and browser fixtures retain access. Existing Tafsir and accepted word study stay independent.
- The deployment workflow adds ordinary-artifact browser smoke before upload and deployed browser smoke after existing HTTP/SHA checks. Both use disposable bilingual guest contexts, block API writes and check settings/bookmark reload plus offline Reader/Settings recovery.
- The prepared Cloudflare response-header payload matches the tested `_headers` contract. Live inspection found no existing response-header entrypoint for the primary zone; no rule is applied under the hold.
- Local `main` advances from `494da587` to its existing remote descendant `9e91d14a` without creating a commit. The reconciliation inventories all 456 affected working files and proves their bytes unchanged by the base/index update. Two missing upstream iOS-volume test fixes are preserved. Newer local source, evidence and compaction changes remain intact; local/remote divergence is 0/0.
- Combined four-entry bilingual release notes replace the book-only manifest and are archived losslessly. Final publication must reassess them against the finished sharing/Masbaha batch and deployment date.

## Files changed

Scoped implementation includes package/lock/workspace configuration; `tsconfig.e2e.json`; browser runner, selectors and quality runner; affected browser fixture annotations; Vite/build artwork/metadata tooling; optional Tajweed availability; settings-gate regressions; production smoke and deployment workflow; the prepared edge-rule JSON; release notes/archive; and the readiness documentation. The shared working tree contains independent owner work; this report does not attribute its entire diff to this phase.

## Components added or modified

MushafSettingsSheet/useTajweedPages gain a production-availability boundary. Sharing's asynchronous artwork loader gains a generated lossless pack and unused-asset exclusion, preserving the current drawing/layout functions and original assets. Browser/build/verification helpers are reused; no runtime dependency, router or state system is introduced. Terser is an explicit build dependency already used transitively by the existing PWA toolchain.

## User-visible changes

An unavailable service switch is withheld in ordinary production. Existing sharing designs retain their original artwork with less delivery/decode work and a plain-text-card fallback on optional artwork failure. Release notes describe the combined waiting batch. No reviewed devotional text, count, reference, persistence identity, prayer calculation or account boundary is edited.

## Accessibility work

Existing keyboard/RTL/LTR, enlarged text, contrast and complete-content assertions are retained. The heading-level assertion now checks the actual accessible heading level instead of an unsupported matcher option. Quran RTL and brand-ink/source-text regressions remain intact. Direction-safe references are verified as complete ordered text across multiple canvas draw calls. Automated checks do not establish physical-device/assistive-technology or complete WCAG acceptance.

## Tests added or updated

Runner isolation/override/CI-path tests; missing feature ownership; strict browser fixture checking; exact-source SVG gzip/DecompressionStream round trip; unused artwork and unavailable-pack recovery; ordinary-production Tajweed gating; production metadata/local-review rejection; edge/static-header parity; metadata exact-value/size checks. Existing browser and native assertions are preserved.

## Commands run

| Command/check                                                                     | Observed result                                                                                                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frozen installation                                                               | Passed with the pinned pnpm/toolchain and installed lockfile. Final gate results follow below.                                                                                                                                                                                                                  |
| `pnpm typecheck:e2e` and browser-file ESLint                                      | Passed after fixture/API corrections.                                                                                                                                                                                                                                                                           |
| Readiness tooling/settings selection                                              | 7 files / 35 passed.                                                                                                                                                                                                                                                                                            |
| Artwork/pack/brand/layout selection                                               | 4 files / 20 passed.                                                                                                                                                                                                                                                                                            |
| SVG/source diagnostic follow-up                                                   | 2 files / 24 passed; the temporary numeric-SVG experiment was replaced by the exact-byte gzip pack.                                                                                                                                                                                                             |
| Original complete-gate failures, focused follow-up                                | 3 files / 23 passed, including all 1,208 offline resources. No timeout or assertion was increased/reduced.                                                                                                                                                                                                      |
| `pnpm test:e2e:fast`                                                              | 28 passed, isolated fresh browser preview.                                                                                                                                                                                                                                                                      |
| Story exports, Arabic/English × Chromium/Firefox/WebKit                           | 6 passed, fresh packed-artwork build.                                                                                                                                                                                                                                                                           |
| Complete nine-shard inventory proof                                               | 6,626 identities; every identity assigned exactly once. Collection is not execution.                                                                                                                                                                                                                            |
| Ordinary Pages artifact build/budget/CSS checks                                   | Passed: 12,575,484 bytes total, 7,428 bytes below the unchanged 12 MiB ceiling; Home startup 541,032 gzip bytes. Subsequent visual changes require a new measurement.                                                                                                                                           |
| Production browser smoke against local ordinary Pages artifact                    | Arabic/English hydration, persisted settings/bookmarks and offline Reader/Settings passed. Local metadata explicitly identifies a dirty review artifact based on `9e91d14a`; this is not exact-commit CI or deployed acceptance.                                                                                |
| `pnpm android:sync`                                                               | Passed with the updated CLI.                                                                                                                                                                                                                                                                                    |
| `gradlew.bat assembleDebug lintDebug testDebugUnitTest bundleRelease --no-daemon` | BUILD SUCCESSFUL, 493 tasks (122 executed, 371 up-to-date), 1m44s. No device install or publication.                                                                                                                                                                                                            |
| `pnpm check:release-notes`                                                        | Passed after combined notes/archive and base reconciliation.                                                                                                                                                                                                                                                    |
| First whole-checkout `pnpm check`                                                 | Failed in 715.7s: concurrent formatting, one contended offline-cache timeout, two independently changing sharing assertions and bundle size at that observed snapshot. Types, browser types, lint, integrity stages and CSS utilities passed. Preserve the failed log; targeted passes do not relabel it green. |

Logs and screenshots live under ignored `output/readiness-2026-12-05/`; no fabricated/reused release receipt is issued.

## Completion checkpoint

The second complete `pnpm check` finished in 489.5 seconds with every stage except formatting passing, including the full unit/coverage suite (473.5 seconds), both TypeScript checks, lint, production build, unchanged bundle/CSS budgets and all content/timing/motion checks. The sole failing stage observed seven concurrently updated sharing files: six geometry evidence JSON files and their browser spec. Those seven now pass a focused Prettier check; their correction changes formatting only. The separate complete `pnpm format:check` rerun also passed: all matched files use Prettier code style. Successful unchanged heavy stages were not repeated. This failed whole-gate invocation remains recorded as failed; its passing follow-up does not manufacture an exact-input receipt while owner edits continue.

The final ordinary-artifact browser smoke rerun passed both languages and records `localReview: true` explicitly. Its results prove local hydration, setting/bookmark persistence and offline reading, not deployed commit identity. `git diff --check` passes apart from Git's informational existing CRLF normalization notice; no files are staged and no commit/push has occurred.

## Visual/manual evidence

Actual local ordinary-production Arabic/English book captures and three-engine Arabic/English Story exports are retained under that output folder. The English book capture was visually inspected. These are real app outputs, not generated designs. Source SVG byte equality proves that packing preserves the supplied artwork; broader current design acceptance belongs to the active sharing/Masbaha work.

## Documentation updated

The readiness phase, working index, decision log, architecture/quality contracts, testing strategy/runbook, source-operation gate and this report. Security/header release preparation is documented separately in the release handoff below. Earlier reports remain historical evidence.

## Decisions recorded

Apply all recommendations locally; preserve active owner visuals; keep publication held. Dependency quarantine is not silently waived. Exact package exceptions require an explicit owner answer, not elapsed time or a generic instruction to continue.

## Known limitations or remaining risks

- `pnpm-workspace.yaml` requires `minimumReleaseAge: 10080`. Exact security targets `tar@8.0.2`, `cross-spawn@7.1.1` and `minimatch@11.0.10` are still quarantined at the inspected checkpoint. They become eligible on 5 December at 08:02 Cairo, 6 December at 01:10 Cairo and 7 December at 19:40 Cairo respectively (rounded up). A narrow exception request is pending; these versions are not installed without that decision. The refreshed full audit reports 1 critical, 21 high, 1 moderate and 1 low count, all associated with those remaining affected dependency paths. The refresh adds the low minimatch cache-key advisory and another tar advisory. `pnpm audit:prod` still passes with no known vulnerabilities.
- Owner sharing/Masbaha work continues. Any subsequent code/content/toolchain/environment change invalidates a previous exact-input release receipt and may consume the remaining bundle headroom.
- The private full-page Tajweed backend, deployed headers and exact-commit Quality/Pages/production checks are unperformed under the hold. Prepared code/configuration is not deployed operation.
- Physical devices, TalkBack/VoiceOver, optional-resource eviction and independent source/teaching acceptance retain their existing limits. Web/native build success is not device acceptance.
- `pnpm peers check` retains a pre-existing metadata warning: `eslint-plugin-jsx-a11y@6.10.2` declares ESLint through v9 while this repository already uses v10. Its currently published version is still 6.10.2. Actual full lint runs pass; no peer-compatibility suppression, lint-rule reduction or unapproved major-toolchain replacement is introduced.

## Out-of-scope findings

Active card appearance and Masbaha redesign remain owner work. Legacy/public GitHub Pages cannot obtain custom security headers from `_headers`; primary-domain edge protection must be activated and verified separately. No production credentials or private source snapshots are stored in these changes.

## Recommended next step

Resolve the narrow quarantine decision or wait until the exact versions are eligible. Finish the independent visual work, freeze the intended combined inputs, refresh notes if necessary and run intact final hook gates. Only after the owner's publication signal: commit, push, monitor exact-commit Quality and Pages, activate/verify prepared primary-domain headers, and complete deployed browser smoke. Keep full-page Tajweed disabled until its separate private-service runbook passes.
