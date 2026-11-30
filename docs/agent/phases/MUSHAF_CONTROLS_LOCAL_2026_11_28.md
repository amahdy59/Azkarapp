# Consistent Mushaf controls — local 2026-11-28

## Owner authority

The owner approves the actual-app pill and mobile previews and requests a consistent, polished implementation following UX and visual-design practices. This includes the preceding recommended compact desktop chrome. Apply locally only: no commit, push, deployment or release-note rewrite. Preserve all independent pending audio/book work.

## Inspected implementation and plan before editing

Desktop bars currently total 85px each through a 44px control row, two 20px edge insets and a border. Phone bars total 68px each. The two canonical reader owners repeat their mobile button markup, while Focus and reading enlargement have separate control surfaces.

1. Reuse `MushafReadingChrome` for one native, ref-forwarding control presentation: softly filled text capsules, rounded icon buttons, 20px glyphs, visible keyboard focus, stable press feedback and semantic selected/disabled/busy states. Reuse existing icons and translated labels.
2. Compose this presentation in both canonical readers, Focus recovery and inline reading enlargement. Add the approved visible Meanings label and page-picker chevron; preserve handlers, semantic order, current page, overlays, source text and all offline/persistence/audio boundaries.
3. Size ordinary desktop chrome to 56px minimum and phone chrome to 60px through intrinsic rows and smaller owned edge padding. Preserve physical insets exactly once, tablet framing, enlarged-label wrapping and exceptional narrow/large-text recovery. Do not change shared application edge spacing or canonical fifteen-line fitting.
4. Add focused native-control tests and responsive browser regressions for both hosts, RTL/LTR, 320px/200%, phone/tablet/desktop, themes, keyboard/focus recovery, target geometry, hit testing, protected overlays and state feedback. Run affected tests, the complete non-browser gate and Pages build; record any independent aggregate failures without weakening assertions or budgets.
5. Capture actual implementation screenshots and update design/architecture/quality/motion guidance plus a structured phase report. Physical-device and human assistive-technology acceptance remain separate.

## Reused components and boundaries

`MushafReadingChrome`, `MushafPageViewer`, `MushafFocusExit`, `QuranReadingZoom`, existing semantic theme/safe-area tokens, native buttons, existing icon exports, i18n and protected navigation/settings primitives. No new runtime dependency, data field, source interpretation, transport behavior or responsive-shell replacement.

## Local checkpoint

Implemented with 96 focused unit passes and successful coverage of the 66 selected browser/engine cases across documented runs. See the [phase report](../reports/MUSHAF_CONTROLS_LOCAL_2026_11_28_REPORT.md) and [actual screenshot gallery](../evidence/mushaf-controls/README.md). Aggregate test/lint/format/bundle gates remain unresolved and publication is held.

## Owner consistency correction

The owner finds the remaining capsule/icon/rail corner mismatch inconsistent and requests all controls surrounding Mushaf text share one radius and look. Use a single 14px radius for labelled controls, icon faces, rail actions, tablet turns, printed-page furniture and enlarged-reading controls. Share the soft surface/border recipe, retaining semantic primary/checked contrast, target sizes, layout and recovery. The enlarged-reading header reuses the native shared button. Verify actual four-corner computed values across responsive/engine cases; no commit or push.
