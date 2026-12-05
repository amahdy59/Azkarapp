# Curated latecomer lesson — actual phone screenshots

Captured by `e2e/reader-artwork-curation.spec.ts` from the running review application. English uses 390px midnight/Glass; Arabic uses 320px light/solid with 200% root text. Capture numbers are zero-based instruction indices; each image is one viewport of a native scrolling lesson. Focus outlines are intentional.

| Instruction                                             | English                       | Enlarged Arabic               |
| ------------------------------------------------------- | ----------------------------- | ----------------------------- |
| Bowing detail, once                                     | [Capture](latecomer-1-en.png) | [Capture](latecomer-1-ar.png) |
| Complete missed rakahs, without repeated standing photo | [Capture](latecomer-2-en.png) | [Capture](latecomer-2-ar.png) |
| Maghrib example, without repeated sitting photo         | [Capture](latecomer-3-en.png) | [Capture](latecomer-3-ar.png) |

The automated flow also checks the first opening image, decodes both actual assets, checks their distinction, verifies no view-choice row and no scene on the final two steps, and returns backwards without restoring filler. It checks instruction-heading focus, horizontal reflow and axe. Visual inspection is distinct from physical-device, human screen-reader and independent scholarly acceptance.
