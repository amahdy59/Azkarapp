/**
 * Offline-first English translations for the Holy Qur'an (Saheeh International).
 *
 * Surahs are lazy-loaded on demand from `public/data/translations/en/<surah>.json`
 * and cached in memory. Never rejects or throws: if an offline asset or network request
 * fails, graceful empty fallbacks are returned so reading is never disrupted.
 */

const translationCache = new Map<string, Record<string, string>>();
const pendingRequests = new Map<string, Promise<Record<string, string>>>();

export function __resetQuranTranslationsCacheForTesting() {
  translationCache.clear();
  pendingRequests.clear();
}

function getSurahTranslationUrl(surah: string): string {
  const base = import.meta.env.BASE_URL || "/";
  return `${base.endsWith("/") ? base : `${base}/`}data/translations/en/${surah}.json`;
}

/**
 * Loads a complete surah's English translation on demand.
 */
export function loadSurahEnglishTranslation(surahNumber: number | string): Promise<Record<string, string>> {
  const surah = String(surahNumber);
  const cached = translationCache.get(surah);
  if (cached) return Promise.resolve(cached);

  const pending = pendingRequests.get(surah);
  if (pending) return pending;

  const request = fetch(getSurahTranslationUrl(surah))
    .then((response) => (response.ok ? response.json() : null))
    .then((value: unknown) => {
      if (value && typeof value === "object" && !Array.isArray(value)) {
        const data = value as Record<string, string>;
        translationCache.set(surah, data);
        return data;
      }
      return {};
    })
    .catch(() => ({}) as Record<string, string>)
    .finally(() => {
      pendingRequests.delete(surah);
    });

  pendingRequests.set(surah, request);
  return request;
}

/**
 * Synchronously retrieves an ayah's English translation if its surah is already in cache.
 */
export function getAyahEnglishTranslation(verseKey: string): string | null {
  const [surah, ayah] = verseKey.split(":");
  if (!surah || !ayah) return null;
  const map = translationCache.get(surah);
  return map?.[ayah] ?? null;
}

/**
 * Asynchronously loads and returns an ayah's English translation.
 */
export async function loadAyahEnglishTranslation(verseKey: string): Promise<string | null> {
  const [surah, ayah] = verseKey.split(":");
  if (!surah || !ayah) return null;
  const map = await loadSurahEnglishTranslation(surah);
  return map[ayah] ?? null;
}

export interface QuranPageVerseTranslation {
  verseKey: string;
  ayahNumber: number;
  text: string;
}

/**
 * Loads translations for all unique verses on a page.
 */
export async function loadPageEnglishTranslation(
  pageVerses: ReadonlyArray<{ k: string }>,
): Promise<QuranPageVerseTranslation[]> {
  const uniqueKeys = Array.from(new Set(pageVerses.map((v) => v.k)));
  const surahs = Array.from(new Set(uniqueKeys.map((k) => k.split(":")[0] ?? "").filter(Boolean)));

  await Promise.all(surahs.map((surah) => loadSurahEnglishTranslation(surah)));

  const result: QuranPageVerseTranslation[] = [];
  for (const verseKey of uniqueKeys) {
    const [, ayah] = verseKey.split(":");
    const text = getAyahEnglishTranslation(verseKey);
    if (text) {
      result.push({
        verseKey,
        ayahNumber: Number(ayah),
        text,
      });
    }
  }

  return result;
}
