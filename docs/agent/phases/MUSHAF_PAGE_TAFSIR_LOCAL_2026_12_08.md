# Page-wide Mushaf tafsir — local 8 December 2026

## Owner request and scope

The owner expects the main Tafsir button to show commentary for the entire current page first, rather than only the selected ayah. This supersedes single-ayah-only content in the facing study panel. Ayah details retain their existing single-ayah presentation. Preserve verified source strings, footnotes, attribution, optional downloads, page geometry, reading/audio/state ownership and the existing local publication hold.

## Inspected implementation and plan before editing

1. Extend the existing useTafsir hook with an optional ordered page-key scope. Read through the existing verified offline resource owner, sequentially to reuse its chapter cache; cancel stale page work and retain per-ayah recovery.
2. Reuse AyahTafsir for ordered page commentary, selectable canonical references and one shared source/download area. Selection highlights/reveals an entry without removing the others. Keep the contextual single-ayah path intact.
3. Pass the current page keys through the shared MushafStudyPanel used by both hosts. Open at the start of the page; reset only on page/mode changes and keep manual scroll ownership.
4. Add focused unit and browser regressions for complete page order, selection, page changes, multi-surah pages, loading/error/cancellation and retained single-ayah/offline behavior. Capture actual responsive evidence and run scoped checks plus the intact repository gate. Record existing checkout limitations; no commit, push or deployment.
