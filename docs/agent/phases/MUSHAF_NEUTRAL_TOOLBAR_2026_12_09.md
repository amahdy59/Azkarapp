# Neutral Mushaf tools — 9 December 2026

## Owner request and inspected plan

Remove highlighted toolbar buttons, shorten the Tafsir/translation caption to one word, and make collapse/expand noticeably smaller and about 32px away from reading actions, following familiar docked-panel utility behavior.

Reuse MushafToolRail, MushafChromeButton and MushafPageViewer's existing visit-local dock/float/collapse state. Use neutral reading-theme surfaces for playback and selected actions, retain semantic state and small non-colour selection dots, and preserve focus/hover/press feedback. Show تفسير / Tafsir while retaining both resources in accessible names and tooltips. Use 28px utility faces with 16px icons inside unchanged 44px native targets, and separate the utility group from reading actions by 32px. Keep the same docking callbacks, explicit return, source geometry and responsive compact default.

Verify bilingual alignment, neutral selected/default surfaces, target dimensions, dock/float/collapse, responsive fit and 200% interface text in existing browser regressions. Run focused components and the intact quality gate; capture actual screenshots and report exact results. Preserve independent pending changes, source content and audio/state/offline owners. This request supersedes earlier gold Play and selected-fill requirements only. It does not authorize including unrelated local work in a release.

Short-window recovery: at viewport heights of 600px or less, utility-to-reading separation reduces to 16px so expanded controls remain hittable without internal scrolling. Ordinary desktop/tablet windows retain 32px. Enlarged interface text centres every icon after hiding labels. The Dock/Float accessible name states the next action.
