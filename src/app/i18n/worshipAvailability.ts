import type { AppLanguage } from "../types";

export const worshipAvailabilityEn = {
  wudu: "Ablution",
  prayer: "Prayer",
  back: "Learn",
  unavailable: "This guide is awaiting review and is not available in this release.",
};
export const worshipAvailabilityAr: Record<keyof typeof worshipAvailabilityEn, string> = {
  wudu: "الوضوء",
  prayer: "الصلاة",
  back: "تعلّم",
  unavailable: "هذا الدليل بانتظار المراجعة، وهو غير متاح في هذا الإصدار.",
};
export const worshipAvailabilityT = (language: AppLanguage, key: keyof typeof worshipAvailabilityEn) =>
  (language === "ar" ? worshipAvailabilityAr : worshipAvailabilityEn)[key];
