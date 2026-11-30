# Book reading refinement — actual local output, 2026-11-29

The native reader captures cover Al-Mukhtar p15, Wird p75 and full-source Umrah p103. Four variants use light 320px/200% root text in Arabic UI, dark 390px Arabic phone, light 768px English tablet and navy 1280px English desktop. Content remains Arabic. Chromium, Firefox and WebKit repeat the same cases; `screenshots.json` identifies captured bytes. Separate source-order captures show corrected p29 and the complete p56 continuation.

| Reading           | Phone, dark                                     | Tablet, light                                   | Desktop, navy                                     | Narrow, 200%                                    |
| ----------------- | ----------------------------------------------- | ----------------------------------------------- | ------------------------------------------------- | ----------------------------------------------- |
| Al-Mukhtar        | [390px](chromium-al-mukhtar-390.png)            | [768px](chromium-al-mukhtar-768.png)            | [1280px](chromium-al-mukhtar-1280.png)            | [320px](chromium-al-mukhtar-320.png)            |
| Wird              | [390px](chromium-al-wird-an-nabawi-390.png)     | [768px](chromium-al-wird-an-nabawi-768.png)     | [1280px](chromium-al-wird-an-nabawi-1280.png)     | [320px](chromium-al-wird-an-nabawi-320.png)     |
| Full-source Umrah | [390px](chromium-dalil-al-mutamir-full-390.png) | [768px](chromium-dalil-al-mutamir-full-768.png) | [1280px](chromium-dalil-al-mutamir-full-1280.png) | [320px](chromium-dalil-al-mutamir-full-320.png) |

`rendered-pdfs.json` binds 18 saved-PDF renders to the exact three Al-Mukhtar PDF files and physical-sheet numbers at this presentation checkpoint. These are rendered saved bytes, not browser print previews. Samples show source p15 and its continuation, p29, p50, p52 and p56 in light/dark/navy; source numbers are preserved even where the reading continues on another physical sheet. The continuation regression prevents an inline heading from becoming the last element on a sheet.

[Source footnote](al-mukhtar-pdf-light-29.png) · [Restored phrase order](al-mukhtar-pdf-light-50.png) · [Bowing transition](al-mukhtar-pdf-light-52.png) · [Light supplication continuation](al-mukhtar-pdf-light-56.png).

These captures support visual review, source-order regressions and automated accessibility checks. They do not establish independent religious review, complete three-book source reconciliation or assistive-technology acceptance. All work is local and unpublished.

The owner's next continuation adds the separate [Wird introduction/bedtime source gallery](../wird-introduction-source-2026-11-29/README.md); its manifest records the later catalogue/source identities. The earlier captures above remain evidence of the presentation checkpoint and are not silently rebound to later inputs.
