import fs from "node:fs";
import path from "node:path";

/** A verse can span printed pages. Never replace its preceding word segment. */
export function umrahSourceWords(root = path.resolve(import.meta.dirname, "..")) {
  const pages = fs
    .readdirSync(path.join(root, "public/data/mushaf"))
    .map((file) => JSON.parse(fs.readFileSync(path.join(root, "public/data/mushaf", file), "utf8")));
  return collectSourceWords(pages);
}

export function collectSourceWords(pages) {
  const words = new Map();
  for (const page of pages) {
    for (const verse of page) {
      words.set(verse.k, [...(words.get(verse.k) ?? []), ...verse.w.filter((word) => !word[2])]);
    }
  }
  for (const verse of words.values()) verse.sort((a, b) => a[0] - b[0]);
  return words;
}

export function sourceQuotation(words, ranges) {
  if (!Array.isArray(ranges) || !ranges.length) throw new Error("Missing source quotation ranges");
  return ranges
    .map(([key, start, end]) => {
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start)
        throw new Error(`Invalid source quotation ${key}`);
      const selected = words.get(key)?.filter(([position]) => position >= start && position <= end);
      if (selected?.length !== end - start + 1 || selected.some(([position], index) => position !== start + index))
        throw new Error(`Incomplete source quotation ${key}`);
      return selected.map((word) => word[3]).join(" ");
    })
    .join(" ");
}
