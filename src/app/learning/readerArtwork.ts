import manifest from "./readerArtwork.json";
import additions from "./readerArtworkAdditions.json";
import part2 from "./readerArtworkPart2.json";
import coverage from "./readerArtworkCoverage.json";
import { artworkForStage, worshipArtworks, type WorshipArtwork } from "./worshipArtwork";
import type { LearningAsset } from "./types";
import type { WorshipGuideId } from "./worshipIdentity";

declare const __READER_ARTWORK_BASE__: string;
export type ReaderArtwork = WorshipArtwork & Partial<Pick<LearningAsset, "mime">>;
export const readerArtworks: Readonly<Record<string, ReaderArtwork>> = {
  ...worshipArtworks,
  ...manifest.images,
  ...additions.images,
  ...part2.images,
};
export const readerArtworkBase =
  typeof __READER_ARTWORK_BASE__ === "string" ? __READER_ARTWORK_BASE__ : "/__learning-assets__/";

export function stageArtworkIds(guide: WorshipGuideId, stage: string): readonly string[] {
  if (!new RegExp(`^${guide === "wudu" ? "w" : "p"}\\d{2}$`).test(stage)) return [];
  const ids =
    (additions.stages as Record<string, string[]>)[stage] ?? (manifest.stages as Record<string, string[]>)[stage];
  if (ids) return ids;
  const legacy = artworkForStage(guide, stage);
  return legacy ? Object.keys(worshipArtworks).filter((id) => worshipArtworks[id] === legacy) : [];
}

export const instructionArtworkIds = (lessonId: string, instruction: number): readonly string[] =>
  (coverage.lessons as Record<string, Record<number, string[]>>)[lessonId]?.[instruction] ??
  (part2.lessons as Record<string, Record<number, string[]>>)[lessonId]?.[instruction] ??
  (additions.lessons as Record<string, Record<number, string[]>>)[lessonId]?.[instruction] ??
  (manifest.lessons as Record<string, string[][]>)[lessonId]?.[instruction] ??
  [];

export function coverArtwork(bookId: string): ReaderArtwork | undefined {
  const id = (manifest.covers as Record<string, string>)[bookId];
  return id ? readerArtworks[id] : undefined;
}
