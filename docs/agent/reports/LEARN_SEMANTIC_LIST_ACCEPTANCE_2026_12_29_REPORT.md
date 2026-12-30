# Phase Report — Learn semantic lists and lesson frame acceptance

## Objective

Complete the local acceptance follow-up for compact book cards, Daily Hadith, Wudu and Salat. Preserve the reviewed source text and the isolated branch's publication boundary.

## Scope completed

- Reviewed the existing compact-card implementation across books, Daily Hadith and worship lessons.
- Preserved consecutive source-numbered rows as native ordered lists, with the original visible number labels and text order.
- Strengthened the browser regression to compare every source label on Al-Mukhtar p-8 and abridged Umrah p-8 and p-9.
- Retained the shared 68rem Wudu/Salat frame, one screen scroll owner, aligned navigation and footer, and controls placed after short lessons.
- Recovered the existing isolated WebKit installation with its cached host libraries. No system package, runtime dependency or repository test configuration was changed.
- Applied the approved visual direction to the worship lesson frame: one contained opaque lesson surface, integrated step progress, grouped stepper, aligned instruction/media columns, quieter utility row and reserved navigation clearance.

## Files changed

This continuation changes `src/app/components/LearningContent.tsx`, `src/app/components/LearningContent.test.tsx` and `e2e/book-paged-view.spec.ts`, plus the uniquely owned phase reports and evidence documentation. The existing uncommitted Learn implementation remains in `/tmp/wa-zaker-phase2` on `codex/learning-integration-20261229`, based at `3fdb9cda079e8e78ca53440dae828bab47558d40`.

The inherited implementation includes the shared card and typography styles, Daily Hadith page/navigation/sharing, book passage actions, worship media and lesson styles, and their focused tests. Its broader file scope is documented in [the reader/card report](LEARN_ACCEPTANCE_FINAL_2026_12_29_REPORT.md).

## Components added or modified

`LearningContent` preserves native list semantics on generated source-row lists. No additional component is introduced in this continuation. The existing `IslamicContentCard`, `DailyHadithReading`, `WorshipLessonScene` and `WorshipLessonFrame` remain the shared presentation owners.

## User-visible changes

The numbered source passages remain compact, individually structured rows with a narrow number gutter. Every original number and passage remains present. Wudu and Salat retain aligned desktop chrome and nearby navigation. Daily Hadith retains one primary reading-page action and its existing offline text and source details.

## Accessibility work

- Native ordered-list semantics accompany the custom visual markers.
- Browser assertions compare all ten Al-Mukhtar numbers and both five-item Umrah sequences.
- Existing checks cover orphan list items, 320px/200% reflow, RTL/LTR, themes/materials, 44px targets, keyboard navigation, focus return, image lightboxes and axe scans.
- Physical touch and spoken TalkBack/VoiceOver acceptance remain separate manual work. Automated checks do not establish complete WCAG compliance.

## Tests added or updated

- `LearningContent.test.tsx`: asserts native ordered-list semantics alongside existing exact source text, heading and reference checks.
- `book-paged-view.spec.ts`: checks every visible source number on all three affected pages.
- Existing Daily Hadith and worship suites are exercised against a fresh production-style browser build, including service-worker behavior.

## Commands run

| Command                                                                                                      | Result                                                                     |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| `pnpm test:run src/app/components/LearningContent.test.tsx`                                                  | PASS — 1 file, 8 tests                                                     |
| Cached WebKit run of source-list and compact-worship cases against the local preview                         | PASS — 6 tests; completed before the final explicit-role addition          |
| Fresh production-style three-engine run of `book-paged-view`, `daily-learning-c` and `worship-ux-refinement` | Pending final result                                                       |
| `CI=true pnpm check:serial`                                                                                  | Pending final result                                                       |
| `pnpm build:pages`                                                                                           | Pending final result                                                       |
| `git diff --check`                                                                                           | PASS at continuation inspection; final check pending                       |
| Focused lesson-frame rerun after visual redesign                                                             | PASS — 24 unit tests across four files and the desktop 1440px worship case |

Full captured logs and the browser JSON report are in `output/learning-review/continuation-20261229/`. The first WebKit attempt used the default browser installation and failed six launches because its wrapper hid the host-library path. Selecting the existing isolated browser cache resolved that infrastructure issue; no test assertion or browser inventory was weakened. The detached inherited serial gate was stopped without claiming a result, then replaced with a logged run.

