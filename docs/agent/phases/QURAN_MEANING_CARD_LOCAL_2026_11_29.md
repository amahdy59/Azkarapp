# Quran meaning card — local 2026-11-29

## Owner approval

The owner accepts the image proposal in this chat and requests implementation with particular attention to alignment, UX and visual design. Scope is the anchored meaning card only. Keep the work local, uncommitted and unpublished; preserve concurrent book/audio/native changes.

## Inspected implementation and plan before editing

QuranWordPopover already owns a single portalled, non-modal named dialog, viewport/safe-area collision recovery, theme inheritance and explicit/outside/Escape dismissal. wordPopover.css owns its presentation. Existing unit and browser coverage proves content, focus return, opacity, target geometry and reading preservation.

1. Reuse this component and its reviewed word/explanation bytes. Give the opaque card a fine neutral border, 14px root-relative radius, restrained shadow and consistent internal insets.
2. Keep the Arabic word/reference group on the right and the 44px close target on the left in both interface languages. Align the explanation with the word. The latest owner decision makes all card text follow the existing Reading font setting via --font-zikr, with unchanged choices and defaults. Preserve hierarchy through size and color. Allow long labels to wrap.
3. Preserve All meanings where offered, theme protection, anchored placement, dismissal, focus recovery and all reading geometry. Verify narrow/enlarged/long content, RTL/LTR, phone/tablet/desktop and material/accessibility fallbacks; capture actual app screenshots.
4. Update meaningful regression coverage and the design/quality guidance, run affected tests and intact non-browser gates/Pages build. Record exact outcomes and concurrent-work limitations in the phase report. Do not alter release notes for this unshipped change.

Generated lettering is a presentation reference only. No source content, new fonts/dependencies, persistence, offline resources or playback ownership changes are authorized.

## Owner follow-up — 2026-11-30

Latest visual correction: render the selected word bold (700), retain the definition at regular weight (400), and reduce their vertical gap from 0.5rem to 0.25rem. Both keep the same selected Reading family. Existing IBM Plex/Noto bold resources are reused; the existing Amiri family may use browser-synthesized bold because its bundled face is regular only. No extra font resource or canonical Mushaf weight change.

The owner chooses one common family throughout the card, then directs that it follow the existing font choice in Settings. Consume --font-zikr for the word, explanation, verse reference and optional All meanings. Preserve the current Clear default and existing Humanist/Clear/Naskh choices. The existing picker is labelled Reading font with a paired Arabic/English scope hint for azkar and Quran word meanings; no additional setting or storage field. Verify all three real picker choices, consistent computed families in the body portal and reload persistence. The owner explicitly reiterates: do not push changes yet. No commit, push or publication.
