import { isProgressDayKey } from "../progress";

export type LearningCompletionFamily = "hadith" | "ayah-explanation" | "story";

export interface LearningCompletionFactV1 {
  schemaVersion: 1;
  eventId: string;
  family: LearningCompletionFamily;
  lessonId: string;
  contentRevision: string;
  qualificationVersion: 1;
  completionKind: "explicit-confirmation";
  completedAt: number;
  dayKey: string;
}

export interface LearningCompletionCorrectionV1 {
  schemaVersion: 1;
  correctionId: string;
  eventId: string;
  correctedAt: number;
  reason: "undo" | "content-withdrawn";
}

export interface LearningEligibilityManifest {
  family: LearningCompletionFamily;
  qualificationVersion: 1;
  lessonIds: ReadonlySet<string>;
  contentRevisions: ReadonlySet<string>;
}

export interface LearningMilestoneProjection {
  family: LearningCompletionFamily;
  eligibleLessons: number;
  target: number | null;
  earned: number[];
}

export const LEARNING_TIERS = [3, 5, 10, 20] as const;

const FAMILIES: readonly LearningCompletionFamily[] = ["hadith", "ayah-explanation", "story"];

function boundedId(value: unknown) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 160;
}

function validFact(fact: LearningCompletionFactV1, now: number, manifest: LearningEligibilityManifest) {
  return (
    fact.schemaVersion === 1 &&
    fact.qualificationVersion === 1 &&
    fact.completionKind === "explicit-confirmation" &&
    FAMILIES.includes(fact.family) &&
    fact.family === manifest.family &&
    boundedId(fact.eventId) &&
    boundedId(fact.lessonId) &&
    boundedId(fact.contentRevision) &&
    manifest.lessonIds.has(fact.lessonId) &&
    manifest.contentRevisions.has(fact.contentRevision) &&
    isProgressDayKey(fact.dayKey) &&
    Number.isFinite(fact.completedAt) &&
    fact.completedAt >= 0 &&
    fact.completedAt <= now
  );
}

function validCorrection(correction: LearningCompletionCorrectionV1, now: number) {
  return (
    correction.schemaVersion === 1 &&
    boundedId(correction.correctionId) &&
    boundedId(correction.eventId) &&
    (correction.reason === "undo" || correction.reason === "content-withdrawn") &&
    Number.isFinite(correction.correctedAt) &&
    correction.correctedAt >= 0 &&
    correction.correctedAt <= now
  );
}

export function deriveLearningMilestones(
  facts: readonly LearningCompletionFactV1[],
  corrections: readonly LearningCompletionCorrectionV1[],
  manifest: LearningEligibilityManifest,
  now = Date.now(),
): LearningMilestoneProjection {
  if (!FAMILIES.includes(manifest.family)) {
    return { family: manifest.family, eligibleLessons: 0, target: LEARNING_TIERS[0], earned: [] };
  }
  const withdrawn = new Set(
    corrections.filter((correction) => validCorrection(correction, now)).map((correction) => correction.eventId),
  );
  const lessons = new Set<string>();
  for (const fact of facts) {
    if (!withdrawn.has(fact.eventId) && validFact(fact, now, manifest)) lessons.add(fact.lessonId);
  }
  const eligibleLessons = lessons.size;
  return {
    family: manifest.family,
    eligibleLessons,
    target: LEARNING_TIERS.find((tier) => tier > eligibleLessons) ?? null,
    earned: LEARNING_TIERS.filter((tier) => tier <= eligibleLessons),
  };
}
