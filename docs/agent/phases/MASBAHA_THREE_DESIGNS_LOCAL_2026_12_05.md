# Three selectable Masbaha designs — local 5 December 2026

## Authority and scope

The owner accepts the three illustrated Midnight, Emerald and Ivory designs and explicitly requests implementation with user selection. This supersedes the earlier optional-theme approval gate for these three Masbaha styles only. Preserve the local publication hold; no commit, push or deployment.

## Inspection and plan

1. Preserve the existing screen/controller, finite targets, reviewed text, canvas counting, Undo, native handoff and Focus session. Baseline: six focused unit files / 106 tests pass.
2. Add a normalized device-only `settings.masbahaAppearance` preference, default Midnight, preserving local preference during account merges and excluding it from remote snapshots. Appearance does not belong to counting state.
3. Add three labelled preview radios to the existing draft settings sheet. Save applies appearance with existing settings; Cancel/dismiss leaves every draft unapplied. Add a separate target shortcut outside the counting button.
4. Use a shared single progress ring and local SVG kit artwork: restrained rosette/scenery for Midnight/Emerald, arch and decorative cream beads/tassel for Ivory. Decorative beads do not encode count. Keep sacred text/numerals live and accessible; no permanent counting hints. Scope palettes to Masbaha and its portalled sheets. High contrast, forced colours and reduced transparency retain plain functional surfaces.
5. Verify normalization/merge/remote omission, selection/cancellation, restoration, exact count/Undo/completion, focus, overlay hit-testing/opacity, RTL/LTR, enlarged text and responsive screenshots. Run focused tests, complete non-browser gates and affected browser specs. Record independent failures without weakening checks.

## Acceptance

The selected style persists offline and across navigation/reload, while counts, targets, laps and other page themes stay unchanged. Existing shared header targets remain 44px; actions retain at least 48px. Short/enlarged layouts scroll without clipping; decorations may hide to recover space. No new runtime dependency, backend/schema migration, religious content change or publication is included. Actual-app screenshots and a phase report are required. Physical-device and assistive-technology acceptance remain separate.
