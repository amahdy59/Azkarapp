import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL, URL } from "node:url";
import { buildCurrentReadingAudit } from "./audit-current-book-readings.mjs";
import { buildAllBookReferenceReview } from "./audit-all-book-references.mjs";
import { buildTranslationAudit } from "./audit-book-translations.mjs";
import { umrahSourceWords, sourceQuotation } from "./umrah-source-content.mjs";
import { manuscriptPath, diagramPath, validateWorshipManuscript } from "./build-worship-publication.mjs";
import { lessonVisualPath, loadLessonVisuals, visualAssets } from "./worship-lesson-visuals.mjs";

export const curriculumPath = "docs/learning/comprehensive-curriculum.json";
export const numberedReviewPath = "docs/learning/audit/mukhtar-numbered-reading-review-2026-12-02.json";
export const wirdReviewPath = "docs/learning/audit/wird-reading-review-2026-12-02.json";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const digest = (value) => createHash("sha256").update(value).digest("hex");
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );

export function assertNumberedReadingReview(review, reading) {
  const book = reading.books.find((entry) => entry.id === review.resourceId && entry.language === "ar");
  if (
    review.status !== "numbered-reading-dispositions-recorded-whole-book-reference-review-open" ||
    review.summary.wholeBookAccepted !== false ||
    book?.packSha256 !== review.packSha256 ||
    review.entries.length !== 207 ||
    review.entries.some((entry, index) => entry.item !== index + 1 || !entry.comparison?.trim())
  )
    throw new Error("Invalid numbered-reading review coverage or acceptance");
  for (const input of review.inputs)
    if (digest(fs.readFileSync(input.file)) !== input.sha256) throw new Error("Stale numbered-reading input");
  const words = umrahSourceWords();
  for (const entry of review.entries) {
    if (entry.quranRanges) {
      if (digest(sourceQuotation(words, entry.quranRanges)) !== entry.canonicalExcerptSha256)
        throw new Error("Stale numbered Quran evidence");
    } else {
      if (!entry.sourceEvidence?.length) throw new Error("Missing numbered primary evidence");
      for (const evidence of entry.sourceEvidence) {
        const data = read(evidence.file);
        const source = data.records?.find((record) => record.id === evidence.id) ?? data[evidence.id];
        if (
          !review.inputs.some((input) => input.file === evidence.file) ||
          !source ||
          source.url !== evidence.url ||
          digest(source.arabicWithChain) !== evidence.arabicSha256
        )
          throw new Error("Stale numbered primary evidence");
      }
    }
  }
}

export function assertDirectReferenceReview(review, reading, notes) {
  const primaryFiles = new Map();
  for (const input of review.inputs)
    if (digest(fs.readFileSync(input.file)) !== input.sha256)
      throw new Error(`Stale direct-reference review: ${input.file}`);
  for (const check of review.checks) {
    for (const evidence of check.primarySourceEvidence ?? []) {
      if (!primaryFiles.has(evidence.file)) primaryFiles.set(evidence.file, read(evidence.file).records);
      const source = primaryFiles.get(evidence.file).find((record) => record.id === evidence.id);
      if (
        !review.inputs.some((input) => input.file === evidence.file) ||
        !source ||
        !check.references.includes(source.url) ||
        digest(source.arabicWithChain) !== evidence.arabicSha256 ||
        source.arabicSha256 !== evidence.arabicSha256
      )
        throw new Error(`Stale direct-reference primary evidence: ${check.id}`);
    }
    for (const target of check.targets) {
      const book = reading.books.find((book) => book.id === target.resourceId && book.language === target.language);
      const unit = book?.units.find((unit) => unit.unitId === target.unitId);
      if (book?.packSha256 !== target.packSha256 || unit?.textSha256 !== target.currentUnitTextSha256)
        throw new Error(`Stale direct-reference target: ${check.id}`);
    }
    for (const [index, id] of (check.sourceNoteIds ?? []).entries()) {
      const note = notes.find((note) => note.id === id);
      if (!note || digest(JSON.stringify(note)) !== check.sourceNoteSha256[index])
        throw new Error(`Stale direct-reference annotation: ${check.id}`);
    }
  }
}

