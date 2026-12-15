import type { MushafVerseData } from "./qcfMushaf";
import type { MushafWordToken } from "../components/MushafPageViewer";
export type PagePresentation = {
  family: string;
  inkHeightEm: number;
  palette: string;
  filter: string;
  studyWords?: readonly { key: string; groups: number[] }[];
};
/** Edition data owns every original line; presentation never rebreaks words. */
export function toMushafLines(data: MushafVerseData[] | null, presentation?: PagePresentation) {
  if (!data) return [];
  const groupsByKey = presentation?.studyWords
    ? new Map(presentation.studyWords.map((word) => [word.key, word.groups]))
    : null;
  const lines: MushafWordToken[][] = Array.from({ length: 15 }, () => []);
  for (const verse of data ?? [])
    for (const [position, line, isEnd, text, qcfCode] of verse.w) {
      const key = `${verse.k}:${position}`;
      lines[line - 1]?.push({
        verseKey: verse.k,
        position,
        isEnd,
        text,
        qcfCode,
        qcfFont: presentation?.family,
        qcfInkHeight: presentation?.inkHeightEm,
        qcfPalette: presentation?.palette,
        qcfFilter: presentation?.filter,
        qcfGroups: !isEnd ? groupsByKey?.get(key) : undefined,
      });
    }
  return lines;
}
