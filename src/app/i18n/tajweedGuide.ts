import type { AppLanguage } from "../types";
import { translateDictionary } from "./index";

const RAW_COPY =
  "tabLabel|Tajweed|التجويد;;" +
  "modeHint|Colour pronunciation rules|تلوين أحكام التجويد;;" +
  "openGuide|Color legend & guide|دليل الألوان والأحكام;;" +
  "guideHint|Rules, examples & occurrences|الأحكام والأمثلة والمواضع;;" +
  "interactiveTitle|Interactive Tajweed|التجويد التفاعلي;;" +
  "interactiveHint|Tap words for rule help|اضغط على الكلمات للشرح;;" +
  "highlightTitle|Highlighting style|نمط التمييز;;" +
  "highlightNone|None|بلا تمييز;;" +
  "highlightLetter|Letters|الحروف;;" +
  "highlightWord|Word|الكلمة;;" +
  "highlightAyah|Ayah|الآية;;" +
  "highlightWordAyah|Word + Ayah|الكلمة والآية;;" +
  "highlightHint|Keeps letter hues without shift|يحفظ ألوان الحروف دون إزاحة;;" +
  "focusTitle|Focus on rules|التركيز على أحكام محددة;;" +
  "focusHint|Other rules use default ink|باقي الأحكام بلون المصحف;;" +
  "focusClear|Show all|عرض الكل;;" +
  "occurrenceLabel|Occurrences|المواضع بالصفحة;;" +
  "occurrenceProgress|{current} of {total}|{current} من {total};;" +
  "occurrenceNone|No matches on page|لا توجد مواضع بالصفحة;;" +
  "occurrencePrev|Previous|السابق;;" +
  "occurrenceNext|Next|التالي;;" +
  "showExplanationsTitle|Show explanations|إظهار الشرح;;" +
  "showExplanationsHint|Show pronunciation notes|عرض شرح النطق بالنافذة;;" +
  "followRecitationTitle|Follow recitation|متابعة التلاوة;;" +
  "followRecitationHint|Sync with audio|مزامنة التمييز مع التلاوة;;" +
  "followRecitationUnavailable|Syncs with timings|يتزامن مع توفر التوقيت;;" +
  "explanationLangTitle|Explanation language|لغة الشرح;;" +
  "explanationLangApp|App|التطبيق;;" +
  "explanationLangAr|العربية|العربية;;" +
  "explanationLangEn|English|English;;" +
  "resetButton|Reset Tajweed|إعادة تعيين التجويد;;" +
  "resetDone|Defaults restored|تمت استعادة الإعدادات;;" +
  "guideTitle|Tajweed colour guide|دليل ألوان التجويد;;" +
  "guideAllTab|All rules|جميع الأحكام;;" +
  "guidePageTab|On this page|أحكام هذه الصفحة;;" +
  "guidePageEmpty|Turn on Tajweed to list rules|فعّل التجويد لعرض أحكام الصفحة;;" +
  "guideOccurrencesCount|{count} on page|بالصفحة: {count};;" +
  "guideFocusRule|Focus|تمييز;;" +
  "guideFocusedRule|Focused|مُميّز;;" +
  "guideDetails|Details|التفاصيل;;" +
  "guideHideDetails|Hide|إخفاء;;" +
  "guideExampleLabel|Example|مثال;;" +
  "guideHowToLabel|How to read|النطق;;" +
  "guideListenExample|Listen|استمع;;" +
  "popoverTajweedTab|Tajweed|التجويد;;" +
  "popoverMeaningsTab|Meanings|المعاني;;" +
  "popoverHighlightSimilar|Highlight similar|تمييز المشابه;;" +
  "popoverPlayWord|Listen to this word|استمع إلى هذه الكلمة;;" +
  "popoverNoStudyDetail|Mushaf colour group rule|حكم ضمن ألوان المصحف;;" +
  "popoverClose|Close|إغلاق;;" +
  "popoverHeaderLabel|Tajweed|التجويد";

export type TajweedGuideCopyKey =
  | "tabLabel"
  | "modeHint"
  | "openGuide"
  | "guideHint"
  | "interactiveTitle"
  | "interactiveHint"
  | "highlightTitle"
  | "highlightNone"
  | "highlightLetter"
  | "highlightWord"
  | "highlightAyah"
  | "highlightWordAyah"
  | "highlightHint"
  | "focusTitle"
  | "focusHint"
  | "focusClear"
  | "occurrenceLabel"
  | "occurrenceProgress"
  | "occurrenceNone"
  | "occurrencePrev"
  | "occurrenceNext"
  | "showExplanationsTitle"
  | "showExplanationsHint"
  | "followRecitationTitle"
  | "followRecitationHint"
  | "followRecitationUnavailable"
  | "explanationLangTitle"
  | "explanationLangApp"
  | "explanationLangAr"
  | "explanationLangEn"
  | "resetButton"
  | "resetDone"
  | "guideTitle"
  | "guideAllTab"
  | "guidePageTab"
  | "guidePageEmpty"
  | "guideOccurrencesCount"
  | "guideFocusRule"
  | "guideFocusedRule"
  | "guideDetails"
  | "guideHideDetails"
  | "guideExampleLabel"
  | "guideHowToLabel"
  | "guideListenExample"
  | "popoverTajweedTab"
  | "popoverMeaningsTab"
  | "popoverHighlightSimilar"
  | "popoverPlayWord"
  | "popoverNoStudyDetail"
  | "popoverClose"
  | "popoverHeaderLabel";

const dictionaries: Record<AppLanguage, Record<string, string>> = { en: {}, ar: {} };
for (const line of RAW_COPY.split(";;")) {
  const [k, en, ar] = line.split("|");
  dictionaries.en[k!] = en!;
  dictionaries.ar[k!] = ar!;
}

export function tajweedGuideText(
  language: AppLanguage,
  key: TajweedGuideCopyKey,
  params?: Record<string, string | number>,
) {
  return translateDictionary(dictionaries[language] as Record<TajweedGuideCopyKey, string>, key, params);
}