export function assertWirdReadingReview(review, reading, notes) {
  const book = reading.books.find((entry) => entry.id === "al-wird-an-nabawi" && entry.language === "ar");
  if (
    review.status !== "full-page-reading-pass-focused-source-checks-whole-book-review-open" ||
    review.summary.wholeBookAccepted !== false ||
    review.summary.exhaustiveReferenceReview !== "open" ||
    review.summary.pagesRead !== 137 ||
    review.pageReadBindings.length !== 137 ||
    review.checks.length !== review.summary.focusedSourceChecks ||
    review.checks.some((check) => !check.comparison?.trim() || !check.primarySourceEvidence?.length)
  )
    throw new Error("Invalid Wird reading review scope");
  review.pageReadBindings.forEach((binding, index) => {
    const unit = book?.units.find((unit) => unit.unitId === binding.unitId);
    if (binding.sourcePage !== index + 1 || unit?.textSha256 !== binding.currentUnitTextSha256)
      throw new Error("Stale or omitted Wird reading page");
  });
  assertDirectReferenceReview(review, reading, notes);
}

export function validateCurriculum(curriculum, content) {
  if (curriculum.schema !== 1 || curriculum.status !== "editorial-draft-not-runtime-content")
    throw new Error("Curriculum must retain its editorial draft boundary");
  const ids = new Set();
  const register = new Map(content.sources.map((source) => [source.id, source]));
  const capturedSources = read("docs/learning/audit/supplementary-primary-sources-2026-11-29.json").records;
  for (const source of curriculum.sources) {
    if (ids.has(source.id) || typeof source.checked !== "boolean" || !source.supports?.trim())
      throw new Error("Invalid or duplicate curriculum source");
    if (
      new URL(source.url).protocol !== "https:" ||
      (register.has(source.id) && register.get(source.id).url !== source.url)
    )
      throw new Error("Changed or unsafe curriculum source");
    if (source.primarySourceId) {
      const captured = capturedSources.find((record) => record.id === source.primarySourceId);
      if (
        !source.checked ||
        !captured ||
        captured.url !== source.url ||
        digest(captured.arabicWithChain) !== source.primaryArabicSha256 ||
        captured.arabicSha256 !== source.primaryArabicSha256
      )
        throw new Error("Changed curriculum primary-source capture");
    }
    ids.add(source.id);
    register.set(source.id, source);
  }
  const stages = curriculum.existing.flatMap((group) => group.stageIds);
  if (
    new Set(stages).size !== stages.length ||
    stages.length !== content.stages.length ||
    content.stages.some((stage) => !stages.includes(stage.id))
  )
    throw new Error("Existing-stage coverage must account for every stage exactly once");
  const topicIds = new Set(curriculum.existing.map((topic) => topic.id));
  for (const topic of curriculum.additions) {
    if (topicIds.has(topic.id) || content.stages.some((stage) => stage.id === topic.id))
      throw new Error("Duplicate or runtime curriculum identity");
    topicIds.add(topic.id);
    if (
      !["wudu", "prayer"].includes(topic.module) ||
      !topic.sourceIds.length ||
      topic.sourceIds.some((id) => !register.has(id))
    )
      throw new Error("Unknown curriculum module or source");
    for (const field of ["titleAr", "titleEn", "draftAr", "draftEn", "review", "visual", "practice", "sourceStatus"])
      if (typeof topic[field] !== "string" || topic[field].trim().length < 10)
        throw new Error(`Incomplete curriculum field: ${field}`);
    if (!/partial|needs-teaching-review|unretrieved/.test(topic.sourceStatus))
      throw new Error("A draft topic cannot imply completed review");
    if (topic.sourceIds.some((id) => register.get(id).checked === false) && !/unretrieved/.test(topic.sourceStatus))
      throw new Error("Unretrieved source cannot count as checked teaching evidence");
  }
  if (!curriculum.publicationRequirements.length) throw new Error("Missing publication requirements");
  return register;
}

