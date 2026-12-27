# Zoom follow-up integration request

This change is separately owner-commissioned after 4B: apply the reviewed zoom improvements, preserve behavior, supply bilingual screenshots/tests, no push/deployment. Phase 5D remains held. It builds on D's prior commits e7b7f94f and d52a404f (coordinator equivalents 7057f518 and 40b5f16c). Do not cherry-pick the prior feature twice.

## Exact source-owner mapping

Coordinator owns `scripts/run-affected-browser-tests.mjs`. Add the new path alongside the prior 4B stylesheet mapping:

```js
[/^src\/app\/components\/reader-quiet-zoom\.css$/, ["quran", "reader"]],
```

Its mapping test should assert both Quran and Reader feature selection, without unknown/shared classification. Keep complete CI, shared smoke and browser inventories intact. New cases extend the existing zoom suite; no new spec, dictionary, state or route wiring is needed.

## Shared documentation wording

> The owner-approved isolated zoom follow-up scopes presentation through the two reader hosts. Phone zoom retains original-page arrows and 44px targets in 48px text gutters, reclaiming 16px of reading width. Surah/page context and a visible existing Page view action lead the wrapping phone header; secondary Juz context remains available to assistive technology. UI metadata line spacing is compact without shrinking Quran reading type. Zoom chrome reuses reading-theme ink and restrained neutral state/interaction feedback, preserving high contrast, forced colors and keyboard focus. All source words, native scrolling, zoom limits/reset, original-page direction, audio, progress and storage stay in their established owners.

Link ZOOM_BRIEF, ZOOM_REPORT and zoom-evidence/README centrally as appropriate. Header measurements are evidence for sampled widths, not a new hard height requirement. No fixed-height clipping or ellipsis is introduced. The prior fixed desktop/study chrome and explicit Hide/Show contracts remain unchanged.

## Assembly

Two screen imports plus a new local stylesheet; no shared component edit. Review overlap with the integrated 4B host classes and retain both imports. Read the final report for exact source SHA, results, known local format/WebKit limits and remaining integration gates. Full assembled-candidate check, Pages build and CI remain required. No push/deployment or content interpretation occurred in D.
