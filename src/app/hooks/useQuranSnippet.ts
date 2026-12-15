import { useEffect, useMemo, useState } from "react";
import {
  MUSHAF_EXCERPTS,
  QURAN_EVIDENCE_EXCERPTS,
  selectMushafExcerpt,
  excerptWordMapping,
} from "../content/mushafExcerpts";
import { getQcfFontFamily, loadQcfFont } from "../content/qcfMushaf";
import { useListeningMushafPage } from "./useListeningMushafPage";

/** Glyphs are usable only for an explicitly identified, complete, matching passage. */
export function useQuranSnippet(text: string, canonicalKey?: string) {
  const range = canonicalKey ? (MUSHAF_EXCERPTS[canonicalKey] ?? QURAN_EVIDENCE_EXCERPTS[canonicalKey]) : undefined;
  const { result, error } = useListeningMushafPage(range?.page ?? 0, 0, Boolean(range));
  const { result: ending, error: endingError } = useListeningMushafPage(
    range?.endPage ?? 0,
    0,
    Boolean(range?.endPage),
  );
  const [lateReadyPages, setLateReadyPages] = useState<readonly number[]>([]);

  useEffect(() => {
    if (!range) return;
    const pending: number[] = [];
    if (result && !result.qcf) pending.push(range.page);
    if (range.endPage && ending && !ending.qcf) pending.push(range.endPage);
    if (pending.length === 0) return;

    let cancelled = false;
    for (const page of pending) {
      void loadQcfFont(page)
        .then((loaded) => {
          if (!loaded || cancelled) return;
          setLateReadyPages((current) => (current.includes(page) ? current : [...current, page]));
        })
        .catch(() => undefined);
    }
    return () => {
      cancelled = true;
    };
  }, [range, result, ending]);

  return useMemo(() => {
    if (range && ((!result && !error) || (range.endPage && !ending && !endingError))) return undefined;
    const primaryQcf = Boolean(range && (result?.qcf || lateReadyPages.includes(range.page)));
    const endingQcf = Boolean(!range?.endPage || ending?.qcf || lateReadyPages.includes(range.endPage));
    if (!range || !result || !primaryQcf || (range.endPage && (!ending || !endingQcf))) return null;
    const lines = selectMushafExcerpt([...result.lines, ...(range.endPage ? ending!.lines : [])], range.from, range.to);
    const mapping = excerptWordMapping(lines, text, Boolean(canonicalKey && QURAN_EVIDENCE_EXCERPTS[canonicalKey]));
    if (!mapping || lines.flat().some((word) => !word.qcfCode)) return null;
    return { lines, mapping, fontFamily: getQcfFontFamily(range.page) };
  }, [range, result, ending, text, canonicalKey, error, endingError, lateReadyPages]);
}
