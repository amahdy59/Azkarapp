# Phase Report — Apply book and worship recommendations

## Objective

Apply the owner's complete book, salat and ablution review recommendations, fix identified technical issues and prepare the approved changes for publication through intact quality gates.

## Scope completed

All technical findings have an [implementation disposition](../../learning/BOOKS_WORSHIP_IMPROVEMENTS_2026_12_04.md). Current source evidence, qualified recitation support, native reading UX, derived publications and their saved identities are reconciled. Independent content/teaching/device acceptance remains explicitly separate. Release work is isolated from local-only Tafsir and other pending application work.

## Files changed

The release changes book/curriculum authoring, dated audit revisions, content-addressed derived artifacts, learning and worship components/screens/styles/i18n, relevant regression tests and documentation. Immutable source editions and their originals remain intact. Superseded unreferenced exports are retained under ignored output rather than added redundantly to Git.

See the source and artifact [evidence register](../evidence/books-worship-implementation-2026-12-04/README.md). The release commit's diff is the authoritative file inventory.

## Components added or modified

LearnScreen, LearningReaderScreen/Header/Content/Endnotes/SourceNotes/ContentsToggle, WorshipCurriculumScreen/Navigation/CourseContents/Map/Scene and their existing shared styles. The reading-position hook retains source identities and bookmarks while saving explicit visits before font restoration. Build-time metadata/string sharing preserves every authored value; no runtime dependency is added.

## User-visible changes

Immediate guide discovery in review-enabled builds; instruction-specific recitations and qualified inability support; exact-word action groups; wider enlarged layouts; full title recovery through About; precise page arrival and quiet continuation cues; explicit full-Umrah English routing; coherent English covers/endnotes and item pagination; saved-file identities consistent with their correction evidence. Small release repairs prevent enlarged navigation-label clipping and source-info/footer overlap. Unaccepted editions/courses remain gated.

## Accessibility work

Native list, disclosure, navigation and note semantics; complete selectable titles; focused disclosure recovery; exact instruction text; distinct 44px footer targets; enlarged navigation ink containment; no horizontal overflow in checked cases; source/keyboard/offline recovery. Multiple editorial annotations use note semantics instead of duplicate complementary landmarks. Existing overlay opacity, source geometry, RTL/LTR, reduced-motion and focus contracts remain intact. Physical-device/assistive-technology compliance is not inferred from axe.

## Tests added or updated

Exact instruction reconstruction and rinsing/face sequence boundaries; scoped 2/4/3/1 recitation maps and inability qualification; explicit-visit persistence before font settlement; complete-title focus recovery; source-only translation witness/tamper rejection; linked endnote ordering/return; current PDF byte identities; numbered print-label continuation; page-arrival, enlarged footer hit testing and navigation-label geometry. Older fixtures now follow the owner-selected paged default, disclosed file tools and the actual source-qualified wording without dropping their integrity assertions.

## Commands run

