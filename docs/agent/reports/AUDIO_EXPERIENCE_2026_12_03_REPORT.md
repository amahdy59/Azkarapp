# Phase Report — Approved audio experience, 3 December 2026

## Objective

Implement all twelve approved audio-review recommendations and the three concept boards, including the owner's subsequent symmetry/visual-design/clutter correction. Preserve reviewed text, exact-file timing/recording identities, one native/web controller, completion context, saved progress and offline resources.

## Scope completed

- Compact metadata/adjacent up-chevron expands; a separate options action opens the protected panel. Complete visible metadata is included in the expansion name. Stop uses the icon-layer square transport glyph; Hide uses EyeOff and explains continued listening.
- Shared preparation/buffering and requested-surah failure/retry/cancel/Keep listening in both sizes. Token cancellation rejects late prepared sources while preserving the current recording. Action-owned focus recovery happens after the changed UI commits.
- Reserved five-button transport and independent text/header scrolling at narrow/enlarged sizes. Short windows keep the same centred title/transport axis. Balanced utility slots, centred compact identity, no duplicate expansion column, closer short-passage rhythm and consistent semantic Play/Pause accents.
- Passive summaries only for non-default speed, active prescribed repetition and the actual sleep deadline. No new ticking timer/live-region recap.
- Binary playback/follow/word controls use consistent shared switch presentation, stable labels and described hints. ToggleTrack is extracted unchanged and re-exported by SettingsRow for existing consumers.
- Visit-local Subtle/High visibility word appearance. High visibility strengthens fill/underline without changing glyph size, weight, spacing, line fitting or text. The main Mushaf retains it on collapse for the current mounted player; cleanup restores the prior attribute. Current exact-recording cues and gaps stay authoritative.
- Devotional Return to current word pauses/resumes following without seeking and restores reading focus. Portalled reading-node lifetime now reliably owns its follow listeners; collapse does not reset user browsing intent.
- On-demand timing details distinguish loading, estimated, unavailable and offline states, retaining retry. Estimates remain in details and quiet screen-reader status, without repeated long switch labels or a permanent reading banner.

## Files changed

Presentation: `FloatingAudioPlayer.tsx`, `floating-audio-player.css`, `AudioOptionToggle.tsx`, `AudioTrackNotice.tsx` (new), `ListeningTimingDetails.tsx` (new), `ListeningResumeButton.tsx`, `QuranListeningReader.tsx`, `QuranSurahListeningReader.tsx`, `ToggleTrack.tsx` (new), `SettingsRow.tsx`, `icons.ts`.

Behavior boundaries: `hooks/useListeningTextFollowing.ts`, `hooks/useReviewedListeningTiming.ts`, `audio/useSurahTrackNavigation.ts`. Product copy: the audioPlayer entries in `i18n/ar.ts` and `i18n/en.ts`; existing independently edited strings are preserved.

Tests: player/Quran reader/provider/surah navigation/timing-hook suites, new `ListeningTimingDetails.test.tsx` and `e2e/audio-experience-improvements.spec.ts`. Existing affected audio/reader browser specs and helpers use the approved metadata expansion test ID and switch/checked semantics instead of obsolete exact generic names or checkboxes. Layout expectations now verify independent rows, centred title/transport and top-aligned short passages while retaining target sizes, hit testing, bounds, keyboard, exact content and progression assertions. See the scoped [changed-file inventory](../../../output/audio-changed-files.json).

## Components added or modified

AudioTrackNotice shares controller-owned preparation and safe recovery. ListeningTimingDetails is an on-demand informational disclosure. ToggleTrack reuses the existing shared switch anatomy. FloatingAudioPlayer composes these with the existing protected options/modal, Quran readers and one controller. No runtime dependency was added. The existing build-only `compact-chunk-strings` pass now considers frequent short locale/tag labels using minification-aware estimates and accepts a change only when the actual final UTF-8 output is smaller; import URLs, directives, property keys, eval and sourcemap guards remain. Twelve tooling tests verify exact values and safe compaction.

