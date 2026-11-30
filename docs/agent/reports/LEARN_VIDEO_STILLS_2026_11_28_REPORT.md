# Phase Report — Real-video prayer image selection

## Objective

Replace unreliable freeform image generation with a real-source frame workflow and exact external-production descriptions. The source-selection deliverable is complete; a final accepted lesson image set and application integration are not complete.

## Scope completed

Located the practical four-rak'ah demonstration through Osman Al-Khamees's official channel. Inspected source storyboards, obtained the available 1920×1080 VP9 video-only stream, decoded 54 timestamped original PNGs, inspected two contact sheets and individual candidates, and prepared a four-frame sample sheet with source identity/hash metadata. Prepared nine shot descriptions plus optional detail views, references and acceptance criteria. Stopped image generation at the owner's instruction. No new generated frame was applied.

## Files changed

- `docs/learning/worship-artwork/VIDEO_FRAME_BRIEF.md`: recommended workflow, exact shots, source moments, technical limits and acceptance checks.
- `docs/agent/DECISION_LOG.md`, `docs/agent/INDEX.md`: latest direction and image hold.
- `docs/agent/phases/LEARN_MOSQUE_POSE_LOCAL_2026_11_27.md`: earlier local plan with explicit superseding steering.
- This report.

Local source media, candidate PNGs, two exploratory contact sheets, `source-samples.png` and `source-selection.json` are in `C:/Users/AhmedMahdy/.codex/visualizations/2026/11/27/01a21d0d-c981-78d1-96e9-85482ca09526/output/video-stills/`. They are not app assets or part of a deployment.

## Components added or modified

None in this handoff. Existing local guide implementation and catalogue remain unchanged.

## User-visible changes

Four real-source still samples and a copy-ready shot brief are available for review. No new image appears in the app, and no commit, push, upload or deployment occurred.

## Accessibility work

The brief preserves no-visible-eyes framing, complete visible teaching anatomy, truthful future bilingual descriptions and text equivalence. It avoids cropping away instruction to force a fixed aspect ratio. No new runtime accessibility claim or assistive-technology acceptance.

## Tests added or updated

No application tests added: this checkpoint changes documentation and creates local source-review artifacts only. Verified all 54 extracted PNGs decode at 1920×1080 and recorded exact source/sample SHA-256 identities. No screenshot or hash test is presented as religious pose validation.

## Commands run

| Command                                               | Result                                                                                                                                               |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Playwright CLI source page and video seeking          | Official page/metadata opened; playback returned an error, so failed captures were not used as pose evidence.                                        |
| `yt-dlp --list-formats` for the exact public video    | Available source includes 1920×1080, 24fps VP9, format 248. Initial call warned about missing default JS runtime; download explicitly selected Node. |
| `yt-dlp --js-runtimes node --format 248`              | Download completed. Video-only source SHA-256 `16bcaefd61678c8ea2823eb02f2f7dcd79685d7447a02f0f387e483677138125`.                                    |
| FFmpeg original-frame extraction                      | 54 PNG candidates decoded successfully. No synthesis, face restoration, mirroring or body reconstruction.                                            |
| Image decode/dimension and selected hash verification | PASS: all 54 PNGs are 1920×1080; source and four selected image hashes recorded.                                                                     |
| Targeted documentation Prettier check                 | PASS.                                                                                                                                                |
| `git diff --check`                                    | PASS.                                                                                                                                                |

## Visual/manual evidence

`source-samples.png` shows 01:52 bowing overview, 02:28 prostration overview, 05:05 side prostration detail and 02:45 sitting right-foot detail. The last is explicitly sitting, not proof of heel contact in prostration. Contact sheets expose camera transitions and framing limitations rather than disguising them. Original source softness remains visible.

## Documentation updated

Source-production brief, decision/index, phase steering and this report. Approved narration, devotional/Quran wording, progress, persistence, audio ownership and production availability remain unchanged.

## Decisions recorded

Use real frames or an exact-reference real photo session/checked illustration for missing angles. Do not generate new human anatomy or treat older rejected previews as accepted. Keep the candidate local. Distinguish the selected heels-together presentation from squeezing all knees/legs together and preserve juristic variation/source attribution.

## Known limitations or remaining risks

- The source is available in a 1080p container but its original photographic detail is soft. Enlargement cannot prove missing detail.
- Some frames show eyes, obscure contacts, crop feet or contain dissolves; this is not a complete accepted image set.
- No independent scholarly review, redistribution permission or scholar endorsement is claimed. Actual footage was obtained for local selection, not published.
- No final prayer image replacement is integrated; existing local generated catalogue remains historical review material until suitable assets are supplied/accepted.

## Out-of-scope findings

Independent main checkout and its concurrent Android/book/Quran work were not changed. Previously exhausted HeyGen generation and R2 activation remain untouched.

## Recommended next step

Review the source samples and use the brief to supply exact image links or obtain a higher-quality source/real photo sequence for missing angles. Inspect every final file, resolve source reuse, then integrate immutable derivatives locally and run the affected application tests. Publication remains a separate held step.
