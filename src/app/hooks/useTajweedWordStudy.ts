import { useEffect, useMemo, useRef, useState } from "react";
import {
  resolveStudyRows,
  studyReader,
  type StudyChapter,
  type StudyRow,
  type StudyWord,
} from "../content/tajweedStudy";
import type { MushafWordToken } from "../components/MushafPageViewer";

export interface ResolvedWordStudy {
  key: string;
  verseKey: string;
  position: number;
  chapter: StudyChapter;
  row: StudyRow;
  ayahWords: StudyWord[];
}

const chapterCache = new Map<number, StudyChapter>();

/** Loads verified `tajweed-study` chapters on demand without blocking V4 rendering. */
export function useTajweedWordStudy(
  enabled: boolean,
  pages: readonly { page: number; lines: readonly (readonly MushafWordToken[])[] }[],
): ReadonlyMap<string, ResolvedWordStudy> {
  const collected = useMemo(() => {
    if (!enabled) return { signature: "", surahs: [] as number[], verseWords: new Map<string, StudyWord[]>() };
    const surahs = new Set<number>();
    const verseWords = new Map<string, StudyWord[]>();
    for (const p of pages) {
      for (const line of p.lines) {
        for (const w of line) {
          if (w.isEnd) continue;
          const s = Number(w.verseKey.split(":")[0]);
          if (s >= 1 && s <= 114) surahs.add(s);
          const list = verseWords.get(w.verseKey) ?? [];
          if (!list.some((x) => x.position === w.position)) list.push({ position: w.position, text: w.text });
          verseWords.set(w.verseKey, list);
        }
      }
    }
    const sorted = [...surahs].sort((a, b) => a - b);
    return {
      signature: `${sorted.join(",")}|${[...verseWords.keys()].sort().join(",")}`,
      surahs: sorted,
      verseWords,
    };
  }, [enabled, pages]);

  const ref = useRef(collected);
  ref.current = collected;
  const [resolved, setResolved] = useState<{ signature: string; map: ReadonlyMap<string, ResolvedWordStudy> }>({
    signature: "",
    map: new Map(),
  });

  useEffect(() => {
    const { signature, surahs, verseWords } = ref.current;
    if (!enabled || !signature) return;
    const ctrl = new AbortController();
    void Promise.all(
      surahs.map(async (s) => {
        if (chapterCache.has(s)) return chapterCache.get(s)!;
        try {
          const { chapter } = await studyReader.read(s, ctrl.signal);
          chapterCache.set(s, chapter);
          return chapter;
        } catch {
          return null;
        }
      }),
    )
      .then(async (chs) => {
        if (ctrl.signal.aborted) return;
        const bySurah = new Map<number, StudyChapter>();
        for (const c of chs) if (c) bySurah.set(c.surah, c);
        if (!bySurah.size) return;
        const map = new Map<string, ResolvedWordStudy>();
        await Promise.all(
          [...verseWords.entries()].map(async ([vk, raw]) => {
            const ch = bySurah.get(Number(vk.split(":")[0]));
            if (!ch) return;
            const words = [...raw].sort((a, b) => a.position - b.position);
            for (const row of await resolveStudyRows(ch, vk, words)) {
              if (!row.rules.length) continue;
              const key = `${vk}:${row.position}`;
              map.set(key, { key, verseKey: vk, position: row.position, chapter: ch, row, ayahWords: words });
            }
          }),
        );
        if (!ctrl.signal.aborted) setResolved({ signature, map });
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [enabled, collected.signature]);

  return enabled && resolved.signature === collected.signature ? resolved.map : new Map();
}
