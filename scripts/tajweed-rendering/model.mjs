export const CACHE = "azkar-tajweed-rendering-lab-v1";
export function validatePage(data, page) {
  if (data?.page !== page) throw Error("Page identity mismatch");
  for (const edition of ["v2", "v4"]) {
    const seen = new Set();
    if (!Array.isArray(data[edition]) || !data[edition].length) throw Error("Missing edition");
    for (const w of data[edition]) {
      if (
        !/^[1-9]\d*:[1-9]\d*:[1-9]\d*$/.test(w.key) ||
        seen.has(w.key) ||
        w.page !== page ||
        !Number.isInteger(w.line) ||
        w.line < 1 ||
        w.line > 15 ||
        typeof w.text !== "string" ||
        !w.text ||
        typeof w.code !== "string" ||
        !w.code
      )
        throw Error("Invalid word");
      seen.add(w.key);
    }
  }
  return data;
}
export function semanticGroups(words) {
  const groups = [];
  for (const w of words) {
    let group = groups.at(-1);
    if (!group || group.verse !== w.verse) {
      group = { verse: w.verse, words: [] };
      groups.push(group);
    }
    group.words.push(w.text);
  }
  return groups;
}
export function selectedText(words, key) {
  const word = words.find((w) => w.key === key);
  if (!word) throw Error("Missing word");
  return word.text;
}
export function resourceNames(page, mode, theme) {
  const variant = mode === "svg" ? (theme === "light" ? "svgLight" : "svgDark") : mode;
  return [`p${page}.json`, `p${page}-v2.woff2`, ...(variant === "unicode" ? [] : [`p${page}-${variant}.woff2`])];
}
