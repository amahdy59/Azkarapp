# Phase Report — Mushaf surrounding-control consistency

## Objective

Apply the owner's correction that all pills/buttons surrounding Mushaf text share the same border radius and appearance. Completed locally, without commit or push.

## Scope completed

One 14px radius now covers normal header/footer faces, icon actions, focus outlines, side rail, tablet page turns, printed-page furniture and enlarged-reading controls. Soft resting fill, border and inset highlight are shared; checked/primary actions retain semantic contrast. Compact bilingual navigation now uses the same icon surface. The enlarged-reading header uses the existing shared native button.

## Files changed

- `src/app/components/mushaf-reading-chrome.css`: radius token and consistent rail/furniture/turn surfaces.
- `src/app/components/MushafToolRail.tsx`: explicit primary presentation marker, preserving existing handlers/semantics.
- `src/app/components/InlineQuranReading.tsx`: shared size and Page view controls.
- `src/app/components/quran-reading-zoom.css`: matching enlarged-header radius.
- `src/app/screens/KhatmahReaderScreen.tsx`: matching bilingual icon presentation.
- `e2e/mushaf-approved-chrome.spec.ts`, `e2e/header-zoom-settings.spec.ts`: actual computed four-corner radius assertions.
- Design/decision/phase documentation, this report and screenshot gallery.

## Components added or modified

No new component or dependency. Reused MushafChromeButton in the enlargement header and applied the same presentation contract to existing rail/turn/furniture controls.

## User-visible changes

Text controls no longer have capsule corners while nearby icon buttons have rounded-square corners. They now share exactly 14px corners and matching neutral surfaces. Active listening/checked states still communicate their function. Passive keyboard keycaps remain keyboard notation.

## Accessibility work

Preserved native events, focus/ref recovery, 44px targets, compact bar heights, enlarged-text reflow and canonical line geometry. Browser checks cover phone/tablet/desktop, both owners, RTL/LTR, 320px/200% text, Light/Dark/Midnight and Glass settings, keyboard/focus recovery and existing axe assertions. No complete accessibility or physical-device acceptance claim.

## Tests added or updated

Browser regressions compare all four computed corners against 14px across visible control faces, rail and tablet turns; enlarged-reading header faces are checked separately. Existing assertions/timeouts were retained.

## Commands run

| Command                                                                                           | Exact result                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused `pnpm test:run` for ReadingChrome, InlineQuranReading, PageViewer and ReaderScreen parity | PASS: 4 files, 74 tests, 10.42s.                                                                                                                                                    |
| `pnpm typecheck`                                                                                  | PASS.                                                                                                                                                                               |
| Scoped `pnpm exec eslint ... --max-warnings 0`                                                    | PASS.                                                                                                                                                                               |
| Approved-chrome and Advanced magnification selection, Chromium                                    | PASS: 9 cases.                                                                                                                                                                      |
| Same selection, Firefox/WebKit on isolated port 4191                                              | PASS: 18 cases in 4.0 minutes.                                                                                                                                                      |
| Phone-index selection, Chromium                                                                   | PASS: 3 cases in 10.6s.                                                                                                                                                             |
| Scoped Prettier and `git diff --check`                                                            | PASS.                                                                                                                                                                               |
| Isolated Vite/PWA build                                                                           | PASS in 17.07s, output/mushaf-radius-preview.                                                                                                                                       |
| CSS utility validation against isolated output                                                    | PASS, exit 0.                                                                                                                                                                       |
| Bundle validation against isolated output                                                         | FAIL: 12,592,793 total bytes exceeds 12,582,912; startup 739,201 gzip bytes versus 538,204 baseline; deferred audio/Al-Baqarah startup imports remain. No threshold/baseline edits. |

Initial browser run on port 4190 produced 9 passes and 18 failures before the Firefox/WebKit assertions. Firefox's error snapshot explicitly identifies a restricted network port. Repeating unchanged tests on allowed port 4191 passed all 18. No browser security setting, test timeout or assertion was weakened. Logs remain under `output/mushaf-radius-*.log`.

## Visual/manual evidence

[Actual screenshot gallery](../evidence/mushaf-control-radius/README.md). Desktop and phone images were visually inspected. No screenshot-only CSS or mocked product controls were used.

## Documentation updated

DESIGN_SYSTEM, agent DECISION_LOG and the existing scoped phase record the owner's correction, superseding the previous capsule/icon shape distinction. The prior report remains historical evidence for its original checkpoint.

## Decisions recorded

One 14px shape and shared material around scripture; state contrast remains meaningful. No commit, push, deployment or release-note rewrite.

## Known limitations or remaining risks

The aggregate checkout still has the test/lint/format/bundle failures recorded in the preceding report. This focused correction does not establish release readiness; the complete gate was not repeated because those unresolved integration failures remain outside this presentation scope. Bundle validation was rerun on the new output and still fails. No reviewed devotional text, persistence, audio behavior or source identity was changed. Physical-device and human assistive-technology acceptance remain pending.

## Out-of-scope findings

Other pending local audio/book work was preserved. No release or repository cleanup was performed.

## Recommended next step

Review the consistent local screens; resolve the separately recorded aggregate integration blockers before any future authorized publication.
