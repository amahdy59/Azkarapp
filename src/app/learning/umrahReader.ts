import references from "./umrahReaderReferences.json";
import { learningT } from "../i18n/learning";
import type { LearningLanguage } from "./types";

export const umrahSections = [
  { page: 1, end: 16, label: "umrahOrientation", artwork: 1 },
  { page: 17, end: 34, label: "umrahIhram", artwork: 1 },
  { page: 35, end: 42, label: "umrahTawaf", artwork: 2 },
  { page: 43, end: 45, label: "umrahSai", artwork: 5 },
  { page: 46, end: 51, label: "umrahFinish", artwork: 6 },
  { page: 52, end: 69, label: "umrahMistakes", artwork: 2 },
  { page: 70, end: 90, label: "umrahMadinah", artwork: 3 },
  { page: 91, end: 117, label: "umrahSupplications", artwork: 4 },
  { page: 118, end: 138, label: "umrahAdvice", artwork: 1 },
] as const;

const collectionKeys = {
  bukhari: "refBukhari",
  muslim: "refMuslim",
  abudawud: "refAbuDawud",
  tirmidhi: "refTirmidhi",
  ibnmajah: "refIbnMajah",
  nasai: "refNasai",
  "nasai-kubra": "refNasaiKubra",
  ahmad: "refAhmad",
  hakim: "refHakim",
  ibnhibban: "refIbnHibban",
  diya: "refDiya",
  "tabarani-kabir": "refTabarani",
  "ahmad-islamweb": "refAhmad",
  ibnsunni: "refIbnSunni",
  adab: "refAdab",
  quran: "refQuran",
} as const;

export function umrahPageReferences(page: number, language: LearningLanguage) {
  const row = references.pages.find(([number]) => number === page);
  if (!row) return [];
  return (row[1] as number[]).map((index) => {
    const entry = references.links[index]!;
    const id = typeof entry === "string" ? entry : entry[0]!;
    const url =
      typeof entry === "string"
        ? id.startsWith("quran:")
          ? `https://quran.com/${id.slice(6).replace(":", "/")}`
          : `https://sunnah.com/${id}`
        : entry[1]!;
    const separator = id!.indexOf(":");
    const collection = id!.slice(0, separator) as keyof typeof collectionKeys;
    const number = id!.slice(separator + 1);
    return {
      id: id!,
      url: url!,
      label: collectionKeys[collection] ? learningT(language, collectionKeys[collection]) + " " + number : id!,
    };
  });
}

export function umrahOriginalPageUrl(page: number) {
  return page >= 1 && page <= 138 && Number.isInteger(page) ? `${references.original}#page=${page}` : undefined;
}
