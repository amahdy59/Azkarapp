import { isCurriculumStage } from "./worshipCurriculumIdentity";

export type WorshipGuideId = "wudu" | "prayer";
export const WORSHIP_GUIDES: readonly WorshipGuideId[] = ["wudu", "prayer"];
export const isWorshipGuide = (value: unknown): value is WorshipGuideId => value === "wudu" || value === "prayer";
export const guideStateId = (guide: WorshipGuideId) => `guide-${guide}` as const;
export function isWorshipStage(guide: WorshipGuideId, value: unknown): value is string {
  if (isCurriculumStage(guide, value)) return true;
  if (typeof value !== "string" || !/^[wp]\d{2}$/.test(value)) return false;
  return value[0] === (guide === "wudu" ? "w" : "p") && Number(value.slice(1)) <= (guide === "wudu" ? 13 : 18);
}
