# Mushaf frame consistency — local 9 December 2026

## Owner request and scope

Keep page navigation arrows and control anatomy stable across ordinary and Tafsir/translation views. Give every desktop page the same restrained frame, match the facing study pane, remove the redundant central rule and reduce the visible Tafsir ayah circle. Preserve the existing 44px target, original Mushaf text, source attribution, optional resource loading and mobile protected sheet. This visual direction supersedes the earlier unframed desktop study canvas.

## Inspected implementation and plan before editing

1. Use the shared MushafPageTurns and MushafChromeButton; remove the content-dependent arrow offset in MushafPageViewer.
2. Apply one theme-owned border, fill and radius to desktop page/study canvases, with matching inline padding and no center rule.
3. Keep the Tafsir ayah button at least 44px and draw a smaller circle inside it.
4. Add a rendered regression comparing arrow positions and pane geometry before and after study opens. Run focused unit, browser, type, lint, format and repository checks; inspect actual screenshot evidence.

## Boundaries

Do not pre-render additional pages or prefetch Tafsir to create visual consistency. Do not change Arabic words, page fitting, offline storage, resource selection, theme ownership or mobile sheet behavior. Preserve concurrent checkout work and the existing local publication hold.

## Owner typography and selection follow-up — 9 December 2026

Reduce the default Tafsir study prose slightly, from 1.3125rem to 1.25rem (21px to 20px at ordinary text size). Retain Small/Large choices and line-height. Match selected Tafsir and English translation with the same 3px logical leading rule, 8px radius, transparent background and accent verse reference; keep prose in its ordinary readable ink. Reserve the rule width on unselected entries to prevent selection movement and preserve a visible forced-colors rule. Verify rendered parity across resource switching, desktop/phone and enlarged text without changing source text or state ownership.
