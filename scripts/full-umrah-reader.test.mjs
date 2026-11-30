import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { extractFullUmrahPack } from "./pack-umrah-source-edition.mjs";
import { sourceReviewHtml } from "./render-umrah-source-review.mjs";
import { sourceQuotation, umrahSourceWords } from "./umrah-source-content.mjs";
import { validateLearningPack } from "../src/app/learning/learningAssets.ts";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { LearningDiagram } from "../src/app/components/LearningDiagram.tsx";
import { umrahTeachingDiagram, umrahTeachingPresentation } from "./umrah-teaching-diagrams.mjs";
import { UMRAH_LANDMARK_CALLOUTS, umrahDiagramDrawing } from "../src/app/learning/umrahDiagramGeometry.ts";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const source = read("docs/learning/source-editions/umrah-full-source.ar.json");
const manifest = read("docs/learning/source-editions/umrah-full-export-manifest.json");
const artwork = read("docs/learning/source-editions/umrah-source-artwork.json");
const resource = manifest.resource;
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const pack = JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${resource.pack.path}`)));
const compact = (value) => value.replace(/\s+/g, " ").trim();
const words = umrahSourceWords();
const visit = (nodes) => nodes.flatMap((node) => (typeof node === "string" ? [] : [node, ...visit(node.children)]));

describe("complete local Umrah review edition", () => {
  it("uses a separate owner-published source identity and preserves the existing adaptation catalogue", () => {
    expect(manifest.status).toBe("owner-authorized-draft-independent-review-pending");
    expect(resource).toMatchObject({
      id: "dalil-al-mutamir-full",
      language: "ar",
      status: "draft-for-review",
    });
    expect(resource.reviewOnly).toBeUndefined();
    expect(pack.resourceId).toBe(resource.id);
    const legacy = read("src/app/learning/catalogue.json");
    expect(legacy).toHaveLength(4);
    for (const language of ["ar", "en"]) {
      const item = legacy.find((item) => item.id === "dalil-al-mutamir" && item.language === language);
      const oldPack = JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${item.pack.path}`)));
      expect(oldPack.units).toHaveLength(16);
    }
    expect(validateLearningPack(pack, resource)).toBe(pack);
  });
  it("pins exact build inputs and all immutable text, artwork and three PDF assets", () => {
    expect(manifest.sourcePages).toBe(138);
    expect(manifest.originalPdfSha256).toBe(source.originalPdfSha256);
    for (const [filename, digest] of Object.entries(manifest.inputs))
      expect(sha(fs.readFileSync(filename)), filename).toBe(digest);
    for (const asset of [resource.pack, ...resource.images, ...Object.values(resource.pdfs)]) {
      const bytes = fs.readFileSync(`docs/learning/assets/${asset.path}`);
      expect(bytes.length).toBe(asset.bytes);
      expect(sha(bytes)).toBe(asset.sha256);
      expect(asset.path.startsWith(asset.sha256 + ".")).toBe(true);
    }
    for (const asset of Object.values(resource.pdfs))
      expect(fs.readFileSync(`docs/learning/assets/${asset.path}`).subarray(0, 5).toString()).toBe("%PDF-");
  });
  it("retains every source block in order, all canonical Quran selections and the source blank leaf", () => {
    expect(pack.units.map((unit) => unit.id)).toEqual(source.pages.map((page) => page.unitId));
    for (const [index, page] of source.pages.entries()) {
      const unit = pack.units[index];
      expect(unit.title).toBe(page.title);
      let after = 0;
      for (const block of page.blocks) {
        const texts =
          block.type === "quran"
            ? [`﴿${sourceQuotation(words, block.ranges)}﴾`]
            : block.type === "correction"
              ? ["الخطأ", block.error, "الصواب", block.correct]
              : block.type === "source-contents"
                ? block.entries.flatMap((entry) => [entry.label, `صفحة ${entry.printedPage}`])
                : (block.items ?? block.labels ?? [block.text ?? block.description]);
        for (const text of texts) {
          const start = unit.text.indexOf(compact(text), after);
          expect(start, `p${page.page}: ${text}`).toBeGreaterThanOrEqual(after);
          after = start + compact(text).length;
        }
      }
    }
    expect(visit(pack.units.flatMap((unit) => unit.nodes)).filter((node) => node.tag === "dl")).toHaveLength(46);
    expect(pack.units[136].text).toContain("وصف تحريري");
  });
  it("rebuilds the exact native pack from the shared source renderer and retains all contents targets", () => {
    expect(extractFullUmrahPack(sourceReviewHtml({ includeArtwork: true }))).toEqual(pack);
    expect(pack.contents).toHaveLength(103);
    expect(pack.contents.every((entry) => pack.units.some((unit) => unit.id === entry.unitId))).toBe(true);
    expect(visit(pack.units.flatMap((unit) => unit.nodes)).filter((node) => node.tag === "a")).toHaveLength(100);
    expect(visit(pack.units.flatMap((unit) => unit.nodes)).some((node) => node.href || node.style || node.src)).toBe(
      false,
    );
  });
  it("reproduces original figure bytes beside selectable alternatives and retains readable text if images fail", () => {
    expect(artwork.figures.map((figure) => figure.page)).toEqual([1, 7, 130, 138]);
    for (const figure of artwork.figures) {
      expect(figure.asset.sha256).toBe(source.pages[figure.page - 1].sourceImageSha256);
      const nodes = visit(pack.units[figure.page - 1].nodes);
      expect(nodes.find((node) => node.tag === "img")).toMatchObject({ asset: figure.asset.path, alt: figure.alt });
      expect(pack.units[figure.page - 1].text).toContain(figure.caption);
      expect(pack.units[figure.page - 1].text.length).toBeGreaterThan(figure.caption.length);
    }
    expect(pack.units[6].text).toContain("من الصفا إلى المروة شوط");
    expect(pack.units[129].text).toContain("ثلاث قطع");
  });
  it("shares uncluttered diagram geometry across native, export and UI direction with every source label preserved", () => {
    const unit = pack.units[6];
    expect(
      visit(unit.nodes)
        .filter((node) => node.tag === "diagram")
        .map((node) => node.diagram),
    ).toEqual(["tawaf-landmarks", "sai-route"]);
    expect(visit(unit.nodes).filter((node) => node.tag === "details")).toHaveLength(1);
    for (const block of source.pages[6].blocks) {
      const html = new JSDOM(umrahTeachingDiagram(block)).window.document;
      const presentation = umrahTeachingPresentation[block.kind];
      const geometry = (doc) =>
        [...doc.querySelectorAll("svg path,svg circle,svg rect")].map((node) => [
          node.tagName,
          node.getAttribute("d"),
          node.getAttribute("cx"),
          node.getAttribute("cy"),
          node.getAttribute("x"),
          node.getAttribute("y"),
          node.getAttribute("width"),
          node.getAttribute("height"),
        ]);
      for (const language of ["ar", "en"]) {
        const native = new JSDOM(
          renderToStaticMarkup(
            React.createElement(
              LearningDiagram,
              { kind: block.kind, title: presentation.title, description: presentation.description, language },
              "source labels",
            ),
          ),
        ).window.document;
        expect(geometry(native)).toEqual(geometry(html));
        expect(native.querySelectorAll("svg text").length).toBe(block.kind === "tawaf-landmarks" ? 10 : 7);
        expect(
          [...native.querySelectorAll("svg text")].every((node) => /^\d{1,2}$|^[٠-٩]{1,2}$/.test(node.textContent)),
        ).toBe(true);
      }
      expect([...html.querySelectorAll("figcaption tbody td")].map((node) => node.textContent)).toEqual(block.labels);
      if (block.kind === "sai-route")
        expect([...html.querySelectorAll("[data-passage]")].map((node) => node.getAttribute("d"))).toEqual(
          Array.from({ length: 7 }, (_, i) => `M${i % 2 ? 345 : 55} ${35 + i * 42}H${i % 2 ? 55 : 345}`),
        );
      else
        expect(html.querySelector("[data-tawaf-direction]").getAttribute("data-tawaf-direction")).toBe("anticlockwise");
    }
  });
  it("gives Quran and all 65 reported supplications the same unfilled reading anatomy with explicit source labels", () => {
    const html = new JSDOM(sourceReviewHtml()).window.document;
    const reading = read("docs/learning/source-editions/umrah-reading-presentation.json");
    expect(reading.entries).toHaveLength(65);
    const quran = [...html.querySelectorAll('[data-source-kind="quran"]')];
    const reported = [...html.querySelectorAll('[data-source-kind="reported"]')];
    expect(quran).toHaveLength(83);
    expect(reported).toHaveLength(65);
    for (const reading of [...quran, ...reported]) {
      expect(reading.className).toBe("source-recitation");
      expect(reading.querySelector(".source-recitation-label").textContent.length).toBeGreaterThan(5);
      expect(reading.querySelectorAll("p.quran,p.source-recitation-text")).toHaveLength(1);
    }
    expect(html.querySelectorAll("#p-103 .source-recitation")).toHaveLength(6);
    expect(html.querySelectorAll("#p-103 .source-recitation-reference")).toHaveLength(3);
    for (const entry of reading.entries) {
      const block = source.pages[entry.page - 1].blocks[entry.blockIndex];
      expect(sha(block.text)).toBe(entry.sourceTextSha256);
      expect(pack.units[entry.page - 1].text).toContain(compact(block.text));
    }
    expect(html.querySelector('#p-109 [data-source-kind="reported"] .source-recitation-label').textContent).toContain(
      "تتمة",
    );
    expect(visit(pack.units[102].nodes).filter((node) => node.className === "recitation")).toHaveLength(6);
  });
  it("ties numbered callouts to exact source features and aligns the physical route markers", () => {
    const drawing = umrahDiagramDrawing("tawaf-landmarks");
    expect(UMRAH_LANDMARK_CALLOUTS.map((item) => item.key)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const callout of UMRAH_LANDMARK_CALLOUTS) {
      const line = drawing.shapes.find((shape) => shape.attributes["data-landmark-key"] === callout.key);
      expect(line.attributes.d).toBe(`M${callout.badge.join(" ")}L${callout.target.join(" ")}`);
      expect(Math.hypot(callout.badge[0] - callout.target[0], callout.badge[1] - callout.target[1])).toBeGreaterThan(
        20,
      );
    }
    expect(drawing.shapes.find((shape) => shape.attributes["data-source-start"]).attributes.d).toBe("M200 218V282");
    const sai = umrahDiagramDrawing("sai-route");
    expect(
      sai.shapes.filter((shape) => shape.attributes["data-marker-x"]).map((shape) => shape.attributes["data-marker-x"]),
    ).toEqual([145, 255]);
    const html = new JSDOM(umrahTeachingDiagram(source.pages[6].blocks[1])).window.document;
    expect([...html.querySelectorAll(".source-marker-labels span")].map((node) => node.textContent)).toEqual([
      "العلم الأخضر الأول",
      "العلم الأخضر الثاني",
    ]);
    expect(html.querySelectorAll(".source-passage-key tbody tr")).toHaveLength(7);
    for (const table of html.querySelectorAll("table")) {
      expect(table.querySelector("caption")?.textContent.length).toBeGreaterThan(4);
      expect([...table.querySelectorAll("thead th")].every((cell) => cell.getAttribute("scope") === "col")).toBe(true);
    }
  });
});
