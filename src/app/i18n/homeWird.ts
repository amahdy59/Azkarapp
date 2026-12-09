import type { AppLanguage } from "../types";
import { translateDictionary } from "./index";

const en = {
  progress: "{done} of {total} azkar",
  styleTitle: "Wird card progress",
  styleHint: "Choose how progress appears on the Home zikr and Quran wird cards.",
  ring: "Icon ring",
  line: "Horizontal line",
};
const ar: typeof en = {
  progress: "{done} من {total} ذكرًا",
  styleTitle: "تقدّم بطاقات الورد",
  styleHint: "اختر طريقة عرض التقدّم في بطاقات الأذكار وورد القرآن على الرئيسية.",
  ring: "حلقة حول الأيقونة",
  line: "خط أفقي",
};

export function homeWirdText(language: AppLanguage, key: Exclude<keyof typeof en, "progress">) {
  return translateDictionary(language === "ar" ? ar : en, key);
}

export function homeWirdProgress(language: AppLanguage, values: { done: string; total: string }) {
  return translateDictionary(language === "ar" ? ar : en, "progress", values);
}
