# Phase Report — Browser release repair

## Objective

Resolve the browser regressions from the December 30 release candidate and pass the main-branch release gates.

## Scope completed

The product repairs address Learn header contrast against its canvas, Progress layout at 320 px with 200% text, and worship illustration changes that could jump the reader's scroll position. Browser changes use the native reload path, wait for visible route and overlay readiness, and preserve full evidence coverage across shorter journeys.

## Files changed

- `WorshipLessonScene.tsx`, `learning-type.css`, and `progress-screen.css` contain the presentation repairs.
- Browser specs cover Learning, prayer disclosures, notification sources and settings, Progress, Mushaf, Tafsir storage, and worship lesson media.
- The archive writer, freshness check, and offline reader support a smaller lossless release history.
- `public/release-notes.json` and the release-history artifacts contain the bilingual summary for the deployment range.

## Components added or modified

The existing worship illustration scene records the owning pane's offset before a view change and restores it after layout. The Learn catalogue header uses the page canvas token. Achievement labels and detail rows use bounded inline sizing.

## User-visible changes

The Learn catalogue header matches its page, enlarged achievement text reflows, and readers can move between worship illustrations without losing their place.

## Accessibility work

Browser coverage includes keyboard operation and focus return, protected notification content, and reflow at enlarged text. Physical-device and assistive-technology acceptance remain separate.

## Tests added or updated

The notification source journeys retain their exact source links and quotations, focus return, offline reopening, and cleanup checks. Browser regressions also check Cairo midnight rollover, two-way prayer disclosure, route history after a native reload, Mushaf warm entry and tooltips, recording identity, and failed offline storage writes.

## Commands run

| Command                                                                                | Result                                                                 |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`                                                       | Passed.                                                                |
| `pnpm test:run` for WorshipLessonScene, ControlTooltip, app routing, and release notes | 44 tests passed in four files.                                         |
| Focused Playwright runs with retries disabled                                          | 64 cross-engine cases and 18 focused Firefox and WebKit reruns passed. |
| `pnpm test:e2e:affected --list`                                                        | Desktop Chromium selection enumerated.                                 |
| `pnpm archive:release-notes` and `pnpm run check:release-notes`                        | Passed with release stamp `2026-12-30-05`.                             |

## Visual/manual evidence

The selected Playwright runs retain screenshot and trace output in the isolated worktree. The original first-failure evidence is in the [Quality run](https://github.com/amahdy59/Azkarapp/actions/runs/52815225075).

## Documentation updated

[Release repair scope](../phases/BROWSER_RELEASE_REPAIR_2026_12_30.md) and this report.

## Decisions recorded

Reuse reviewed edits from the interrupted release worktree after checking their diff. Exercise Firefox's native reload path after a minimal browser-only reproduction showed that its automation reload adds a history entry. Simulate the Tafsir storage failure through an aborted IndexedDB write transaction.

## Known limitations or remaining risks

The exact pushed commit's complete browser matrix, Cloudflare publication, and live smoke checks are recorded by GitHub Actions and the release terminal.

## Out-of-scope findings

The earlier candidate’s Pages build and Security workflow passed. The browser gate prevented its production publication. The repaired candidate initially exceeded the output ceiling by 221 bytes. Grouping historical entries by language recovered more than 11 KB while preserving the complete bilingual archive and earlier-format decoding.

## Recommended next step

Use the exact-commit workflow and live smoke results to confirm the release handoff.
