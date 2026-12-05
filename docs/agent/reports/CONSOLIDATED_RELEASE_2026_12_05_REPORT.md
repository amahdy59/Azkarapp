# Phase Report — Masbaha and complete pending-work release

## Objective

Deliver polished theme-following Masbaha designs, preserve and consolidate every pending worktree, resolve the audited dependencies and complete a release through intact local, CI and production gates. This report records the verified implementation and release contract. Exact-commit publication outcomes are retained in [Actions](https://github.com/amahdy59/Azkarapp/actions) and its production-smoke artifacts; local results are not substituted for those checks.

## Scope completed

### Masbaha

Landscape, Minimal and Beads select shape/artwork independently of app colors. Global Appearance exposes both controls; quick settings edits design in its existing Save/Cancel draft. The dhikr, ring and equal supporting controls share stable centered geometry. The crowded arch and redundant target shortcut are retired. The owner's SVG geometry is retained, horizontal divider gradients corrected, and beads use proper light material highlights. One progress arc/endpoint replaces the radar wedge and extra guides. Theme changes recolor decorations; counting does not restart their work.

### All worktrees and safety snapshots

The root application batch is committed as `da0fe6cf03041984cce61854a8e9e45c171d586d`: 1,953 files across the already-approved application, source/evidence, audio, reader, sharing, state, content and deployment phases. Six dirty worktrees were normally committed in place. All 22 other existing worktrees are clean. The completed book-review branch and seven older stashes, including index/untracked parent trees, are preserved too. The audited history merge is `3a1e7a7d3ca6b876826c10f4adb583a2b310f16d`.

All local branch heads are ancestors of main. The [audit and dispositions](../evidence/worktree-consolidation-2026-12-05/README.md) preserve exact provenance and list every conflict. Previously absent source/evidence files are restored (207 files, 572,349,495 bytes). Newer reviewed runtime/publication contracts take precedence over older conflicting variants, whose exact originals remain recoverable in history. Source-link/enlarged-reading repairs and the exact-font Type3 regression are integrated. The retired CounterGuidance pair stays retired. No stash is dropped or new stash created. A missing temporary worktree registration contains no remaining files.

### Dependencies and deployment

Only the owner's exact `cross-spawn@7.1.1` and `minimatch@11.0.10` age exceptions are installed. `tar@8.0.2` became naturally eligible. The seven-day rule otherwise remains enabled. Full audit is zero across all severities; frozen installation and real Capacitor/Gradle archive integration pass.

Lossless artwork packing and improved repeated-string encoding keep both production builds below unchanged ceilings. Whole-string and fragment alternatives are compared after minification; additional phrase widths improve sharing without modifying authored characters. The previously prepared baseline change remains explicit in the diff; no ceiling or assertion is raised.

Live inspection discovered primary Cloudflare Pages publishing directly on main push, independently of successful GitHub Quality. Its automatic production deployment is disabled while previews stay enabled. The [primary-site workflow](../../../.github/workflows/deploy-cloudflare-pages.yml) now requires successful trusted Quality on current main, checks its ordinary root artifact, stamps the verified SHA, rechecks before publication and tests the live domain. GitHub Pages keeps its separate repository-path build, native-update payload and production gate. [Deployment contract](../../PRIMARY_SITE_DEPLOYMENT.md).

The primary-domain reviewed header policy is validated/applied and actual HTTP 200, frame-ancestor refusal, DENY, nosniff and referrer policy are observed. A required R2 binding bucket is provisioned privately. Optional full-page Tajweed and backend content sync remain disabled until their independent operational acceptance.

## Files changed

The root commit and subsequent release/pipeline commit provide the authoritative inventory. Main feature files: App/state/types/remote snapshot boundaries; CustomCounterScreen; ZikrComponents and styles; MasbahaArtwork, MasbahaAppearanceChoices and kit assets; Masbaha sheets; global Appearance/Settings/i18n; corresponding unit/browser tests. Release files include the pnpm lock/age policy, build-only packing/compaction, source-bound PDF input pin, release notes/archive, primary workflow/smoke helper and documentation.

## Components added or modified

MasbahaArtwork and MasbahaAppearanceChoices are reusable presentation components. Existing ScreenContainer, header, ChoiceRadioItem, protected Sheet/Dialog surfaces, icon exports and CounterRing are reused. The App-owned counting/state engine remains authoritative. No runtime dependency, router/state framework replacement, Supabase schema or religious-source interpretation is introduced.

## User-visible changes

Three symmetrical Masbaha designs follow Light/Dark/Midnight/Glass. Design selection persists on the device without changing count/goal/laps; global colors apply consistently. The coordinated release also includes the previously approved reader/book/worship, sharing, audio, Tafsir/word-study and persistence work rather than leaving it in other worktrees. Current reviewed content and release availability gates are preserved.

## Accessibility work

Native radio/button semantics, names, visible focus and recovery; 44px header targets and at least 48px actions; Arabic/English direction and numeral isolation; 320px/200% text reflow; reachable scrolling; opaque protected overlays and hit testing; high-contrast/reduced-transparency/forced-color decoration fallbacks; app/OS reduced motion and finite purposeful feedback. Artwork is decorative and does not encode a religious count. Browser axe, geometry and keyboard results do not establish independent assistive-technology compliance.

## Tests added or updated

Appearance normalization/migration, device persistence/concurrent merge and remote omission; shared global/quick design controls, draft Save/Cancel, exact counting/Undo/focus/reload; valid graphics, centered geometry and equal actions across themes/engines; enlarged overlays and fallbacks. Build tests preserve exact text, own-key order, content values and SVG bytes. Pipeline checks cover trusted/exact/current-main publication, root versus repository artifact bases and ordinary production smoke. Two Python regressions preserve painted/page streams and reject unknown source glyphs.

## Commands run

| Command/check                                                                 | Exact observed result                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile`                                              | Passed with the pinned graph.                                                                                                                                                                                                    |
| Focused Masbaha unit subset                                                   | 50 tests passed before the additional material-highlight regression; the full corrected gate includes that regression.                                                                                                           |
| Masbaha/reader browser suite                                                  | 40/40 Chromium cases passed.                                                                                                                                                                                                     |
| Three-engine Masbaha/theme suite                                              | 79 passed initially; six stale preview-name fixtures were corrected and all six passed in Chromium/Firefox/WebKit. Earlier 12 shared-header/old-ring fixtures were also repaired and passed. No assertion or engine was removed. |
| `pnpm test:e2e:inventory`                                                     | 6,674 identities assigned exactly once across all nine required partitions.                                                                                                                                                      |
| Initial complete `pnpm check`                                                 | 3,772 tests passed; failed on one restored finalizer input pin and the unchanged total-output budget. Both issues were diagnosed and repaired.                                                                                   |
| Focused compaction/export repair suite                                        | 24/24 tests passed.                                                                                                                                                                                                              |
| Corrected complete `pnpm check`                                               | Passed in 279.5 seconds, including coverage, source/content, build, budgets, types, lint, formatting, timings and motion/type checks.                                                                                            |
| `pnpm build` + `pnpm budget`                                                  | Passed after lossless compaction, including final release-note preparation.                                                                                                                                                      |
| `pnpm build:pages`                                                            | Passed after the initial optimization; intact pre-push and CI require the final artifact again.                                                                                                                                  |
| `pnpm audit --json`                                                           | Zero info/low/moderate/high/critical advisories.                                                                                                                                                                                 |
| `pnpm validate:audio` with hosted origin                                      | Passed: 257 zikr instances, 198 assets, 227 approved mappings, including hosted probes.                                                                                                                                          |
| `pnpm android:sync`                                                           | Passed with tar 8.0.2.                                                                                                                                                                                                           |
| `gradlew assembleDebug lintDebug testDebugUnitTest bundleRelease --no-daemon` | Passed in 57 seconds; 493 actionable tasks.                                                                                                                                                                                      |
| `python scripts/test-finalize-book-pdf.py`                                    | Both tests passed.                                                                                                                                                                                                               |
| Saved-PDF revalidation                                                        | All 729 pages, page streams and extracted text identical; zero mappings repaired. Current PDF bytes/identities retained; provenance pin refreshed after verification.                                                            |
| Primary gate/smoke/candidate unit subset                                      | 9/9 tests passed.                                                                                                                                                                                                                |
| `pnpm smoke:production dist <local-review-sha> /`                             | Passed Arabic/English identity, settings/bookmark reload and offline reading on the root artifact. Metadata is marked local review inside ignored dist only.                                                                     |
| Git/secret-pattern/file-size audit                                            | No suspected input secrets or files exceeding the GitHub limit; diff whitespace clean. Every local branch head is reachable from main.                                                                                           |

The final release commit is additionally subject to the unmodified pre-push frozen install, complete check, core browser suite and Pages build. CI independently runs complete Quality, the full 6,674-case browser inventory, Android, production audit and both verified-site deployment/smoke paths. The exact final run results remain available in Actions and are required before declaring publication complete.

## Publication remediation

All ten bounded Git transfers completed, and `63b833d9` reached remote main with all audited history preserved. The final atomic push removed every owned transfer tag. The temporary repository deploy key was revoked and its private local files removed immediately after confirmation. All 23 existing worktrees were clean; all 44 local branch heads and seven stash commits were ancestors of main.

Quality run `47519422395` exposed an unsupported `vars` expression in the shared composite action before tests could start. The repository variable is now passed from both Quality callers through a declared input, following the existing audio configuration pattern. A regression rejects workflow-only contexts inside composite metadata and checks every caller. All three deployment-configuration tests and targeted formatting passed. This is a workflow-only remediation; the fresh bilingual application notes continue to describe the application release awaiting deployment.

Worker run `47519422369` rejected the existing CI token (`Invalid access token`, Cloudflare code 9109). The connected account lacks token-management permission, so credential repair requires reconnection with Account API Tokens Write or replacement of the GitHub deployment secret. Website publication remains gated on successful exact-current-main Quality; no failing gate is bypassed. Final workflow and production results are still required.

## Visual/manual evidence

[Actual Masbaha screenshots](../evidence/masbaha-designs-2026-12-05/README.md): Arabic phone designs, English app-color variants, quick/global settings, enlarged narrow settings, tablet and desktop. [All-worktree/PDF/header evidence](../evidence/worktree-consolidation-2026-12-05/README.md) records raw sources, exact saved-page comparisons and browser frame refusal. These are app/saved-file captures, not generated mockups.

## Documentation updated

Architecture, design system, quality checklist, README, decision log/index and coordinated phase; artwork provenance; worktree/stash audit; current primary-site deployment contract and handoff correction; four fresh matching bilingual release notes and offline archive. Earlier held-release reports retain their historical limits and are superseded by the latest owner's publication authority.

## Decisions recorded

Independent design/color controls; all-worktree publication authority; two exact quarantine exceptions; preservation of superseded originals without restoring old runtime trees; source-bound PDF revalidation; closure of the deployed primary-site Quality bypass. See the decision log and audit rather than inferring authority from an old screenshot.

## Known limitations or remaining risks

Physical Android/OEM, TalkBack/VoiceOver and independent source/language acceptance remain separate from browser/build checks. Unaccepted content stays gated. Optional private full-page Tajweed is not activated. A web publication does not install Java/native changes into an older APK. Representative screenshots and exact regressions do not establish universal defect freedom.

## Out-of-scope findings

Ignored credentials, build caches and private generated output remain local and are not publication inputs. The stale missing temporary worktree registration is metadata only. No unrelated application or repository is published.

## Recommended next step

Complete exact-current-main CI and both production identity/browser checks through the release execution, then perform the existing physical-device/assistive-technology and independent content acceptance work using the dated evidence.
