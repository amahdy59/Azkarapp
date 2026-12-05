# Actual second-batch curriculum captures

These are decoded-image screenshots of the running application, produced by `e2e/reader-artwork-part2.spec.ts` in desktop Chromium at phone viewport widths. English uses the midnight/Glass theme at 390px and 100% root text; Arabic uses the light/solid theme at 320px and 200% root text. This text enlargement intentionally permits labels and paragraphs to wrap and requires native vertical scrolling. A capture shows one viewport, not the entire long instruction. An earlier run used the light product theme with Glass, whose intentionally dark surface is defined by the existing material contract; the final captures explicitly select solid for the light comparison.

The images retain their original framing and anatomical direction. Keyboard focus outlines visible in some captures are intentional. Browser tests exercise every selected photograph, one-image presentation, keyboard selection, target sizes and horizontal reflow; offline reopening is tested with a stopped origin. These screenshots are not real-device, screen-reader or independent teaching acceptance.

| Instruction detail  | English 390px                          | Arabic 320px / 200%                    |
| ------------------- | -------------------------------------- | -------------------------------------- |
| Hair roots in ghusl | [Capture](ghusl-hair-roots-en-390.png) | [Capture](ghusl-hair-roots-ar-320.png) |
| Removable barrier   | [Capture](barrier-removal-en-390.png)  | [Capture](barrier-removal-ar-320.png)  |
| Ring under water    | [Capture](ring-water-en-390.png)       | [Capture](ring-water-ar-320.png)       |
| Assisted washing    | [Capture](assisted-washing-en-390.png) | [Capture](assisted-washing-ar-320.png) |

All eight captures were visually inspected. Enlarged Arabic remains a single scrolling column; the full image is smaller in the available width and is not cropped or mirrored. Normal-size multiple-view choices use short single-row labels and a structural selected/focus treatment. Single-image ghusl and assistance instructions show no redundant image-choice row.

[Production artifact check](production-artwork-boundary.json) records the final Pages build's exact output size and absence of all ten new image hashes from ordinary production. Review-build photographs remain available behind the unchanged curriculum review flag. Final targeted browser verification: nine passed across Chromium, Firefox and WebKit, including stopped-origin ghusl reopening.
