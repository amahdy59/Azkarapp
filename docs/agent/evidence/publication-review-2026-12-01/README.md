# Publication preparation evidence — 2026-12-01

## Actual native reader

The complete `book-reading-polish` feature run passed 12 cases across Chromium, Firefox and WebKit. Each case visits all three books, giving 36 actual reader captures. The four profiles cover Arabic 320px at 200% text, Arabic 390px, English-interface 768px and English-interface Midnight 1280px; source text remains Arabic in these cases. Assertions include selectable content, chapter-ornament bounds, keyboard scrolling, source-page recovery, reflow and axe. This does not establish human screen-reader or full source acceptance.

Selected Chromium captures are preserved here:

| Book              | Enlarged narrow reader                 | Desktop reader                           |
| ----------------- | -------------------------------------- | ---------------------------------------- |
| Al-Mukhtar        | [320px](al-mukhtar-320.png)            | [1280px](al-mukhtar-1280.png)            |
| Al-Wird an-Nabawi | [320px](al-wird-an-nabawi-320.png)     | [1280px](al-wird-an-nabawi-1280.png)     |
| Full-source Umrah | [320px](dalil-al-mutamir-full-320.png) | [1280px](dalil-al-mutamir-full-1280.png) |

## Publisher proof

[Desktop review packet](publisher-proof-desktop.png) and [320px/200% curriculum proof](curriculum-proof-320-enlarged.png) are actual screenshots of the generated editorial HTML, not product screenshots or final PDF exports. The initial enlarged proof exposed text overflow at 461px. Final rem-based text sizing and wrapping give a 305px document width within a 320px Edge viewport with 32px root/34px body text. Long headings remain readable with wrapping.

The desktop image records the earlier equivalent 17px normal-text rendering. The final proof uses 1.0625rem for the same normal size and supports actual 200% text scaling. A local HTTP server was used because the CLI blocks file navigation; the proof itself is standalone and has no runtime script or external font dependency. The browser and local proof server were closed after inspection. A favicon-only 404 occurred during proof inspection; it did not affect its contents.

## Review boundaries

All 33 existing lesson explanations and their source bindings were inspected. New material is the 26-topic editorial expansion in `docs/learning/comprehensive-curriculum.json`, outside runtime and the approved 59-clip script. Existing book/source audit tests recompute the current eight-edition evidence. They do not complete independent scholarly, linguistic, posture, pronunciation or assistive-technology acceptance. The preparation images above predate the correction continuation. The continuation rebuilt and verified twelve Arabic and nine full-source English PDF variants; the original scans remain unchanged.

The rendered packet and exact-input JSON can be recreated with `node scripts/prepare-publication-review.mjs`; local outputs are under `output/publication-review-2026-12-01`.

## Final saved-PDF inspection — 2026-12-02

Twenty-eight sampled pages were rendered with Poppler and inspected after saved-artifact verification. [The evidence manifest](pdf/render-evidence.json) binds every image to its final PDF SHA-256 and physical page. Samples cover all three full books, both languages and light/dark/navy appearances. Text/shaping, alternative markers, reference separation and page bounds were inspected. This is sampled visual evidence, not inspection of every physical page. All 21 final PDFs separately passed strict parsing, text/links and semantic-structure checks.

The English render check found adjacent source links running together; the final compiler puts each reference in its own paragraph. See [the corrected appendix](pdf/dalil-al-mutamir-full-en-navy-p218.png). Twenty-three scoped findings are recorded as resolved in the current ledger; the exhaustive reference review remains open.

## Current continuation browser evidence — 2026-12-02

The six affected browser specs passed all 94 cases across Chromium, Firefox and WebKit on the preceding flow/encoding snapshot; its original input hashes are preserved. [The case manifest](browser-evidence.json) retains exact inputs, results and six captures. The current native [narrow enlarged Umrah qualification](native-umrah-advice-chromium.png), [desktop completed istikhara](native-istikhara-chromium.png) and [phone completed istikhara](native-istikhara-webkit.png) were also inspected visually. Notes follow the completed prayer; long text reflows within the reader. The PDF samples cover the corresponding source qualifications and continuation boundaries. The 36-capture ornament run and publisher-proof screenshots above are historical preparation evidence.

## Final narrator correction evidence

[Three final browser cases](browser-narrator-evidence.json) passed across Chromium, Firefox and WebKit after the narrator and decoder bounds fixes. Each case checks both repeated readings in both languages, linked sources, the source-note dialog and enlarged 320px layout, plus axe. [The English reader](native-narrator-english-chromium.png) and [the enlarged source note](native-narrator-source-note-webkit.png) were also inspected visually. These targeted final cases supplement the earlier 94-case run, whose hashes are not rewritten.

The current 28-page PDF manifest binds every raster to the rebuilt saved PDF. Twenty-six raster files are byte-for-byte identical to already inspected samples; the two new narrator samples, Arabic physical page 16 and English physical page 20, were inspected directly. All 21 current PDFs again passed strict parsing of every page stream, tags/outlines and A5 bounds without pypdf warnings.
