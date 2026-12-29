import type { LearningPassageActionItem } from "./readingPassages";
import type { LearningLanguage } from "./types";
import type { ShareItem } from "../share/shareLayout";

/** Keep the complete existing copy payload, including its source, without inventing a count. */
export function passageShareItem(passage: LearningPassageActionItem, language: LearningLanguage): ShareItem {
  return {
    id: passage.id,
    compactText: true,
    arabicText: passage.shareText ?? passage.copyText,
    ...(passage.sourceReference ? { sourceReference: passage.sourceReference } : {}),
    textDirection: language === "ar" ? "rtl" : "ltr",
    language,
    hideRepetition: true,
  };
}
