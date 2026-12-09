import type { DailyEvidence } from "../dailyEvidence";
import { reminderText } from "../i18n/reminderReadings";
import type { AppLanguage } from "../types";
import type { ShareItem } from "./shareLayout";

/** Display attribution without rewriting the reviewed quotation or mislabelling reports. */
export function reminderAttribution(evidence: DailyEvidence): string | undefined {
  if (evidence.isQuran || evidence.companionReport || evidence.reportedAction) return undefined;
  const text = `${evidence.narrator ?? ""} ${evidence.hadith}`.normalize("NFD").replace(/\p{M}/gu, "");
  if (/رسول الله|النبي|نبي الله|Prophet|Messenger of Allah/iu.test(text)) return undefined;
  return reminderText(evidence.hadithInArabic ? "ar" : "en", "home.prophetSaid");
}

export function formatReminderSourceReference(evidence: DailyEvidence): string {
  const authenticity = evidence.authenticity.trim().replace(/[.。]+$/u, "");
  const sourceReference = evidence.sourceReference?.trim().replace(/[.。]+$/u, "");
  if (!sourceReference) return evidence.authenticity;
  if (!authenticity || authenticity.includes(sourceReference)) return sourceReference;

  // Avoid repeating the primary collection name when authenticity says e.g.
  // "Sahih al-Bukhari and Sahih Muslim" alongside "Sahih al-Bukhari 5009".
  const collectionPrefix = sourceReference.replace(/\s+[0-9٠-٩].*$/u, "").trim();
  if (collectionPrefix && authenticity.includes(collectionPrefix)) {
    const remainder = authenticity
      .replace(collectionPrefix, "")
      .replace(/^\s*(?:and|و|،|,|·|—|-)+\s*/iu, "")
      .trim();
    if (!remainder) return sourceReference;
    const secondary = /^Muslim|مسلم/iu.test(remainder)
      ? /^(?:Sahih|صحيح)/u.test(remainder)
        ? remainder
        : evidence.hadithInArabic
          ? `صحيح ${remainder}`
          : `Sahih ${remainder}`
      : remainder;
    return evidence.hadithInArabic ? `${sourceReference} · و${secondary}` : `${sourceReference} · ${secondary}`;
  }

  return `${sourceReference} · ${authenticity}`;
}

export function reminderToShareItem(evidence: DailyEvidence, language: AppLanguage): ShareItem {
  const attribution = [evidence.narrator?.trim(), reminderAttribution(evidence)].filter(Boolean).join(" ") || undefined;
  return {
    id: evidence.evidenceId ?? evidence.zikrId ?? evidence.canonicalKey ?? "home-reminder",
    canonicalKey: evidence.canonicalKey,
    attribution,
    arabicText: evidence.hadith,
    textDirection: evidence.hadithInArabic ? "rtl" : "ltr",
    quranText: evidence.isQuran,
    hideRepetition: true,
    title: evidence.title,
    translation: evidence.translationForSharing ?? evidence.translation,
    benefit: evidence.meaning ?? evidence.benefit,
    sourceReference: formatReminderSourceReference(evidence),
    readingUrl: evidence.sourceUrl,
    language,
  };
}
