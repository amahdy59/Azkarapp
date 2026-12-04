# New worship images — selection and integration

The owner supplied `Downloads/New Images` and requested precise app integration. All 19 files were inventoried: **16 unique files and three exact duplicates**. A contact sheet and full-size detail inspection distinguish suitable views from filenames or baked-in claims. The [selection ledger](new-image-selection-2026-12-03.json) records every disposition, exact original/derivative hashes, dimensions, instruction/stage bindings and independent-acceptance limits.

## Integrated views

| View                      | Current placement                                       | Scope                                                                                                                                                                                            |
| ------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `head-return`             | W-00 instruction 3; basic w08                           | Clean unlabelled hands-at-front still. Owner explicitly permits the visible eyes in this supplied image. The caption does not claim that a still proves movement direction or adds a repetition. |
| `prostration-feet-detail` | P-00 instructions 4/5; basic p07/p09                    | Supplement to side/rear posture views, showing feet and toe contact. It does not replace the other contact/ability instructions.                                                                 |
| `sitting-feet-detail`     | P-00 instructions 5/7; P-C instruction 2; basic p08/p11 | Partial sitting detail only. The image does not close a whole-posture or whole-tashahhud request.                                                                                                |
| `tashahhud-pointing`      | P-00 instruction 7; P-L instruction 3; basic p11        | Visible pointing/resting only. Exact thumb–middle-finger contact and finger movement are not certified by this image.                                                                            |

Instructions in this table are one-based; the machine ledger uses zero-based array indexes. Existing instruction/recitation wording, counts and source IDs remain unchanged. The old selection manifest/ledger is historical; additions live in a separate manifest instead of rewriting past evidence. A [source display for pointing/hand placement](https://sunnah.com/muslim:579a) and the distinct [Muslim 580b form](https://sunnah.com/muslim:580b) were consulted without merging configurations or claiming independent pose acceptance.

Selected masters are preserved under `design-sources/worship-images-2026-12-03/`. WebP copies retain **1376×768**, their original framing and anatomical direction. No crop, mirror, retouch or generative upscaling was used. Reader copies total **427,212 bytes** and each remains below 250,000 bytes. All eight immutable hosted objects (four originals, four copies) passed exact SHA-256, size, MIME and CORS checks for both app origins; see [the upload verification](r2-new-images-2026-12-03.json). Existing bucket policy and credentials were not changed.

## Interface integration

The existing verified image loader/cache remains the only optional-image fetch boundary. Following the owner's density correction, one fully framed image is followed by compact localized action choices such as Feet / Hand. Visible view counters, Full image/Detail zoom controls and Show all views mode are removed. A screen-reader-only status retains view position; selected controls expose their state and preserve focus. Ordinary labels occupy one line, with wrapping recovery at enlarged sizes. Views never auto-advance, crop, zoom or mirror in Arabic; retry and offline reuse remain. Instruction navigation says Next / Previous. The basic guide has named native scrolling recovery to keep content reachable.

## Remaining image requests — three

1. **`salat-11-tashahhud-iftirash.png`: whole iftirash tashahhud.** Show the entire settled sitting, the actual left supporting foot and upright right foot, plus both hands. Use the checked selected hand reference. The supplied close-up is useful but omits the whole posture; the alternative whole sitting has a different visible feet arrangement.
2. **`salat-13-tawarruk.png`: whole selected tawarruk.** Show the seat on the ground, the left foot extending beneath the right leg and the right foot upright. Keep each relation visible rather than inferred through fabric. The supplied whole seated candidate does not show the requested form clearly enough to substitute into it.
3. **`salat-12-tashahhud-hand-detail.png`: exact right hand configuration.** Show the index, thumb/middle contact and other fingers clearly on the right thigh. Match one checked reference. The selected pointing-only image does not establish this detail.

Use the shared style/delivery prompt in [the image brief](IMAGE_REQUEST_2026_12_03.md). Send clean masters with no labels/arrows/text, preferably at least 2048px on the long edge. Preserve actual sides and required contact points; retain the originals. No additional generic context image, child model, private-anatomy image or generated scripture is needed.

The supplied English-labelled sitting diagram and Arabic-labelled foot anatomy image remain authoring references; they are not activated as localized teaching. Their labels/relationships should be rebuilt as native selectable text/graphics with source-bound conditions. The app can supply timelines, count maps and decision paths; the owner need not generate those as bitmap images. The [139-instruction visual plan](../curriculum/VISUAL_EXPERIENCE_PLAN_2026_12_03.md) remains an implementation scope beyond these image additions, not a claim that every diagram is already built.

Visual/source comparison here is a coding-agent review. Independent teaching/pose, pronunciation when recordings exist, learner and physical-device/assistive-technology acceptance remain separate. Ordinary production course activation stays withheld.
