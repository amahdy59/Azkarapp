import { quranWordQuizDay } from "../content/quranWordQuizDay";

export const DAILY_HADITH_PACK_ID = "daily-hadith-c-2026-12-27-v1";
/** Fixed order is part of this edition, never inferred from an updated provider list. */
export const DAILY_HADITH_IDS = [
  "4563",
  "66512",
  "66513",
  "66514",
  "66515",
  "66516",
  "4211",
  "66517",
  "66518",
  "66519",
  "66520",
  "4714",
  "5437",
  "4709",
  "66521",
  "66522",
  "66523",
  "66524",
  "66525",
  "66526",
  "4810",
  "4558",
  "66527",
  "66529",
  "66530",
  "4706",
  "4801",
  "66533",
  "66534",
  "4704",
].map((id) => `hadeethenc-${id}`);

type Bilingual<T> = { ar: T; en: T };
export interface DailyHadithText {
  title: string;
  hadeeth: string;
  explanation: string;
  grade: string;
  attribution: string;
}
export interface DailyHadithItem extends Bilingual<DailyHadithText> {
  id: string;
  providerId: string;
  collection: "bukhari" | "muslim" | "tirmidhi" | "abudawud";
  number: string;
  collectionUrl: string;
  sourceUrl: string;
  gradeAuthority: string;
  reference: string;
}
export interface DailyHadithPack {
  schema: 1;
  id: string;
  reviewedOn: string;
  provider: string;
  termsUrl: string;
  apiSnapshot: string;
  publisherVersions: Bilingual<{
    version: string;
    notice: string;
    downloadUrl: string;
    checkUrl: string;
    archiveSha256: string;
  }>;
  items: DailyHadithItem[];
}
export interface DailyHadithTarget {
  packId: string;
  itemId: string;
  day: string;
}

/** Local civil midnight, shared with the existing quiz; no prayer-location timezone. */
export function dailyHadithTarget(now: Date): DailyHadithTarget | null {
  if (!Number.isFinite(now.getTime())) return null;
  const day = quranWordQuizDay(now);
  const offset = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.UTC(2026, 11, 27)) / 86_400_000);
  const index = ((offset % DAILY_HADITH_IDS.length) + DAILY_HADITH_IDS.length) % DAILY_HADITH_IDS.length;
  return { packId: DAILY_HADITH_PACK_ID, itemId: DAILY_HADITH_IDS[index]!, day };
}

const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0 && value.length < 30_000 && !/<\/?[a-z][^>]*>/iu.test(value);

/** Only this reviewed immutable edition is accepted. A replacement needs renewed source review. */
export function parseDailyHadithPack(value: unknown): DailyHadithPack {
  if (
    !object(value) ||
    value.schema !== 1 ||
    value.id !== DAILY_HADITH_PACK_ID ||
    value.provider !== "HadeethEnc.com" ||
    value.reviewedOn !== "2026-12-27" ||
    value.termsUrl !== "https://hadeethenc.com/en/api-docs" ||
    !text(value.apiSnapshot) ||
    !object(value.publisherVersions) ||
    !Array.isArray(value.items) ||
    value.items.length !== DAILY_HADITH_IDS.length
  )
    throw new Error("Unavailable Hadith edition");
  for (const language of ["ar", "en"] as const) {
    const edition = value.publisherVersions[language];
    const version = language === "ar" ? "1.9.0" : "1.25.0";
    if (
      !object(edition) ||
      edition.version !== version ||
      !text(edition.notice) ||
      !edition.notice.includes(`(v${version})`) ||
      edition.downloadUrl !== `https://hadeethenc.com/en/browse/download/${language}` ||
      edition.checkUrl !== `https://hadeethenc.com/en/check/${language}/v${version}` ||
      typeof edition.archiveSha256 !== "string" ||
      !/^[a-f0-9]{64}$/u.test(edition.archiveSha256)
    )
      throw new Error("Unavailable Hadith source edition");
  }
  value.items.forEach((item, index) => {
    if (
      !object(item) ||
      item.id !== DAILY_HADITH_IDS[index] ||
      typeof item.providerId !== "string" ||
      item.id !== `hadeethenc-${item.providerId}` ||
      item.gradeAuthority !== "HadeethEnc.com" ||
      item.sourceUrl !== `https://hadeethenc.com/en/browse/hadith/${item.providerId}` ||
      !text(item.reference) ||
      typeof item.collection !== "string" ||
      !["bukhari", "muslim", "tirmidhi", "abudawud"].includes(item.collection) ||
      typeof item.number !== "string" ||
      !/^\d+$/u.test(item.number) ||
      typeof item.collectionUrl !== "string" ||
      !new RegExp(`^https://sunnah\\.com/${item.collection}:${item.number}[a-z]?$`, "u").test(item.collectionUrl)
    )
      throw new Error("Unavailable Hadith identity");
    for (const language of ["ar", "en"] as const) {
      const translation = item[language];
      if (
        !object(translation) ||
        !["title", "hadeeth", "explanation", "grade", "attribution"].every((key) => text(translation[key])) ||
        translation.grade !== (language === "ar" ? "صحيح" : "Authentic")
      )
        throw new Error("Unreviewed Hadith reading");
    }
  });
  return value as unknown as DailyHadithPack;
}

/** Deferred JS resource is covered by the existing installation precache; no live provider reads. */
export async function loadDailyHadithPack(): Promise<DailyHadithPack> {
  const { default: data } = await import("../content/dailyLearning/hadithC.data.json");
<<<<<<< HEAD
  // Production packaging resolves the same reviewed JSON from lossless local bytes.
  return parseDailyHadithPack(await data);
=======
  return parseDailyHadithPack(data);
>>>>>>> codex/parallel-integration-20261227
}

export function resolveDailyHadith(pack: DailyHadithPack, target: DailyHadithTarget): DailyHadithItem | undefined {
  if (target.packId !== pack.id) return undefined;
  return pack.items.find((item) => item.id === target.itemId);
}