| Command/check                                 | Observed result at implementation checkpoint                                                                                                                           |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`              | Passed with the existing pinned graph.                                                                                                                                 |
| Shared-checkout `pnpm check`                  | Passed in 546.9s before isolating the publication snapshot.                                                                                                            |
| Initial isolated `pnpm check`                 | Passed in 202.4s; 491 files / 3,374 tests; enforced coverage, lint, types, format, build and budgets passed. Final exact-snapshot hook revalidation remains mandatory. |
| Final instruction/position/screen unit subset | 97 passed / 3 files.                                                                                                                                                   |
| Source/export/evidence unit subset            | 42 passed / 8 files.                                                                                                                                                   |
| Book/worship three-engine browser matrix      | 146 passed.                                                                                                                                                            |
| Chromium release-repair suite                 | 60 passed.                                                                                                                                                             |
| Firefox/WebKit release-repair follow-up       | 110 passed.                                                                                                                                                            |
| Final recommendation three-engine suite       | 18 passed.                                                                                                                                                             |
| File-tool overlay suite                       | 6 passed; accompanying course/map/navigation cases passed separately.                                                                                                  |
| `pnpm test:e2e:fast`                          | 28 passed.                                                                                                                                                             |
| `pnpm build:pages`                            | Passed; bundle ceilings unchanged.                                                                                                                                     |
| `pnpm audit:prod`                             | No known vulnerabilities found.                                                                                                                                        |
| Saved-document checks                         | 24 active identities/structures; 12 generic Arabic exports; nine generic English exports; six current full-Umrah exports passed their stated validators.               |

The release commit is `466f71df6b8a443710efeafd088f6c231cef43e5`. Its intact pre-push hook passed frozen installation, the complete quality gate (186.3s), all 28 core browser tests and the Pages build. Final enforced coverage was 79.18% statements, 77.32% branches, 78.13% functions and 81.17% lines. All ten ordinary-production book tests passed, including current PDF byte/hash checks and withholding unaccepted guides. All 68 newly staged content-addressed artifacts matched their names and saved bytes.

The [initial exact-commit Quality run](https://github.com/amahdy59/Azkarapp/actions/runs/47325637569) passed its complete non-browser checks, production audit, Android verification, two Chromium shards (723 and 715 tests) and responsive shard (158 tests). Other browser shards exposed release blockers. It did not authorize a Pages deployment.

The scoped remediation makes the continuous book-end message present before reaching the final source unit, avoiding a late change to End-key scroll geometry; gives the lesson-title action a complete 44px container; and assigns separate React keys to separately named source collections sharing a URL. Fixtures now inspect the real edition disclosure, exact source labels/URLs, catalogue actions before the following courses, iOS system-volume behavior and token-bound completion recovery. Motion settling requires five consecutive idle frames after its first stable sample, with the existing duration, geometry and no-running-effect assertions preserved. Home measurements wait for bundled fonts, and artwork target scans explicitly verify the choices are clear of sticky chrome after source-sheet focus recovery. Historical screenshots are no longer overwritten by routine artwork tests.

Targeted remediation results include 26 Chromium cases, 51 Firefox/WebKit book and source cases, three short-library engine cases, fourteen completion/audio/offline/Home cases, four final enlarged-artwork/motion cases and four source-note unit tests. An early diagnostic fixture error was repaired and rerun; these counts describe passing observations and overlap. The final remediation hook, complete CI matrix and production outcomes remain pending.

## Visual/manual evidence

The [dated gallery and register](../evidence/books-worship-implementation-2026-12-04/README.md) include actual native screens and saved PDF samples across light/dark/navy. The final Mukhtar item boundaries and full-Umrah p16 referent are inspected separately. These are representative visual checks, not a claim of manual inspection of every exported page.

## Documentation updated

Architecture, design, authoring and quality contracts; decision/index entries; controlled phase brief; implementation dispositions; dated mechanical inventories and scoped source-disposition revisions; actual evidence register. Current bilingual release notes describe only the waiting book release.

## Decisions recorded

Apply the recommendations under existing owner authority. Preserve immutable originals, persisted identities, review-only availability, every quality assertion and all bundle ceilings. Isolate publication from the separate local-only Tafsir checkpoint. Use current source witnesses rather than reverting reviewed corrections to satisfy old fixtures.

## Known limitations or remaining risks

Independent scholarly/language acceptance and exhaustive individual-route acceptance remain open; unnamed “others” is not a determinate source list. Five precise additional teaching-photo requests need actual pose review. Physical-device TalkBack/VoiceOver, learner and PDF assistive-technology acceptance require dated human evidence. The comprehensive course and unaccepted English editions remain review-only. External source links require connectivity.

## Out-of-scope findings

Separate local-only Tafsir, ayah, audio and persistence changes are preserved in the shared checkout and excluded from this application release. No native binary installation is implied by a web publication.

## Recommended next step

Complete exact-commit Quality/Pages monitoring and production smoke verification, then perform independent source/teaching/device acceptance using the existing evidence and request queue. The final release outcomes will be appended to this report after deployment.
