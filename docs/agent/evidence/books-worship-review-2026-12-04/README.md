# Books and worship review evidence — 2026-12-04

Actual local app captures, rendered saved-PDF samples and fresh targeted checks. [Findings and prioritized recommendations](../../../learning/BOOKS_WORSHIP_REVIEW_2026_12_04.md). [Phase report](../../reports/BOOKS_WORSHIP_FULL_REVIEW_2026_12_04_REPORT.md).

## Scope and evidence limits

`review-evidence.json` records exact input hashes, all eight edition inventories, all 37 lesson dispositions, selected live-primary comparisons, historical evidence drift and fresh verification results. It is an engineering/editorial review record, not independent scholarly or procedural acceptance. The 201-page Al-Mukhtar/Al-Wird bilingual pass was revalidated against current hashes; this review does not claim a new independent translation of every sentence.

The built review snapshot came from `pnpm test:e2e:serve` on loopback port 4347. Its API namespace is isolated from production, and review-only books/courses are deliberately enabled. It is not evidence that these modules ship in ordinary production. The server build compiled successfully; no fresh complete release gate or production smoke is claimed.

## Native catalogue and reading

![English catalogue on an ordinary phone](catalogue-en-phone.png)

![English Mukhtar, stable phone reading](mukhtar-en-phone-stable.png)

![English Wird on desktop](al-wird-an-nabawi-en-desktop.png)

![Full English Umrah, settled desktop capture](umrah-en-desktop-stable.png)

An earlier desktop capture contained a transient cross-page fade. The settled Umrah capture was taken again under reduced motion and does not show the apparent duplicate text. No stationary overlay-bleed defect is inferred from the transient frame. The Wird desktop image illustrates layout; its text may retain transition opacity.

## Prayer and purification

![Wudu first instruction, ordinary phone](wudu-en-phone.png)

![Prayer first instruction, ordinary phone](prayer-en-phone.png)

![Prayer first instruction on desktop](prayer-en-desktop.png)

![Arabic lesson at 320px and 200% text](prayer-ar-320-200.png)

The enlarged lesson remains scrollable but nested spacing leaves a narrow reading measure. Full source text must stay enlarged; reclaim inline spacing rather than shrinking the font. The focus outline is intentional evidence of programmatic entry focus.

## Enlarged book and protected options

![Arabic Wird at 320px and 200% text](wird-ar-320-200.png)

![Arabic book options at 320px and 200% text](wird-options-ar-320-200.png)

The options screenshot shows one viewport of a scrollable sheet, not its entire content. Manual Escape returned to Reading options, left no dialog mounted and retained no horizontal document overflow. It does not establish a complete keyboard or assistive-technology audit of every control.

## Saved PDF samples

Each sheet contains the light edition's physical cover, middle and final page. All eight sheets were opened and inspected; detailed source text remains in the saved PDFs. Samples do not establish manual acceptance of every exported page, dark/navy layout or PDF reading order.

| Edition           | Arabic sample                                                | English sample                                               |
| ----------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| Al-Mukhtar        | [Rendered samples](al-mukhtar-ar-pdf-samples.png)            | [Rendered samples](al-mukhtar-en-pdf-samples.png)            |
| Al-Wird           | [Rendered samples](al-wird-an-nabawi-ar-pdf-samples.png)     | [Rendered samples](al-wird-an-nabawi-en-pdf-samples.png)     |
| Umrah abridgement | [Rendered samples](dalil-al-mutamir-ar-pdf-samples.png)      | [Rendered samples](dalil-al-mutamir-en-pdf-samples.png)      |
| Full Umrah        | [Rendered samples](dalil-al-mutamir-full-ar-pdf-samples.png) | [Rendered samples](dalil-al-mutamir-full-en-pdf-samples.png) |

## Exact checks

| Evidence                                                                   | Result                                                                                                                                     |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| [Feature units](feature-unit-tests.txt)                                    | 142 passed / 11 files, 20.01s.                                                                                                             |
| [Evidence/export units](evidence-tests.txt)                                | 20 passed, seven failed / seven files, 59.64s. Failures retained and classified in the findings.                                           |
| [Firefox/WebKit](browser.txt)                                              | 42 passed, six failed, 7.4m. All failures concern the 28px page-arrival offset against the below-20px assertion.                           |
| [Chromium navigation/offline](chromium.txt)                                | Five passed, three failed, 48.7s. The three offline journeys passed; failures reproduce the same page-arrival mismatch.                    |
| [All offered PDF identities/structure](pdf-review.txt)                     | 24 files checked. Full mechanical text checks on eight light editions; all have no empty extracted-text page or replacement/NUL character. |
| [Actual active Arabic PDF corrections](active-arabic-pdf-verification.txt) | 12 passed using the existing verifier's clauses and references against actual catalogue assets.                                            |

Detailed execution scripts, initial historical-manifest failure, JSON browser results, element snapshots, full rendered PDF pages and raw current-reading inventory remain under ignored `output/books-worship-review-2026-12-04/` and `output/playwright/books-worship-review-2026-12-04/`. Retained text logs and the finite JSON record are the durable evidence for this review.
