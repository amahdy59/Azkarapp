import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

/** Build-only dictionary encoding. Restore every authored URL, ID and page. */
export function umrahReferenceCode(value: unknown): string | undefined {
  const data = value as { schema: number; original: string; links: (string | string[])[]; pages: [number, number[]][] };
  if (
    !data ||
    Object.keys(data).sort().join(",") !== "links,original,pages,schema" ||
    data.schema !== 1 ||
    typeof data.original !== "string" ||
    !Array.isArray(data.links) ||
    !Array.isArray(data.pages)
  )
    return;
  const collections: string[] = [],
    urls: Record<number, string> = {};
  const encoded: string[] = [];
  for (const [index, entry] of data.links.entries()) {
    if (Array.isArray(entry) && (entry.length !== 2 || entry.some((x) => typeof x !== "string"))) return;
    const id = Array.isArray(entry) ? entry[0] : entry;
    if (typeof id !== "string" || !/^[a-z-]+:[a-zA-Z0-9:.-]+$/.test(id)) return;
    const split = id.indexOf(":"),
      collection = id.slice(0, split);
    let key = collections.indexOf(collection);
    if (key < 0) key = collections.push(collection) - 1;
    if (key >= 26) return;
    encoded.push(String.fromCharCode(65 + key) + id.slice(split + 1));
    if (Array.isArray(entry)) {
      if (!entry[1]) return;
      urls[index] = entry[1].replace(/^https:\/\/dorar\.net\/h\//, "~");
    }
  }
  if (
    data.pages.length !== 138 ||
    data.pages.some(
      (row, i) =>
        !Array.isArray(row) ||
        row.length !== 2 ||
        row[0] !== i + 1 ||
        !Array.isArray(row[1]) ||
        row[1].some((n) => !Number.isInteger(n) || n < 0 || n >= data.links.length),
    )
  )
    return;
  if (data.links.length > 200) return;
  const pages = data.pages.map(([, indices]) => indices.map((n) => String.fromCharCode(33 + n)).join("")).join(" ");
  return `const c=${JSON.stringify(collections)},u=${JSON.stringify(urls)};export default{schema:1,original:${JSON.stringify(data.original)},links:${JSON.stringify(encoded.join("|"))}.split('|').map((s,i)=>{const id=c[s.charCodeAt(0)-65]+':'+s.slice(1);return u[i]?[id,u[i].replace(/^~/,'https://dorar.net/h/')]:id}),pages:${JSON.stringify(pages)}.split(' ').map((s,i)=>[i+1,Array.from(s,c=>c.charCodeAt(0)-33)])};`;
}

export function compactUmrahReferences(): Plugin {
  return {
    name: "azkar:compact-umrah-references",
    apply: "build",
    enforce: "post",
    transform(code, id) {
      if (
        !id.replaceAll("\\", "/").endsWith("/src/app/learning/umrahReaderReferences.json") ||
        !code.includes("export default")
      )
        return;
      const result = umrahReferenceCode(JSON.parse(readFileSync(id, "utf8")));
      return result ? { code: result, map: null } : undefined;
    },
  };
}
