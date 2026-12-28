# Phase 4B coordinator integration requests

## Exact affected-suite mapping request

Coordinator owns `scripts/run-affected-browser-tests.mjs` and its tooling tests. Add this entry to `SOURCE_OWNERS` before generic component fallbacks:

```js
[/^src\/app\/components\/reader-quiet-mobile-controls\.css$/, ["quran", "reader"]],
```

Add a test asserting `affectedBrowserSelection(["src/app/components/reader-quiet-mobile-controls.css"])` selects both `quran` and `reader` with no unknown/shared classification. Preserve all existing feature patterns, shared smoke and complete inventory behavior. The existing `mushaf-touch-states.spec.ts` is already selected by the Quran feature. No new spec file, route, dictionary entry, package or build configuration is required.

Observed `test:e2e:affected --base HEAD --list` selects Quran/Reader from the two screen edits, with shared-input smoke for the new CSS until this mapping is integrated. The default comparison against origin/main additionally includes preexisting Home/Learn/Progress changes from the inherited baseline; those are not new D work. Keep the phase comparison based on its recorded starting SHA.

## Shared documentation wording

Add centrally to Design System / Architecture / Quality as appropriate:

> Phase 4B phone Mushaf bars use consistent 20px ordinary glyphs in their original layout slots, with reading-theme ink, transparent resting faces and restrained neutral selected/hover/pressed feedback. Both canonical and embedded reader hosts opt into a local stylesheet through the existing phone-control boundary. Native targets, source/bar geometry, state dots, explicit Hide/Show, focus, protected overlays and all reader state/audio/content ownership remain unchanged. High contrast and forced colors retain their established paint. Wider rail geometry is unaffected.

Reference `PHASE_4B_BRIEF.md`, `4B_REPORT.md` and the actual evidence gallery. Do not overwrite the subsequent neutral-toolbar or explicit Hide/Show contracts. No religious-content acceptance, new storage, completion event or Phase 5D behavior is introduced.

## Assembly boundary

This feature edits two screen hosts, one new D-owned stylesheet and the existing D-owned touch-state browser suite. No shared primitive or integration API change is required. Cherry-pick the scoped code commit first, then the phase documentation/evidence commit. Inspect overlap, apply the mapping centrally, run affected integration suites and keep full exact-commit CI/required release gates for the assembled candidate. No push or deployment was performed in D.
