## Current audio review checks — 2026-12-03

Queue recovery: start a distant recording (for example surah 67 of 114), open Queue from both player sizes, filter it out and clear search. The complete current row must return inside the list's own visible bounds, without moving search focus, reader position or playback. The visibility flag prevents hidden-tab scrolling; recovery changes only the queue scroll offset. Verify RTL/LTR in all three engines.

The single-line title regression checks Arabic/English at 390px and 320px/200%, exact title DOM/accessibility text, line count, ordinary Arabic full fit, full-width centred metadata, upright settings glyph, full-name Queue recovery and opener focus. Native ellipsis is permitted only for header labels; Queue and devotional reading retain complete wrapping text. Existing compact/expanded geometry, theme, transport and keyboard checks remain intact.

Exercise `audio-experience-improvements.spec.ts` for the approved title/options split, equal transport targets, title/primary centre alignment, 320×568/200% text, one timeline, default/optional high-visibility cues with unchanged text/dimensions, ordinary-Mushaf appearance after collapse, Forced Colors, active speed/sleep summary and offline Next recovery without expansion. Existing compact, expanded-layout, continuity, stream, exact-track synchronization, provider/native and temporary-counter suites remain. Binary word/repeat/follow controls now use switch/aria-checked semantics; their previous pressed-button locators are superseded, not removed. Timing estimates remain explicit in on-demand details and screen-reader status, rather than repeated in the switch label. Separate concurrent test output directories and build snapshots, and record real rendered screenshots rather than generated concepts.

# Audio testing and QA

The checked-in R2 CORS policy has a regression for all three application origins (GitHub Pages, custom web domain and Capacitor `https://localhost`), GET/HEAD, the allowed Range request header and exposed range/length headers. Live hosted checks use every URL for the primary origin and one representative for each secondary origin; they do not perform OPTIONS preflight. Before applying any bucket-policy change, preserve the complete current policy, compare it with the checked-in file, and verify both actual range GET and OPTIONS with `Access-Control-Request-Method: GET` / `Access-Control-Request-Headers: range`. A passing simple range GET does not prove preflight access. The 4 December live Android preflight failure remains a separate unapplied configuration correction under the owner's publication hold.

## Availability regression prevention — 2026-12-04

The minimum coverage baseline in `scripts/audio-coverage-baseline.json` is enforced by the existing local/hosted manifest validators for both web and Android source policies. It catches silently deleted assignments, missing web default voices, lost collection voices, blocked Android sources, unregistered/disabled `audioVoices.ts` IDs, conflicting cross-registry file metadata, stale or oversized optional Mushaf/waveform `.bin` packs (`>250,000` compressed or `>2,000,000` decoded bytes), broken worship-clip text bindings and previously available Mushaf surahs. Intentional source-driven withdrawals require an explicit documented baseline review; new accepted coverage should extend it. Tooling tests exercise shared reuse, incomplete segments, missing attribution, stale content identities, historical suspension/restoration and real-catalogue reporting including Friday.

Hosted probes now require HTTP 206 for `Range: bytes=0-0`, exact `Content-Range` total size, a one-byte response length, the expected MIME and CORS across `https://amahdy59.github.io`, `https://wa-zaker.com` and `https://localhost` (checking secondary app origins on a representative recording without multiplying full-catalogue requests). They retain all-recording coverage, shared-URL deduplication, concurrency/retry/timeouts and response cancellation. Tests include wrong sizes, ignored/malformed ranges, missing/wrong CORS across origins and conflicting metadata on a shared URL. HTTP/MIME alone is insufficient. Full bytes/decode/listening and physical background/offline acceptance remain separate checks.

At narrow player widths and enlarged text, the seek range occupies a full row below timestamps and recovery controls. Verify both RTL/LTR, long Quran durations, keyboard seeking, queue dismissal/focus recovery and a range width greater than 44px. The existing `audio-track-sync` transport matrix retains these assertions and captures the narrow timeline. Concurrent local browser runs must reserve distinct `E2E_PORT` values; the browser server now keeps a separate `output/browser-build-<port>` snapshot so one build cannot delete another active run's chunks.

