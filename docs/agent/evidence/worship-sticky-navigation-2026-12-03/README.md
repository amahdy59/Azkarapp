# Actual compact sticky navigation captures

Produced by `e2e/worship-sticky-navigation.spec.ts` from the running application. English phone uses 390px midnight/Glass, enlarged Arabic uses 320px light/solid at 200% root text, and English desktop uses 1440px light/solid. Each screenshot shows the actual scrolling pane midway down, with the original navigation remaining at its top. Outlines are intentional keyboard/source-action focus indicators.

Final owner refinement: navigation now spans the actual pane edges, outside the centred reading column. Smaller mobile headings and tighter disclosure/practice padding replace the earlier inset composition. Lesson count lives in the header, with a complete localized accessible phrase and no duplicate eyebrow. Dark/solid Arabic tablet captures add 768px coverage: [lesson](lesson-W-00-ar-768.png), [index](lessons-ar-768.png), [basic guide](w08-ar-768.png). Short pages without overflow retain normal navigation and do not falsely enter a scrolled state.

| Surface               | Phone                             | Enlarged Arabic                   | Desktop                            |
| --------------------- | --------------------------------- | --------------------------------- | ---------------------------------- |
| Wudu lesson           | [Capture](lesson-W-00-en-390.png) | [Capture](lesson-W-00-ar-320.png) | [Capture](lesson-W-00-en-1440.png) |
| Course index          | [Capture](lessons-en-390.png)     | [Capture](lessons-ar-320.png)     | [Capture](lessons-en-1440.png)     |
| Basic head-wipe guide | [Capture](w08-en-390.png)         | [Capture](w08-ar-320.png)         | [Capture](w08-en-1440.png)         |

The actual sticky geometry, fixed single-row height, opaque background, 44px targets and pointer hit testing are checked in Chromium, Firefox and WebKit. Keyboard Next focuses its heading below the bar; source sheets dismiss to their opener. Long context titles can ellipsize at narrow/enlarged widths, while full titles remain accessible and in page headings. Actions remain explicitly named, and only the original navigation row exists. These are browser checks rather than human screen-reader/physical-device acceptance.
