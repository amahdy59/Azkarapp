import type { AppLanguage, TajweedExplanationLanguage, TajweedRuleGroupId } from "../types";
import { TAJWEED_RULE_GROUPS } from "./tajweedPagePresentation";
import { tajweedPagesText } from "../i18n/tajweedPages";

export interface TajweedGuideExample {
  wordAr: string;
  phraseAr: string;
  verseKey: string;
  surahNumber: number;
  noteAr: string;
  noteEn: string;
}

export interface TajweedGuideEntry {
  groupId: TajweedRuleGroupId;
  symbolAr: string;
  symbolEn: string;
  nameAr: string;
  nameEn: string;
  durationAr: string;
  durationEn: string;
  summaryAr: string;
  summaryEn: string;
  howToAr: string;
  howToEn: string;
  example: TajweedGuideExample;
}

export interface TajweedPageWordInfo {
  key: string;
  verse: string;
  position: number;
  line: number;
  text: string;
  groups: number[];
}

const GROUP_NAME_INDEX: Record<TajweedRuleGroupId, number> = { 1: 0, 5: 1, 4: 2, 9: 3, 3: 4, 6: 5, 8: 6, 7: 7 };

/**
 * Verified guide metadata paired with Quran Foundation's eight V4 COLR groups.
 * Swatch hues use `tajweedRenderedColor`; rule names reuse `tajweedPagesText`.
 */
const PACKED_GUIDE =
  "6|غ|Gh|حركتان|2 counts|غنة خيشومية بالإخفاء والإدغام|Nasal tone in ghunna/ikhfāʾ|أبقِ الغنة حركتين|Hold 2-beat ghunna|وَمِمَّا رَزَقْنَـٰهُمْ {يُنفِقُونَ}|2:3|إخفاء النون|Nūn sākinah concealed;;" +
  "5|٢|2|حركتان|2 counts|مد الألف والواو والياء طبيعيًا|2-count vowel lengthening|مُدَّ الحرف حركتين|Hold 2 natural beats|{ذَٰلِكَ} ٱلْكِتَـٰبُ|2:2|ألف خنجرية|Dagger alif, 2 counts;;" +
  "4|٤–٥|4–5|٤–٥ حركات|4–5 counts|مد آخر كلمة قبل همزة تليها|Madd before next-word hamza|مُدَّ ٤–٥ وصلاً وحركتين وقفًا|4–5 joined; 2 stopped|{بِمَآ} أُنزِلَ إِلَيْكَ|2:4|قبل همز منفصل|Before next hamza;;" +
  "9|٤+|4+|٤–٥ واجبًا|4–5 obligatory|مد وبعده همزة بكلمة واحدة|Madd + hamza in one word|يجب مدّه ٤–٥ باستواء|Hold 4–5 beats cleanly|{أُو۟لَـٰٓئِكَ} عَلَىٰ هُدًۭى|2:5|مد وهمز متصلان|Madd + hamza in word;;" +
  "3|٦|6|٦ حركات|6 counts|مد بعده مشدد أو سكون لازم|Madd before shaddah/sukūn|أشبع ٦ حركات ثم المشدد|Hold 6 beats to shaddah|وَلَا {ٱلضَّآلِّينَ}|1:7|قبل لام مشددة|Before doubled lām;;" +
  "8|ق|Q|سكون|On sukūn|اهتزاز (ق ط ب ج د) عند السكون|Bounce on q, ṭ, b, j, d|أطلق المخرج بلا حركة|Release with no vowel|لَمْ {يَلِدْ} وَلَمْ يُولَدْ|112:3|دال ساكنة|Echo on sākin dāl;;" +
  "7|ت|Tf|تغليظ|Heavy tone|تغليظ صوت الحرف المفخم|Full heavy articulation|ارفع أقصى اللسان بلطف|Raise back of tongue|ٱهْدِنَا {ٱلصِّرَٰطَ}|1:6|حروف التفخيم|Heavy ṣād, rāʾ, ṭāʾ;;" +
  "1|×|×|بلا نطق|Silent|مرسوم يُترك لفظه بالوصل|Written letter skipped reading|تجاوز الحرف في الوصل|Skip cleanly reading|{أُو۟لَـٰٓئِكَ} عَلَىٰ هُدًۭى|2:5|واو الصفر|Zero wāw silent";

const AR_NAMES = tajweedPagesText("ar").groups;
const EN_NAMES = tajweedPagesText("en").groups;

