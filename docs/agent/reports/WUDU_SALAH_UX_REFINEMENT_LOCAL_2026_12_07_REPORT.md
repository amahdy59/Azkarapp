# Phase Report — Wudu and salah UX refinement, local 7 December 2026

## Objective

Apply the approved UX/accessibility/visual review recommendations, fix unintended navigation scrolling, and provide a visual depiction. Incorporate the owner's follow-ups: all Words to say remain visible and compact; Step X of Y does not receive a separate padded header band on compact screens.

## Scope completed

Implemented the bounded presentation and navigation changes through the existing worship components, preserving independent pending work. Scoped implementation and verification are complete: 112 focused unit tests, 48 browser cases across Chromium/Firefox/WebKit, and three additional explicit 200% text checks passed. Whole-checkout quality and publication limitations remain separately recorded.

## Files changed

Application owners: `WorshipNavigation`, `WorshipLessonStepper`, `WorshipLessonScene`, `WorshipGuideCards`, `WorshipSupplicationCard`, `WorshipCurriculumScreen`, `WorshipGuideScreen`, `worshipCurriculum.ts`, new `worshipScroll.ts`, and the existing navigation/stepper/scene/curriculum/supplication styles. Relevant unit/browser tests and the phase/decision/design/architecture/quality documentation are updated. No authored lesson, sacred text, image bytes, source record, persisted identifier or runtime dependency is changed.

## Components added or modified

The existing header observes its own height for real enlarged-text focus clearance. The new small `focusWorshipInstruction` utility updates only the owning pane and focuses the new instruction with `preventScroll`; the legacy guide applies it after its new stage is rendered. Existing recitation bodies are rendered as visible articles rather than multi-card disclosures. Source grouping deduplicates exact displayed URL/label pairs while retaining distinct destinations/labels and immutable authored records.

## User-visible changes

- Readable wrapping lesson titles; course counts are disclosed in About when constrained. Plain titles no longer jump down to About.
- Written phone instructions precede bounded, complete-frame teaching images. Wide text/image composition remains.
- One named view-choice family plus Enlarge replaces image arrow/count overlays. Choosing a view does not scroll or change instruction font weight/geometry.
- Compact Step X of Y metadata accompanies the step heading, with tight wrapping only when necessary. The empty/visit-completion bar and repeated final-step subtitle are removed; wide step navigation remains.
- All relevant Arabic recitations, meanings and source qualifications stay visibly rendered. Smaller container gaps/padding and shared divided surfaces avoid oversized cards without enlarging or truncating sacred text.
- Wide primary actions have bounded widths. Final-step Next preview is quiet text; optional skipping lives in About. Guide cards use concise Start/Continue and basic-Arabic labels within their guide context.
- Explicit Next/Previous/Return changes the owning pane predictably. Image choices, source/enlargement close and About preserve the current reading position. Course/index resume retains existing saved identities.

## Accessibility work

Native headings/articles/disclosures/buttons, preserved 44px actions, complete accessible step context, live sticky-header clearance, protected source/image dialogs, keyboard focus recovery, full-frame/no-mirroring images, RTL/LTR semantic action order and exact Arabic/English content are retained. The enlarged-title ink assertion exposed real Arabic font extents above/below the old header; Arabic line spacing was corrected instead of weakening that assertion. Normal-size header minimums remain compact.

Automated and measured checks are evidence for the checked states, not complete WCAG or physical-device assistive-technology certification.

## Tests added or updated

New pane-only scroll/focus utility coverage; header ResizeObserver cleanup/clearance; no-scroll named image selection; exact always-visible multi-recitation text; current-step source priority and duplicate-display removal without collapsing distinct labels/passages. New responsive browser checks measure title area, compact header spacing, prose-before-image order, stable image geometry, exact pane/document positions, source deduplication, image/source focus return, About stability, repeated navigation, saved resume and axe. Existing curriculum, source-title, basic-guide and sticky-navigation assertions follow the approved behavior and retain their content/offline/focus requirements.

## Commands run

