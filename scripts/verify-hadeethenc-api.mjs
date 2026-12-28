/* global fetch */
import fs from "node:fs/promises";

const path = "src/app/content/dailyLearning/hadithC.data.json";
const pack = JSON.parse(await fs.readFile(path, "utf8"));
const ids = pack.items.map((item) => item.providerId);
const expected = new Set(ids);

async function fetchLanguage(language) {
  const url = `https://hadeethenc.com/api/v1/hadeeths/multiple/?ids=${ids.join(",")}&language=${language}`;
  const response = await globalThis.fetch(url);
  if (!response.ok) throw new Error(`HadeethEnc ${language} request failed: ${response.status}`);
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error(`HadeethEnc ${language} response is not an array`);
  const returned = new Set(rows.map((row) => String(row.id)));
  const missing = ids.filter((id) => !returned.has(id));
  if (missing.length) throw new Error(`HadeethEnc ${language} missing IDs: ${missing.join(", ")}`);
  for (const row of rows) {
    if (row.grade !== (language === "ar" ? "صحيح" : "Authentic")) {
      throw new Error(`HadeethEnc ${language} ${row.id} is not marked authentic`);
    }
    if (typeof row.hadeeth !== "string" || row.hadeeth.trim() === "") {
      throw new Error(`HadeethEnc ${language} ${row.id} has no hadith text`);
    }
  }
  return rows.length;
}

const [arabic, english] = await Promise.all([fetchLanguage("ar"), fetchLanguage("en")]);
if (expected.size !== ids.length) throw new Error("Local pack has duplicate provider IDs");
console.log(`HadeethEnc API verified ${arabic} Arabic and ${english} English records for ${pack.id}`);
