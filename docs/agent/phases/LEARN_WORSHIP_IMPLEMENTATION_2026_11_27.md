# Prayer and ablution learning — implementation, 2026-11-27

## Owner authority

The owner approves the revised Arabic scripts and says “implement all recommendations and begin”. This authorizes the proposed learning experiences, no-visible-eyes visuals, the documented 3D dependency, audio preparation and R2 hosting. Work is isolated in `codex/learn-worship` at `eb127a7c` because the shared main checkout contains independent release/book/reader work. Do not copy or overwrite that work. Text approval is not a claim of independent scholarly/pose/pronunciation review.

## Controlled implementation plan

1. Preserve the approved v2 script bytes and create a dated owner-approval record. Check HeyGen authentication and discover an actual active Arabic voice. Produce only authorized audio and use immutable, checksummed R2 assets; distinguish hosted review files from approved live recordings.
2. Implement the native Learn entry, stable guide/stage routes, a shared learner-paced lesson screen and device-only normalized continuation. Reuse existing i18n, icons, buttons, overlays, reading state and single audio controller. Explanation and words to say remain independent; practice audio must never complete worship records.
3. Add lazy, on-demand Three.js scenes with faceless clothed figures, camera controls, replay/pause, focused body details and text/still alternatives. The existing renderer cannot supply 3D geometry; Three.js is the one new runtime dependency. Keep the scene runtime out of Home/startup, pause hidden work, and respect both motion preferences. Draft models remain local review material until pose acceptance.
4. Add recognition/order practice with explanatory feedback, child/adult presentation, unrestricted stage review and source detail. Preserve reviewed canonical wording, book routes, offline core and old learning records. No microphone/camera assessment, rewards, punishment or worship certification.
5. Verify content identity, malformed persistence, routing/reload/Back, no worship completion, audio errors, scene lifecycle, keyboard, narrow/enlarged RTL/LTR and reduced motion. Run targeted tests, type/lint/build and relevant quality gates. Capture actual local screenshots and record exact results/limitations.

## Audio prerequisite observed

All three supplied keys authenticate and their accounts report zero paid API credit. The standard TTS request returned HTTP 402 `insufficient_credit`. The owner explicitly approves trying Turbo Free; it returned HTTP 429 with the terminal workspace daily quota message (2,000 requests exhausted). Stop synthesis and do not switch keys to evade the quota. No audio file or R2 object exists. Continue independent implementation with truthful pending-audio state; do not fabricate media, review acceptance or timing.

## Review/publication boundary

The candidate is available in development and isolated review builds using the existing `__LEARNING_REVIEW__` boundary. Source/model/audio review is still required for ordinary production availability. This phase does not merge the active main release or publish unreviewed teaching assets. No commit, push or deployment until the candidate has passed the required gates and its real remaining review/media prerequisites are resolved.
