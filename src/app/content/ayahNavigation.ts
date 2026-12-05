import { adjacentAyahKey } from "./tafsir";
import { loadMushafPage } from "./qcfMushaf";

/** Resolve adjacent panel selection using the existing canonical page data. */
export async function adjacentAyahPage(key: string, page: number, delta: -1 | 1, signal?: AbortSignal) {
  const next = adjacentAyahKey(key, delta);
  if (!next || !Number.isInteger(page) || page < 1 || page > 604) throw new Error("Invalid ayah navigation");
  for (let target = page; target >= 1 && target <= 604; target += delta) {
    signal?.throwIfAborted();
    const verses = await loadMushafPage(target);
    signal?.throwIfAborted();
    if (verses.some((verse) => verse.k === next)) return { verseKey: next, pageNumber: target };
  }
  throw new Error("Canonical ayah is unavailable");
}
