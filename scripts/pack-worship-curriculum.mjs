import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { format, resolveConfig } from "prettier";
import { validateWorshipManuscript, manuscriptPath, diagramPath } from "./build-worship-publication.mjs";

export const curriculumRuntimePath = "src/app/learning/worshipCurriculum.runtime.json";
export const curriculumLedgerPath = "docs/learning/curriculum/runtime-evidence-2026-12-02.json";
export const curriculumPresentationPath = "src/app/learning/worshipPresentation.json";
const sha = (value) => createHash("sha256").update(value).digest("hex");
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const ordered = new Set([
  "wudu-sequence",
  "cleansing-check",
  "ghusl-sequence",
  "tayammum",
  "chronic-plan",
  "rakah-sequence",
  "imam-follow",
  "latecomer",
  "missed-prayer",
  "friday",
  "eid",
  "funeral",
  "eclipse",
  "rain",
  "tilawah",
  "learning-cycle",
]);
const purificationCards = ["say-pur-ref-1", "say-pur-ref-5"];
const prayerCards = [
  "say-takbir",
  "say-opening-bukhari-744",
  "say-refuge-before-reading",
  "quran-1",
  "say-amin",
  "quran-112",
  "say-in-prayer-ruku-tasbih",
  "say-in-prayer-rising-praise",
  "say-in-prayer-sujud-tasbih",
  "say-in-prayer-between-prostrations-brief",
  "say-in-prayer-tashahhud",
  "say-in-prayer-ibrahimiyyah",
  "say-in-prayer-before-salam-refuge",
  "say-salam",
];
const cardTitles = [
  "Naming Allah",
  "After-wudu remembrance",
  "Opening supplication",
  "Bowing remembrance",
  "Rising and praise",
  "Prostration remembrance",
  "Between prostrations",
  "Tashahhud",
  "Salawat upon the Prophet",
  "Before salam",
  "Takbir",
  "Seeking refuge before recitation",
  "Amin — separate from Quran",
  "Salam",
  "Complete Al-Fatihah",
  "Complete Al-Ikhlas",
  "Supplication for the deceased",
  "Interim remembrance while learning Quran",
];

export function projectWorshipCurriculum(manuscript, diagrams) {
  validateWorshipManuscript(manuscript, diagrams);
  const graphMap = new Map(diagrams.graphics.map((g) => [g.id, g]));
  const cards = manuscript.recitationCards.map((c, i) => ({
    id: c.id,
    title: { ar: c.title, en: cardTitles[i] },
    arabic: c.arabic,
    meaningEn: c.meaningEn,
    sourceIds: c.sourceIds.length ? c.sourceIds : [c.id === "quran-1" ? "q1" : "q112"],
    audioClipId: c.provenance.clipId ?? null,
    ...(c.context ? { context: c.context, assessment: c.assessment } : {}),
  }));
  const lessons = manuscript.lessons.map((l) => {
    const g = graphMap.get(l.graphic);
    const recitations =
      l.id === "W-00"
        ? purificationCards
        : l.id === "P-00"
          ? prayerCards
          : l.id === "P-L"
            ? [...prayerCards, "interim-abudawud-832"]
            : l.id === "A-07"
              ? ["quran-1", "interim-abudawud-832"]
              : l.id === "S-C"
                ? ["quran-1", "say-in-prayer-ibrahimiyyah", "funeral-muslim-963a"]
                : [];
    return {
      id: l.id,
      guide: l.module === "purification" ? "wudu" : "prayer",
      group:
        l.module === "purification"
          ? ["W-00", "W-A", "W-B"].includes(l.id)
            ? "foundations"
            : "purification"
          : ["P-00", "P-A", "P-B", "P-C", "P-L"].includes(l.id)
            ? "foundations"
            : l.id.startsWith("P-")
              ? "daily"
              : l.id.startsWith("S-")
                ? "special"
                : "circumstances",
      title: l.title,
      objective: l.objective,
      steps: l.steps,
      fiqh: l.fiqh,
      practice: l.practice,
      diagram: {
        id: g.id,
        type: g.type,
        title: g.title,
        nodes: g.nodes,
        caption: g.caption,
        ordered: ordered.has(g.id),
      },
      recitations,
    };
  });
  const usedSources = new Set(
    lessons.flatMap((l) => l.steps.flatMap((s) => s.sources)).concat(cards.flatMap((c) => c.sourceIds)),
  );
  const sources = manuscript.references
    .filter((s) => usedSources.has(s.id))
    .map((s) => ({
      id: s.id,
      url: s.url,
      title: s.title ?? s.reference?.replace(/^Reference\s*\|\s*:\s*/u, "") ?? s.id,
    }));
  if (sources.length !== usedSources.size || cards.some((c) => !c.title.en))
    throw Error("Unresolved curriculum projection");
  return { schema: 1, reviewOnly: true, independentAcceptance: false, lessons, cards, sources };
}

export async function packWorshipCurriculum() {
  const manuscript = read(manuscriptPath),
    diagrams = read(diagramPath);
  const runtime = projectWorshipCurriculum(manuscript, diagrams);
  const ledger = {
    schema: 1,
    date: "2026-12-02",
    status: "existing-editorial-review-projected-independent-acceptance-pending",
    sourceReview: manuscript.review,
    consensusClaimsAdded: 0,
    inputs: [manuscriptPath, diagramPath, curriculumPresentationPath].map((file) => ({
      file,
      sha256: sha(fs.readFileSync(file)),
    })),
    instructions: manuscript.lessons.flatMap((l) =>
      l.steps.map((s, i) => ({
        id: `${l.id}:${i + 1}`,
        lessonId: l.id,
        textSha256: sha(JSON.stringify(s.text)),
        sourceIds: s.sources,
        disposition: "retains-existing-editorial-comparison",
        independentAcceptance: false,
      })),
    ),
    runtimeSha256: sha(JSON.stringify(runtime)),
  };
  const options = { ...(await resolveConfig(curriculumRuntimePath)), parser: "json" };
  fs.writeFileSync(curriculumRuntimePath, await format(JSON.stringify(runtime), options));
  fs.writeFileSync(curriculumLedgerPath, await format(JSON.stringify(ledger), options));
  console.log(
    `Projected ${runtime.lessons.length} lessons, ${ledger.instructions.length} instructions, ${runtime.cards.length} recitation cards.`,
  );
}
if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url)
  await packWorshipCurriculum();
