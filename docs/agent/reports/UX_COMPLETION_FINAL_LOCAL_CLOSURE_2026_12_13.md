# Phase Report — Combined UX local engineering closure

## Status

Local engineering work is complete with the validation qualifications below. Image publication and archive verification are complete. Application changes remain uncommitted and local for owner review. Physical-device, assistive-technology, listening, independent source/rights acceptance and the held Android Range CORS issue remain open. This is not release acceptance.

## Objective

Complete local engineering acceptance for the assembled UX candidate and apply the owner's replacement photographs without publishing the application. Keep physical-device, assistive-technology and audible timing acceptance with the owner.

## Scope completed

Source review identifies four supplied scene pairs: Community, Home, Mosque and Natural Events. All eight originals are preserved. Four existing category assignments are replaced through the shared manifest used by Library, reader headers and relevant Home surfaces. All 21 category/Benefits image identities have light and dark coverage; Midnight shares dark. Morning and Evening retain their original time-of-day scenes.

Archive copies preserve 48 superseded four-category derivatives, three superseded originals and 154 unused originals/exports from the original 33 supplied photographs: 205 verified archive copies (82,504,585 bytes). The 56 new objects plus archive copies total 261 verified publications; a separate checksum-bound archive index is also uploaded. Old public keys remain available to earlier app snapshots and caches. Purification retains its shared original Mosque water/stone source. No user Downloads file is removed.

## Files changed

- scripts/run-feature-browser-tests.mjs: registers the new browser spec with its owning feature.
- e2e/home-phase6-reflow.spec.ts: preserves the complete matrix as individually timed cases.
- e2e/ux-completion-occasions.spec.ts and e2e/ux-completion-recovery.spec.ts: current photo request path and stable chunk fault injection.
- scripts/prepare-category-photography.mjs: accepts independently checksum-bound dark originals; pair identity changes when either original changes.
- src/app/content/categoryPhotography.json: four new image pair identities.
- src/app/components/CategoryDiscoveryImage.test.tsx: replacement theme/identity regressions.
- e2e/category-photo-replacements.spec.ts: responsive replacement scenes and offline theme/opt-out persistence.
- docs/agent/assets/category-photography-2026-12-13/: accepted source mapping, replacement derivative/publication evidence, full theme coverage and current delivery documentation.
- docs/agent/evidence/ux-closure-2026-12-13/: source-pair overview and representative browser captures.
- docs/agent/DECISION_LOG.md, the combined phase brief and INDEX.md: current authorization and closure references.

The pre-existing assembled candidate contains independent recovery, reading, learning, media and UX changes. Those inputs are preserved; this report does not attribute their implementation to this continuation.

## Components added or modified

No new runtime visual component. Existing CategoryDiscoveryImage, category cards and photographic reader headers consume the updated manifest. Authoring-only pair support adds no runtime dependency.

## User-visible changes

The four categories show the supplied scenes with fewer bushes and trees. Home, Community and Natural Events use (1) for light and (2) for dark. Mosque uses (2) for light and (1) for dark. Community's distinct viewpoints are supplied originals. Themes change imagery automatically; saved Icons mode suppresses photography. Stable fallback, existing card/header geometry and reviewed devotional text remain intact.

## Accessibility work

Existing opaque caption/header backdrops, semantic actions, keyboard focus, 44px controls, image failure recovery and app/OS reduced-motion alternatives remain authoritative. Automated coverage includes Arabic/English, narrow enlarged text, focus recovery and scoped axe checks. This report does not certify complete accessibility or replace human assistive-technology acceptance.

## Tests added or updated

Four parameterized replacement component cases verify source identity and Dark/Midnight parity. Browser cases verify the four scene identities decode at 390/834/1440px in Arabic/English across three themes, capture actual cards and assert horizontal containment. A service-worker test switches theme offline, preserves usable reading, saves Icons mode and verifies its persistence after reload.

## Commands run

Engineering validation is complete for local review. The full serial run and final targeted correction are reported separately below; no all-green gate receipt is claimed. Logs are retained in output/ux-closure; browser reports are under output/browser-runs with run-specific snapshots.

| Command                                                    | Result                                                                                                                                                                                                           |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm install --frozen-lockfile                             | Passed; lockfile current. Node 24.15.0, pnpm 11.19.0.                                                                                                                                                            |
| Focused Vitest image/occasion tests                        | 19 passed across two files.                                                                                                                                                                                      |
| Feature browser inventory tests                            | 17 passed after registering the new spec.                                                                                                                                                                        |
| Remote full theme and source-binding audit                 | 256/256 decoded with expected dimensions, MIME and SHA-256; all 21 source identities match.                                                                                                                      |
| R2 publication/archive                                     | 261/261 objects verified, plus a checksum-bound archive index; 205 archive copies.                                                                                                                               |
| pnpm audit:prod                                            | Passed; no known vulnerabilities found.                                                                                                                                                                          |
| Complete quality gate                                      | Serial run: every stage passed except browser-test types. The explicit chunk guard fixed that test-only error; pnpm typecheck:e2e passed afterward. Original serial exit remains 1; no green receipt fabricated. |
| Replacement browser matrix                                 | 55 passed across Chromium, Firefox and WebKit, including offline preference persistence.                                                                                                                         |
| Final Home reflow matrix                                   | 24 passed across three engines; all eight language/size/text combinations retained.                                                                                                                              |
| Final Library recovery suite                               | 12 passed across three engines.                                                                                                                                                                                  |
| Final WebKit photo/header suite                            | 12 passed.                                                                                                                                                                                                       |
| Integrated recovery/control/sharing/audio/onboarding suite | 177 passed, 3 fixture/time-budget failures; final reruns below pass all affected scenarios.                                                                                                                      |
| pnpm test:e2e:fast                                         | 28 passed.                                                                                                                                                                                                       |
| Controlled startup browser checks                          | 3 passed.                                                                                                                                                                                                        |
| pnpm build:pages                                           | Passed, including bundle budgets and CSS utility checks.                                                                                                                                                         |
| Final browser TypeScript and scoped lint                   | Passed.                                                                                                                                                                                                          |
| git diff --check                                           | Passed.                                                                                                                                                                                                          |

