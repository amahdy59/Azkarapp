import type data from "./worshipCurriculum.runtime.json";
import { getWorshipRuntimeData } from "./worshipRuntimeData";
import { worshipClip } from "./worship";
import { WORSHIP_SHARED_ZIKR_IDS } from "./worshipSharedAudio";
import type { AppLanguage } from "../types";
import type { WorshipGuideId } from "./worshipIdentity";
import { lessonStageId, type WorshipLessonId } from "./worshipCurriculumIdentity";

export const curriculum: typeof data = new Proxy({} as typeof data, {
  get(_target, property) {
    return Reflect.get(getWorshipRuntimeData().curriculum, property);
  },
  ownKeys() {
    return Reflect.ownKeys(getWorshipRuntimeData().curriculum);
  },
  getOwnPropertyDescriptor(_target, property) {
    return Reflect.getOwnPropertyDescriptor(getWorshipRuntimeData().curriculum, property);
  },
});
export type WorshipLesson = (typeof data.lessons)[number];
export type WorshipRecitation = (typeof data.cards)[number];
export const curriculumLessons = (guide: WorshipGuideId) =>
  getWorshipRuntimeData().curriculum.lessons.filter((l) => l.guide === guide);
export const findCurriculumLesson = (guide: WorshipGuideId, stage: string) =>
  curriculumLessons(guide).find((l) => lessonStageId(l.id as WorshipLessonId) === stage);
export const curriculumCard = (id: string) => getWorshipRuntimeData().curriculum.cards.find((c) => c.id === id);
export function instructionText(lesson: WorshipLesson, index: number, language: AppLanguage) {
  const { presentation } = getWorshipRuntimeData();
  const original = lesson.steps[index]!.text[language];
  const clarification = presentation.clarifications.find((e) => e.lessonId === lesson.id && e.instruction === index);
  if (clarification?.before[language] === original) return clarification.after[language];
  const edit = presentation.edits.find((e) => e.lessonId === lesson.id && e.instruction === index);
  return edit?.before[language] === original ? edit.after[language] : original;
}
export const hasCurriculumAudio = (card: WorshipRecitation) => {
  const clip = card.audioClipId ? worshipClip(card.audioClipId) : undefined;
  return Boolean(
    clip &&
    clip.spokenText === card.arabic &&
    (clip.existingContent || clip.id in WORSHIP_SHARED_ZIKR_IDS || clip.id.startsWith("quran-")),
  );
};

/** Exact approved cards belong to their specific action, never to a guessed word match. */
const stepCards: Record<string, string[][]> = {
  "W-00": [["say-pur-ref-1"], [], [], [], ["say-pur-ref-5"]],
  "P-00": [
    ["say-takbir"],
    ["say-opening-bukhari-744", "say-refuge-before-reading", "quran-1", "say-amin", "quran-112"],
    ["say-in-prayer-ruku-tasbih", "say-in-prayer-rising-praise"],
    ["say-in-prayer-sujud-tasbih"],
    ["say-in-prayer-between-prostrations-brief", "say-in-prayer-sujud-tasbih"],
    ["quran-1", "quran-112"],
    ["say-in-prayer-tashahhud", "say-in-prayer-ibrahimiyyah", "say-in-prayer-before-salam-refuge"],
    ["say-salam"],
  ],
  "S-C": [[], ["quran-1", "say-in-prayer-ibrahimiyyah"], ["funeral-muslim-963a"], [], []],
  "P-L": [
    ["quran-1", "quran-112"],
    [
      "say-in-prayer-ruku-tasbih",
      "say-in-prayer-rising-praise",
      "say-in-prayer-sujud-tasbih",
      "say-in-prayer-between-prostrations-brief",
    ],
    ["say-in-prayer-tashahhud", "say-in-prayer-ibrahimiyyah", "say-in-prayer-before-salam-refuge"],
    ["interim-abudawud-832"],
  ],
  "A-07": [["quran-1"], ["interim-abudawud-832"], ["quran-1"]],
};
export function recitationsForInstruction(lesson: WorshipLesson, index: number) {
  const ids = stepCards[lesson.id]?.[index] ?? [];
  return ids.map(curriculumCard).filter((card) => card !== undefined);
}

/** Presentation-only sentence/sequence boundaries; joining restores every original character. */
export function instructionSegments(text: string): string[] {
  return text.split(/(?<=[.!?؛])(?=\s)|(?<=[،,])(?=\s+(?:ثم|then)\s)/u);
}

