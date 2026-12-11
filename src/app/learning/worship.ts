import { getWorshipRuntimeData } from "./worshipRuntimeData";
import { type WorshipGuideId } from "./worshipIdentity";

export { WORSHIP_GUIDES, guideStateId, isWorshipGuide, isWorshipStage, type WorshipGuideId } from "./worshipIdentity";
export const worshipReviewAvailable = () => true;
export const worshipStages = (guide: WorshipGuideId) =>
  getWorshipRuntimeData().content.stages.filter((stage) => stage.module === guide);
export const worshipClip = (id: string) => getWorshipRuntimeData().content.clips.find((clip) => clip.id === id);
export const worshipSources = (ids: readonly string[]) =>
  getWorshipRuntimeData().content.sources.filter((source) => ids.includes(source.id));
