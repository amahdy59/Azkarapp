# Phase Report — isolated Tajweed rendering comparison, 2026-12-04

## Objective

Completed the owner-authorized Phase 3 proof of concept: a runnable local comparison of current v2 control, matching V4 glyph/font/layout alternatives and canonical Unicode reflow, with exact primary-source audit and actual three-engine evidence. This is a completed research checkpoint, not approval to activate Phase 4 or deploy a new reading edition.

## Scope completed

The isolated server at `http://127.0.0.1:4317` compares **11 pages / 1,182 exact semantic words and ayah markers**, including **70 multi-glyph words**. Pages are 1, 2, 3, 42, 106, 120, 121, 293, 477, 603 and 604. Canonical text/marker identities match the existing app exactly; no normalization, substitution or regenerated scripture is used. All **55 unmodified page fonts** contain every sampled glyph code in their cmap.

The v2 control uses existing exact app data/fonts in the same fifteen-slot experiment renderer. V4 combines exact `mushaf=19` API identities/glyphs with independently compared QUL preview glyphs and that preview's line layout. It retains source differences and never swaps v4 into the production component. The experiment deliberately omits production page furniture, spreads, zoom, gestures, fitter, audio and progress ownership; its renderer is not claimed to reproduce their complete behavior.

Four alternatives are selectable: QUL V4 COLR, Quran Foundation's COLR endpoint, Quran Foundation's OT-SVG files and canonical Unicode reflow. Native word selection outlines matching words; copied text is exact canonical Unicode, never a glyph code. Source colours are not presented as authoritative word-rule explanations. The separate Phase 2 study remains unchanged.

Optional saves atomically write only the lab's IndexedDB `resources` store. Pinned manifest/resource SHA-256 and length are checked before decode/font loading, after save and on fresh saved reads. Corrupt/missing fonts recover to complete canonical Unicode; corrupt metadata is withheld. Denial/quota preserves visit rendering without claiming a save. Removal clears only lab resources. A superseded Cache Storage candidate failed WebKit reload; the final IndexedDB alternative passes unchanged fresh resource-disconnected reload assertions in all three engines. There is no service worker or application storage migration.

## Primary-source findings

1. QUL's V4 font, glyph and layout listings currently mark resource-specific licences **not yet confirmed**. The layout/documentation retains a proofreading/disabled warning despite stable catalogue labels. That discrepancy remains unresolved; downloads/preview availability and owner acceptance of Phase 2 do not grant a V4 redistribution licence. [Font listing](https://qul.tarteel.ai/resources/font/qpc-v4-tajweed-font), [glyph listing](https://qul.tarteel.ai/resources/quran-script/v4-glyphs-with-tajweed-word-by-word), [layout listing](https://qul.tarteel.ai/resources/mushaf-layout/kfgqpc-v4-layout-1441h-print).
2. The Quran Foundation guide specifies layout 19 and `code_v2` for V4. The actual sampled glyph sequences equal the app's v2 sequences after removing **glyph separators only**; this is an observed sample result, not a general edition-compatibility promise. QUL public previews independently confirm all sampled ordered glyph identities. [Official rendering guide](https://api-docs.quran.com/docs/tutorials/fonts/font-rendering/).
3. Page-based API responses omit **5:77 on p120** and **5:83 on p121**, although their word metadata belongs there. The preparation command obtains those complete verses by exact key and verifies the resulting page against QUL. It does not infer completeness from pagination metadata or append a local glyph blindly.
4. Three preview/API line differences remain explicit: `18:1:12` on p293 (QUL 12 / API 13), `41:5:8` on p477 (5 / 6), and `41:5:18` (6 / 7). The QUL candidate preserves QUL's lines; the app's current v2 lines and source records are untouched. Production choice needs a source-bound edition decision.
5. The sampled font tables from both COLR endpoints are **COLR version 0**, including files served from the path named `colrv1`. Their actual colours work in the three tested engines. OT-SVG colours work in tested Firefox; Chromium/WebKit receive an explicit canonical Unicode recovery. Capability is checked by actual coloured glyph paint, not user-agent inference or the successful `FontFace.load()` call alone. This does not certify older Android/iOS support.
6. Source palettes include low-contrast used layers on the actual prototype grounds. For example p1 light palette index 1 is 2.423:1; index 12 is 1.247:1. Some layers are decoration/markers rather than reading ink, so these observations require source-aware visual classification before a WCAG conclusion. Unmodified source palettes cannot be declared universally accessible. The prototype provides a complete semantic/reflow path; a future reviewed palette override must preserve rule distinction and source meaning.

Raw primary HTML/API/font bytes remain in ignored research output, with URLs, SHA-256, byte counts and canonical identity in [durable source evidence](../evidence/tajweed-rendering-3-2026-12-04/source-audit.json). Font metadata preserves the King Fahd Complex rights notices. No source font or corpus was uploaded or copied to tracked/public/install assets.

## Options and recommendation

