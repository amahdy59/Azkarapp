import type { AppLanguage } from "../types";
import { translateDictionary } from "./index";

const en = {
  reviewWords: "Review words",
  reviewLeave: "Leave review",
  reviewContinue: "Continue",
  reviewPracticed: "Words practiced today: {count}",
  reviewNextDate: "Next review: {date}",
  reviewNoNextDate: "You’re up to date with word review.",
  reviewChanged: "This review has changed. Your latest practice is shown here.",
  reviewDue: "Revisit words from your daily Qur’an questions.",
  reviewSource: "Source",
  reviewTemporary:
    "Your answers in this review could only be kept in this tab. They’ll be lost if you close or reload it.",
};

const ar: typeof en = {
  reviewWords: "مراجعة الكلمات",
  reviewLeave: "مغادرة المراجعة",
  reviewContinue: "متابعة",
  reviewPracticed: "عدد الكلمات التي راجعتها اليوم: {count}",
  reviewNextDate: "المراجعة التالية: {date}",
  reviewNoNextDate: "أتممت مراجعة الكلمات المستحقة.",
  reviewChanged: "تغيّرت هذه المراجعة. يظهر هنا آخر ما راجعته.",
  reviewDue: "راجع كلمات من أسئلة القرآن اليومية.",
  reviewSource: "المصدر",
  reviewTemporary: "تعذّر حفظ إجابات هذه المراجعة. تبقى في علامة التبويب هذه إلى أن تغلقها أو تعيد تحميلها.",
};

export function wordReviewT(
  language: AppLanguage,
  key: keyof typeof en,
  replacements?: Record<string, string | number>,
) {
  return translateDictionary(language === "ar" ? ar : en, key, replacements);
}
