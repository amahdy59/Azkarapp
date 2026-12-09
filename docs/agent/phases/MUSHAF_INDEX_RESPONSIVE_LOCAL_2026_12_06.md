# Responsive Mushaf index — approved local 6 December 2026

## Owner request

The owner approves the index review and concept recommendations and requests implementation with particular care for mobile. Keep all work local: no commit, push or deployment. Generated concepts are composition references, not source metadata or new tab definitions.

## Inspection and plan

The existing MushafNavigationModal owns four localized tabs, protected Radix/inline surfaces, explicit reader callbacks, current-location reveal, page/verse bookmarks and keyboard/Back recovery. Its desktop shell is capped at 36rem, Surahs remain two columns and Juz uses a long accordion. Preserve independent pending reader/header/audio/sharing changes.

1. Reuse the existing shell and theme tokens, widen desktop with container-driven dense Surah cards, and retain the phone toolbar replacement. Keep one primary panel scrollport with bounded overflow recovery for very large header/footer text.
2. Introduce transient Juz preview state independent of reading. Canonical selector precedes contextual details in DOM; split only where complete authentic quarter labels fit. Stacked phones retain 44px targets and an explicit details shortcut without automatic focus jumps. Only the named Juz action or existing quarter/Hizb actions navigate.
3. Preserve exact reviewed metadata, page/verse bookmarks, same-page Surah identity, entry-point tab selection and original source reading. Improve numeral entry, associated errors, search feedback and quiet reading context. No new persistence, dependencies, runtime services or religious content.
4. Add focused unit and browser regressions for real navigation, dismissal, RTL/LTR, enlarged/narrow text, themes, geometry/hit testing, focus and integrity. Capture baseline/final actual screenshots, run targeted tests and intact quality gates, and record exact outcomes and limitations in the phase report.

## Boundaries

Keep existing optional paper texture and every app/reading theme. Do not adopt the attachment's blanket no-grain instruction as a global theme change. Preserve latest left-arrow Next/right-arrow Previous contract and page-aligned headers. Bookmark mutation, universal search/history and new density preferences remain outside this phase because they require separate supported ownership. Existing page-range behavior stays supported.

## Local validation — 7 December 2026

Implementation and actual screenshot review are complete. [The report](../reports/MUSHAF_INDEX_RESPONSIVE_LOCAL_2026_12_06_REPORT.md) records 89 focused tests, 29 distinct passing browser cases, preserved metadata and exact whole-checkout limitations. The full unit/coverage inventory was interrupted by a worker exit; the later concurrent Home type error, bundle and formatting blockers are not hidden or weakened. Owner/device acceptance and coordinated release readiness remain separate. No commit, push or deployment.
