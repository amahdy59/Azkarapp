import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { format, resolveConfig } from "prettier";
import { loadTypeScriptModule } from "./load-typescript-module.mjs";
const readings = JSON.parse(readFileSync("src/app/content/homeReminderReadings.json", "utf8"));
const { RELEVANT_NOW_LIBRARY } = loadTypeScriptModule("src/app/content/relevantNowLibrary.ts");
const { AUTHENTICATED_REMINDER_LIBRARY } = loadTypeScriptModule("src/app/content/authenticatedReminders.ts");
const { AUTHENTIC_AZKAR_COLLECTION } = loadTypeScriptModule("src/app/content/authenticAzkar.ts");
// Use complete existing readings only. Shortness is a presentation filter,
// never permission to abbreviate, rewrite or combine narrations.
const hadith = [...RELEVANT_NOW_LIBRARY, ...AUTHENTICATED_REMINDER_LIBRARY]
  .filter((source) => source.type === "hadith")
  .flatMap((source) => {
    const reading = readings[source.id];
    if (!reading?.arabic || !reading.english || reading.arabic.length > 230 || reading.english.length > 230) return [];
    return [
      {
        id: source.id,
        contexts: source.contexts,
        ar: {
          text: reading.arabic,
          meaning: reading.meaningArabic,
          reference: reading.referenceArabic ?? source.referenceArabic,
          grade: reading.authenticityArabic ?? source.authenticityArabic,
        },
        en: {
          text: reading.english,
          meaning: reading.meaningEnglish,
          reference: reading.referenceEnglish ?? source.reference,
          grade: reading.authenticityEnglish ?? source.authenticity,
        },
        url: reading.sourceUrl ?? source.sourceUrl,
      },
    ];
  });
if (!hadith.some((entry) => entry.contexts.includes("character")))
  throw new Error("Missing general widget recovery reading");
const counters = AUTHENTIC_AZKAR_COLLECTION.map(({ id, shortNameAr, shortNameEn }) => ({
  id,
  ar: shortNameAr,
  en: shortNameEn,
}));
const outputs = [
  ["android/app/src/main/assets/widget-content.json", { version: 1, hadith, counters }],
  ["src/app/native/widgetHadithIndex.json", hadith.map(({ id, contexts }) => ({ id, contexts }))],
];
for (const [path, value] of outputs) {
  const json = JSON.stringify(value, null, 2) + "\n";
  const content = path.startsWith("src/")
    ? await format(json, { ...(await resolveConfig(path)), filepath: path })
    : json;
  if (process.argv.includes("--check")) {
    if (readFileSync(path, "utf8") !== content) throw new Error(`Stale widget content: ${path}`);
  } else {
    mkdirSync(path.slice(0, path.lastIndexOf("/")), { recursive: true });
    writeFileSync(path, content);
  }
}
console.log(`Verified ${hadith.length} complete widget readings and ${counters.length} counter labels.`);
