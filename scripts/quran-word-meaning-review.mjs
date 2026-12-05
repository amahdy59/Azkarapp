/* global structuredClone */
import { readFile } from "node:fs/promises";
import { URL } from "node:url";

export const REVIEW_DIRECTORY = new URL("../docs/external-sources/word-meaning-audit-2026-12-04/", import.meta.url);

/** Exact, reviewed extraction repairs. No inferred spelling/vocalization. */
export function applyMeaningCorrections(chapters, patches) {
  const result = structuredClone(chapters);
  for (const patch of patches) {
    const [surah, ayah] = patch.verse.split(":");
    const chapter = result[Number(surah) - 1];
    const words = (chapter[ayah] ??= {});
    if (patch.kind === "add") {
      if (Object.hasOwn(words, patch.word)) throw new Error(`Existing addition: ${patch.verse} ${patch.word}`);
      words[patch.word] = patch.after;
      continue;
    }
    if (words[patch.word] !== patch.before) throw new Error(`Stale correction: ${patch.verse} ${patch.word}`);
    if (patch.kind === "replace") words[patch.word] = patch.after;
    else if (patch.kind === "remove") delete words[patch.word];
    else if (patch.kind === "move") {
      const [targetSurah, targetAyah] = patch.target.split(":");
      if (surah !== targetSurah) throw new Error("Cross-surah repair requires a separate review");
      const destination = (chapter[targetAyah] ??= {});
      if (Object.hasOwn(destination, patch.word)) throw new Error(`Existing move target: ${patch.target}`);
      destination[patch.word] = patch.before;
      delete words[patch.word];
    } else if (patch.kind === "rekey") {
      if (Object.hasOwn(words, patch.afterWord)) throw new Error(`Existing rekey: ${patch.verse}`);
      words[patch.afterWord] = patch.before;
      delete words[patch.word];
    } else throw new Error(`Unknown correction: ${patch.kind}`);
  }
  return result;
}

export async function readMeaningCorrections() {
  return JSON.parse(await readFile(new URL("corrections.json", REVIEW_DIRECTORY), "utf8")).patches;
}
