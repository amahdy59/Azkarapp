import { describe, expect, it } from "vitest";
import {
  curriculum,
  curriculumCard,
  curriculumLessons,
  curriculumSourceLabel,
  hasCurriculumAudio,
  recitationsForInstruction,
} from "./worshipCurriculum";
import { isCurriculumStage, lessonStageId, WORSHIP_LESSON_IDS } from "./worshipCurriculumIdentity";
import { normalizeLearningState } from "./learningState";
import { parseHash, routeToHash } from "../routing";
import presentation from "./worshipPresentation.json";
import { instructionText } from "./worshipCurriculum";

describe("curriculum links, sources and learning isolation", () => {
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
});
