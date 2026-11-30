import manifest from "./worshipArtwork.json";
import { isWorshipStage, type WorshipGuideId } from "./worshipIdentity";

declare const __LEARNING_ASSET_BASE__: string;
export interface WorshipArtwork {
  path: string;
  sha256: string;
  bytes: number;
  width: number;
  height: number;
  alt: { ar: string; en: string };
  detail: { ar: string; en: string };
  focus: { x: number; y: number; scale: number };
}
export const worshipArtworks: Readonly<Record<string, WorshipArtwork>> = manifest.images;
export const WORSHIP_STAGE_IMAGES: Record<WorshipGuideId, readonly (string | null)[]> = {
  wudu: Array.from({ length: 14 }, () => null),
  prayer: [
    null,
    "owner-raised-hands",
    "owner-standing",
    "owner-standing",
    "owner-standing",
    null,
    null,
    null,
    null,
    null,
    "owner-standing",
    null,
    null,
    null,
    null,
    null,
    "owner-standing",
    null,
    null,
  ],
};
export function artworkForStage(guide: WorshipGuideId, stage: string): WorshipArtwork | undefined {
  if (!isWorshipStage(guide, stage)) return undefined;
  const id = WORSHIP_STAGE_IMAGES[guide][Number(stage.slice(1))];
  return id ? worshipArtworks[id] : undefined;
}
export function worshipArtworkUrl(artwork: WorshipArtwork) {
  const base = typeof __LEARNING_ASSET_BASE__ === "undefined" ? "/__learning-assets__/" : __LEARNING_ASSET_BASE__;
  return `${base.replace(/\/?$/, "/")}${artwork.path}`;
}
