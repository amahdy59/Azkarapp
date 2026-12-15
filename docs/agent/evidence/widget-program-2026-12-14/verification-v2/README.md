# Final widget verification

The current implementation remains on `codex/android-widget-refinement-20261214`. Nothing is merged or deployed.

- `repository-check.log`: full non-browser gate passed in 668.2s, including enforced coverage and budgets.
- `native-full-34.log`: whole native inventory before the last progress/control correction, 34 passed.
- `native-target-size-failures.log`: the two real target-size failures introduced by adding progress, preserved for audit.
- `native-corrected-14.log`: all eight ecosystem tests and six original geometry/family tests passed after correction.
- `native-final-captures-3.log`: three final alignment/variant/compact tests passed; 36 paired Minimal/With artwork surfaces refreshed.
- `native-unit-27-build.log`: complete 27-test native unit suite and build passed.
- `native-final-build-lint.log` and `native-final-lint.xml`: final build/lint passed, zero errors / 144 warnings. No warning suppression or assertion weakening.
- `svg-source-fidelity-4.log`: source-content, semantic design generation and SVG/vector hash regressions passed.
- `native-gallery-memory-test.log`: gallery test passed during the memory observation.
- `native-gallery-memory-snapshot.log`: early emulator gallery initialization, 52,116 KiB PSS / 159,056 KiB RSS; 79 Views, one Activity, zero WebViews. This is not peak, steady-state, per-widget or physical-launcher acceptance.
- `final-manifest.json`: preview APK and all 90 gallery-linked native captures have SHA-256 provenance.

Earlier browser/focused/native results and the intermittent unrelated audio-cleanup failure are retained as historical evidence. They are not substituted for the final native checks. No audio implementation/test assertions were changed. The complete native unit suite subsequently passed.

The screenshots use a labelled 30 November Cairo fixture and real native views. The native gallery uses the system clock and correctly shows expired prayer projections from that fixture. The preview package is isolated from the production app. Physical launcher, TalkBack, battery and peak/steady-state memory acceptance remain separate.

Open [the comparison gallery](../ecosystem-gallery.html) for the rejected earlier composition, both revised designs, other families, native configuration and compact/enlarged recovery. Original supplied SVGs and import hashes are in `../references/artwork-svg`; runtime assets are Android gradient VectorDrawables, not PNG illustration exports.
