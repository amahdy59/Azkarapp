import { useEffect, useMemo, useState } from "react";
import { loadMushafPage } from "../content/qcfMushaf";
import type { MushafPageRange } from "../types";

/** A verse may cross printed pages. Resolve its semantic word against the
 * existing offline page corpus, retaining the last spoken word during gaps. */
export function useQuranPlaybackPage(
  pages: readonly MushafPageRange[] | undefined,
  verseKey: string | null,
  word: { verseKey: string; position: number } | null,
) {
  const [resolved, setResolved] = useState<{ key: string; positions: Map<number, number> } | null>(null);
  const candidates = useMemo(() => {
    const ayah = Number(verseKey?.split(":")[1]);
    return (
      pages?.flatMap((page, index) =>
        ayah >= page.startAyah && ayah <= page.endAyah ? [{ page: page.page, index }] : [],
      ) ?? []
    );
  }, [pages, verseKey]);
  const key = `${verseKey}:${candidates.map((page) => page.page).join(",")}`;
  useEffect(() => {
    if (!verseKey || candidates.length < 2) return;
    let cancelled = false;
    void Promise.all(candidates.map(async ({ page, index }) => ({ index, verses: await loadMushafPage(page) })))
      .then((results) => {
        const positions = new Map<number, number>();
        for (const result of results)
          for (const verse of result.verses)
            if (verse.k === verseKey)
              for (const [position, , end] of verse.w) if (!end) positions.set(position, result.index);
        if (!cancelled) setResolved({ key, positions });
      })
      .catch(() => {
        /* Keep the safe verse-page fallback without disrupting playback. */
      });
    return () => {
      cancelled = true;
    };
  }, [candidates, verseKey, key]);
  return word?.verseKey === verseKey && resolved?.key === key
    ? (resolved.positions.get(word.position) ?? candidates[0]?.index ?? -1)
    : (candidates[0]?.index ?? -1);
}