| Option                               | Observed result                                                                                             | Phase 4 implication                                                                                                         |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Existing v2 plus accepted word study | Existing reading contract retained; no complete page colours inferred                                       | Remains the ordinary reading path                                                                                           |
| QUL V4 COLR                          | Colour renders on 11 samples in all three engines; 742,972 font bytes for those 11 pages                    | Preferred engineering candidate after resource-specific rights, corrected/accepted layout and palette review                |
| QF COLR endpoint                     | Same observed capability; sampled COLR v0 tables, 743,004 font bytes                                        | Pin exact bytes/source identity; do not rely on endpoint label as a format guarantee                                        |
| QF OT-SVG                            | Firefox colours; other engines explicitly recover to Unicode; light/dark sample fonts total 5,725,440 bytes | Extra per-theme storage/transfer; retain only if actual target devices require it                                           |
| Unicode reflow                       | Complete selectable canonical text; forced-colour and unsupported-colour recovery                           | Useful accessible alternative; does not reproduce fixed printed word geometry or supply complete Tajweed colour annotations |

Recommend **keeping the accepted v2 + word-study experience active** while preparing the rights/edition/contrast prerequisites for V4. Do not enable a full-page toggle from this research result. Phase 4 should use one immutable font/glyph/layout manifest, complete 604-page word/cmap/layout validation, source-approved palettes, bounded font leases, the existing production magnification/gesture/audio/share boundaries and optional atomic offline delivery. Reuse the app's reviewed resource ownership rather than importing this lab's storage code as production architecture.

## Files changed

- `scripts/tajweed-rendering/prepare.mjs`: explicit-layout acquisition, exact semantic/marker identity, independent public-preview comparison, retained source differences and immutable hashes.
- `audit-fonts.py`: read-only cmap, embedded notices, format/palette and layer-contrast observations, using tools installed only into ignored output.
- `server.mjs`, `index.html`, `lab.mjs`, `lab.css`, `model.mjs`, `storage.mjs`: loopback-only experiment, Arabic/English local copy, native controls, separate rendering/capability/semantic paths, explicit atomic downloads and bounded hash-checked acquisition.
- `prepare.test.mjs`, `browser.spec.mjs`, `playwright.config.mjs`: meaningful identity/corruption/production-isolation tests and separate actual-engine coverage. Existing application test inventory/configuration is untouched.
- Experiment README, accepted Phase 3 brief, this report, source/engine/performance evidence and screenshot gallery. Only this chat's new active-phase pointer/decision is added to shared documentation; independent dirty work is preserved.

## Components added or modified

No application component is added or modified. The separate native-HTML experiment has fifteen-slot facsimiles, native selects/disclosures/buttons, a canonical transcript and localized status/errors. It reuses the app's exact existing data as its semantic/control reference without importing or mutating its state or production renderer.

## User-visible changes

The application behavior is unchanged. A separate local research page lets the owner compare fonts/layouts/themes, inspect/copy exact words, switch to Unicode reflow and test explicit saved resources. No new setting, route, account field, default preference, download category or full-page colour mode is shipped.

## Accessibility work

Native keyboard controls, 44px ordinary targets, visible focus, logical direction, wrapping labels and local status/alerts. Private glyphs are hidden from accessibility; complete canonical text is available through word selection and a selectable transcript. Forced colours uses Unicode. Narrow 320px/200% controls reflow after correcting intrinsic select overflow. The printed page retains fifteen lines: UI text enlargement does not enlarge each facsimile glyph. Reflow/production zoom/device gestures and human assistive-technology acceptance remain separate. Axe passes do not close source palette contrast or certify complete accessibility.

## Tests added or updated

Eleven tooling cases reject semantic changes, duplicate/missing identities, invalid glyph/line/marker state, absent editions and production imports; preserve exact combining-mark text and semantic copying; check preview mapping, multi-glyph focus and resource selection.

Twenty-seven actual browser cases, with no retries, pass in Chromium/Firefox/WebKit. They cover 33 sampled page renders, 36 alternative/theme comparisons, 24 viewport/direction combinations, native selector focus and canonical copy, axe, stable paper bounds, complete source-word counts, explicit-only save, fresh resource-disconnected reload, unrelated-cache-preserving removal, font/data corruption, missing fonts, storage denial/quota and corrupt saved resources. Test fixtures assert faults occurred. No existing assertion, timeout, bundle ceiling or coverage threshold is weakened.

## Commands run

