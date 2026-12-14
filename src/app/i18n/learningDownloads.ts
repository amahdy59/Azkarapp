import { translateDictionary } from "./index";
import type { AppLanguage } from "../types";

const en = {
  resumeDownload: "Resume saving",
  downloadKeepOpen: "Keep the app open until saving finishes. You can move between screens.",
  downloadSpaceFailed:
    "There is not enough space to finish saving this book. Free some space, then resume. Verified files are kept.",
  downloadStorageFailed:
    "The browser could not save the complete book. Check storage access and available space, then try again. Verified files are kept.",
};
const ar: Record<keyof typeof en, string> = {
  resumeDownload: "متابعة الحفظ",
  downloadKeepOpen: "أبقِ التطبيق مفتوحًا حتى يكتمل الحفظ. يمكنك التنقل بين الشاشات.",
  downloadSpaceFailed:
    "لا توجد مساحة كافية لإكمال حفظ الكتاب. وفّر مساحة ثم تابع الحفظ. احتُفظ بالملفات المتحقّق منها.",
  downloadStorageFailed:
    "تعذّر على المتصفح حفظ الكتاب كاملًا. تحقق من السماح بالتخزين والمساحة المتاحة ثم حاول مجددًا. احتُفظ بالملفات المتحقّق منها.",
};

export function learningDownloadT(language: AppLanguage, key: keyof typeof en) {
  return translateDictionary(language === "ar" ? ar : en, key);
}
