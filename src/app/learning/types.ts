/** Resource identity is independent of navigation placement and publication format. */
export type LearningResourceKind = "book" | "guide" | "hadith-collection";
export type LearningResourceId = "al-mukhtar" | "dalil-al-mutamir" | "al-wird-an-nabawi" | "dalil-al-mutamir-full";
export type LearningLanguage = "ar" | "en";
export type LearningEditionId = LearningResourceId | "dalil-al-mutamir:en";
/** Keep legacy Arabic record/cache identities intact. */
export function learningEditionId(resource: { id: LearningResourceId; language: LearningLanguage }): LearningEditionId {
  return resource.language === "en" && resource.id === "dalil-al-mutamir" ? "dalil-al-mutamir:en" : resource.id;
}
export type PdfEdition = "light" | "dark" | "navy";

export interface LearningAsset {
  path: string;
  sha256: string;
  bytes: number;
  mime: string;
}

export interface LearningResource {
  id: LearningResourceId;
  kind: LearningResourceKind;
  language: LearningLanguage;
  status?: "draft-for-review";
  /** Complete source review editions stay unavailable in ordinary production. */
  reviewOnly?: true;
  title: string;
  author: string;
  pack: LearningAsset;
  /** Known earlier text packs; cache-only recovery never guesses another edition. */
  previousPacks?: LearningAsset[];
  images: LearningAsset[];
  pdfs: Record<PdfEdition, LearningAsset>;
}

/** No raw HTML, CSS, events, arbitrary URLs or executable SVG enters the reader. */
export type LearningNode =
  | string
  | {
      tag: string;
      className?: string;
      target?: string;
      asset?: string;
      alt?: string;
      artwork?: number;
      lang?: LearningLanguage;
      dir?: "rtl" | "ltr";
      scope?: "col" | "row";
      href?: string;
      diagram?: "tawaf" | "sai" | "tawaf-landmarks" | "sai-route";
      label?: string;
      children: LearningNode[];
    };

export interface LearningUnit {
  id: string;
  title: string;
  sourcePage: number;
  nodes: LearningNode[];
  text: string;
}

export interface LearningPack {
  previousEdition?: true;
  schema: 1;
  resourceId: LearningResourceId;
  language: LearningLanguage;
  units: LearningUnit[];
  contents: { title: string; unitId: string }[];
}