export async function buildPublicationReview() {
  const curriculum = read(curriculumPath);
  const content = read("src/app/learning/worshipContent.json");
  validateCurriculum(curriculum, content);
  const manuscript = read(manuscriptPath);
  const teachingDiagrams = read(diagramPath);
  const manuscriptSummary = validateWorshipManuscript(manuscript, teachingDiagrams);
  const lessonVisuals = loadLessonVisuals(manuscript);
  // Recompute current evidence; never rewrite a historical ledger to make it appear current.
  const reading = buildCurrentReadingAudit();
  const originals = buildAllBookReferenceReview();
  const translations = await buildTranslationAudit();
  const directReviewPath = "docs/learning/audit/current-book-reference-review-2026-12-01.json";
  const directReview = read(directReviewPath);
  assertDirectReferenceReview(directReview, reading, read("src/app/learning/sourceNotes.json"));
  const numberedReview = read(numberedReviewPath);
  assertNumberedReadingReview(numberedReview, reading);
  const wirdReview = read(wirdReviewPath);
  assertWirdReadingReview(wirdReview, reading, read("src/app/learning/sourceNotes.json"));
  const artwork = read("src/app/learning/worshipArtwork.json");
  const artworkMap = fs.readFileSync("src/app/learning/worshipArtwork.ts", "utf8");
  const files = [
    ...new Set([
      curriculumPath,
      manuscriptPath,
      diagramPath,
      lessonVisualPath,
      "scripts/worship-lesson-visuals.mjs",
      ...Object.values(visualAssets).map((asset) => asset.file),
      "scripts/build-worship-publication.mjs",
      "scripts/finalize-worship-pdf.py",
      "docs/learning/curriculum/graphics/pdf-font-unicode.json",
      "docs/learning/curriculum/graphics/generation-prompts.json",
      "docs/learning/curriculum/graphics/purification-context.webp",
      "docs/learning/curriculum/graphics/prayer-context.webp",
      ...manuscript.inputs.map((input) => input.file ?? input.path),
      directReviewPath,
      ...directReview.inputs.map((input) => input.file),
      numberedReviewPath,
      ...numberedReview.inputs.map((input) => input.file),
      wirdReviewPath,
      ...wirdReview.inputs.map((input) => input.file),
      "src/app/learning/worshipContent.json",
      "src/app/learning/worshipArtwork.json",
      "src/app/learning/worshipArtwork.ts",
      "docs/audio/learn-narration/production-status.json",
      "scripts/prepare-publication-review.mjs",
      ...reading.inputs.map((input) => input.file),
      ...originals.inputs.map((input) => input.file),
      ...translations.inputs.map((input) => input.file),
    ]),
  ].sort();
  return {
    schema: 1,
    date: curriculum.date,
    status: "publication-preparation-open",
    independentReview: "not-claimed",
    inputs: files.map((file) => ({ file, sha256: digest(fs.readFileSync(file)) })),
    books: {
      directReferenceReview: directReview,
      numberedReadingReview: numberedReview,
      wirdReadingReview: wirdReview,
      correctedEditions: [
        ...read("docs/learning/corrected-arabic-pdf-manifest.json").resources.map((resource) => ({
          id: resource.resourceId,
          language: "ar",
          pdfs: resource.pdfs,
        })),
        ...read("docs/learning/source-editions/english-source-export-manifest.json").resources.map((resource) => ({
          id: resource.id,
          language: "en",
          pdfs: resource.pdfs,
        })),
      ],
      currentReader: reading.summary,
      originalCoverage: originals.coverage,
      translations: translations.summary,
      editions: reading.books.map((book) => ({
        id: book.id,
        language: book.language,
        packSha256: book.packSha256,
        units: book.units.length,
      })),
      samples: [
        [
          "al-mukhtar",
          15,
          "المختار",
          "A quiet geometric chapter divider; keep the supplication and its reference visually primary.",
        ],
        [
          "al-wird-an-nabawi",
          75,
          "الورد النبوي",
          "Use source-confirmed chapter openings and small contextual figures; never add an invented time or repetition badge.",
        ],
        [
          "dalil-al-mutamir-full",
          103,
          "دليل المعتمر",
          "Give source-bound route diagrams and adjacent labels priority; keep the complete text and original image disclosure.",
        ],
      ].map(([id, sourcePage, title, direction]) => ({
        id,
        sourcePage,
        title,
        direction,
        paragraphs: reading.books
          .find((book) => book.id === id && book.language === "ar")
          .units.find((unit) => unit.sourcePage === sourcePage)
          .paragraphs.map((paragraph) => ({ text: paragraph.text, sha256: paragraph.textSha256 })),
      })),
    },
    worship: {
      scriptId: content.scriptId,
      existingStages: content.stages.length,
      wuduStages: content.stages.filter((stage) => stage.module === "wudu").length,
      prayerStages: content.stages.filter((stage) => stage.module === "prayer").length,
      existingClips: content.clips.length,
      proposedTopics: curriculum.additions.length,
      comprehensiveManuscript: {
        ...manuscriptSummary,
        visualLessons: lessonVisuals.lessons.length,
        visualConceptPanels: lessonVisuals.lessons.reduce((n, lesson) => n + lesson.panels.length, 0),
        contextIllustrations: Object.keys(visualAssets).length,
        lessonCount: manuscriptSummary.lessons,
        status: manuscript.status,
        sourcePolicy: manuscript.sourcePolicy,
        review: manuscript.review,
        lessons: manuscript.lessons,
        proofCommand: "node scripts/build-worship-publication.mjs",
        proofs: ["ablution-curriculum-ar", "ablution-curriculum-en", "salat-curriculum-ar", "salat-curriculum-en"].map(
          (name) => ({ pdf: `../pdf/${name}.pdf`, html: `../pdf/${name}.html` }),
        ),
      },
      inspectedNewSources: curriculum.sources.filter((source) => source.checked).length,
      unretrievedSources: curriculum.sources.filter((source) => !source.checked).map((source) => source.id),
      selectedOverviewImages: Object.keys(artwork.images).length,
      // Keep the explicit mapping file in the packet rather than infer anatomy from a stage title.
      artworkMappingSha256: digest(artworkMap),
      narrationProduction: {
        generatedFiles: read("docs/audio/learn-narration/production-status.json").generatedFiles,
        uploadedObjects: read("docs/audio/learn-narration/production-status.json").uploadedObjects,
      },
    },
    curriculum,
  };
}

