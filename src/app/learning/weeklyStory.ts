import { quranWordQuizDay } from "../content/quranWordQuizDay";

export interface WeeklyStory {
  id: string;
  hadithNumber: number;
  title: { ar: string; en: string };
  sourceSummary: { ar: string; en: string };
  applicationNote: { ar: string; en: string };
  sourceUrl: string;
  canonicalReferenceUrl: string;
  verificationUrl: string;
}

/** Four short, source-bound readings reused from the reviewed Nawawi pack. */
export const WEEKLY_STORIES: readonly WeeklyStory[] = [
  {
    id: "jibril-teaches-the-religion",
    hadithNumber: 2,
    title: { ar: "جبريل يعلّم الدين بالسؤال", en: "Jibril teaches through questions" },
    sourceSummary: {
      ar: "جاء رجل لا تُرى عليه آثار السفر، فسأل النبي ﷺ عن الإسلام والإيمان والإحسان، ثم عُرف أنه جبريل جاء يعلّم الناس دينهم.",
      en: "A man asked the Prophet about Islam, faith, and excellence. After he left, the Prophet explained that he was Jibril, who had come to teach the people their religion.",
    },
    applicationNote: {
      ar: "يمكن أن يكون السؤال الهادئ طريقًا إلى تعلّم واضح؛ اختر اليوم سؤالًا واحدًا موثوق المصدر.",
      en: "A calm question can open a clear path to learning; choose one trustworthy question to study today.",
    },
    sourceUrl: "https://hadeethenc.com/en/browse/hadith/4563",
    canonicalReferenceUrl: "https://sunnah.com/nawawi40/2",
    verificationUrl: "https://dorar.net/hadith/search?q=%D8%AD%D8%AF%D9%8A%D8%AB%20%D8%AC%D8%A8%D8%B1%D9%8A%D9%84",
  },
  {
    id: "ibn-abbas-young-companion",
    hadithNumber: 19,
    title: { ar: "وصية نبوية لغلام", en: "A prophetic lesson for a young companion" },
    sourceSummary: {
      ar: "قال النبي ﷺ لابن عباس: «يا غلام، إني أعلّمك كلمات»، ثم وجّهه إلى حفظ حدود الله والاستعانة به.",
      en: "The Prophet told Ibn Abbas, “Young man, I will teach you some words,” then guided him to observe Allah’s limits and seek His help.",
    },
    applicationNote: {
      ar: "اجعل التعلّم قريبًا من العمل: اكتب توجيهًا واحدًا ستستحضره في موقف اليوم.",
      en: "Keep learning close to practice: write one piece of guidance you will remember in a situation today.",
    },
    sourceUrl: "https://hadeethenc.com/en/browse/hadith/66522",
    canonicalReferenceUrl: "https://sunnah.com/nawawi40/19",
    verificationUrl:
      "https://dorar.net/hadith/search?q=%D9%8A%D8%A7%20%D8%BA%D9%84%D8%A7%D9%85%20%D8%A5%D9%86%D9%8A%20%D8%A3%D8%B9%D9%84%D9%85%D9%83%20%D9%83%D9%84%D9%85%D8%A7%D8%AA",
  },
  {
    id: "many-forms-of-charity",
    hadithNumber: 25,
    title: { ar: "أبواب كثيرة للصدقة", en: "Many doors of charity" },
    sourceSummary: {
      ar: "سأل أصحاب النبي ﷺ عن أجر الصدقة، فبيّن لهم أن التسبيح والتكبير والتحميد والأمر بالمعروف صدقات.",
      en: "The companions asked about the reward of charity, and the Prophet explained that remembrance, encouraging good, and other good acts can be charity.",
    },
    applicationNote: {
      ar: "اختر صدقة لا تحتاج مالًا اليوم: كلمة طيبة، أو إعانة، أو ذكرًا حاضر القلب.",
      en: "Choose a form of charity that needs no money today: a kind word, help, or remembrance with presence of heart.",
    },
    sourceUrl: "https://hadeethenc.com/en/browse/hadith/4558",
    canonicalReferenceUrl: "https://sunnah.com/nawawi40/25",
    verificationUrl:
      "https://dorar.net/hadith/search?q=%D8%B0%D9%87%D8%A8%20%D8%A3%D9%87%D9%84%20%D8%A7%D9%84%D8%AF%D8%AB%D9%88%D8%B1%20%D8%A8%D8%A7%D9%84%D8%A3%D8%AC%D9%88%D8%B1",
  },
  {
    id: "traveler-in-this-world",
    hadithNumber: 40,
    title: { ar: "كأنك غريب أو عابر سبيل", en: "A traveler in this world" },
    sourceSummary: {
      ar: "أخذ النبي ﷺ بمنكب ابن عمر وقال: «كن في الدنيا كأنك غريب أو عابر سبيل»، فكان ابن عمر يستحضر قِصر الأمل.",
      en: "The Prophet took Ibn Umar by the shoulder and said, “Be in this world as if you were a stranger or a traveler.” Ibn Umar kept that short horizon in mind.",
    },
    applicationNote: {
      ar: "رتّب نيتك لليوم قبل ازدحامه، واترك عملًا صالحًا واحدًا لا تؤجّله.",
      en: "Set your intention before the day becomes busy, and do one good act you would otherwise postpone.",
    },
    sourceUrl: "https://hadeethenc.com/en/browse/hadith/4704",
    canonicalReferenceUrl: "https://sunnah.com/nawawi40/40",
    verificationUrl:
      "https://dorar.net/hadith/search?q=%D9%83%D9%86%20%D9%81%D9%8A%20%D8%A7%D9%84%D8%AF%D9%86%D9%8A%D8%A7%20%D9%83%D8%A3%D9%86%D9%83%20%D8%BA%D8%B1%D9%8A%D8%A8",
  },
] as const;

export function weeklyStoryTarget(now: Date): WeeklyStory {
  const day = quranWordQuizDay(now);
  const week = Math.floor((Date.parse(`${day}T00:00:00Z`) - Date.UTC(2026, 11, 27)) / (7 * 86_400_000));
  return WEEKLY_STORIES[((week % WEEKLY_STORIES.length) + WEEKLY_STORIES.length) % WEEKLY_STORIES.length]!;
}