export const TAJWEED_RULE_GUIDE: readonly TajweedGuideEntry[] = PACKED_GUIDE.split(";;").map((row) => {
  const [g, sA, sE, dA, dE, uA, uE, hA, hE, phr, vk, ntA, ntE] = row.split("|");
  const gid = +g! as TajweedRuleGroupId;
  const idx = GROUP_NAME_INDEX[gid];
  const m = phr!.match(/\{([^}]+)\}/);
  return {
    groupId: gid,
    symbolAr: sA!,
    symbolEn: sE!,
    nameAr: AR_NAMES[idx]!,
    nameEn: EN_NAMES[idx]!,
    durationAr: dA!,
    durationEn: dE!,
    summaryAr: uA!,
    summaryEn: uE!,
    howToAr: hA!,
    howToEn: hE!,
    example: {
      wordAr: m ? m[1]! : phr!,
      phraseAr: phr!.replace(/[{}]/g, ""),
      verseKey: vk!,
      surahNumber: +vk!.split(":")[0]! || 1,
      noteAr: ntA!,
      noteEn: ntE!,
    },
  };
});

export const TAJWEED_GUIDE_BY_GROUP: ReadonlyMap<TajweedRuleGroupId, TajweedGuideEntry> = new Map(
  TAJWEED_RULE_GUIDE.map((entry) => [entry.groupId, entry]),
);

export function resolveExplanationLanguage(
  preference: TajweedExplanationLanguage,
  appLanguage: AppLanguage,
): AppLanguage {
  return preference === "app" ? appLanguage : preference;
}

export function getTajweedGuideEntry(groupId: number): TajweedGuideEntry | undefined {
  return TAJWEED_GUIDE_BY_GROUP.get(groupId as TajweedRuleGroupId);
}

/** Map `tajweedStudy` verified rule IDs to the matching V4 visual colour group where one exists. */
export function studyRuleToGroupId(ruleId: string): TajweedRuleGroupId | null {
  if (/^(noon-mushaddadah|meem-mushaddadah|ikhfa-|iqlab-)/.test(ruleId)) return 6;
  if (ruleId.startsWith("madd-lazim")) return 3;
  if (ruleId.startsWith("madd-muttasil")) return 9;
  if (ruleId.startsWith("madd-munfasil")) return 4;
  if (/^(madd-badal|madd-arid|leen-)/.test(ruleId)) return 5;
  if (ruleId.startsWith("qalqalah")) return 8;
  if (/^(raa-tafkheem|lam-jalalah)/.test(ruleId)) return 7;
  if (ruleId.startsWith("mutamathilain")) return 1;
  return null;
}

export function isNamedTajweedGroup(groupId: number): groupId is TajweedRuleGroupId {
  return TAJWEED_GUIDE_BY_GROUP.has(groupId as TajweedRuleGroupId);
}

export function countPageGroups(words: readonly TajweedPageWordInfo[]): Map<TajweedRuleGroupId, number> {
  const counts = new Map<TajweedRuleGroupId, number>();
  for (const gid of TAJWEED_RULE_GROUPS) counts.set(gid, 0);
  for (const word of words) {
    for (const gid of word.groups) {
      if (TAJWEED_GUIDE_BY_GROUP.has(gid as TajweedRuleGroupId)) {
        counts.set(gid as TajweedRuleGroupId, (counts.get(gid as TajweedRuleGroupId) ?? 0) + 1);
      }
    }
  }
  return counts;
}

export function findPageRuleOccurrences(
  words: readonly TajweedPageWordInfo[],
  focusedRules: readonly TajweedRuleGroupId[],
): TajweedPageWordInfo[] {
  if (!focusedRules.length) return [];
  const target = new Set<number>(focusedRules);
  return words.filter((word) => word.groups.some((gid) => target.has(gid)));
}

/** Splits an Arabic word into grapheme-safe `[before, hit, after]` runs for `<mark>` highlights. */
export function splitWordFocusRuns(
  text: string,
  focus?: readonly [number, number] | null,
): Array<{ text: string; hit: boolean }> {
  if (!text) return [];
  if (!focus || focus[0] < 0 || focus[1] <= focus[0] || focus[0] >= text.length) {
    return [{ text, hit: false }];
  }
  const [rawStart, rawEnd] = focus;
  const clampedEnd = Math.min(text.length, rawEnd);
  let start = rawStart;
  let end = clampedEnd;
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    for (const seg of new Intl.Segmenter("ar", { granularity: "grapheme" }).segment(text)) {
      const s = seg.index;
      const e = s + seg.segment.length;
      if (rawStart >= s && rawStart < e) start = s;
      if (clampedEnd > s && clampedEnd <= e) end = e;
    }
  }
  const runs: Array<{ text: string; hit: boolean }> = [];
  if (start > 0) runs.push({ text: text.slice(0, start), hit: false });
  if (end > start) runs.push({ text: text.slice(start, end), hit: true });
  if (end < text.length) runs.push({ text: text.slice(end), hit: false });
  return runs.length ? runs : [{ text, hit: false }];
}
