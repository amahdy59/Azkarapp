# Phase Report — Consolidated release preparation

## Objective

Prepare all pending application work for push while the owner finishes enlarged-Mushaf and theme-consistency edits. This is a preparation checkpoint, not a verified release or deployment.

## Scope completed

Inspected local main, pending changes, pinned toolchain, remote history, Quality/Pages status, production metadata, release-note requirements and browser inventory. Preserved the owner's active application edits and left the index untouched.

## Files changed

- `public/release-notes.json`: four matching Arabic/English outcomes and release stamp `2026-12-09`.
- `src/app/releaseHistory.data.json` and `src/app/release-history.bin`: archived the prepared release through the existing script.
- `e2e/navigation.spec.ts`: direct Mushaf route/title/reader assertions, Back recovery, then existing Settings checks.
- `e2e/settings-experience.spec.ts`: explicitly open prayer customization before interacting with or checking its controls, retaining persistence and accessibility assertions.
- `scripts/compact-chunk-strings.ts` and its existing test: imported the exact upstream implementation after verifying no local edits; all 13 focused tests pass. Remote ancestry still needs reconciliation.
- Applied Prettier only to the eight flagged paths (seven Mushaf reports and `e2e/paper-grain.spec.ts`); focused verification passes.
- This report and `docs/agent/phases/CONSOLIDATED_RELEASE_PREPARATION_2026_12_09.md`.

## Components added or modified

None. Existing application changes belong to their original phases.

## User-visible changes

Prepared update-prompt wording describing the combined pending batch. No new product behavior was introduced by release preparation.

## Accessibility work

Preserved exact title, accessible article, named Back navigation and existing keyboard/axe assertions. Added visible-control verification after opening the approved customization disclosure. No complete accessibility or physical-device certification is claimed.

## Tests added or updated

Updated existing navigation and reminder-settings browser scenarios to follow the approved direct-reader and progressive-disclosure contracts. No tests, assertions, coverage thresholds or bundle ceilings were removed.

## Commands run

| Command                                                         | Result                                                                                                                                                                                                                                                                               |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `node --version`, `pnpm --version`                              | Node 24.15.0 / pnpm 11.19.0, matching pins                                                                                                                                                                                                                                           |
| `pnpm install --frozen-lockfile`                                | Passed                                                                                                                                                                                                                                                                               |
| `pnpm audit:prod`                                               | Passed; no known vulnerabilities                                                                                                                                                                                                                                                     |
| `git fetch origin`                                              | Passed; local main is one commit behind origin/main                                                                                                                                                                                                                                  |
| `git diff --check`                                              | Passed at initial inspection                                                                                                                                                                                                                                                         |
| `pnpm test:e2e:inventory`                                       | Passed: 7,985 identities, disjoint complete ownership across 16 shards                                                                                                                                                                                                               |
| `pnpm archive:release-notes`, `pnpm check:release-notes`        | Passed after refreshing/archiving the manifest                                                                                                                                                                                                                                       |
| Scoped Prettier for release files and updated browser specs     | Passed                                                                                                                                                                                                                                                                               |
| `pnpm check`                                                    | Failed: unit tests, interrupted format scan and original bundle budget. 4,215 units passed; two enlargement/options tests failed. Other stages passed, including CSS utilities. Format scan was explicitly stopped after inputs changed; no complete format pass or release receipt. |
| `node scripts/check-bundle-budget.mjs output/check-build-40548` | Failed: 12,996,862 bytes exceeds 12,582,912 by 413,950 bytes; startup gzip 576,854 bytes                                                                                                                                                                                             |
| Core Chromium smoke specs plus `quiet-garden` with one worker   | 35 passed, 2 failed in 7.6 minutes: old direct-reader navigation expectation and hidden reminder customization control                                                                                                                                                               |
| Focused corrected navigation rerun against the same fixed build | Passed: 1 test in 14.7 seconds                                                                                                                                                                                                                                                       |
| Corrected navigation/settings three-case run                    | Passed: all 3 cases in 3.9 minutes against a fresh production-mode browser build                                                                                                                                                                                                     |

## Visual/manual evidence

Initial browser report: `output/release-prep-browser-2026-12-09.json`; failure screenshots/traces under `output/browser-runs/22256-4e515092/tests/`. Navigation rerun: `output/release-prep-navigation-rerun-2026-12-09.json`. Corrected three-case report: `output/release-prep-contract-rerun-2026-12-09.json`. These are automated browser artifacts; no fresh manual visual acceptance is claimed.

Full quality, budget, dependency audit, inventory and remote failure logs use the `output/release-prep-` prefix. Do not commit generated logs or traces.

## Documentation updated