Run:

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm validate:audio
pnpm test:coverage
pnpm test:e2e
pnpm build
```

Automated tests cover exact/no-fallback lookup, Arabic fingerprints, canonical reuse, required Qur'anic ranges, Core/Complete plan order, immutable plans, segment and ritual-round progression, reducer/stale events, blocked playback, Retry/Skip, paused visibility, and Core Reader identity.

Hosted manifest validation probes all approved recordings with at most four requests in flight. Shared recording URLs are fetched once per run, while every variant still checks its own expected MIME. It retains the three-attempt network retry policy, 20-second request timeout, and HTTP/MIME checks; response bodies are cancelled after headers so servers ignoring Range cannot leave full recordings downloading. Unit tests cover the concurrency bound, complete coverage, failure aggregation, retry recovery/exhaustion, abort cleanup and shared-URL metadata conflicts. This does not replace the separate full-byte English checksum audit.

## Manual checklist

- Use keyboard only: start, expand/minimize, play/pause, previous/next, seek with arrow keys, speed/voice, volume/mute, Retry/Skip/Stop.
- Verify the speaker opens volume on click or keyboard activation, never hover. Its centered popup expands vertically, reports native vertical orientation and percentage, offers explicit mute, and restores focus on Escape. iOS retains hardware volume without a software slider.
- Verify collections with multiple reviewed recordings expose Play All on both overview and Reader, disclose partial coverage, and advance through the frozen queue.
- Verify exactly one playback-progress indicator is visible: one short passive waveform (or truthful fallback line) for the current recording at every compact width, and one native waveform seek control (or truthful fallback line) when expanded. Confirm 44px interaction height, no large circular seek marker and RTL time/fill in Arabic and LTR in English.
- Focus the seek timeline and verify Page Up/Page Down move by 30 seconds, Home/End remain available, and Arrow Left seeks forward and Arrow Right backward in Arabic, with the opposite in English.
- Expand and minimize in both directions and confirm Expand/Minimize and Close remain on their established opposite logical edges.
- Verify visible focus and 44px targets at narrow width, 200%, and 400% zoom.
- At 320px, expand a multi-item queue in Arabic and English. Confirm the player has no horizontal overflow and Previous, Rewind, Forward, and Next remain fully inside its bounds.
- Expand short and long devotional entries with and without an English translation. Confirm the reviewed text and verse markers remain exact, app text resizing scales the reading type, and remaining content is reachable by keyboard and pointer scrolling.
- Tab through the expanded player and confirm the surrounding header/navigation remain reachable, while covered reading controls cannot receive focus. Verify the player fills the canvas below the session header without a scrim or floating frame at phone, tablet, desktop, and short landscape sizes. Escape closes a voice menu first, then minimizes the player and restores focus to Expand. Closing the desktop collection navigator returns focus to its toggle and removes its controls from the tab order.
- Open the reciter dropdown and verify the selected reciter name is accurate, without attribution, credits or a separate info icon.
- Before scrolling, verify compact Close, flexible context, Play and the dedicated Expand chevron remain inside the Reader canvas with the desktop collection navigator open and closed. Expanded alone exposes seeking, volume, speed, continuation and navigation.
- At 320×568 and short landscape, verify Play/Pause is initially fully visible. Check all supported speed choices, selected rate, nested Escape/focus restoration, prescribed-count repeat wording and unchanged text at all three app text-size settings.
- Verify zikr text begins close beneath the reciter metadata without vertically centered blank space. Speed value, Volume and the brief Play all switch follow transport in matching visual and keyboard order; prescribed repeat remains independent. At enlarged text, all content and settings remain scroll-reachable.
- In English, verify translation is primary and Arabic is initially hidden. Use Enter and Space on Show Arabic / Hide Arabic; focus stays on the toggle, its expanded state updates, and playback does not change. Verify Arabic stays primary in Arabic mode and missing translations show an explanation with Arabic fallback. Check the recording-language label independently of displayed text.
- Verify timeline progress fills right-to-left in Arabic and left-to-right in English without horizontal overflow.
- On supported devices, verify lock-screen/notification metadata matches the recording language, Play/Pause/Seek/Previous/Next work, Stop clears the media card, and headset controls do not complete an interrupted item.
- With a screen reader, confirm dynamic Play/Pause names and polite track/error/repetition/queue announcements; current time must not announce every second.
- Test offline with a fully downloaded item and an uncached item.
- Switch category and Core/Complete during playback; the audio title/text identity and queue must not change.
- Complete both Play Once and prescribed-repeat audio, navigate to another prayer or subcategory, and confirm natural completion updates only the frozen source session once. Repeat must wait for its final repetition; pause, stop, skip, and failure must not complete it.
- Confirm the current Reader counter disappears while its audio plan is active, returns after a playback error, and remains stable while navigating entries in the frozen queue. A different collection retains its manual counter.
- Confirm Reader and player keyboard shortcuts do not both react to one Arrow, Space, or Escape press.
- Listen to every production mapping with headphones and compare the complete displayed Arabic.
- Exercise Chromium, Firefox, and WebKit; automated axe checks supplement but do not replace this review.

## Waveform and transport refinement

Generate verified peaks with `node scripts/generate-audio-waveforms.mjs`. The command uses the existing pinned development Chromium decoder and cached generated peaks keyed to approved SHA-256 values. Reject checksum/size mismatches, preserve their report and ordinary-timeline fallback, and never update the approved registry to match unreviewed hosted bytes. Unit coverage must account for every approved variant, validate 96 integer bins and bind rejected recordings to fallback.

Check one progress control, media direction consistently RTL in Arabic and LTR in English, symmetrical transport slots and aligned glyph centres at 320px, desktop and 200% text. Verify manual navigation from individual listening without enabling automatic continuation, and that auto-next does not disable internal segments or prescribed ritual repetitions. Volume is absent from compact mode and on iOS; elsewhere its click-open popover stays vertical, supports pointer/arrow-key adjustment and mute, preserves row positions, and closes before the player on Escape.

- Confirm the collapsed Reader panel reaches the main canvas bottom within 1px at all tiers and 200% text. Safe-area padding belongs inside its surface; no counter-footer gap remains below audio. Check the fuller rounded compact waveform uses actual recording progress without a second line or slider.

Local pnpm check uses metadata-only audio validation; pnpm validate:audio retains full hosted probes and is required separately in Quality CI. Audio-authoring verification still runs the live command. The English voice display label is English Translation; source metadata retains the original narrator identity. Queue position and current repetition progress belong separately in the expanded footer; the header centers the reciter alone.

## Review hardening — 2026-10-04

Superseded for playback on 2026-10-05: the owner supplied and confirmed exact matching single-repetition recordings for both quarantined Arabic phrases, plus اللهم مصرف القلوب. Manifest 8 uses fresh v2 objects, verified full-byte checksums and 96-bin waveforms. Original R2 objects and English variants remain unchanged. Arabic/English plan and browser regressions cover all six affected instances; rejected-variant unit fixtures retain the language-isolation protections described below. See `docs/agent/phases/SCOPED_AUDIO_RESTORATION.md`. Publishing the local manifest awaits the owner's other working session; this repair does not authorize a push.

- Verify unavailable entry voices are disabled and rejected controller calls cannot change playback, visible identity or saved preferences. A requested voice is displayed only after controller acceptance.
- Verify unplayed waveform bars retain at least 3:1 contrast against the reading surface in Light, Midnight and Dark. Played bars and the owner's playhead retain distinct primary color, forced-color support and reduced motion.
- Arabic variants `m-hm-91-abdullah-muhammad-v1` and `m-hm-96-abdullah-muhammad-v1` fail fresh full-byte SHA-256 checks. They are rejected delivery variants, not newly approved content; their expected hashes remain unchanged. All five shared entries keep approved English playback and local reading/counting. Arabic plans/downloads omit those variants, and manifest 7 invalidates the older cache registry.
- Restore Arabic playback only after reviewed replacement bytes are published at immutable versioned paths with new approval, metadata and manifest version. Do not relabel the mismatched bytes by changing their expected hash.
- Physical iOS/Android safe-area, lock-screen, background audio and VoiceOver/TalkBack review remain pending human evidence. Use the manual checklist above and record device, OS/browser, date, tester and result. Browser emulation and axe do not close these requirements.

### Hosted rate-limit recovery — 2026-10-05

Hosted probes also retry HTTP 429 within the existing three-attempt bound. Retry-After seconds or HTTP dates are honored up to 30 seconds per wait, with the existing exponential delay as a minimum. Each response body and request timer is released before waiting. A persistent rate limit still fails validation, and successful responses still require the approved HTTP status and exact MIME. CI exposed this on changing recording URLs during the shared-card release; playback and reviewed manifests are unchanged.

## Audio color consistency — 2026-12-03

The feature browser matrix compares devotional compact/expanded computed Play fill/ink, focus, native timeline and options/switch paints in all six Light/Dark/Midnight × Solid/Glass combinations. Expanded portal and options-body collection context must match the active plan. Glass uses its existing on-media pair; selected Quran paper/ink remains independent. Keep exact highlighted-word contrast, opaque nested pickers, enlarged geometry and Forced Colors checks. Actual screenshots and scoped evidence are in the [color report](../agent/reports/AUDIO_COLOR_CONSISTENCY_2026_12_03_REPORT.md).

## Local interaction and centering follow-up — 2026-12-04

The nested-controls cases in `audio-options-library.spec.ts` use deterministic media and real pointer range clicks/drags, Home/End endpoints, mute/unmute, menu hover/selection and one-layer dismissal/focus recovery. Test software volume in desktop WebKit with explicit navigator emulation; real iOS retains hardware controls. The hierarchy/expanded-layout fixtures now use the existing stable media helper, preventing remote media errors from changing the player presentation during UI assertions. Exact-byte/source playback tests remain separate.

Assert horizontal/vertical centering for fitting ordinary passages, top-first overflow and first/last scroll recovery for longer/enlarged text. Opening options must not move the passage. Preserve canonical Quran geometry and all existing hierarchy, opacity, target, keyboard and accessibility assertions. The owner's latest instruction keeps these changes local; no publication is authorized.
