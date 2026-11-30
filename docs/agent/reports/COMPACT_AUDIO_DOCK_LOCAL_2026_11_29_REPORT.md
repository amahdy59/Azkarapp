# Phase Report — Compact global audio dock, local 2026-11-29

## Objective

Implement the owner's approved compact phone and horizontal desktop audio concepts, including Previous/Next and the subsequent adjacent-chevron correction. All work remains local, without commit, push, deployment or release-note changes.

## Scope completed

One shared dock puts Stop, complete title/reciter identity with its adjacent expansion chevron and track transport in one ordinary phone row. One slim interactive timeline follows. Wide containers place the timeline inline; enlarged text recovers to additional rows and native Reader scrolling without shrinking targets. Single-track plans omit Previous/Next; queue boundaries and pending surah navigation remain disabled truthfully.

## Files changed

- src/app/components/FloatingAudioPlayer.tsx
- src/app/components/floating-audio-player.css
- src/app/components/FloatingAudioPlayer.test.tsx
- e2e/audio-compact-dock.spec.ts
- e2e/audio.spec.ts
- e2e/audio-expanded-layout.spec.ts
- Documentation listed below and sixteen original evidence images.

All these paths belong to a shared checkout with substantial independent changes. The pre-phase player/CSS/test snapshots are preserved in output/compact-audio-baseline-2026-11-29; the complete Git diff must not be attributed to this phase.

## Components added or modified

FloatingAudioPlayer compact presentation and shared stylesheet only. Existing TransportButton, icons, media controller, native range and expansion ref are reused. No runtime dependency or separate playback owner.

## User-visible changes

Previous/Next is immediately available, elapsed time appears once and metadata expands through one keyboard action. The chevron stays beside the names rather than floating near transport. Stop, hidden-player recovery, offline errors, expanded listening and independent temporary counting remain available through existing behavior.

## Accessibility work

44px secondary targets, 48px primary, complete wrapping names, 44px seek interaction area, RTL transport/seek, queue/preparation semantics, independent pause/stop, native keyboard seeking and expansion focus recovery. Eight responsive scenarios check hit testing, bounds, chevron gap and axe across Chromium/Firefox/WebKit. These checks do not establish complete WCAG or physical AT acceptance.

## Tests added or updated

Three added unit cases cover compact queue direction/actions, paused selection, preparing surah boundaries and one expansion/time display. The new browser suite covers eight phone/tablet/desktop/narrow scenarios in three engines. Existing browser expectations now count the combined expansion plus grouped transport, allow approved 4px control spacing and check two-dimensional overlap during enlarged reflow. Enlarged Reader checks scroll the dock into view before retaining viewport/flush-edge assertions.

## Commands run

| Command                                                                       | Result                                                                                                                                |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm test:run src/app/components/FloatingAudioPlayer.test.tsx, before editing | 47 passed                                                                                                                             |
| Same command after unit additions                                             | 50 passed                                                                                                                             |
| pnpm test:e2e e2e/audio-compact-dock.spec.ts --project=desktop-chromium       | 8 passed                                                                                                                              |
| New dock suite in Chromium, Firefox and WebKit                                | 24 passed, 4.6m                                                                                                                       |
| Initial combined Chromium dock/audio/expanded/counter selection               | 43 passed; 12 failures exposed stale compact geometry assumptions and independent concurrently changing temporary-counter integration |
| Chromium expanded/counter follow-up                                           | 32 passed; 2 enlarged/narrow flush-edge failures                                                                                      |
| Narrow recovery follow-up                                                     | Narrow passed; enlarged required transport-row-aware overlap/alignment assertions                                                     |
| Final enlarged Chromium reproduction                                          | 1 passed, 19.5s                                                                                                                       |
| pnpm check                                                                    | Passed all stages, 264.3s                                                                                                             |
| pnpm build:pages, final application CSS                                       | Passed, startup 538944 gzip bytes, unchanged bundle ceilings                                                                          |
| git diff --check                                                              | Passed                                                                                                                                |

Final repeated quality: all stages passed in 263.0s after the application changes. Final Pages build passed at 538944 startup gzip bytes. The Reader/expanded/counter selection passed all 40 Firefox/WebKit cases in 6.6m. Chromium coverage across the combined run and focused reflow follow-ups accounts for all selected cases; the final narrow and enlarged reproductions pass. The final report/evidence documentation was formatted after these application checks.

## Visual/manual evidence

[Sixteen actual application captures](../evidence/compact-audio-dock/README.md) include full screens and original player-element screenshots in both languages, Light/Dark/Midnight, Glass/solid, phone/tablet/desktop and 320px/200% text. First captures and corrected-chevron desktop evidence were shown during implementation. Audio uses a controlled browser clock; no acoustic or independent timing approval is implied.

## Documentation updated

Architecture, design system, quality checklist, agent index, decision log, phase brief, this report and evidence gallery. Historical compact separate-Expand/passive-waveform descriptions are superseded for this phase.

## Decisions recorded

Owner-approved local phone/desktop composition and directly adjacent metadata chevron. Preserve independent counter/book/native/audio changes. No publication.

## Known limitations or remaining risks

Physical phone, VoiceOver/TalkBack, real audio output and exhaustive unrelated browser matrix remain separate acceptance. Long names/enlarged text intentionally increase dock height; ordinary selected-reference geometry is not a fixed-height constraint.

## Out-of-scope findings

Existing optional audio/source audit and independent local changes remain untouched. No religious content, persistence, source bytes or release notes were modified by this phase.

## Recommended next step

Owner visual review of actual captures and physical-device/AT acceptance before any separately authorized release.