The first browser invocation failed at collection because Node required a JSON import attribute in the new test. The first full gate passed 4,341 tests and failed the new spec ownership inventory; registration fixed that failure and all 17 inventory tests passed. The first imagery run exposed obsolete test assumptions about named library chunks and the old image request path. Those fixtures now identify the library through its stable marker, verify fault injection, and monitor the current photo namespace. The integrated run later finished with 177 passes and three failures: one WebKit Home multi-viewport timeout and two WebKit recovery-fixture response-disposal errors. Home now has one case per viewport/text size with every geometry assertion preserved; all 24 cases passed across the three engines. Recovery resolves the exact opaque library chunk from the local test build and intercepts only that file, avoiding pending unrelated Home response interception; all 12 final recovery cases passed. The earlier integrated run remains recorded as partial/failed, not relabelled green. Origin-failure tests block service workers so installed cache cannot mask their injected failure; separate tests exercise actual installed-cache/offline behavior. The first WebKit replacement cases exceeded the existing timeout after completing phone/tablet captures, so the identical viewport matrix is split into separate tests. That superseded imagery run was interrupted, is retained as failed/partial evidence, and is not counted as an overall pass. All original assertions, matrix combinations and timeouts remain intact.

The second complete quality run passed 4,341 tests and all non-unit stages, but one existing Arabic worship-publication render exceeded its unchanged 45-second timeout under simultaneous browser work. All eight publication tests passed on isolated reproduction in 29.82 seconds total. The final serial run completed in 2,082.6 seconds. Unit/coverage passed in 1,296.7 seconds; build, application typecheck, lint, formatting, all content/audio/motion checks and bundle/CSS budgets passed. Browser-test types caught a possibly undefined library chunk in the revised fixture. An explicit missing-chunk guard fixed it, and pnpm typecheck:e2e passed afterward. The original serial command remains exit 1, with the correction validated separately. The final change is confined to the test guard and report; unchanged successful product checks were not repeated, and no local quality receipt is claimed.

Transient R2 connection timeouts were retried. The custom domain cached pre-upload 404s for some archive objects; fresh verification requests confirmed complete matching bytes without cache-policy or CORS changes. The final publication receipt contains only verified objects.

Controlled startup evidence used Chromium, a 360×640 viewport, 6× CPU throttling, 100 ms latency and 200,000 bytes/s download throughput. Home became visible at 12,798 ms with a maximum observed long task of 3,141 ms. This is one constrained lab sample with competing integration work, not a field percentile or a fast-device claim. The test confirmed early Home loading and no eager audio/Al-Baqarah/reader bundle. Retain this as a performance follow-up baseline; do not claim performance optimization from passing assertions.

## Visual/manual evidence

The existing local preview at http://127.0.0.1:5189/ responds HTTP 200 and serves the current Home/Mosque replacement identities from the shared manifest.

The evidence folder includes a contact sheet of all eight supplied originals and 16 representative desktop replacement captures (Arabic/English, light/dark). Full run outputs include phone/tablet/desktop, Midnight and reader-header/enlarged-text captures. Screenshots are engineering evidence; final aesthetic acceptance remains with the owner.

## Documentation updated

This report is the current summary for this local continuation. Earlier source, card, walnut and reader-header reports remain historical scoped evidence. [Published archive index](https://pub-6e537fd865454e599c23a2bcfc22136e.r2.dev/images/category-photography/2026-12-13/archive/index-2230c90ef80d.json). Current source selection is accepted-sources.json; replacement-derivatives.json supersedes older derivative ledgers for the four changed assignments. final-theme-coverage.json audits the entire currently linked manifest.

## Decisions recorded

The latest owner instruction authorizes scoped R2 image upload/archive and final local engineering checks. Application changes stay local. No commit, push, release-note rewrite or application deployment. CORS, DNS, audio delivery and private-content activation are unchanged.

## Known limitations or remaining risks

Owner checks remain: physical Safari/iOS and installed PWA, rebuilt Android/upgrade retention, background/lock-screen playback, interruptions and real storage pressure, audible timing/seek/speed/repeat review, physical keyboard/IME/Back gestures and TalkBack/VoiceOver. Current imagery/crops and occasion scope/totals need owner acceptance.

Android Range preflight CORS remains held and unresolved where applicable. The local Windows WebKit Blob-media diagnosis remains separately recorded; synthetic-clock app checks do not certify physical Safari offline audio. Media sampling does not prove every recording, rights or source-content approval. Independent Mushaf appearance/source and Hadith review acceptance are carried from their owning reports.

## Out-of-scope findings

Archive cleanup is confined to known category-photography assets. Other buckets, audio objects, source publications and religious content are untouched. No source files or public object URLs are deleted. The complete release CI/browser matrix and production smoke are not performed for a local-only candidate.

## Recommended next step

Review the local candidate at http://127.0.0.1:5189/#/azkar and perform the owner-assigned device/listening checklist. The engineering closure consists of the full passing coverage and remaining stages plus the final passing test-type rerun; the full serial invocation itself was not green. Publication requires a separately authorized release with the exact candidate's required release gates and hosted evidence. Do not label the broader roadmap or release ready from focused automation alone.