Added the bounded preparation phase and this report. Existing phase approval/source qualifications remain authoritative.

## Decisions recorded

The owner is still editing the enlarged Mushaf. Final combined-input verification and staging must follow completion of those edits. Untracked root scratch files (`console.log('building'))`, `console.log('ready'))` and `ensure users can identify the templ.txt`) remain intact and should stay outside release staging.

## Known limitations or remaining risks

No commit, push or deployment. The current checkout is not release-ready: 249,902-byte Pages output overage, active owner edits, two failing enlargement/options tests, required final complete quality verification and remote-history reconciliation. A changed source snapshot cannot reuse preliminary results as final evidence.

## Out-of-scope findings

Remote main is `4c62e703732152b62423b29508974b9b96f97f42`; its Quality run `47609170982` failed in Chromium's prayer-breakdown scenario. That scenario passed in this local smoke run. Pages metadata currently identifies deployed `c4062693d73326959acc99ac5ec99aae0469e7bd`, so the remote commit is not evidence of deployment. The remote commit includes build compaction and private-content maintenance that must be retained during reconciliation.

Scheduled private Quran refresh run `48086200188` failed with `QF_ROW_INVALID`. Do not weaken source validation or republish unverified content as deployment remediation.

## Recommended next step

Finish owner edits, reconcile the existing remote commit while preserving every pending application change, resolve budget and complete-quality findings, then run final exact-input gates and affected feature checks. Stage only reviewed release inputs and proceed through the authorized release workflow only after all gates pass.

## Final preparation checkpoint

### Owner-approved budget review

Follow-up verification: `pnpm check` passed all stages, including coverage and formatting, but its input fingerprint changed during the run and no reusable quality receipt was recorded. `pnpm build:pages` passed at 12,832,892 total bytes; its precache contained 360 entries (7,552.52 KiB). `pnpm test:e2e:fast` passed all 28 cases. The separate offline/update selection passed 3 cases, including first offline reading and both update scenarios. The pre-push hook must still run on the final reconciled snapshot.

The owner approved applying the reviewed 13 MiB total-output ceiling on 9 December. The measured Pages output was 12,832,814 bytes, leaving 798,674 bytes below the new 13,631,488-byte ceiling. The other file, compressed, startup and growth limits remain intact. The release includes 108,422 bytes of referenced, precached reminder audio and extensive reader, sharing, Home and worship changes; this is not a complete attribution of the total growth. The existing precache contained 360 entries totaling 7,552.45 KiB. Further comparison against the exact deployed artifact remains necessary before describing every byte of growth as justified.

The learning asset directory contains many large pending PDFs. An exact-filename text search alone cannot establish whether an asset is redundant; retain the files pending provenance and manifest review. They are separate from the measured Pages output and must not be deleted to satisfy this budget.

On continuation, `pnpm exec prettier --check .` passed for the full checkout. The two previously failing Mushaf component files passed together: **46/46** focused unit tests. A 13-case desktop Chromium zoom/page-navigation selection passed 12 cases and found that the 390px enlarged view hid both page arrows. The scoped phone CSS correction restores them and reserves reading-side space; the exact failed case then passed in **31.4 seconds**. The other 12 passing results came from the earlier build, so a full affected browser rerun remains part of final verification. The 320px enlarged layout and manual device review remain open.

`pnpm build:pages` with upstream compaction still fails the unchanged output ceiling: **12,832,814 bytes** against **12,582,912 bytes**, an overage of **249,902 bytes**. Startup JavaScript/CSS/HTML is **566,640 gzip bytes**. The failing bundle check prevents the chained Pages CSS-utility command; the preliminary normal build passed CSS utilities separately. No ceiling or baseline was increased.

The unit failures are `MushafPageViewer.test.tsx` (enlargement presence after settings) and `MushafReaderOptions.test.tsx` (Appearance selected state while enlarged). These overlap the owner’s active edits and remain untouched pending finished inputs.

Formatting findings were seven reports: MUSHAF_ARROW_SURFACE_CORRECTION, MUSHAF_COMPACT_TOOLBAR, MUSHAF_FIXED_HEADER_LOCAL, MUSHAF_FRAME_CONSISTENCY_LOCAL, MUSHAF_MOBILE_PROGRESS_SPACE, MUSHAF_UNIFIED_SHARE and TAFSIR_COLOR_SCROLL_EDGE_LOCAL (all dated 2026_12_09), plus `e2e/paper-grain.spec.ts`. Focused formatting now passes.

All preparation work remains local. No full green gate, release receipt, final screenshot approval, commit, push or deployment is claimed. Smoke evidence consists of 35 initial passing cases plus passing focused reproductions of both corrected failures; the original 37-case run was not fully green.
