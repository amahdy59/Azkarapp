# Phase Report — Quran meaning card

## Objective

Implement the approved anchored meaning-card design with careful Arabic alignment, a consistent selected Reading font and clear dismissal/recovery. Local only; no commit, push or deployment.

## Scope completed

Reuse QuranWordPopover and its existing portal/safe-area/theme/dismissal boundary. Replace the heavy outline and cramped lettering with a fine neutral border, restrained shadow, 14px root-relative corners, consistent insets and readable explanation type. Keep the selected word visible above its anchored card. All card text now follows the existing Reading font preference through --font-zikr; preserve the current Clear default and all three existing families. Settings calls the control Reading font and explains its azkar/word-meaning scope in Arabic and English.

## Files changed

Scoped application edits: src/app/components/QuranWordPopover.tsx; src/styles/theme/wordPopover.css; the selected-word class in src/app/components/MushafPageViewer.tsx; src/app/screens/settings/ReadingPanel.tsx; the Reading font label/hint in src/app/i18n/ar.ts and en.ts. Tests: QuranWordPopover.test.tsx, MushafPageViewer.test.tsx, ReadingPanel.test.tsx, zikrFont.test.ts and e2e/quran-meaning-card.spec.ts. Documentation: architecture/design/quality guidance, agent index/decision log, scoped phase and this report/evidence gallery.

This is a heavily shared dirty checkout. Complete file diffs include independent work and must not all be attributed to this phase. No reviewed Quran/meaning bytes, persistence or source resources were changed.

## Components added or modified

QuranWordPopover and ReadingPanel modified; no new product component or dependency. MushafPageViewer retains its selected tint/solid underline and visible keyboard focus, without the extra resting selection ring.

## User-visible changes

The final owner correction renders the selected word at weight 700 and the definition at 400, and reduces the gap from 0.5rem to 0.25rem. Both retain the selected Reading family. IBM Plex/Noto use existing bold resources; bundled Amiri has a regular face and uses browser-generated bold for this selected-word label only. No canonical Mushaf type change.

The word and definition share one right text edge; Close stays separately on the left in Arabic and English interfaces. Word/reference text wraps naturally without squeezing Close. Definition text uses the existing 20px root-relative scale and 1.65 leading. The selected Reading font applies consistently to word, definition, reference and optional All meanings, with size/color providing hierarchy. Printed Mushaf typography remains dedicated to its canonical page.

## Accessibility work

Preserve named non-modal dialog semantics, exact accessible description, 44px Close target, explicit/Escape focus restoration, outside/same-word dismissal and optional All meanings. Keep Close outside the bounded scrolling body. The ResizeObserver also measures overflow; an overflowing body becomes a named, keyboard-focusable region with a visible focus outline. Axe exposed this requirement in Firefox during development; it was corrected before the final checks. Narrow/enlarged geometry and hit-testing assertions remain intact. Physical-device/TalkBack/VoiceOver acceptance is separate.

## Tests added or updated

Three unit cases cover Arabic alignment independent of interface language and the keyboard-reachable overflow body. Selected-word expectations now prove the soft tint/solid underline and retained keyboard ring. ReadingPanel verifies its scope description. Font-token regression includes wordPopover.css. The new browser suite has eight responsive/material/font scenarios, a long-content stress case, and Arabic/English real Settings-picker cases cycling all three families and verifying reload persistence.

## Commands run

| Command                                                                                                                                                                         | Result                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm test:run src/app/components/QuranWordPopover.test.tsx src/app/components/MushafPageViewer.test.tsx src/app/zikrFont.test.ts src/app/screens/settings/ReadingPanel.test.tsx | 47 passed, 4 files; final label/hint and preference-token changes included                                                                                                                                                                                                            |
| Existing inline Quran tools / Glass meaning tests on Chromium and Firefox                                                                                                       | All 12 selected cases passed before the final preference-token follow-up                                                                                                                                                                                                              |
| Existing interactive word-meaning accessibility browser case on Chromium                                                                                                        | 1 passed; optional All meanings retained                                                                                                                                                                                                                                              |
| pnpm build --outDir output/quran-meaning-card-build with isolated browser API namespace                                                                                         | Passed; final application source built and served from this private output                                                                                                                                                                                                            |
| New meaning-card browser suite across Chromium/Firefox/WebKit                                                                                                                   | 33 passed across Chromium/Firefox/WebKit in 17.5m, no retries or skips; final bold/gap follow-up: 9 passed across all three engines in 3.0m                                                                                                                                           |
| pnpm check                                                                                                                                                                      | Started; build, typecheck, lint and manifest/timing/type/motion stages passed. Interrupted this run after owner follow-up changed inputs and two independent aggregate checks were running concurrently. No complete aggregate pass claimed. Log: output/quran-meaning-card-check.log |
| Shared independent aggregate check                                                                                                                                              | output/reference-audit-check.log reports formatting failure in independently edited src/app/native/audioSession.test.ts. Left untouched                                                                                                                                               |
| pnpm build:pages                                                                                                                                                                | Vite/PWA succeeded; bundle gate failed: dist total 12,594,726 bytes exceeds unchanged 12,582,912-byte ceiling by 11,814 bytes. Startup 539,500 gzip bytes. No budget or baseline increase. Log: output/quran-meaning-card-pages.log                                                   |
| git diff --check                                                                                                                                                                | Passed                                                                                                                                                                                                                                                                                |

## Visual/manual evidence

Final scoped TypeScript check and ESLint on the modified popover/settings/font-test/browser files passed. Prettier passed for the scoped files after formatting the evidence gallery. Full local browser matrix was not rerun: the focused suite covers this feature across all three engines.

[Actual screenshot gallery](../evidence/quran-meaning-card/README.md). Final captures include all three actual Settings font choices in both interface languages, phone/tablet/desktop and narrow/enlarged recovery. The page-42 font is seeded into the normal offline cache before startup to avoid coupling this presentation suite to cold-font timing. The test-only long explanation repeats reviewed fixture text without modifying source content. Actual phone, tablet and enlarged captures were visually inspected. Generated proposal lettering was never imported into application content.

## Documentation updated

Architecture, design system, quality checklist, agent index, decision log, phase brief, evidence gallery and this report. Existing historical zikr-only typography guidance now names the owner-approved meaning-card scope and current Clear default.

## Decisions recorded

Owner approved the visual proposal, requested the definition family throughout the card, then chose to follow the existing Settings preference. Latest decision supersedes a fixed IBM Plex family. The owner explicitly reiterates no push on 2026-11-30. No commit, push, deployment or release-note rewrite.

## Known limitations or remaining risks

The aggregate checkout is not release-ready: the recorded formatting/bundle failures and incomplete full gate remain. Independent concurrent writes/builds and memory contention made aggregate checks slow and invalidated the first browser output directory; final feature evidence uses a private build directory. One earlier WebKit inline-tools case timed out while taking a screenshot; no assertion was weakened or timeout increased. Final feature verification and its exact scope must be distinguished from that earlier interrupted wider run. No full unrelated browser matrix or complete accessibility compliance is claimed.

## Out-of-scope findings

Preserved independent book/audio/native/content changes. Did not repair or reformat their files, change bundle limits, or publish the shared work.

## Recommended next step

Review the actual three-font captures and verify on a physical device/screen reader. Resolve aggregate checkout blockers and rerun intact release gates before any separately authorized publication.
