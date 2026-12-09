# Phase Report — Single-row phone Mushaf header

## Objective

Use a surah-only mobile header and improve horizontal space so ordinary phones retain one row.

## Scope completed

Below 600px, the shared ordinary Mushaf header hides juz metadata and its separator, uses actual corner-action widths and tightens selector spacing. The daily count remains beside the surah; its existing thin track stays below the group. Tablet/desktop metadata and enlarged-text recovery are preserved.

## Files changed

- `src/app/components/mushaf-reading-chrome.css`: bounded phone rules only in this phase; preserve independent existing edits.
- `e2e/mushaf-phone-header.spec.ts`: eight bilingual/breakpoint geometry and interaction cases.
- `docs/DESIGN_SYSTEM.md`, `docs/agent/INDEX.md`, this report, the phase brief and screenshot evidence README.

## Components added or modified

Shared Mushaf location, phone corner grid and daily progress presentation. No new runtime component or dependency.

## User-visible changes

Phones show the surah name and disclosure chevron without juz text. Ordinary headers retain one line; the two-action corner no longer forces an equally wide empty reserve on the opposite side. Longer names may ellipsize. The complete index remains available.

## Accessibility work

Preserved 44px native targets, localized counts, keyboard activation, Escape and focus recovery, RTL/LTR, safe areas and existing 200% text recovery. Automated target hit testing and existing enlarged-text axe/navigation checks supplement screenshot inspection; physical-device and human assistive-technology acceptance are separate.

## Tests added or updated

Added `mushaf-phone-header.spec.ts` at 320/390/599/600px in Arabic and English. Checks juz visibility at the breakpoint, one-row phone geometry, target size/hit testing, index keyboard recovery and document overflow. Reused existing 320px/200% progress and free-reading regressions.

## Commands run

| Command                                                                                                                                                                                                                                              | Result                                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `pnpm test:run src/app/components/MushafReadingChrome.test.tsx src/app/components/MushafDailyProgress.test.tsx`                                                                                                                                      | PASS: 2 files, 18 tests.                                                                         |
| `pnpm test:e2e e2e/mushaf-phone-header.spec.ts --project=desktop-chromium`                                                                                                                                                                           | PASS: 8 tests.                                                                                   |
| `pnpm test:e2e e2e/mushaf-phone-header.spec.ts e2e/mushaf-header-progress.spec.ts --grep 'surah-only phone\|compact daily progress.*320\|free reading has' --project=desktop-firefox-smoke --project=mobile-webkit-smoke --project=desktop-chromium` | PASS: 33 tests across Chromium, Firefox and WebKit (7.8m).                                       |
| `pnpm check`                                                                                                                                                                                                                                         | FAIL: unit timeouts/worker exit, 7 unrelated report formatting failures and total bundle budget. |
| `git diff --check -- src/app/components/mushaf-reading-chrome.css docs/DESIGN_SYSTEM.md docs/agent/INDEX.md`                                                                                                                                         | PASS.                                                                                            |

## Visual/manual evidence

[Actual browser screenshots](../evidence/mushaf-phone-header-2026-12-09/README.md). Visually inspected Arabic 390px, English 320px and the existing Arabic 320px/200% recovery capture. The ordinary screenshots keep the surah/count on one row; enlarged interface text retains accessible recovery.

## Documentation updated

Design-system mobile header contract, phase index, bounded phase and evidence README.

## Decisions recorded

The owner's current request supersedes visible phone juz metadata and ordinary wrapping. Existing recovery at enlarged text remains necessary for usable targets.

## Known limitations or remaining risks

The checkout includes substantial independent tracked and untracked work. No unrelated changes were staged, committed or published by this phase. The full gate failed in 1390.4s. Unit results: 574 files passed, 2 failed, 4,193 tests passed, 4 failed and one unexpected worker exit. Two offline-cache tests and both worship-publication render tests timed out at 45 seconds. Another complete quality run was active concurrently; resource contention is a possible contributor, not an established diagnosis. Formatting failed in seven other reports. The bundle totals 12,975,045 bytes against a 12,582,912-byte ceiling. Toolchain, application and browser-test types, build, lint, audio manifest, Quran/listening/owner/provider timings, type scale, motion rules and CSS utilities passed. Exact output is retained in `output/phone-header-quality.log`. No check was weakened; the release gate remains red. Focused checks do not certify the entire checkout.

## Out-of-scope findings

None requiring a change to source content, persisted state, audio or offline behavior.

## Recommended next step

Review the actual phone header on the intended handset. Resolve the checkout-wide gate failures before release; preserve independent work. This phase was not committed, pushed or deployed.
