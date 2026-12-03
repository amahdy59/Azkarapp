import fs from "node:fs";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import {
  diagramPath,
  manuscriptPath,
  renderTeachingGraphic,
  renderWorshipPublication,
  validateWorshipManuscript,
} from "./build-worship-publication.mjs";
import { loadLessonVisuals } from "./worship-lesson-visuals.mjs";
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const load = () => [read(manuscriptPath), read(diagramPath)];

describe("comprehensive worship publication proofs", () => {
  it("resolves the complete instructional and graphic inventory without claiming independent acceptance", () => {
    const [m, d] = load();
    expect(validateWorshipManuscript(m, d)).toEqual({
      lessons: 37,
      steps: 139,
      diagrams: 35,
      recitationCards: 17,
      independentAcceptance: false,
    });
    expect(m.lessons.filter((l) => l.module === "purification")).toHaveLength(10);
    expect(m.lessons.filter((l) => l.module === "prayer")).toHaveLength(27);
    expect(m.sourcePolicy.en).toContain("Bukhari/Muslim");
    expect(m.runtimeBoundary).toContain("33 stages/59 clips");
    for (const id of [
      "W-E",
      "W-G",
      "W-H",
      "W-I",
      "P-D",
      "P-E",
      "P-F",
      "P-G",
      "P-H",
      "P-I",
      "S-B",
      "S-C",
      "S-D",
      "A-01",
      "A-03",
    ])
      expect(m.lessons.some((l) => l.id === id)).toBe(true);
  });
  it("rejects changed sacred text, an unbound source and a stale teaching graphic", () => {
    let [m, d] = load();
    m.recitationCards[0].arabic += "x";
    expect(() => validateWorshipManuscript(m, d)).toThrow("Changed recitation");
    [m, d] = load();
    m.lessons[0].steps[0].sources.push("invented-source");
    expect(() => validateWorshipManuscript(m, d)).toThrow("Unresolved instruction reference");
    [m, d] = load();
    m.lessons[0].steps[0].text.en += " Changed instruction.";
    expect(() => validateWorshipManuscript(m, d)).toThrow("Stale graphic binding");
    [m, d] = load();
    m.review.independentAcceptance = true;
    expect(() => validateWorshipManuscript(m, d)).toThrow("Independent acceptance");
  });
  it("keeps canonical distinct funeral routes and does not invent five-takbir evidence", () => {
    const [m] = load();
    const funeral = m.lessons.find((l) => l.id === "S-C");
    expect(funeral.steps.flatMap((s) => s.sources)).toContain("muslim:957");
    expect(funeral.steps.flatMap((s) => s.sources)).toContain("bukhari:1245");
    expect(funeral.fiqh.en).toContain("five");
    expect(m.references.find((s) => s.id === "muslim:957").arabicWithChain).toContain("خَمْسًا");
    expect(m.recitationCards.find((c) => c.id === "funeral-muslim-963a").arabic).toContain(
      "أَوْ مِنْ عَذَابِ النَّارِ",
    );
  });
  it.each(["ar", "en"])(
    "renders complete selectable %s instructions, source links, graphics and embedded artwork",
    (lang) => {
      const [m, d] = load();
      for (const module of ["purification", "prayer"]) {
        const html = renderWorshipPublication(m, d, lang, module);
        const doc = new JSDOM(html).window.document;
        const lessons = m.lessons.filter((l) => l.module === module);
        expect(doc.documentElement.dir).toBe(lang === "ar" ? "rtl" : "ltr");
        expect(doc.querySelectorAll("[data-lesson]")).toHaveLength(lessons.length);
        expect(doc.querySelectorAll("[data-graphic]")).toHaveLength(lessons.length);
        expect(doc.querySelectorAll("img")).toHaveLength(lessons.length + 1);
        expect(doc.querySelectorAll("[data-visual-lesson]")).toHaveLength(lessons.length);
        expect(doc.querySelectorAll(".concept-panel")).toHaveLength(lessons.length * 2);
        expect(doc.querySelectorAll("[data-concrete-aid]")).toHaveLength(module === "purification" ? 1 : 5);
        for (const image of doc.querySelectorAll("img")) {
          expect(image.src).toMatch(/^data:image\/webp;base64,/u);
          expect(image.alt.length).toBeGreaterThan(10);
        }
        expect(doc.querySelector("img").src).toMatch(/^data:image\/webp;base64,/u);
        expect(doc.querySelector("img").alt.length).toBeGreaterThan(10);
        expect(doc.body.textContent).not.toMatch(/undefined|\[object Object\]|TODO|placeholder/u);
        for (const l of lessons)
          for (const step of l.steps) expect(doc.getElementById(l.id).textContent).toContain(step.text[lang]);
        for (const card of m.recitationCards.filter((c) => c.module === module))
          expect(doc.querySelector(`[data-card="${card.id}"] .sacred`).textContent).toBe(card.arabic);
        for (const link of doc.querySelectorAll('a[href^="#"]'))
          expect(doc.getElementById(link.hash.slice(1))).not.toBeNull();
      }
    },
  );
  it("binds each visual explanation to its unchanged lesson and exact instruction sources", () => {
    const [m] = load();
    const v = loadLessonVisuals(m);
    expect(v.lessons).toHaveLength(37);
    expect(new Set(v.lessons.map((l) => l.image)).size).toBe(6);
    const map = new Map(v.lessons.map((l) => [l.lessonId, l]));
    expect(map.get("P-00").panels[0].detail.en).toContain("two prostrations");
    expect(map.get("P-00").panels[1].detail.en).toContain("Four prostrations");
    expect(map.get("W-F").panels[1].title.en).toBe("First wipe after hadath");
    for (const lesson of m.lessons)
      for (const panel of map.get(lesson.id).panels) expect(panel.sourceIds).toEqual(lesson.steps[panel.step].sources);
    m.lessons[0].practice.answer.en += " Changed";
    expect(() => loadLessonVisuals(m)).toThrow("Stale visual explanation");
  });
  it("shows alternatives as unordered concepts and actual sequences as ordered steps", () => {
    const [, d] = load();
    const render = (id) =>
      new JSDOM(
        renderTeachingGraphic(
          d.graphics.find((g) => g.id === id),
          "en",
        ),
      ).window.document;
    expect(render("sahw").querySelector("ul.concepts")).not.toBeNull();
    expect(render("purification-branches").querySelector("ol")).toBeNull();
    expect(render("wudu-sequence").querySelectorAll("ol.sequence li")).toHaveLength(7);
  });
  it("shows obligatory travel counts, separate Sunnah counts and each final-sitting position", () => {
    const [, d] = load();
    const render = (id) =>
      new JSDOM(
        renderTeachingGraphic(
          d.graphics.find((g) => g.id === id),
          "en",
        ),
      ).window.document;
    expect(
      [...render("travel-table").querySelectorAll("tbody tr")].map((r) => [...r.children].map((c) => c.textContent)),
    ).toEqual([
      ["Fajr", "2", "2"],
      ["Zuhr", "4", "2"],
      ["Asr", "4", "2"],
      ["Maghrib", "3", "3"],
      ["Isha", "4", "2"],
    ]);
    const routes = [...render("rakah-map").querySelectorAll(".route")];
    expect(routes.map((r) => r.querySelectorAll("li").length)).toEqual([2, 3, 4]);
    for (const route of routes)
      expect(route.querySelector("li:last-child").textContent).toContain("Final tashahhud and salam");
    expect(render("rawatib").querySelector("tbody").textContent).not.toContain("Obligation");
  });
});
