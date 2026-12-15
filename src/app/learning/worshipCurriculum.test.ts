import { describe, expect, it } from "vitest";
import {
  activeSegmentForArtwork,
  curriculum,
  curriculumCard,
  curriculumLessons,
  curriculumSourceLabel,
  curriculumSourceGroups,
  groupCurriculumSources,
  hasCurriculumAudio,
  instructionClauseKind,
  recitationsForInstruction,
  instructionSegments,
} from "./worshipCurriculum";
import { isCurriculumStage, lessonStageId, WORSHIP_LESSON_IDS } from "./worshipCurriculumIdentity";
import { stepMetaFor, WORSHIP_STEP_META } from "./worshipStepMeta";
import { normalizeLearningState } from "./learningState";
import { parseHash, routeToHash } from "../routing";
import presentation from "./worshipPresentation.json";
import { instructionText } from "./worshipCurriculum";

describe("curriculum links, sources and learning isolation", () => {
  it("prioritizes current-step sources and removes only identical displayed destinations", () => {
    const source = { id: "one", url: "https://example.com/source", title: "First attribution" };
    const alias = { ...source, id: "alias" };
    const differentLabel = { ...source, id: "different", title: "Second attribution" };
    const differentPassage = { ...source, id: "passage", url: `${source.url}#passage` };
    const remaining = [alias, differentLabel, differentPassage];
    const groups = groupCurriculumSources([source, alias], remaining, "en");
    expect(groups.stepSources).toEqual([source]);
    expect(groups.otherSources).toEqual([differentLabel, differentPassage]);
    expect(remaining).toEqual([alias, differentLabel, differentPassage]);
    const lesson = curriculum.lessons.find((lesson) => lesson.id === "P-00")!;
    for (const language of ["ar", "en"] as const) {
      const { stepSources, otherSources } = curriculumSourceGroups(lesson, 0, language);
      const displayed = [...stepSources, ...otherSources].map(
        (entry) => `${entry.url}|${curriculumSourceLabel(entry, language)}`,
      );
      expect(new Set(displayed).size).toBe(displayed.length);
      expect(displayed.filter((entry) => entry.includes("sunnah.com/muslim:498"))).toHaveLength(1);
      expect(stepSources.some((entry) => entry.url.includes("bukhari:6251"))).toBe(true);
    }
  });
  it("keeps the exact instruction text when presenting beginner action groups", () => {
    for (const lesson of curriculum.lessons.filter((lesson) => ["W-00", "P-00"].includes(lesson.id)))
      for (let index = 0; index < lesson.steps.length; index++)
        for (const language of ["ar", "en"] as const) {
          const original = instructionText(lesson, index, language);
          expect(instructionSegments(original).join("")).toBe(original);
        }
  });
  it("separates rinsing from the following face wash while retaining the original connectors", () => {
    const lesson = curriculum.lessons.find((lesson) => lesson.id === "W-00")!;
    const arabic = instructionSegments(instructionText(lesson, 1, "ar"));
    const english = instructionSegments(instructionText(lesson, 1, "en"));
    expect(arabic[0]).toBe("أتمضمض وأستنشق وأستنثر برفق،");
    expect(arabic[1]).toBe(" ثم أغسل وجهي كله.");
    expect(english[0]).toBe("Rinse the mouth, draw water gently into the nose and expel it,");
    expect(english[1]).toBe(" then wash the whole face.");
    expect(arabic.join("")).toBe(instructionText(lesson, 1, "ar"));
    expect(english.join("")).toBe(instructionText(lesson, 1, "en"));
  });
  it("matches recitation aids to their instruction and preserves the exact qualified interim source", () => {
    const lesson = curriculum.lessons.find((lesson) => lesson.id === "P-L")!;
    expect(recitationsForInstruction(lesson, 0).map((card) => card.id)).toEqual(["quran-1", "quran-112"]);
    expect(recitationsForInstruction(lesson, 1).map((card) => card.id)).toEqual([
      "say-in-prayer-ruku-tasbih",
      "say-in-prayer-rising-praise",
      "say-in-prayer-sujud-tasbih",
      "say-in-prayer-between-prostrations-brief",
    ]);
    const interim = curriculumCard("interim-abudawud-832")!;
    const learner = curriculum.lessons.find((lesson) => lesson.id === "A-07")!;
    expect(recitationsForInstruction(lesson, 3)).toEqual([interim]);
    expect(recitationsForInstruction(learner, 1)).toEqual([interim]);
    expect(interim.sourceIds).toEqual(["abudawud:832"]);
    expect(interim.context?.en).toContain("not a permanent substitute");
    expect(interim.assessment?.en).toBe("Hasan — al-Albani");
    expect(hasCurriculumAudio(interim)).toBe(false);
  });
  it("gives a concrete source-checked nullifier instruction while preserving the original and named selection", () => {
    const lesson = curriculum.lessons.find((l) => l.id === "W-B")!;
    const clarification = presentation.clarifications[0]!;
    expect(lesson.steps[2]!.sources).toEqual(clarification.sourceIds);
    for (const language of ["ar", "en"] as const) {
      expect(lesson.steps[2]!.text[language]).toBe(clarification.before[language]);
      expect(instructionText(lesson, 2, language)).toBe(clarification.after[language]);
    }
    expect(clarification.scope).toContain("Not consensus");
  });
  it("moves only four exact-bound methodological comparisons into Sources and falls back on any changed input", () => {
    expect(presentation.edits).toHaveLength(4);
    for (const edit of presentation.edits) {
      const lesson = curriculum.lessons.find((l) => l.id === edit.lessonId)!;
      for (const language of ["ar", "en"] as const) {
        expect(lesson.steps[edit.instruction]!.text[language]).toBe(edit.before[language]);
        expect(edit.before[language].replace(edit.movedToSources[language], "").trim()).toBe(edit.after[language]);
        expect(instructionText(lesson, edit.instruction, language)).toBe(edit.after[language]);
        const changed = {
          ...lesson,
          steps: lesson.steps.map((s, i) =>
            i === edit.instruction ? { ...s, text: { ...s.text, [language]: "changed" } } : s,
          ),
        };
        expect(instructionText(changed, edit.instruction, language)).toBe("changed");
      }
    }
  });
  it("round trips exactly 37 bounded identities and retains legacy guide/book records", () => {
    expect(WORSHIP_LESSON_IDS).toHaveLength(37);
    expect(curriculum.lessons.map((l) => l.id)).toEqual([...WORSHIP_LESSON_IDS]);
    for (const id of WORSHIP_LESSON_IDS) {
      const guideId = id.startsWith("W-") ? "wudu" : "prayer";
      const route = { view: "learning_guide" as const, guideId, guideStageId: lessonStageId(id) };
      expect(parseHash(routeToHash(route)!)).toEqual(route);
      expect(isCurriculumStage(guideId === "wudu" ? "prayer" : "wudu", route.guideStageId)).toBe(false);
    }
    for (const value of [
      "lesson-W-J",
      "lesson-A-10",
      "lesson-P-M",
      "lesson-w-00",
      "lesson-P-00/extra",
      "javascript:alert(1)",
    ])
      expect(isCurriculumStage("prayer", value)).toBe(false);
    expect(
      normalizeLearningState({
        "guide-wudu": {
          bookmarks: ["w07", "lesson-W-E", "lesson-P-00"],
          position: { unitId: "lesson-W-E", offset: 0.5 },
          completed: true,
        },
        "guide-prayer": { bookmarks: ["p03"], position: { unitId: "p03", offset: 0 } },
        "al-mukhtar": { bookmarks: ["p-3"] },
      }),
    ).toEqual({
      "guide-wudu": { bookmarks: ["w07", "lesson-W-E"], position: { unitId: "lesson-W-E", offset: 0.5 } },
      "guide-prayer": { bookmarks: ["p03"], position: { unitId: "p03", offset: 0 } },
      "al-mukhtar": { bookmarks: ["p-3"] },
    });
  });
  it("places each complete recitation at its actual instructional context and never offers fabricated audio", () => {
    const prayer = curriculumLessons("prayer")[0]!;
    expect(recitationsForInstruction(prayer, 2).map((c) => c.id)).toEqual([
      "say-in-prayer-ruku-tasbih",
      "say-in-prayer-rising-praise",
    ]);
    expect(recitationsForInstruction(prayer, 3).some((c) => c.id.startsWith("quran"))).toBe(false);
    expect(recitationsForInstruction(prayer, 7).map((c) => c.id)).toEqual(["say-salam"]);
    expect(hasCurriculumAudio(curriculumCard("funeral-muslim-963a")!)).toBe(false);
    expect(hasCurriculumAudio({ ...curriculumCard("quran-1")!, arabic: "changed" })).toBe(false);
    expect(hasCurriculumAudio(curriculumCard("quran-1")!)).toBe(true);
    expect(hasCurriculumAudio(curriculumCard("say-takbir")!)).toBe(true);
    expect(hasCurriculumAudio(curriculumCard("say-refuge-before-reading")!)).toBe(true);
    expect(hasCurriculumAudio(curriculumCard("say-opening-bukhari-744")!)).toBe(false);
  });
  it("shows identifiable reports and named practical sources without claiming school consensus", () => {
    expect(curriculumSourceLabel({ id: "b", url: "https://sunnah.com/bukhari:159", title: "title" }, "en")).toBe(
      "Sahih al-Bukhari · 159",
    );
    expect(curriculumSourceLabel({ id: "m", url: "https://sunnah.com/muslim:498", title: "title" }, "ar")).toBe(
      "صحيح مسلم · 498",
    );
    expect(
      curriculumSourceLabel({ id: "f", url: "https://binbaz.org.sa/fatwas/4022/example", title: "العنوان" }, "en"),
    ).toBe("Ibn Baz · 4022");
    expect(curriculumSourceLabel({ id: "q", url: "https://quran.com/5/6", title: "المائدة" }, "ar")).toBe("المائدة");
  });
  it("classifies boundary cautions and synchronizes illustration views to clauses without mutating text", () => {
    expect(instructionClauseKind("Wash the right hand and arm including the elbow,")).toBe("action");
    expect(instructionClauseKind("Include the hands; do not start at the wrists and leave them dry.")).toBe("caution");
    expect(instructionClauseKind("أتوقف للتعلم خارج الصلاة؛ لا أستعمل أزرار التطبيق حركات زائدة أثناءها.")).toBe(
      "caution",
    );
    expect(activeSegmentForArtwork("W-00", 1, "face")).toBe(1);
    expect(activeSegmentForArtwork("W-00", 1, "left-arm")).toBe(3);
    expect(activeSegmentForArtwork("P-00", 2, "standing-upright")).toBe(2);
    expect(activeSegmentForArtwork("P-00", 4, "prostration-side")).toBe(1);
  });
  it("provides meaningful bilingual short and full titles for all 37 lessons and 139 steps", () => {
    let totalSteps = 0;
    for (const lesson of curriculum.lessons) {
      expect(WORSHIP_STEP_META[lesson.id]).toHaveLength(lesson.steps.length);
      for (let i = 0; i < lesson.steps.length; i++) {
        totalSteps += 1;
        const meta = stepMetaFor(lesson, i);
        expect(meta.short.ar.trim().length).toBeGreaterThan(1);
        expect(meta.short.en.trim().length).toBeGreaterThan(1);
        expect(meta.title.ar.trim().length).toBeGreaterThan(2);
        expect(meta.title.en.trim().length).toBeGreaterThan(2);
        expect(meta.title.en).not.toMatch(/^Step \d+$/);
        expect(meta.title.ar).not.toMatch(/^الخطوة \d+$/);
      }
    }
    expect(totalSteps).toBe(139);
  });
});
