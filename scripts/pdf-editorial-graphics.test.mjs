import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import {
  chapterDividerSvg,
  editorialPlateDataUri,
  editorialPlateFigure,
  editorialSealSvg,
  enhanceEditorialPdfDocument,
  takhrijOrnamentSvg,
  umrahFlowDiagram,
  wirdCycleDiagram,
} from "./pdf-editorial-graphics.mjs";

describe("pdf editorial graphics & DOM enrichment", () => {
  it("loads generated WebP plates as data URIs under budget and supports CSS-canvas mode", () => {
    for (const id of ["dawn-courtyard", "twilight-lantern", "calm-courtyard-alcove", "sanctuary-archway"]) {
      const uri = editorialPlateDataUri(id);
      expect(uri.startsWith("data:image/webp;base64,")).toBe(true);
      expect(uri.length).toBeLessThan(140_000);
    }
    const imgHtml = editorialPlateFigure("dawn-courtyard", "ar");
    const canvasHtml = editorialPlateFigure("twilight-lantern", "en", { cssCanvas: true });
    expect(imgHtml).toContain("<img ");
    expect(imgHtml).not.toContain("data:image/png");
    expect(canvasHtml).not.toContain("<img ");
    expect(canvasHtml).toContain('role="img"');
    expect(canvasHtml).toContain("background-image:url('data:image/webp;base64,");
  });

  it("renders accessible deterministic seals, dividers, and localized vector diagrams", () => {
    expect(editorialSealSvg()).toContain('aria-hidden="true"');
    expect(chapterDividerSvg()).toContain('aria-hidden="true"');
    expect(takhrijOrnamentSvg()).toContain('aria-hidden="true"');

    const arFlow = new JSDOM(umrahFlowDiagram("ar")).window.document;
    expect(arFlow.querySelector("svg desc").textContent).toContain("الإحرام");
    expect(arFlow.querySelector("figure").getAttribute("dir")).toBe("rtl");

    const enFlow = new JSDOM(umrahFlowDiagram("en")).window.document;
    expect(enFlow.querySelector("svg desc").textContent).toContain("Tawaf");
    expect(enFlow.querySelector("figure").getAttribute("dir")).toBe("ltr");

    const arWird = new JSDOM(wirdCycleDiagram("ar")).window.document;
    expect(arWird.querySelector("svg desc").textContent).toContain("الصباح");
  });

  it("replaces emoji icons cleanly and groups colophon notes without mutating devotional text", () => {
    const dom = new JSDOM(`<!doctype html><html><body>
      <div class="page" id="p-18"><div class="chapter-banner"><h2 class="chapter-title">ورد الصباح</h2></div></div>
      <div class="page" id="p-34">
        <div class="chapter-banner"><h2 class="chapter-title">ورد النوم</h2></div>
        <div class="takhrij">📚 رواه البخاري</div>
        <aside class="source-note"><div class="source-note-title">🔁 التكرار كما ورد في النص</div></aside>
        <p class="body-text">قَالَ رَسُولُ اللَّهِ ﷺ.</p>
      </div>
      <div class="page" id="p-137">
        <aside class="source-note corrected-source-references"><p class="corrected-source-ref-title">عنوان</p><p>أول</p></aside>
        <aside class="source-note corrected-source-references"><p class="corrected-source-ref-title">عنوان</p><p>ثان</p></aside>
      </div>
    </body></html>`);
    enhanceEditorialPdfDocument(dom.window.document, { resourceId: "al-wird-an-nabawi" });
    expect(dom.window.document.querySelector(".takhrij .takhrij-ornament")).not.toBeNull();
    expect(dom.window.document.querySelector(".takhrij").textContent).toContain("رواه البخاري");
    expect(dom.window.document.querySelector(".source-note-title .repeat-ornament")).not.toBeNull();
    expect(dom.window.document.querySelector(".body-text").textContent).toBe("قَالَ رَسُولُ اللَّهِ ﷺ.");
    expect(dom.window.document.querySelector('[data-editorial-marker="wird-dawn"]')).not.toBeNull();
    const notes = [...dom.window.document.querySelectorAll("#p-137 .corrected-source-references")];
    expect(notes[0].classList.contains("apparatus-followup")).toBe(false);
    expect(notes[1].classList.contains("apparatus-followup")).toBe(true);
    expect(notes[1].classList.contains("apparatus-last")).toBe(true);
  });
});
