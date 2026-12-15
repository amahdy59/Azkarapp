# Android widget implementation evidence — 14 December 2026

[Open the actual native gallery](gallery.html).

The gallery contains 48 normal-size native surfaces, 13 enlarged/state captures and three unchanged original-overview baselines. Captures use AppWidgetHostView/RemoteViews in the separately identified Widgets preview APK on the AzkarWidgetsEvidence emulator. Cairo times come from the real calculation pipeline at the labelled 30 November fixture instant; these are not current personal prayer times or generated mockups.

The original overview images were captured from the same preview binary, using the unchanged original provider. They demonstrate preservation rather than pretending to be a pre-change binary capture.

## Inputs and scope

- [Six owner boards and original names/checksums](references/manifest.json).
- [Original artwork archive, provenance and SHA-256](references/ARTWORK_SOURCE.md).
- [Requirement ledger, source gate and remaining W2–W4 work](REQUIREMENTS.md).
- [Phase report](../../reports/ANDROID_WIDGET_REFINEMENT_W1_2026_12_14_REPORT.md).

Normal-size cases: 128×80, 160×100, 160×180, 340×100, 340×240, 300×280, 340×280 and 340×340 dp, in Arabic/English and Light/Dark/Midnight. Enlarged cases: 128×80, 160×100, 340×240 and 340×340 dp at 200% text, in both languages. Extra captures cover expiry, tomorrow's Fajr in both summary/expanded layouts, optional artwork with hidden location/24-hour Latin times, and following app time format under a different device preference.

## Verification

The final six new native integration tests pass, including exact equal-column/row assertions and native text bounds. The existing 21 native widget tests passed in a separate combined run whose only failure was the new minimum-size case subsequently repaired and verified in the final sweep. No assertion was weakened or skipped.

One unrelated, unchanged PersistentAudioFilesTest failed once (expected an empty directory, observed one file), then passed in focused reproduction and in the final complete 27-test native unit run. Its cause is not established. The original failure is preserved; it must not be described as a confirmed widget regression or a repaired audio defect.

Tracked logs are under verification. They include the earlier failed minimum-size run and audio failure, not just successful results. Physical launchers/TalkBack, power/memory profiling, the complete hosted browser matrix and release acceptance remain separate.
