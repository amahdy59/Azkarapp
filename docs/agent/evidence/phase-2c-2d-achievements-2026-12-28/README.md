# Achievement collection evidence — 28 December 2026

These captures come from the Vite production build in the isolated achievement worktree. The fixture includes recorded reading pages, two morning completions, and a Juz gap so the collection and detail states show real derived values.

- [English collection](achievements-en-collection.png)
- [English reading detail](achievements-en-reading-detail.png)
- [English Juz detail](achievements-en-juz-detail.png)
- [Arabic collection](achievements-ar-collection.png)
- [Arabic reading detail](achievements-ar-reading-detail.png)
- [Arabic Juz detail](achievements-ar-juz-detail.png)

## Preferences and routed detail acceptance

The browser cases in `e2e/progress-vnext.spec.ts` verify that disabling recognition survives reload and that reading/Juz detail URLs retain the selected week, reopen after reload, and close on browser Back. Captures use 900 × 1200 CSS pixels, Midnight solid, Arabic RTL and English LTR. These are built-app screenshots with fixture reading history.

- [Arabic preference after reload](preferences-ar.png)
- [English preference after reload](preferences-en.png)
- [Arabic reading route](detail-reading-route-ar.png)
- [English reading route](detail-reading-route-en.png)
- [Arabic Juz route](detail-juz-route-ar.png)
- [English Juz route](detail-juz-route-en.png)
