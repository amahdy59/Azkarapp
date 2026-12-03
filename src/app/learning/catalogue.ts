import data from "./catalogue.json";
import {
  pack as fullUmrahPack,
  images as fullUmrahImages,
} from "../../../docs/learning/source-editions/umrah-full-runtime.json";
import sourceEnglish from "../../../docs/learning/source-editions/english-source-runtime.json";
import { pack as umrahCurrentReaderPack } from "../../../docs/learning/source-editions/umrah-current-reader.json";
import umrahCurrentPdfs from "../../../docs/learning/source-editions/umrah-current-pdfs.json";
import { learningT } from "../i18n/learning";
import type { AppLanguage } from "../types";
import type { LearningResource, LearningResourceId, LearningLanguage, LearningAsset } from "./types";

declare const __LEARNING_REVIEW__: boolean;
/** Compact addressed metadata avoids repeating each 64-character digest. */
function fullSourceAsset([digest, bytes, extension]: readonly (string | number)[]): LearningAsset {
  const sha256 = String(digest);
  return {
    path: `${sha256}.${extension}`,
    sha256,
    bytes: Number(bytes),
    mime: extension === "bin" ? "application/gzip" : extension === "pdf" ? "application/pdf" : "image/png",
  };
}
const fullResource = {
  id: "dalil-al-mutamir-full",
  kind: "book",
  language: "ar",
  pack: fullSourceAsset(fullUmrahPack),
  images: fullUmrahImages.map(fullSourceAsset),
  pdfs: {
    light: fullSourceAsset(umrahCurrentPdfs.ar.light),
    dark: fullSourceAsset(umrahCurrentPdfs.ar.dark),
    navy: fullSourceAsset(umrahCurrentPdfs.ar.navy),
  },
} as const;

export const LEARNING_IDS: readonly LearningResourceId[] = [
  "al-mukhtar",
  "dalil-al-mutamir-full",
  "dalil-al-mutamir",
  "al-wird-an-nabawi",
];
const labels = {
  "al-mukhtar": "mukhtar",
  "dalil-al-mutamir": "mutamir",
  "al-wird-an-nabawi": "wird",
  "dalil-al-mutamir-full": "fullMutamir",
} as const;

/** Metadata for removal-only management of previously cached editions. Never a reading catalogue. */
export function allLearningEditions(language: AppLanguage): LearningResource[] {
  // The generated catalogue begins with Al-Mukhtar; retain its order and insert
  // the full Umrah source immediately before the existing abridgement.
  const english = sourceEnglish.map((item) => ({
    id: item.id,
    title: item.title,
    author: item.author,
    language: "en",
    status: item.id === "dalil-al-mutamir-full" ? undefined : "draft-for-review",
    reviewOnly: item.id === "dalil-al-mutamir-full" ? undefined : true,
    pack: fullSourceAsset(item.id === "dalil-al-mutamir-full" ? umrahCurrentReaderPack : item.pack),
    previousPacks:
      item.id === "dalil-al-mutamir-full" && item.pack[0] !== umrahCurrentReaderPack[0]
        ? [fullSourceAsset(item.pack)]
        : undefined,
    images: (item.id === "dalil-al-mutamir-full" ? fullUmrahImages : item.images).map(fullSourceAsset),
    pdfs: {
      light: fullSourceAsset(item.id === "dalil-al-mutamir-full" ? umrahCurrentPdfs.en.light : item.pdfs.light),
      dark: fullSourceAsset(item.id === "dalil-al-mutamir-full" ? umrahCurrentPdfs.en.dark : item.pdfs.dark),
      navy: fullSourceAsset(item.id === "dalil-al-mutamir-full" ? umrahCurrentPdfs.en.navy : item.pdfs.navy),
    },
  }));
  return [data[0]!, fullResource, ...data.slice(1), ...english].map((item) => ({
    ...item,
    id: item.id as LearningResourceId,
    kind: "book" as const,
    language: item.language as LearningLanguage,
    status: "status" in item && item.status ? ("draft-for-review" as const) : undefined,
    reviewOnly: "reviewOnly" in item && item.reviewOnly ? (true as const) : undefined,
    title: "title" in item ? String(item.title) : learningT(language, `${labels[item.id as LearningResourceId]}Title`),
    author:
      "author" in item
        ? String(item.author)
        : learningT(language, item.id === "al-wird-an-nabawi" ? "uwaishizAuthor" : "utairAuthor"),
  }));
}

export function learningEditions(language: AppLanguage): LearningResource[] {
  const review = import.meta.env.DEV || (typeof __LEARNING_REVIEW__ !== "undefined" && __LEARNING_REVIEW__);
  // Owner accepts the full Arabic source and completed English adaptation for
  // review after publication. Future unfinished English editions stay gated.
  return allLearningEditions(language).filter(
    (item) =>
      (!item.reviewOnly || review) &&
      (item.language === "ar" || !item.status || review || item.id === "dalil-al-mutamir"),
  );
}

export function isLearningResourceAvailable(resource: Pick<LearningResource, "id" | "language">) {
  return learningEditions("ar").some((item) => item.id === resource.id && item.language === resource.language);
}

export function learningCatalogue(language: AppLanguage, contentLanguage: LearningLanguage = "ar"): LearningResource[] {
  return learningEditions(language).filter((item) => item.language === contentLanguage);
}

export function learningDescription(language: AppLanguage, id: LearningResourceId) {
  return learningT(language, `${labels[id]}Description`);
}

/** Never substitute another book or consult a hidden edition for recovery. */
export function resolveLearningResource(
  language: AppLanguage,
  id: LearningResourceId,
  requested: LearningLanguage,
  available = learningEditions(language),
): LearningResource | undefined {
  return (
    available.find((item) => item.id === id && item.language === requested) ||
    available.find((item) => item.id === id && item.language === "ar")
  );
}

export function learningEditionNotice(language: AppLanguage, resource: LearningResource, detail = false) {
  const key =
    resource.id === "dalil-al-mutamir-full"
      ? "fullUmrahReview"
      : resource.language === "en" && resource.id !== "dalil-al-mutamir"
        ? "sourceEnglish"
        : resource.status === "draft-for-review"
          ? resource.language === "en" && resource.id === "dalil-al-mutamir"
            ? "englishDraft"
            : "reviewCopy"
          : resource.id === "dalil-al-mutamir" && resource.language === "ar"
            ? "umrahScope"
            : undefined;
  return key
    ? learningT(language, detail ? key : (`${key}Short` as const)) +
        (detail ? ` ${learningT(language, "fiqhScope")}` : "")
    : undefined;
}