## Visual/manual evidence

Reviewed [Al-Mukhtar desktop](../evidence/learn-semantic-list-2026-12-29/al-mukhtar-numbered-source-list-desktop.png) and [Wudu desktop](../evidence/learn-semantic-list-2026-12-29/wudu-en-1440-100%25.png). The [evidence index](../evidence/learn-semantic-list-2026-12-29/README.md) also links phone, enlarged-text, both Umrah pages and Salat captures. The added semantic role does not change their visual presentation.

The development preview responds successfully at [Learn](http://127.0.0.1:5187/#/learn).
The latest lesson-frame capture is under `output/browser-runs/2271154-28ac562e/`.

## Documentation updated

This report records the final continuation; the earlier card report and evidence index link to it for current verification status.

## Decisions recorded

The active [Learn acceptance brief](../phases/LEARN_ACCEPTANCE_2026_12_29.md) explicitly authorizes local acceptance and states: “Main and release remain untouched.” This continuation performs no commit, merge, push or deployment. Main's independent release activity is outside this phase.

## Known limitations or remaining risks

- Physical device touch and spoken assistive-technology review remain open.
- The preview uses the existing dependency symlink and is a local review URL.
- The feature branch requires coordinator integration with current main and exact-candidate release checks before publication. This report does not grant source/religious acceptance or authorize release.
- `pnpm build:pages` remains blocked by the total-output budget: 13,896,644 bytes against 13,893,632. Home startup remains within its recorded metric; no budget was raised.

## Out-of-scope findings

The default WebKit browser wrapper replaces `LD_LIBRARY_PATH`; the existing isolated cache already supplies a wrapper with the required host-library directory. This host-specific setup stays outside the repository.

## Recommended next step

Review the local book, Hadith, Wudu and Salat screens with physical touch and a screen reader, then hand the verified isolated change to the release coordinator under the existing acceptance brief.

## Sticky header and responsive review

### Objective and scope completed

Keep Back usable through the final source link. With sources expanded, Chromium placed Back at −130px on desktop and −966px on phone. The article wrapper now takes its full content height. The shared header follows the reading column. Narrow layouts retain the hadith title and use compact metadata. Lesson navigation uses the footer inset on desktop and the step picker supplies the only mobile count.

### Files, components and accessibility

Updated daily-learning-c.css, worship-lesson-frame.css and worship-curriculum.css. Updated daily-learning-c.spec.ts to check header position, Back visibility and hit testing at three scroll positions. Updated worship-ux-refinement.spec.ts to check duplicate progress removal. This report records the local follow-up.

### Commands and evidence

- pnpm test:e2e with desktop-chromium on daily-learning-c, book-paged-view and worship-ux-refinement, filtered to daily Hadith ar/en, cross-browser books and compact worship. Ten passed and one failed. The 320px enlarged case initially placed narration at 948px. After reducing metadata padding and adjusting the heading, its isolated rerun passed with the original 800px limit.
- Local Playwright measurements at 320px with 200% text, 390px, 768px and 1552px in Arabic on Chromium, Firefox and WebKit showed stationary title and Back positions and zero horizontal overflow with sources open. WebKit used the isolated browser cache. Local captures include /tmp/hadith-1552.png, /tmp/hadith-390.png and /tmp/learn-review-{library,book,wudu}.png.
- pnpm exec prettier --check on the five affected files and git diff --check passed.

### Decisions, risks and recommended next step

Local preview only. Physical screen readers, installed devices and the full production matrix remain open. The prior bundle overage remains unresolved. Prioritize consistent reader header and footer widths, a quieter commentary surface, and keyboard checks for returning from the Nawawi index, download options and lesson sources.

## Learning reader consistency follow-up

### Objective and scope completed

Keep navigation visible across languages and viewport sizes while giving the library, Daily Hadith, books, Nawawi and worship lessons a consistent hierarchy. This acceptance remains local to codex/learning-integration-20261229.

### Files and components changed

- App.tsx, screens/LearnScreen.tsx, DailyHadithScreen.tsx, NawawiScreen.tsx, learn.css and nawawi.css cover library layout, reading controls, scroll boundaries and navigation.
- components/LearningDisplaySettings.tsx shares display controls between LearningReaderOptionsContent.tsx and Daily Hadith. DailyHadithReading.tsx, daily-learning-c.css, learning-type.css and i18n/learning.ts align passage typography, commentary, metadata and localized controls.
- WorshipLessonScene.tsx, worship-scene.css, worship-lesson-frame.css and worship-curriculum.css align the lesson frame and image controls.
- scripts/compact-daily-hadith.ts and compact-recording-metadata.ts and their tests move the reviewed Nawawi benefits to the same lossless deferred build transform used for Daily Hadith. The route awaits decoding before rendering. No reviewed content or bundle ceilings changed.

### User-visible changes, accessibility and decisions

The books and Daily Hadith share reading preferences, including spacing and theme. Daily Hadith keeps its header visible through the sources. Books and Nawawi keep navigation outside the reading scroll area. Worship steps use compact navigation with accessible names when space is tight. Image height follows the instructional image without added bands. Short text-only lessons use a narrower centered column. Navigation stays near short lessons and remains reachable during longer ones.

### Tests added or updated and commands run

- e2e/daily-learning-c.spec.ts covers reading controls, settings focus and header visibility. e2e/book-reader-toolbar.spec.ts checks alignment. e2e/worship-ux-refinement.spec.ts checks navigation geometry. Packing tests check exact decoded data against the source.
- pnpm test:run on the Learning selection passed 128 tests in seven suites. The additional packing, Nawawi and Daily selection passed 23 tests in four suites, including a repeated Daily suite.
- pnpm typecheck, targeted pnpm exec eslint and pnpm exec prettier --check passed. pnpm build:pages initially exceeded budget by 14,614 bytes. After lossless packing it passed with 584,843 gzip bytes of Home startup JS, CSS and HTML.
- pnpm test:e2e with desktop Chromium on the development preview passed 22 of 23 selected tests on the first run. The Arabic paged book case timed out during the build and passed alone with its timeout unchanged. Both languages also showed zero horizontal overflow in the library, Daily Hadith, book, Wudu, prayer, Nawawi index and Nawawi reader in a 740 × 360 Chromium production preview.

### Visual evidence and documentation

This report extends the previous local acceptance notes. The bilingual captures were shared before final checks. Full-size local images are under /home/ahmed-mahdy/.cache/wa-zaker-learning-review/learn-final/ with learn-ar and learn-en prefixes. The end captures show the header at the bottom of Daily Hadith with sources expanded.

### Production verification, remaining risks and next step

pnpm test:e2e:serve on port 5248 and pnpm test:e2e on daily-learning-c, nawawi-review, worship-ux-refinement and book-reader-toolbar passed all 24 selected checks in 2.9 minutes across desktop Chromium, desktop Firefox and mobile WebKit. Chromium verified first offline Daily Hadith access and offline Nawawi reopening. Keyboard, layout and automated accessibility checks cannot establish full WCAG compliance. Physical touch, VoiceOver and TalkBack testing remain the next acceptance step. Full repository and release gates were outside this local scope. No commit, push or deployment.

## Daily Hadith hierarchy and references refinement

Owner requested heading-first layout, one quiet source line, fewer decorative separators and structured references before deployment. DailyHadithReading now preserves assessment attribution in a labeled reference row. Edition versions, review date, terms and publisher notices remain in a secondary disclosure. Padding is 16px on phones, 24px on tablets and 32px on desktop. Empty feedback remains accessible without reserving layout space. Commentary is visually secondary to narration.

Arabic and English desktop (1280px) and mobile (390px) screenshots, including expanded references, were shown before resuming final checks. Files are in /home/ahmed-mahdy/.cache/wa-zaker-learning-review/hadith-refined/. Four Chromium Daily Hadith browser cases passed, including 320px enlarged text. Five targeted DailyLearningSection tests passed and targeted ESLint passed. Reviewed source text was preserved. Full release checks and production verification remain pending.

## Consolidated release browser follow-up

### Objective and scope

Integrate the locally approved Learning changes with the current main candidate and resolve release-browser failures. The current release request authorizes pushing the verified, consolidated candidate to main and verifying Cloudflare production.

### Files and user-visible changes

- `learn.css` reserves space for the sticky Library header when a keyboard action scrolls a control into view. Contents group titles wrap within the dialog at 320px and 200% text size.
- `NetworkStatus.tsx` gives the offline badge a stable theme surface so its text remains readable above the reader background.
- `WorshipLessonScene.tsx` and `worship-scene.css` let an illustration error panel grow to fit the message and Reload button. A pointer can reach the button while the lesson text and alternate images remain available.
- `public/release-notes.json` and its monthly archive record the bilingual changes since the last deployed release.

### Accessibility and regression coverage

The existing browser suites cover keyboard recovery after closing contents and settings, the Umrah contents dialog at 320px and 200% text in both languages, and actual pointer activation after a failed or corrupt image response. Book, Worship, Mushaf, Qiblah and offline assertions follow the current accessible controls and continue to check the original source text. Reviewed religious material is unchanged.

### Verification and deployment

The Chromium rerun of 93 failures from the previous local candidate produced 85 passes and eight reproducible failures. The focused follow-up passed all 25 Learning and Mushaf scenarios across Chromium, Firefox and WebKit. It also reproduced the existing WebKit Friday Al-Kahf timeout. Separating the existing Arabic-page and English-translation traversals retained page-by-page and complete verse coverage. All 27 listening checks then passed across the three engines.

| Command and scope                                                                              | Result                                      |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `pnpm test:e2e` focused Learning, Mushaf and audio regressions                                 | 27 passed, one audio timeout in 3.4 minutes |
| `pnpm test:e2e e2e/audio-surah-stream.spec.ts` paged listening in Chromium, Firefox and WebKit | 27 passed in 3.7 minutes                    |
| Targeted Prettier and ESLint                                                                   | Passed                                      |
| `pnpm run check:release-notes`                                                                 | Passed                                      |

The clean candidate goes through the tracked pre-push hook, exact-commit GitHub Quality and the Cloudflare HTTP and browser smoke checks. Physical touch and spoken assistive-technology review remain open.

### Pre-push follow-up

The local gate on `4ad05909` passed `pnpm check` in 693.2 seconds and all 28 core smoke tests. The affected Chromium run passed 2,430 cases and reported three failures in 1.6 hours, so it did not push. The same build passed the enlarged Arabic Worship case in isolation after a Chromium crash during the larger run. The two desktop Mushaf tests reproduced when they expected a tooltip on the expanded, labeled Play button. `e2e/mushaf-app-appearance.spec.ts` now checks the visible Play label in the expanded rail and the existing hover, contrast, arrow spacing, keyboard focus and Escape assertions on the collapsed Play icon. All nine tooltip cases passed across Chromium, Firefox and WebKit in 1.3 minutes. The change affects the test only. The next push uses three workers for the required local browser run to reduce contention.

### GitHub release follow-up

On `d7061f6e`, the local serial quality gate, 28 core smoke tests and all 2,433 affected Chromium cases passed before the push. GitHub Quality then exceeded the existing total output limit by 15 bytes and received HTTP 404 when downloading the newly uploaded browser ZIP. The Security workflow separately reported dependency advisories. Cloudflare skipped deployment for that SHA.

The CI artifact handoff now passes the upload ID and SHA-256 digest from preparation to every shard. It retries the ZIP request itself and checks the upload digest before opening the archive. The existing exact commit, build environment and individual-file verification still runs. A real download of the previously uploaded artifact passed. A controlled first-attempt 404 recovered, and a mismatched digest stopped extraction. The Quality workflow, production-deployment and artifact-identity unit selection passed all 12 cases.

The revised release notes preserve four entries in each language. The offline archive retains past notes and uses a larger compression memory setting without changing the decoded data. A production-mode build with GitHub's audio and Tajweed settings measured 13,892,859 bytes against the existing 13,893,632-byte ceiling. The bundle and CSS checks passed on that build before the dependency lockfile update. No browser project or acceptance assertion was removed.

The pinned GitHub Node version (24.15.0) and CI build flags also passed the Pages bundle and CSS checks. The Pages artifact measured 13,889,942 bytes. The final frozen install succeeded, and the full dependency audit found zero vulnerabilities after the exact build dependency exceptions recorded in the decision log. The focused workflow, browser artifact, deployment configuration and release notes unit suites passed all 26 cases.
