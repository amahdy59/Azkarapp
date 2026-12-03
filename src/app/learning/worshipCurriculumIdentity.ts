import type { WorshipGuideId } from "./worshipIdentity";

/** Additive identities: legacy w00/p00 links and saved records keep their meaning. */
export const WORSHIP_LESSON_IDS = [
  "W-00",
  "W-A",
  "W-B",
  "W-C",
  "W-D",
  "W-E",
  "W-F",
  "W-G",
  "W-H",
  "W-I",
  "P-00",
  "P-A",
  "P-B",
  "P-C",
  "P-D",
  "P-E",
  "P-F",
  "P-G",
  "P-H",
  "P-I",
  "P-J",
  "P-K",
  "P-L",
  "S-A",
  "S-B",
  "S-C",
  "S-D",
  "S-E",
  "A-01",
  "A-02",
  "A-03",
  "A-04",
  "A-05",
  "A-06",
  "A-07",
  "A-08",
  "A-09",
] as const;
export type WorshipLessonId = (typeof WORSHIP_LESSON_IDS)[number];
export const lessonStageId = (id: WorshipLessonId) => `lesson-${id}`;
export function isCurriculumStage(guide: WorshipGuideId, value: unknown): value is string {
  if (value === "lessons") return true;
  return (
    typeof value === "string" &&
    WORSHIP_LESSON_IDS.some(
      (id) => value === lessonStageId(id) && (guide === "wudu" ? id.startsWith("W-") : !id.startsWith("W-")),
    )
  );
}
