import content from "./worshipContent.json";

import type { WorshipGuideId } from "./worshipIdentity";
export { WORSHIP_GUIDES, isWorshipGuide, isWorshipStage, type WorshipGuideId } from "./worshipIdentity";
declare const __LEARNING_REVIEW__: boolean;
export const worshipReviewAvailable = () =>
  import.meta.env.DEV || (typeof __LEARNING_REVIEW__ !== "undefined" && __LEARNING_REVIEW__);
export const worshipStages = (guide: WorshipGuideId) => content.stages.filter((stage) => stage.module === guide);
export const worshipClip = (id: string) => content.clips.find((clip) => clip.id === id);
export const worshipSources = (ids: readonly string[]) => content.sources.filter((source) => ids.includes(source.id));
export const guideStateId = (guide: WorshipGuideId) => `guide-${guide}` as const;
