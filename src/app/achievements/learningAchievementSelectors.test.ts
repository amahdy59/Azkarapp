import { describe, expect, it } from "vitest";
import { deriveLearningMilestones, type LearningCompletionFactV1 } from "./learningAchievementSelectors";

const now = Date.parse("2026-12-28T12:00:00Z");
const manifest = {
  family: "hadith" as const,
  qualificationVersion: 1 as const,
  lessonIds: new Set(["lesson-1", "lesson-2", "lesson-3"]),
  contentRevisions: new Set(["review-v1"]),
};
const fact = (eventId: string, lessonId: string, completedAt = now - 1_000): LearningCompletionFactV1 => ({
  schemaVersion: 1,
  eventId,
  family: "hadith",
  lessonId,
  contentRevision: "review-v1",
  qualificationVersion: 1,
  completionKind: "explicit-confirmation",
  completedAt,
  dayKey: "2026-12-28",
});

describe("learning completion milestone adapter", () => {
  it("counts distinct eligible lessons and suppresses unreachable tiers", () => {
    const result = deriveLearningMilestones(
      [fact("e1", "lesson-1"), fact("e2", "lesson-1"), fact("e3", "lesson-2")],
      [],
      manifest,
      now,
    );
    expect(result).toEqual({ family: "hadith", eligibleLessons: 2, target: 3, earned: [] });
  });

  it("applies corrections before deriving the projection", () => {
    const result = deriveLearningMilestones(
      [fact("e1", "lesson-1"), fact("e2", "lesson-2"), fact("e3", "lesson-3")],
      [{ schemaVersion: 1, correctionId: "c1", eventId: "e2", correctedAt: now, reason: "undo" }],
      manifest,
      now,
    );
    expect(result).toMatchObject({ eligibleLessons: 2, target: 3, earned: [] });
  });

  it("rejects future, obsolete, corrupt and unreviewed facts", () => {
    const result = deriveLearningMilestones(
      [
        fact("future", "lesson-1", now + 1),
        { ...fact("obsolete", "lesson-1"), contentRevision: "review-v2" },
        { ...fact("unknown", "lesson-x"), lessonId: "lesson-x" },
        { ...fact("bad", "lesson-2"), completionKind: "implicit" as never },
      ],
      [],
      manifest,
      now,
    );
    expect(result.eligibleLessons).toBe(0);
  });
});