## User-visible changes

The complete compact title opens listening; Options is identifiable on its own. Readers see why a requested track is preparing or unavailable and can recover without expanding or losing the current recording. Playback remains immediately reachable at 320×568/200% text. Word emphasis can be stronger, browsing has explicit Return recovery, and only relevant playback settings are recapped. Metadata and primary playback share a central axis in both directions and landscape.

## Accessibility work

44px secondary and 48/52px primary targets; explicit metadata-inclusive expansion name; passive visible title beside a named options button; shared switch checked state and described hints; bounded opaque portalled options; exact matching timing/provenance; non-colour optional word cue; no per-word/per-second live announcements; native text/header scrolling and focus recovery. Browser assertions cover target geometry/hit testing, subtitle/Play centre alignment, unchanged word dimensions/text, all transport initially visible at 200%, Forced Colors and reduced-motion emulation. Sampled axe passes do not certify WCAG compliance or physical AT behavior.

## Tests added or updated

New unit cases cover compact cancel/retry/Keep listening without source replacement, visible metadata naming, active-setting summaries, word appearance through collapse, devotional Return without seeking, stale cancellation, optional timing availability/retry and stable labelled switches. The final browser feature matrix covers Arabic/English, solid/Glass, Light/Dark/Midnight, phone, 320×568/200%, tablet, desktop and landscape; exact text/word geometry, protected options, Forced Colors, passive settings, in-place offline failure, focus and all header/transport hit targets.

## Commands run

Verification results and artifact links are finalized below after the running checks complete. Full gate logs retain every failure; no threshold, assertion, inventory or bundle ceiling was weakened.

## Visual/manual evidence

See the [actual-app gallery](../evidence/audio-experience-2026-12-03/README.md). These are real rendered application screenshots. Generated concepts remain separate and were never used as a source of religious text. Snapshot inspection covers compact/expanded devotional/Quran, options, enlarged text, offline recovery and Forced Colors.

## Documentation updated

README's existing audio context was inspected. Updated scoped phase/decision/index, architecture, design system, quality checklist, motion policy, design coverage, audio architecture/testing guidance and actual evidence gallery. Existing independently authored book/worship evidence is preserved.

## Decisions recorded

The owner approves all review recommendations/concepts, then requests proper symmetry, visual best practices and reduced clutter. Current approval supersedes the older compact expansion/header-options composition only. Keep this checkpoint local under the existing screenshot-review/publication boundary. No release-note rewrite, commit or push was performed.

## Known limitations or remaining risks

- Independent listening accuracy, Android/OEM background behavior and physical TalkBack/VoiceOver acceptance are separate. No reviewed recording or timing data changed.
- Highlight appearance is visit-local; this phase intentionally adds no persisted/account schema.
- The complete shared-workspace gate is not green. Independent book/PDF/source-evidence, artwork test isolation and formatting failures are recorded below. Audio-origin type/locator failures were corrected and retested.
- The first same-mode diagnostic build without this phase passed the bundle ceiling, while this phase initially crossed it. The initial default-mode comparison was insufficient to attribute the regression and is superseded by that matched-mode diagnostic. The existing build-only string compactor was corrected, and `pnpm build:pages` now passes the unchanged bundle budget. No feature, text, recorded value or budget ceiling was removed/raised. An isolated final Pages snapshot avoids relying on the shared `dist/` directory while other work is active.

## Out-of-scope findings

The initial full check found stale or conflicting book/PDF/current-reader evidence, one independent artwork suite absent from the isolation list, and two independently edited formatting failures. Those paths were already changing before this phase. They were not regenerated, reformatted or accepted as part of the audio UI work. Do not publish the combined checkout until the owning source/integration work resolves them and intact complete gates pass.

## Recommended next step

Review the actual audio screenshots and perform physical-device/AT listening acceptance. Reconcile the independent source/evidence in the coordinated release scope, then run exact-input full gates before any publication.
