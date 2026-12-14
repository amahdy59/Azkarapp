import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const viewer = readFileSync("src/app/components/MushafPageViewer.tsx", "utf8");
const immersive = readFileSync("src/app/components/MushafImmersiveReader.tsx", "utf8");
const layout = readFileSync("src/styles/theme/layout.css", "utf8");
const tokens = readFileSync("src/styles/theme/tokens.css", "utf8");

describe("the Mushaf page frame", () => {
  it("draws no rule around the page — the paper alone marks its edge", () => {
    // DEC-135 made the rule optional once the page had a paper ground of its
    // own; the page background task dropped it in favour of that ground plus
    // wider padding, rather than drawing a box on top of it.
    expect(viewer).not.toContain("mushaf-page-rule");
    expect(layout).not.toContain(".mushaf-page-rule");
  });

  it("keeps opening pages page-shaped, evenly spaced, and free of ornamental outlines", () => {
    const opening = layout.slice(layout.indexOf(".mushaf-opening {"), layout.indexOf(".mushaf-page-furniture"));
    expect(opening).toContain("aspect-ratio: 2 / 3");
    expect(opening).not.toContain("border:");
    expect(opening).not.toContain("outline:");
    expect(layout).not.toContain(".mushaf-opening-frame");
    expect(viewer).not.toContain("MushafOpeningFrameArt");
    expect(viewer).toContain("mushaf-opening__content");
    expect(viewer).toContain("gridTemplateRows:");
    // The fitted opening pages use 60% to retain at least 90% of the ordinary
    // page's letter size inside the same eight canonical source slots.
    expect(viewer).toContain('className="grid h-[60%]');
    expect(viewer).toContain('gridTemplateRows: "repeat(8, minmax(0, 1fr))"');
  });

  it("uses the documented crisp page-turn distance and duration", () => {
    expect(viewer).toContain('"-28px" : "28px"');
    expect(viewer).toContain("duration: 220");
  });

  it("gives the type generous room to sit inside the paper's edge", () => {
    const frame = layout.slice(
      layout.indexOf(".mushaf-page-frame {"),
      layout.indexOf(".high-contrast .mushaf-page-frame"),
    );
    // The frame's max-width grows with this padding, so widening it moves the
    // edge outward rather than squeezing the measure — DEC-089's fifteen-line
    // geometry is page data and must not shift.
    expect(frame).toContain("max-width: min(100%, calc(var(--mushaf-measure, 100%) + 2 * var(--mushaf-frame-pad)))");
    // The floor is the phone: 20px each side was 11% of a 375px screen spent
    // on margin beside a measure that cannot use it, and the page is the whole
    // screen there. The top of the clamp is untouched, so a desk-sized screen
    // keeps the generous edge.
    expect(frame).toMatch(/--mushaf-frame-pad: clamp\(0\.5rem/);
  });

  it("renders the Mushaf inside the reader with the Mushaf's own settings", () => {
    // The immersive view took neither, so a reader who had set a Mushaf text
    // size or asked for reduced motion lost both the moment a surah opened it.
    expect(immersive).toContain("reduceMotion={reducedMotion}");
    expect(immersive).toContain("textScale={textScale}");
  });

  it("keeps the page borderless and on the reader ground at every width", () => {
    const frame = layout.slice(layout.indexOf(".mushaf-page-frame {"), layout.indexOf(".mushaf-page-furniture"));
    expect(frame).not.toContain("background:");
    expect(frame).not.toContain("border:");
    expect(frame).not.toContain("border-radius:");
    expect(frame).not.toContain("box-shadow:");

    for (const scope of [":root", ".theme-dark", ".theme-light", ".theme-midnight", ".theme-oled"]) {
      const palette = tokens.slice(tokens.indexOf(`${scope} {`)).split("}")[0]!;
      // Each explicit reader palette snapshots its own opaque app canvas.
      // Direct --background/--mushaf-paper aliases would form a CSS cycle.
      expect(palette).toContain("--mushaf-paper: var(--theme-canvas)");
      expect(palette).toContain("--background: var(--theme-canvas)");
    }
    expect(tokens).toContain("--mushaf-paper: #02050d"); // high-contrast
  });

  it("isolates OLED mode so it does not inherit a lighter ground from the app theme", () => {
    // When the app is in light theme, selecting OLED in Mushaf settings must
    // still keep the page pure black rather than inheriting light stock.
    expect(viewer).toContain('theme === "oled" ? "theme-oled"');
    expect(tokens).toMatch(/\.theme-oled\s*\{[^}]*--theme-canvas:\s*#000000/);

    expect(layout).not.toContain(".theme-oled .mushaf-page-frame");
  });

  it("keeps the page footer in-flow inside the frame so it never protrudes past the canvas to cause scrolling", () => {
    const foot = layout.slice(
      layout.indexOf(".mushaf-page-furniture--foot {"),
      layout.indexOf(".reader-swipe-surface {"),
    );
    expect(foot).toContain("position: relative");
    expect(foot).not.toContain("position: absolute");
    expect(foot).not.toContain("bottom: calc(-");
  });
});
