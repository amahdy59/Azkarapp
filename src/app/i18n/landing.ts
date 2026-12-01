import type { AppLanguage } from "../types";

const landing = {
  ar: {
    open: "فتح التطبيق",
    tagline: "مساحة هادئة للذِّكر اليومي",
    title: "داوم على أذكارك اليومية.",
    description:
      "اقرأ أذكار الصباح والمساء والنوم بالعربية والإنجليزية، مع عدّاد يساعدك على متابعة التكرار. يمكنك القراءة دون اتصال ومتابعة تقدّمك بخصوصية.",
    start: "ابدأ الأذكار",
    explore: "استكشف المزايا",
    offline: "يعمل دون اتصال",
    rtl: "يدعم القراءة من اليمين إلى اليسار",
    themes: "سمات عرض تراعي سهولة القراءة",
    private: "سجلّ تقدّمك خاص",
    morningGreeting: "صباح الخير",
    begin: "ابدأ يومك بالذِّكر",
    morning: "أذكار الصباح",
    evening: "أذكار المساء",
    sleep: "أذكار النوم",
    count: "عدّاد الأذكار",
    countBody: "اضغط للعدّ واسحب للتنقّل وتابع تقدّمك خلال الجلسة.",
    read: "قراءة واضحة",
    readBody: "اقرأ الذِّكر بالعربية، وأظهر الترجمة أو كتابة النطق عند الحاجة.",
    progress: "متابعة التقدّم",
    progressBody: "راجع نشاطك الأسبوعي وأيام المواظبة بهدوء.",
    footer: "مساحة هادئة للأذكار اليومية.",
  },
  en: {
    open: "Open app",
    tagline: "Daily remembrance, made peaceful",
    title: "Build a lasting azkar habit.",
    description:
      "Morning, Evening, and Sleep remembrance with guided counting, bilingual Arabic and English, offline reading, and private progress tracking.",
    start: "Start remembering",
    explore: "Explore features",
    offline: "Works offline",
    rtl: "Full RTL support",
    themes: "Accessible themes",
    private: "Progress stays private",
    morningGreeting: "Good morning",
    begin: "Begin with remembrance",
    morning: "Morning Azkar",
    evening: "Evening Azkar",
    sleep: "Before Sleep",
    count: "Guided counting",
    countBody: "Tap, swipe, and continue with clear session progress.",
    read: "Read clearly",
    readBody: "Arabic remembrance with optional transliteration and translation.",
    progress: "Gentle progress",
    progressBody: "Weekly activity and streaks without pressure or competition.",
    footer: "a calm space for daily remembrance.",
  },
} as const;

export function landingCopy(language: AppLanguage) {
  return landing[language];
}