export function assertPublicationPacketFresh(packet) {
  for (const input of packet.inputs)
    if (digest(fs.readFileSync(input.file)) !== input.sha256)
      throw new Error(`Stale publication packet: ${input.file}`);
}

export function renderPublicationReview(packet) {
  const ornament =
    '<svg class="ornament" viewBox="0 0 120 24" aria-hidden="true" focusable="false"><path d="M0 12h39m42 0h39M48 12l12-10 12 10-12 10Z"/><path d="m54 12 6-5 6 5-6 5Z"/><circle cx="43" cy="12" r="1.5"/><circle cx="77" cy="12" r="1.5"/></svg>';
  const sourceRegister = new Map(
    [
      ...read("src/app/learning/worshipContent.json").sources,
      ...packet.curriculum.sources,
      ...read(manuscriptPath).references,
    ].map((source) => [source.id, source]),
  );
  const links = (ids) =>
    ids.map((id) => `<a href="${escape(sourceRegister.get(id).url)}">${escape(id)}</a>`).join(" · ");
  return `<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Books & worship curriculum — publication review</title><style>
  :root{color-scheme:light;--paper:#fbf8f1;--ink:#263d36;--muted:#52635b;--line:#c9cec3;--accent:#655022}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:1.0625rem/1.7 system-ui,sans-serif;overflow-wrap:anywhere}main{max-width:1140px;margin:auto;padding:clamp(20px,5vw,64px)}header{padding-block:32px;border-block-end:1px solid var(--line)}h1{font:500 clamp(2rem,6vw,4rem)/1.12 Georgia,serif;max-width:18ch;margin:.3em 0}h2{font:500 2rem/1.3 Georgia,serif;margin-block:2em .65em}h3{line-height:1.5;margin:.5em 0}p{margin:.75em 0}a{color:var(--accent);text-underline-offset:.2em;overflow-wrap:anywhere}a:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:4px}.eyebrow{letter-spacing:.12em;text-transform:uppercase;font-size:.8rem;font-weight:700}.intro{max-width:68ch;color:var(--muted)}.status{display:inline-block;border:1px solid var(--line);border-radius:4px;padding:4px 10px;font-weight:600}.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:16px;margin:28px 0}.stat{border-block-start:2px solid var(--ink);padding-block:14px}.stat strong{display:block;font:2.3rem Georgia,serif}.stat span{color:var(--muted)}.books{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}.proof{background:#fffdf8;border:1px solid var(--line);padding:clamp(16px,3vw,30px);min-width:0;border-radius:4px}.ornament{display:block;width:96px;max-width:100%;height:auto;fill:none;stroke:var(--accent);stroke-width:1;margin-block:0 16px}.proof [lang=ar]{font:1.2rem/2.1 "Traditional Arabic",Tahoma,serif;text-align:start}.source{font-size:.85rem;color:var(--muted);border-block-start:1px solid var(--line);padding-block-start:12px}.topics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}.topic{border-block-start:1px solid var(--line);padding:20px 0;min-width:0}.topic [lang=ar]{font:1.2rem/2 Tahoma,sans-serif}.topic h3[lang=ar]{font-weight:700}.topic .draft{background:#fffdf8;border-inline-start:3px solid var(--line);padding:12px 16px}summary{cursor:pointer;min-height:44px;padding:10px 0;font-weight:600}details p{font-size:.95rem}.coverage{display:grid;gap:12px}.coverage article{border-inline-start:3px solid var(--line);padding-inline-start:16px}.small{font-size:.85rem;color:var(--muted)}li{margin-block:.6em}nav{display:flex;flex-wrap:wrap;gap:8px 20px;margin-block:24px}nav a{min-height:44px;display:inline-flex;align-items:center}section,article{scroll-margin-block-start:20px}footer{border-block-start:1px solid var(--line);margin-block-start:48px;padding-block:24px;overflow-wrap:anywhere}@media(max-width:760px){.books,.topics{grid-template-columns:1fr}}@media print{@page{size:A4;margin:18mm}body{font-size:10pt;background:white}main{max-width:none;padding:0}.topics,.books{display:block}.topic,.proof{margin-block:5mm;break-inside:avoid}.proof{padding:5mm}h2{break-after:avoid}details::details-content{content-visibility:visible!important}nav{display:none}a{color:inherit}.stat strong{font-size:20pt}header{padding-block:0 6mm}h1{font-size:30pt}}
  </style></head><body><main><header><p class="eyebrow">Editorial review · ${escape(packet.date)}</p><h1>Beautiful reading.<br>Clear teaching.</h1><p class="intro">Three books and a comprehensive purification and prayer curriculum. Exact reader evidence, restrained vector graphics and explicit publication decisions.</p><p class="status">Preparation open · new teaching is an editorial draft</p></header>
  <nav aria-label="Review sections"><a href="#books">Book design</a><a href="#coverage">Existing coverage</a><a href="#curriculum">Comprehensive additions</a><a href="#publication">Publication checklist</a></nav>
  <div class="stats"><div class="stat"><strong>${packet.books.originalCoverage.originalPages}</strong><span>original source pages inventoried</span></div><div class="stat"><strong>${packet.books.currentReader.units}</strong><span>current reading units</span></div><div class="stat"><strong>${packet.worship.existingStages}</strong><span>existing lesson stages</span></div><div class="stat"><strong>${packet.worship.proposedTopics}</strong><span>proposed curriculum topics</span></div></div>
  <section id="books"><h2>A quieter book system</h2><p class="intro"><strong>Source authority:</strong> ${escape(packet.curriculum.sourceAuthority)}</p><p class="intro">Graphic direction: small geometric chapter marks, strong selectable headings, generous margins and subordinate references. Use contextual images sparingly. Route and posture graphics need their own evidence; decoration never supplies an instruction.</p><p class="small">These proof extracts contain exact current-reader paragraphs, with no ellipsis inside them. They are editorial samples, not regenerated final PDFs or screenshots of the app. Native chapter ornaments are implemented separately.</p><div class="books">${packet.books.samples.map((sample) => `<article class="proof">${ornament}<h3 lang="ar" dir="rtl">${escape(sample.title)}</h3><p>${escape(sample.direction)}</p><details><summary>Exact reader sample · source page ${sample.sourcePage}</summary><div lang="ar" dir="rtl">${sample.paragraphs.map((paragraph) => `<p>${escape(paragraph.text)}</p>`).join("")}</div></details><p class="source">${escape(sample.id)} · source page ${sample.sourcePage}<br>Current corrected reader wording; source acceptance remains separate.</p></article>`).join("")}</div>
  <p class="intro">Reference result: ${packet.books.currentReader.fullyVerifiedBooks} fully verified books in the current ledger. The legacy source-mapping ledger retains ${packet.books.originalCoverage.legacyUmrahUnitsWithUnresolvedOriginalMapping} unresolved Umrah records; these are not the current adaptation unit count. Every source-original English page has a draft, but this does not establish complete semantic or independent language acceptance.</p><details><summary>Verified corrected PDF review copies (21 files)</summary><ul>${packet.books.correctedEditions
    .map(
      (edition) =>
        `<li>${escape(edition.id)} · ${edition.language}: ${Object.entries(edition.pdfs)
          .map(
            ([appearance, asset]) =>
              `<a href="../../docs/learning/assets/${escape(asset.path)}">${escape(appearance)} PDF</a>`,
          )
          .join(" · ")}</li>`,
    )
    .join(
      "",
    )}</ul><p>Saved-file verification passed; final religious and language acceptance remains separate.</p></details><details><summary>Al-Mukhtar: 207 numbered reading dispositions</summary><p>${escape(packet.books.numberedReadingReview.method)}</p><ol>${packet.books.numberedReadingReview.entries.map((entry) => `<li data-numbered-reading="${entry.item}"><strong>Item ${entry.item} · source page ${entry.pages.join(" / ")}</strong><p>${escape(entry.comparison)}</p><p class="small">${escape(entry.disposition)} · ${entry.quranRanges ? escape(entry.quranRanges.map(([ref]) => ref).join(" · ")) : entry.sourceEvidence.map((source) => `<a href="${escape(source.url)}">${escape(source.id)}</a>`).join(" · ")}</p></li>`).join("")}</ol></details><h3>Direct current-text review</h3><p>${packet.books.directReferenceReview.summary.checks} scoped dispositions across ${packet.books.directReferenceReview.summary.directPrimaryDisplays} directly opened primary displays. These include confirmations of existing corrections and do not complete the historical full reference audit.</p>${packet.books.directReferenceReview.checks
    .filter((check) => check.disposition.startsWith("new-") || check.resolution)
    .map(
      (check) =>
        `<article class="proof" data-review-state="${check.resolution ? "resolved" : "open"}"><h3>${check.resolution ? "Resolved content finding" : "Open content finding"}: ${escape(check.targets[0].resourceId)} ${escape(check.targets[0].unitId)}</h3><p>${escape(check.finding)}</p>${check.before ? `<p>${check.resolution ? "Before correction" : "Current fragment"}:</p><blockquote lang="${check.targets[0].language}" dir="${check.targets[0].language === "ar" ? "rtl" : "ltr"}">${escape(check.before)}</blockquote>` : ""}<p>${check.resolution ? "Applied correction" : "Proposed disposition"}: <span dir="auto">${escape(check.resolution?.description ?? check.proposedAfter)}</span></p><p>${escape(check.scopeLimit)}</p><p><a href="${escape(check.references[0])}">Primary reference</a></p></article>`,
    )
    .join(
      "",
    )}<details><summary>Al-Wird: full page reading pass and ${packet.books.wirdReadingReview.summary.focusedSourceChecks} focused source checks</summary><p>${escape(packet.books.wirdReadingReview.method)}</p><ol>${packet.books.wirdReadingReview.checks.map((check) => `<li data-wird-source-check="${escape(check.id)}"><strong>Source page ${check.targets.map((target) => target.unitId.slice(2)).join(" / ")}</strong><p>${escape(check.comparison)}</p><p class="small">${escape(check.disposition)} · ${check.primarySourceEvidence.map((source) => `<a href="${escape(source.url)}">${escape(source.id)}</a>`).join(" · ")}</p></li>`).join("")}</ol><p>Every one of the 137 source pages has a text-read binding. This does not accept every claim or joint attribution; whole-book reference review remains open.</p></details></section>
  <section id="coverage"><h2>What the existing lessons already teach</h2><div class="coverage">${packet.curriculum.existing.map((group) => `<article><h3>${escape(group.title)}</h3><p class="small">${escape(group.stageIds.join(" · "))}</p><p>${escape(group.limits)}</p></article>`).join("")}</div><p class="intro">${packet.worship.selectedOverviewImages} selected owner-supplied overview images do not demonstrate the complete prayer sequence. There is no accepted ablution demonstration set. Recorded narration production remains ${packet.worship.narrationProduction.generatedFiles} generated files / ${packet.worship.narrationProduction.uploadedObjects} uploads; audio can be omitted when unavailable.</p></section>
  <section id="manuscript"><h2>Complete ablution and salat scripts</h2><p class="intro">${packet.worship.comprehensiveManuscript.lessons.length} bilingual lesson scripts, ${packet.worship.comprehensiveManuscript.steps} instructional steps, 35 source-bound teaching maps, 37 lesson-specific visual explanations with 74 illustrated concept panels, six generated context illustrations used throughout the lessons, six worked visual models and 17 full Arabic recitation cards. These publication proofs preserve the approved 33-stage/59-clip runtime course. Independent teaching, pronunciation and scholarly acceptance remain pending.</p><ul>${packet.worship.comprehensiveManuscript.proofs.map((proof) => `<li><a href="${escape(proof.pdf)}">${escape(proof.pdf.split("/").at(-1))}</a> · <a href="${escape(proof.html)}">Offline HTML edition</a></li>`).join("")}</ul><p class="small">Rebuild all four proofs: <code>${escape(packet.worship.comprehensiveManuscript.proofCommand)}</code>. Their saved-file hashes and export checks are in <code>output/pdf/worship-publication-manifest.json</code>.</p>${packet.worship.comprehensiveManuscript.lessons.map((lesson) => `<details data-complete-script="${escape(lesson.id)}"><summary>${escape(lesson.id)} · ${escape(lesson.title.en)} · <span lang="ar" dir="rtl">${escape(lesson.title.ar)}</span></summary><div lang="ar" dir="rtl"><ol>${lesson.steps.map((step) => `<li>${escape(step.text.ar)}</li>`).join("")}</ol><p>${escape(lesson.fiqh.ar)}</p><p>${escape(lesson.practice.question.ar)}<br>${escape(lesson.practice.answer.ar)}</p></div><div lang="en" dir="ltr"><ol>${lesson.steps.map((step) => `<li>${escape(step.text.en)}</li>`).join("")}</ol><p>${escape(lesson.fiqh.en)}</p><p>${escape(lesson.practice.question.en)}<br>${escape(lesson.practice.answer.en)}</p></div><p class="small">Sources: ${links([...new Set(lesson.steps.flatMap((step) => step.sources))])}</p></details>`).join("")}</section>
  <section id="curriculum"><h2>Earlier curriculum planning briefs</h2><p class="intro">These 26 planning briefs are retained for traceability. The complete scripts and expanded specialist annexes above supersede their short draft teaching paragraphs. Independent acceptance and runtime integration remain separate.</p><div class="topics">${packet.curriculum.additions.map((topic) => `<article class="topic" id="${escape(topic.id)}"><p class="eyebrow">${escape(topic.id)} · ${topic.module === "wudu" ? "Purification" : "Prayer"}</p><h3 lang="ar" dir="rtl">${escape(topic.titleAr)}</h3><h3>${escape(topic.titleEn)}</h3><div class="draft"><p lang="ar" dir="rtl">${escape(topic.draftAr)}</p><p>${escape(topic.draftEn)}</p></div><p class="small">Sources: ${links(topic.sourceIds)}<br>Status: ${escape(topic.sourceStatus)}</p><details open><summary>Editorial, visual and learning review</summary><p><strong>Before publication:</strong> ${escape(topic.review)}</p><p><strong>Graphic brief:</strong> ${escape(topic.visual)}</p><p><strong>Practice:</strong> ${escape(topic.practice)}</p></details></article>`).join("")}</div></section>
  <section id="publication"><h2>Publication decisions and earlier checklist</h2><p>The checklist below records the original planning requirements. The 37-lesson manuscript and four illustrated proofs now supply the writing and visual work described above; independent acceptance and runtime integration remain separate.</p><ul>${packet.curriculum.publicationRequirements.map((requirement) => `<li>${escape(requirement)}</li>`).join("")}</ul>${packet.worship.unretrievedSources.length ? `<p>Source retrieval was unsuccessful for ${escape(packet.worship.unretrievedSources.join(", "))}. Those routes are explicitly unverified.</p>` : "<p>There are no unretrieved sources in the approved course register. Retrieval alone does not establish reference or teaching acceptance.</p>"}<p>Final release also needs the intact repository quality, relevant browser, PDF/content/links, production audit and exact-commit deployment checks. No complete accessibility, pronunciation, posture or scholarly acceptance is inferred from automated tests.</p></section>
  <footer><p>Rebuild: <code>node scripts/prepare-publication-review.mjs</code></p><p class="small">The companion publication-review.json binds this packet to its input hashes. Changing a script, source or curriculum requires regeneration. Reviewer identity and acceptance are not fabricated.</p></footer></main></body></html>`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const packet = await buildPublicationReview();
  assertPublicationPacketFresh(packet);
  const output = path.resolve("output/publication-review-2026-12-01");
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(path.join(output, "publication-review.json"), JSON.stringify(packet, null, 2) + "\n");
  fs.writeFileSync(path.join(output, "index.html"), renderPublicationReview(packet));
  console.log(
    JSON.stringify({
      output,
      books: packet.books.currentReader,
      worship: {
        existingStages: packet.worship.existingStages,
        existingClips: packet.worship.existingClips,
        manuscriptLessons: packet.worship.comprehensiveManuscript.lessonCount,
        diagrams: packet.worship.comprehensiveManuscript.diagrams,
        recitationCards: packet.worship.comprehensiveManuscript.recitationCards,
      },
    }),
  );
}
