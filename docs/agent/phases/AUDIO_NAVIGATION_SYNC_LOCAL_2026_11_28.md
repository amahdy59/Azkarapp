# Audio navigation, following and timing coverage — local 2026-11-28

## Owner authority and objective

The owner approves applying the diagnosed track-control and synchronization recommendations locally, with further audio-player UX and visual-design improvements. No commit, push, deployment or release-note rewrite is authorized. This local phase supersedes the prior release pointer for this work only. Preserve reviewed text, recording identities, existing downloads, counts, progress and persistence boundaries.

## Inspected implementation and plan before editing

The expanded player's circular controls seek ten seconds; actual track controls are hidden for a single-entry plan. Mushaf listening builds one surah at a time. Eight of the 338 newer Mushaf recordings have registered estimated word timings, with none for the three new Baqarah recordings. Existing exact-file timing validation and the single AudioProvider remain reusable.

1. Add bounded, lazy surah queue navigation through the current audio controller; retain ordinary azkar queue semantics, voice identity, natural-completion rules, paused selection, stale-request protection and safe offline failure recovery. Do not load the entire Quran text to navigate tracks.
2. Show distinct Previous/Next and ten-second controls with stable symmetric geometry, native keyboard targets, truthful boundary/loading/error states and protected queue/options. Keep scripture primary, full voice names and narrow/enlarged-text recovery.
3. Reconcile seeking immediately against actual media time and share exact-recording word/verse cues across normal Mushaf and expanded listening. Manual browsing pauses following; recovery restores the current passage without moving keyboard focus unexpectedly.
4. Audit and extend exact-file timing coverage using compatible source data or the existing offline authoring pipeline. Verify provenance, permissions, checksums, durations and canonical word positions. Keep estimates explicitly labelled and uncertain intervals empty; never copy timings between different recordings or infer English words from Arabic timings. Keep large optional resources outside startup/precache budgets.
5. Add focused controller, queue, timing and responsive/browser regressions, verify RTL/LTR, themes, short/narrow/200% text and keyboard recovery, and capture actual screenshots. Run targeted tests followed by the complete non-browser gate and Pages build without publishing. Record exact coverage and outstanding independent listening/device acceptance in the phase report.

## Reused boundaries

## Approved stabilization and continuous canvas follow-up

The owner approves completing the local stabilization, responsive screenshots, affected cross-engine checks, complete non-browser gate and Pages build. This supersedes the earlier visual-checkpoint pause. The subsequent screenshot feedback rejects a separate outlined/tinted rectangle behind the listening Mushaf: the expanded Quran player uses one continuous semantic reading ground, with no nested Glass/frost, border, shadow or extra grain around scripture. Apply the selected Mushaf theme to the whole listening canvas so explicit reading-color overrides retain contrast. Keep word cues, keyboard focus, canonical geometry, protected menus, offline behavior and independent reader/book work. Ordinary listening keeps its two-line header, timeline and centered five-button transport; Focus retains visible Exit and Lock recovery. No commit, push, deployment or release-note rewrite.

Plan: reproduce current failures, repair focus and following intent, register new mocked suites under the existing isolation contract, reconcile browser expectations with the approved single-menu composition, verify actual rendered geometry/materials and create fresh evidence before final local gates/report.

## Approved header-led design follow-up

The owner approves the revised mobile/desktop concept boards and explicitly requests local implementation with efficient whitespace. The single expanded-player menu trigger is a two-line current track/surah and full reciter header with a subtle chevron. Remove the permanent estimated-highlighting caption and its metadata/action row. Keep only the timeline and five playback buttons in the ordinary footer; contextual recovery/errors remain available when needed. One protected panel holds Tracks/Options tabs, a searchable shared reciter dropdown, speed, continuation, reading/estimated-word settings, repeat/timer, lock and Focus/fullscreen actions. Desktop overlays the centered reading canvas without narrowing it. This supersedes the preceding separate queue/options/repeat triggers, optional permanent options column and permanent footer estimate notice. Approximate status remains explicit inside Options. Preserve existing semantics, state, keyboard/Back/focus recovery and all recording/content boundaries.

Implementation plan: extract one shared listening menu using existing popover/tabs/AccessibleCombobox; integrate the two-line header and compact footer; guard manual-browse state against stale English callbacks; complete the remaining bounded alignment registration; update feature/unit regressions, run the intact complete non-browser gate/Pages build plus affected three-engine browser checks and capture fresh actual-app screenshots. No runtime dependency, commit, push or deployment.

`AudioProvider`, `buildPlaybackPlan`, `mushafAudio`, `AudioQueueSheet`, `FloatingAudioPlayer`, shared protected overlays and icons, `useReviewedListeningTiming`, `useQuranPlaybackCue`, `useMushafPlayback`, semantic Quran word coordinates and the immutable optional timing loader.