/** Classifies boundary warnings/meta-cautions vs physical action steps without altering prose. */
export function instructionClauseKind(segment: string): "caution" | "action" {
  const s = segment.trim();
  if (
    /^(?:لا أ|المسح مرة|السجدتان جزءان|أكون قد أتممت ركعتين|أراجع خريطة|أتوقف للتعلم|إن احتجت إلى الاستنجاء|ليس قبل كل)/u.test(
      s,
    ) ||
    /^(?:Include the hands|do not|Do not|Pause to learn|Avoid|Never|Keep head wiping|The two prostrations|Stopping|You have now completed|Review the two|Clean after using the toilet)/i.test(
      s,
    ) ||
    /(?:لا أستعمل أزرار التطبيق|لا أبدأ من الرسغ|لا أزيد الغسل|لا أقرأ القرآن في الركوع|do not start at the wrists|app controls are not part|not required before every)/iu.test(
      s,
    )
  ) {
    return "caution";
  }
  return "action";
}

/** Maps active illustration choices to matching sentence indices for synchronized highlighting. */
const ARTWORK_SEGMENT_MAP: Record<string, number> = {
  hands: 1,
  "hands-detail": 1,
  mouth: 0,
  "nose-intake": 0,
  "nose-expel": 0,
  face: 1,
  "right-arm": 2,
  "left-arm": 3,
  "head-start": 0,
  "head-back": 0,
  "head-return": 0,
  ears: 0,
  "ears-detail": 0,
  "right-foot": 0,
  "left-foot": 0,
  "foot-detail": 0,
  toes: 0,
  "heel-washing": 0,
  "owner-standing": 0,
  "standing-hands": 0,
  "standing-hands-alt": 0,
  bowing: 0,
  "standing-upright": 2,
  "prostration-side": 0,
  "prostration-rear": 0,
  "prostration-feet-detail": 0,
  "between-prostrations": 0,
  "sitting-feet-detail": 0,
  "tashahhud-pointing": 1,
  "salam-right": 0,
  "salam-left": 0,
};

export function activeSegmentForArtwork(lessonId: string, step: number, artworkId?: string): number | null {
  if (!artworkId) return null;
  if (lessonId === "P-00" && step === 4) {
    if (artworkId === "prostration-side" || artworkId === "prostration-feet-detail") return 1;
    if (artworkId === "between-prostrations" || artworkId === "sitting-feet-detail") return 0;
  }
  return ARTWORK_SEGMENT_MAP[artworkId] ?? null;
}

export const WORSHIP_PRAYER_KEYS = ["fajr", "zuhr", "asr", "maghrib", "isha"] as const;

export function prayerDiagramRows(type: "travel" | "rawatib"): readonly [number, number][] {
  return type === "travel"
    ? [
        [2, 2],
        [4, 2],
        [4, 2],
        [3, 3],
        [4, 2],
      ]
    : [
        [2, 0],
        [4, 2],
        [0, 0],
        [0, 2],
        [0, 2],
      ];
}

/** Keep familiar source identities readable without translating sacred/report text. */
export function curriculumSourceLabel(source: (typeof data.sources)[number], language: AppLanguage) {
  const report = source.url.match(/sunnah\.com\/(bukhari|muslim|abudawud|tirmidhi|nasai|ibnmajah):([^/?#]+)/);
  if (report) {
    const collections: Record<string, { ar: string; en: string }> = {
      bukhari: { ar: "صحيح البخاري", en: "Sahih al-Bukhari" },
      muslim: { ar: "صحيح مسلم", en: "Sahih Muslim" },
      abudawud: { ar: "سنن أبي داود", en: "Sunan Abi Dawud" },
      tirmidhi: { ar: "سنن الترمذي", en: "Jami al-Tirmidhi" },
      nasai: { ar: "سنن النسائي", en: "Sunan an-Nasai" },
      ibnmajah: { ar: "سنن ابن ماجه", en: "Sunan Ibn Majah" },
    };
    return `${collections[report[1]!]![language]} · ${report[2]}`;
  }
  const fatwa = source.url.match(/binbaz\.org\.sa\/(?:fatwas|audios)\/(\d+)/);
  if (fatwa && language === "en") return `Ibn Baz · ${fatwa[1]}`;
  return source.title;
}

/** De-duplicate identical visible destinations; authored source identities and distinct labels stay intact. */
export function groupCurriculumSources(
  current: readonly (typeof data.sources)[number][],
  remaining: readonly (typeof data.sources)[number][],
  language: AppLanguage,
) {
  const seen = new Set<string>();
  const unique = (sources: readonly (typeof data.sources)[number][]) =>
    sources.filter((source) => {
      const key = `${source.url}\u0000${curriculumSourceLabel(source, language)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  return { stepSources: unique(current), otherSources: unique(remaining) };
}

export function curriculumSourceGroups(lesson: WorshipLesson, step: number, language: AppLanguage) {
  const cards = recitationsForInstruction(lesson, step);
  const current = new Set(lesson.steps[step]!.sources.concat(cards.flatMap((card) => card.sourceIds)));
  const all = new Set(lesson.steps.flatMap((instruction) => instruction.sources).concat([...current]));
  const { sources } = getWorshipRuntimeData().curriculum;
  return groupCurriculumSources(
    sources.filter((source) => current.has(source.id)),
    sources.filter((source) => all.has(source.id) && !current.has(source.id)),
    language,
  );
}