| Command/check                                                                                                   | Exact result                                                                                                                                                                                                                                                                              |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/tajweed-rendering/prepare.mjs`                                                                    | Exit 0; 11 independently compared sample pages, 1,182 exact semantic words/markers; two exact-key supplements, three recorded line differences. Rerun reuses exact acquired research inputs. `output/tajweed-rendering-3/prepare-final.log`.                                              |
| Local `fonttools` / `brotli` research-tool install                                                              | Exit 0, installed only under ignored output; no package/lock/runtime dependency changed.                                                                                                                                                                                                  |
| `python scripts/tajweed-rendering/audit-fonts.py`                                                               | Exit 0; **55 fonts / zero missing sampled cmap codes**. Exact hashes/notices/contrast observations retained.                                                                                                                                                                              |
| `pnpm test:run --project=tooling scripts/tajweed-rendering/prepare.test.mjs` (equivalent installed Vitest CLI)  | **11 passed / 1 file**, exit 0. `output/tajweed-rendering-3/unit-final.log`.                                                                                                                                                                                                              |
| `pnpm exec playwright test --config scripts/tajweed-rendering/playwright.config.mjs` (equivalent installed CLI) | **27 passed**, zero failed/skipped/flaky, **83.543 seconds**, exit 0. `output/tajweed-rendering-3/browser-idb.log`, durable browser JSON.                                                                                                                                                 |
| `pnpm exec eslint scripts/tajweed-rendering` (installed CLI)                                                    | Exit 0, no warnings. `output/tajweed-rendering-3/lint-final.log`.                                                                                                                                                                                                                         |
| Scoped Prettier and ESM syntax                                                                                  | **Pass**, scoped Prettier including active index/decision and every new source/evidence document; **8 ESM files** pass `node --check`. `output/tajweed-rendering-3/format-check-final.log`.                                                                                               |
| Local three-engine cold/saved-resource probe                                                                    | Exit 0; page 1 cold **108/624/371 ms**, saved reload **80/399/311 ms** (Chromium/Firefox/WebKit). **86,475 resource transfer bytes** cold; **zero resource-origin requests**, saved-read verification after reload. Unthrottled loopback measurements, not device/CDN/network benchmarks. |

The installed CLIs are used directly to preserve exact command arguments in this Windows environment; they are the existing repository tools. Standalone ESM/native HTML needs no Vite build. This phase changes no production dependency graph, public asset, TypeScript file or app behavior; complete application `pnpm check`, Pages builds and release receipts are not rerun/claimed for this isolated experiment. Existing integrated-release blockers remain owned by the release phase. No commit, push, release-note rewrite, resource upload or application deployment is performed.

## Diagnosed failures and recovery

The initial test harness omitted its paint metric and used the wrong expected text for `2:255:20`; both were corrected to actual measured/unchanged canonical identity. Real 320px/200% selector overflow was fixed with bounded grid columns and wrapping. The first Cache Storage candidate loses its records on this WebKit reload; response cache policy and an isolated worker do not repair it, so the worker is removed. The final atomic IndexedDB candidate preserves the original offline success assertions in all engines. Initial failed/interrupted browser logs remain in ignored output. CLI discovery also needed the installed Chromium executable rather than absent system Chrome/newer CLI-engine downloads. No browser result is presented as religious or licence approval.

## Visual/manual evidence

[Actual screenshots and machine-readable audit/engine/performance evidence](../evidence/tajweed-rendering-3-2026-12-04/README.md). English desktop and Arabic enlarged-phone screenshots were visually inspected; V4 shows real source colours and its complete word sequence. The gallery includes each theme, engine-specific OT-SVG recovery, Unicode and forced-colour alternatives. No generated scripture mockup is used.

## Documentation updated

Phase 3 authorization/plan and evidence-led storage refinement; this structured phase report; active index/decision pointer; runnable experiment README; durable source/font/browser/performance evidence and screenshots. The app's canonical content, architecture and source reviews remain unchanged.

## Decisions recorded

Owner authorizes the next isolated phase. Accepted Phase 2 interpretation remains accepted. V4 source availability is research evidence only; its resource-specific licence and proofreading/edition discrepancy are not silently overridden. Research selects the lighter tested COLR candidate conditionally and atomic saved-resource storage as an observed cross-engine alternative, without enabling Phase 4.

## Known limitations or remaining risks

Only 11 of 604 pages are tested. Exact samples do not establish complete font/glyph compatibility, source Tajweed correctness or all occurrence/rule semantics. Primary source line disagreements, incomplete page API responses, unknown resource-specific rights and source palette contrast must be resolved before integration. The experiment has no production page furniture, magnification, spread interaction, audio alignment, existing ayah gestures or app install shell; passing lab resource reload does not resolve the separately tracked whole-app WebKit disconnected-reload issue. Browser storage may be evicted; physical Android/iOS engines, memory/performance, screen readers and production offline transfer require their own evidence.

## Out-of-scope findings

No unrelated book/worship/audio/deployment repair, source content edit, normalized reanchoring or resource redistribution. No full-page Tajweed switch. No change to the app's accepted ayah/translation/difficult-word sharing limit.

## Recommended next step

Phase 4 prerequisites: confirm exact resource rights/proofreading status, choose and bind the accepted corrected page layout, review accessible palette meaning/contrast, and validate the complete 604-page edition before controlled production integration. Preserve the existing v2 reading path and separate word study until those prerequisites are met. Phase 5 remains complete integrated verification and release under unchanged gates.