| Command/check                                                                      | Exact observed result                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Focused Vitest: curriculum screen/model, navigation, scene and pane-scroll utility | **112 passed / 5 files**, final rerun 18.33s. Multiline Quran text is compared by exact paragraph textContent. A full-suite inherited mock-history issue in the new scroll assertion was corrected with an instance-owned spy and the focused group revalidated without weakening the no-scroll assertion.                                                                                                                    |
| Focused ESLint of changed application/test owners                                  | Passed, zero warnings.                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tsc -p tsconfig.e2e.json --noEmit`                                                | Passed at focused checkpoint; full check repeats browser typing.                                                                                                                                                                                                                                                                                                                                                              |
| Initial Chromium browser pass                                                      | 15 passed, 10 failed: a desktop-stepper breakpoint regression and title-geometry assertions were diagnosed. The breakpoint was corrected; natural short-title width is tested through the available title column and actual text bounds.                                                                                                                                                                                      |
| Ready-server Chromium pass                                                         | **26 passed / 27**, 3.3m. All five new bilingual responsive scroll/layout cases passed. Remaining Arabic 320px/200% title ink extended from -4px to 94.19px across a 91.38px header; the final three-engine pass verifies the corrected Arabic line spacing.                                                                                                                                                                  |
| First offline course visit                                                         | Passed in the Chromium course matrix, including unmodified Quran text, reload and course inventories.                                                                                                                                                                                                                                                                                                                         |
| Premature browser startup                                                          | The first attempt against port 5194 began before its build finished and received connection-refused errors; stopped and rerun only after server readiness. No product pass is inferred from that attempt.                                                                                                                                                                                                                     |
| Complete `pnpm check`                                                              | **Failed in 1461.6s**: lint, formatting, unit tests and bundle budget. Application/browser typing, production build, audio/timing/type-scale/motion and CSS-utility checks passed. Unit result: **4025 passed, 8 failed / 4033**, with **551 passing and 7 failing files**. The new scroll test isolation issue is corrected; other observed failures remain below. No complete gate or final coverage acceptance is claimed. |
| Final corrected-header three-engine verification                                   | **48 passed**, 7.9m, across Chromium, Firefox and WebKit against the completed output/worship-final-review artifact on port 5397. The Arabic title-ink assertion passed unchanged after the line-spacing fix.                                                                                                                                                                                                                 |
| Final application and browser TypeScript checks                                    | Both passed after implementation.                                                                                                                                                                                                                                                                                                                                                                                             |
| Worship publication/source preparation subset                                      | **9 passed, 1 failed / 10**. Publication rendering passed; preparation exposes a stale direct-reference review for docs/learning/corrected-arabic-pdf-manifest.json. No fingerprint/content record was changed to conceal it.                                                                                                                                                                                                 |

| Explicit post-hydration 320px/200% browser follow-up | **3 passed**, 51.0s, one per engine. The test asserts a root font size of at least 32px before geometry, no-scroll/focus and recitation checks. These screenshots replace the initial scale captures. |

## Visual/manual evidence

Early built-in ImageGen concepts are retained in `docs/agent/evidence/wudu-salah-ux-2026-12-07/`. The second removes Words to say disclosure controls. Both precede the owner's later compact step-count correction and are illustrative, not source content or exact final app screenshots. No generated instructional imagery is installed in the app.

Actual final responsive screenshots are retained in [the gallery](../evidence/wudu-salah-ux-2026-12-07/README.md), with raw reports in output/playwright/worship-refinement/pinned-verified/. Long reviewed instructions/recitations retain natural vertical scrolling; the concept does not claim all content fits one phone viewport.

## Documentation updated

Scoped phase; owner decision log; active index entry; design, architecture and quality contracts; this report and the evidence gallery. The prior review remains historical evidence, not an implementation claim.

## Decisions recorded

The owner approves the earlier review and constrained-header change. Follow-ups require always-visible compact recitations and no separate padded step-count band. Apply Apple's hierarchy, readable adaptable text and restrained-material principles through existing web tokens/components. Preserve review-only course availability and every source/content/offline/state boundary. Work remains local; no commit, push, deployment or release-note rewrite.

## Known limitations or remaining risks

Scoped corrected-header/layout/scroll browser checks are complete; the complete repository gate remains blocked as recorded above. Real-device VoiceOver/TalkBack, procedural/learner acceptance and independent source review remain separate. Independent shared-checkout changes may block whole-repository quality; do not weaken checks or modify unrelated work merely for a green gate.

## Out-of-scope findings

The full gate reports accessibility lint at lines 84/157 of the separate pending MushafStudyPanel.tsx, plus that suite's missing mock-isolation registration. Formatting flags 36 pending files/evidence outputs in the shared checkout. Other failures include two Mushaf-cache timeouts, PWA readiness timing, widget projection timing and publication preparation/rendering timeouts during the loaded complete run. The later publication subset confirms rendering passes but exposes a genuinely stale direct-reference manifest witness; that evidence is not refreshed as a design shortcut.

The measured build exceeds the unchanged total ceiling: **12,738,461 bytes vs 12,582,912**. Initial-route gzip is **202,023 vs 197,465 baseline (+2.3%)**; Home startup gzip is **556,204 vs 538,204 (+3.3%)**. No budget, baseline, timeout, coverage threshold or assertion was weakened. The scoped refinement is not claimed to explain or resolve independent aggregate growth.

One preview port was occupied by an independently running development server; an ephemeral preview artifact expired during the interrupted session. Those infrastructure attempts were stopped and excluded. Final checks use the completed output/worship-final-review artifact on its own port 5397.

## Recommended next step

Review the actual compact screens with the owner, then resolve the separate source-witness/shared-checkout release blockers through their owning phases. Complete real-device VoiceOver/TalkBack acceptance before any broad accessibility claim. No commit, push or deployment is included.
