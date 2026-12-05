import fs from "node:fs";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { packLearningEditorialData } from "./pack-learning-editorial-data.mjs";
import { pathToFileURL } from "node:url";
import { format, resolveConfig } from "prettier";
import { normalizePrimaryWords } from "./compare-book-primary-passages.mjs";

export const sourceNotesPath = "src/app/learning/sourceNotes.json";
export const sourceNotesEvidencePath = "docs/learning/audit/applied-source-notes-2026-11-29.json";
export const readingCorrectionsRuntimePath = "src/app/learning/readingCorrections.runtime.json";
export const editorialDataRuntimePath = "src/app/learning/editorialData.runtime.bin";
const authoringPath = "docs/learning/source-notes-authoring.json";
const proposalsPath = "docs/learning/audit/preferred-reading-proposals-2026-11-29.json";
const primaryPath = "docs/learning/audit/primary-source-snapshots-2026-11-29.json";
const archivePath = "docs/agent/evidence/home-reminder-fallback-sources-2026-10-18.json";
const cataloguePath = "src/app/learning/catalogue.json";
const fullPath = "docs/learning/source-editions/umrah-full-runtime.json";
const additionalAuthoringPath = "docs/learning/additional-source-notes-authoring.json";
const supplementaryPath = "docs/learning/audit/supplementary-primary-sources-2026-11-29.json";
const correctionsPath = "src/app/learning/readingCorrections.json";
const originalExcerptsPath = "docs/learning/audit/original-source-excerpts-2026-11-30.json";
const hash = (value) => createHash("sha256").update(value).digest("hex");
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const names = {
  "wird-original": { ar: "الورد النبوي — الأصل المصوّر", en: "The Prophetic Wird — original facsimile" },
  muslim: { ar: "صحيح مسلم", en: "Sahih Muslim" },
  abudawud: { ar: "سنن أبي داود", en: "Sunan Abi Dawud" },
  tirmidhi: { ar: "جامع الترمذي", en: "Jami at-Tirmidhi" },
  ibnmajah: { ar: "سنن ابن ماجه", en: "Sunan Ibn Majah" },
  adab: { ar: "الأدب المفرد", en: "Al-Adab al-Mufrad" },
  ahmad: { ar: "مسند أحمد", en: "Musnad Ahmad" },
  bukhari: { ar: "صحيح البخاري", en: "Sahih al-Bukhari" },
  nasai: { ar: "سنن النسائي", en: "Sunan an-Nasai" },
  "nasai-kubra": { ar: "السنن الكبرى للنسائي", en: "Al-Sunan al-Kubra (an-Nasai)" },
  ibnhibban: { ar: "صحيح ابن حبان", en: "Sahih Ibn Hibban" },
  hakim: { ar: "المستدرك للحاكم", en: "Al-Mustadrak (al-Hakim)" },
  "tabarani-kabir": { ar: "المعجم الكبير للطبراني", en: "Al-Mujam al-Kabir (at-Tabarani)" },
  diya: { ar: "الأحاديث المختارة للضياء", en: "Al-Ahadith al-Mukhtarah (ad-Diya)" },
  ilal: { ar: "العلل لابن أبي حاتم", en: "Al-Ilal (Ibn Abi Hatim)" },
  ibnsunni: { ar: "عمل اليوم والليلة لابن السني", en: "Amal al-Yawm wa-l-Laylah (Ibn al-Sunni)" },
  "ahmad-islamweb": { ar: "مسند أحمد، طبعة إسلام ويب", en: "Musnad Ahmad, Islamweb edition" },
  tuhfa: { ar: "حاشية ابن قاسم على تحفة المحتاج", en: "Ibn Qasim’s commentary on Tuhfat al-Muhtaj" },
};

/** Return the actual primary Arabic slice, retaining its spelling and vocalization. */
export function primaryArabicExcerpt(source, preferred) {
  if (!preferred) return null;
  // Arabic base letters and their following combining marks are deliberately one token.
  // eslint-disable-next-line no-misleading-character-class
  const words = [...source.matchAll(/[\u0621-\u064a\u0671][\u0621-\u064a\u064b-\u065f\u0670\u0671\u06d6-\u06edـ]*/g)]
    .map((match) => ({ text: normalizePrimaryWords(match[0]), start: match.index, end: match.index + match[0].length }))
    .filter((word) => word.text);
  const target = normalizePrimaryWords(preferred).split(" ");
  if (target.length < 3) throw new Error("Preferred reading is too short to identify safely");
  const index = words.findIndex((_, start) => target.every((word, offset) => words[start + offset]?.text === word));
  if (index < 0) throw new Error("Preferred reading is not a complete sequence in its primary source");
  return source.slice(words[index].start, words[index + target.length - 1].end);
}

/** Replace only an identified quotation while preserving its surrounding author commentary. */
export function verifyPrimaryReadingReplacement(source, reading, edit) {
  const span = edit.sourceSpan;
  const replacement = span?.replacement ?? correctionReading(edit);
  if (!reading || primaryArabicExcerpt(source, replacement) !== replacement || !reading.includes(replacement))
    throw new Error("Correction must use the exact identified primary reading");
  if (span) verifyReplacementSpan(edit, replacement);
}

function verifyReplacementSpan(edit, replacement) {
  const span = edit.sourceSpan;
  if (span) {
    if (
      !Number.isInteger(span.start) ||
      !Number.isInteger(span.end) ||
      span.start < 0 ||
      span.end <= span.start ||
      span.end > edit.before.length ||
      edit.before.slice(span.start, span.end) !== span.before
    )
      throw new Error("Changed quotation span or surrounding commentary");
    const expected = edit.before.slice(0, span.start) + replacement + edit.before.slice(span.end);
    if (edit.editorialPunctuation) verifyEditorialPunctuation(expected, edit.after);
    else if (edit.after !== expected) throw new Error("Changed quotation span or surrounding commentary");
  }
}

/** Bound typographic repairs may not change words, their marks, symbols or numbers. */
export function verifyEditorialPunctuation(before, after) {
  const stable = (value) => value.replace(/[«»؛،:;,.()[\]—\-?!؟"“”'‘’\s]/gu, "");
  const words = (value) => value.match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
  if (stable(before) !== stable(after) || JSON.stringify(words(before)) !== JSON.stringify(words(after)))
    throw new Error("Punctuation correction changed words, vocalization or numbers");
}

/** An authored attribution repair must bind its evidence and every retained/new quoted narration. */
export function verifyEditorialQualification(primary, allowedIds, edit) {
  const qualification = edit.editorialQualification;
  if (
    !edit.id.endsWith("/citation") ||
    !qualification?.sourceEvidence?.length ||
    !Array.isArray(qualification.quotationReadings)
  )
    throw new Error("Missing editorial qualification evidence");
  const bound = new Set();
  for (const evidence of qualification.sourceEvidence) {
    const source = primary.get(evidence.sourceId);
    if (
      !source ||
      !allowedIds.includes(evidence.sourceId) ||
      !edit.sourceIds.includes(evidence.sourceId) ||
      hash(source.arabicWithChain) !== evidence.sourceArabicSha256
    )
      throw new Error("Changed editorial qualification source");
    bound.add(evidence.sourceId);
  }
  if (edit.sourceIds.some((id) => !bound.has(id))) throw new Error("Unbound editorial qualification source");
  const quotations = [...edit.after.matchAll(/«([^»]+)»/gu)].map((match) => match[1]);
  const originalQuotations = [...edit.before.matchAll(/«([^»]+)»/gu)].map((match) => match[1]);
  if (quotations.length !== qualification.quotationReadings.length)
    throw new Error("Unbound editorial qualification quotation");
  for (const [index, reading] of qualification.quotationReadings.entries()) {
    const source = primary.get(reading.sourceId);
    const excerpt = source && primaryArabicExcerpt(source.arabicWithChain, reading.text);
    // Attribution-only edits may retain an already printed quotation exactly.
    // Bind its original marks as well as the independently identified source
    // excerpt; this does not certify the printed edition's vocalization.
    const preserved =
      reading.preservedTextSha256 !== undefined &&
      reading.text === originalQuotations[index] &&
      hash(reading.text) === reading.preservedTextSha256 &&
      reading.sourceExcerpt === excerpt;
    if (
      !bound.has(reading.sourceId) ||
      reading.text !== quotations[index] ||
      (reading.preservedTextSha256 !== undefined ? !preserved : excerpt !== reading.text)
    )
      throw new Error("Editorial qualification changed its primary quotation");
  }
}

/** Keep independently sourced alternatives separate without changing adjacent compiler text. */
export function verifyPrimaryAlternatives(primary, allowedIds, edit) {
  if (!Array.isArray(edit.sourceAlternatives) || edit.sourceAlternatives.length < 2 || !edit.sourceSpan)
    throw new Error("Missing separately sourced alternatives");
  const readings = edit.sourceAlternatives.map((alternative) => {
    const source = primary.get(alternative.sourceId);
    if (
      !allowedIds.includes(alternative.sourceId) ||
      !edit.sourceIds.includes(alternative.sourceId) ||
      !source ||
      hash(source.arabicWithChain) !== alternative.sourceArabicSha256 ||
      primaryArabicExcerpt(source.arabicWithChain, alternative.text) !== alternative.text
    )
      throw new Error("Changed primary alternative");
    return `«${alternative.text}»`;
  });
  const replacement = readings.join("؛ أو: ");
  if (edit.sourceSpan.replacement !== replacement) throw new Error("Combined or reordered primary alternatives");
  verifyReplacementSpan(edit, replacement);
}

/** Preserve exact existing explanatory furniture around one primary reading.
 * Context is never authored by this boundary: both original and replacement
 * must have the identical explicit prefix/suffix, with a nonempty inner text. */
export function correctionReading(edit) {
  if (!edit.preserveContext) return edit.after;
  const { prefix, suffix } = edit.preserveContext;
  if (typeof prefix !== "string" || typeof suffix !== "string" || (!prefix && !suffix))
    throw new Error("Invalid preserved reading context");
  for (const value of [edit.before, edit.after])
    if (!value.startsWith(prefix) || !value.endsWith(suffix) || value.length <= prefix.length + suffix.length)
      throw new Error("Changed preserved reading context");
  return edit.after.slice(prefix.length, suffix ? -suffix.length : undefined);
}

export function buildLearningSourceNotes() {
  const proposals = read(proposalsPath).items;
  const authoring = read(authoringPath).notes;
  if (authoring.length !== 12 || proposals.length !== 12)
    throw new Error("Expected the twelve owner-authorized findings");
  const primary = new Map(Object.entries(read(archivePath)).map(([id, value]) => [id, { id, ...value }]));
  read(primaryPath).records.forEach((source) => primary.set(source.id, source));
  read(supplementaryPath).records.forEach((source) => {
    if (hash(source.arabicWithChain) !== source.arabicSha256) throw new Error("Changed supplementary primary Arabic");
    primary.set(source.id, source);
  });
  for (const source of read(originalExcerptsPath).records) {
    const original = read("docs/learning/source-editions/originals.json").books.find(
      (book) => book.id === source.resourceId,
    );
    const expectedUrl = `https://raw.githubusercontent.com/amahdy59/Azkarapp/main/${original?.path}#page=${source.sourcePage}`;
    if (
      !original ||
      original.sha256 !== source.originalPdfSha256 ||
      hash(fs.readFileSync(original.path)) !== original.sha256 ||
      source.url !== expectedUrl ||
      hash(source.text) !== source.textSha256 ||
      source.id !== `wird-original:${source.sourcePage}` ||
      source.resourceId !== "al-wird-an-nabawi"
    )
      throw new Error("Changed original source excerpt");
    primary.set(source.id, { ...source, arabicWithChain: source.text, kind: "original-book-excerpt" });
  }
  const resources = read(cataloguePath).filter((resource) => resource.language === "ar");
  const full = read(fullPath).pack;
  resources.push({ id: "dalil-al-mutamir-full", pack: { path: `${full[0]}.${full[2]}`, sha256: full[0] } });
  const packs = new Map(
    resources.map((resource) => {
      const bytes = fs.readFileSync(`docs/learning/assets/${resource.pack.path}`);
      if (hash(bytes) !== resource.pack.sha256) throw new Error("Changed source edition");
      return [resource.id, { resource, pack: JSON.parse(gunzipSync(bytes)) }];
    }),
  );
  const evidence = [];
  const notes = authoring.map((copy) => {
    const proposal = proposals.find((item) => item.id === copy.id);
    if (!proposal) throw new Error("Missing source proposal");
    const preferred = proposal.preferredReading;
    const source = primary.get(preferred.sourceId);
    if (!source || hash(source.arabicWithChain) !== preferred.sourceArabicSha256)
      throw new Error("Changed primary Arabic");
    const reading = primaryArabicExcerpt(source.arabicWithChain, preferred.text);
    const bindings = proposal.originals.flatMap((original) => {
      if (hash(original.text) !== original.textSha256) throw new Error("Changed original excerpt");
      const { resource, pack } = packs.get(original.book);
      return original.pdfPages.map((page) => {
        const unit = pack.units.find((unit) => unit.sourcePage === page);
        if (!unit) throw new Error("Missing exact source unit");
        return { resourceId: resource.id, unitId: unit.id, packSha256: resource.pack.sha256 };
      });
    });
    const uniqueBindings = [
      ...new Map(bindings.map((binding) => [`${binding.resourceId}:${binding.unitId}`, binding])).values(),
    ];
    const references = copy.sourceIds.map((id) => {
      const reference = primary.get(id);
      const [collection, number] = id.split(":");
      if (
        !reference ||
        !names[collection] ||
        !(
          reference.kind === "original-book-excerpt" ||
          /^https:\/\/(?:sunnah\.com|dorar\.net|islamicurdubooks\.com|www\.islamweb\.net)\//.test(reference.url) ||
          (collection === "ilal" && reference.url === "https://khzanah.com/books/1350/text/ar/85")
        )
      )
        throw new Error("Unrecognized primary source reference");
      return { collection: names[collection], number: number.replace("-m7", " (M7)"), url: reference.url };
    });
    if (!copy.explanation.ar || !copy.explanation.en || !copy.title.ar || !copy.title.en)
      throw new Error("Missing bilingual annotation");
    evidence.push({
      id: copy.id,
      application: "separate-sourced-reader-annotation",
      originalTextChanged: false,
      independentReview: "not-claimed",
      bindings: uniqueBindings,
      primarySourceId: source.id,
      primaryArabicSha256: hash(source.arabicWithChain),
      preferredReadingSha256: reading ? hash(reading) : null,
      referenceUrls: references.map((reference) => reference.url),
    });
    return {
      id: copy.id,
      title: copy.title,
      explanation: copy.explanation,
      reading,
      references,
      bindings: uniqueBindings,
    };
  });
  const corrections = read(correctionsPath).changes;
  for (const copy of read(additionalAuthoringPath).findings) {
    if (notes.some((note) => note.id === copy.id)) throw new Error("Duplicate source note");
    const source = primary.get(copy.preferredReading?.sourceId ?? copy.sourceIds[0]);
    if (!source) throw new Error("Missing additional primary source");
    const preferred = copy.preferredReading;
    if (preferred && hash(source.arabicWithChain) !== preferred.sourceArabicSha256)
      throw new Error("Changed additional primary Arabic");
    const reading = preferred ? primaryArabicExcerpt(source.arabicWithChain, preferred.text) : null;
    const edits = corrections.filter((change) => change.sourceNoteId === copy.id);
    if (!edits.length) throw new Error("Source note has no applied correction");
    for (const edit of edits) {
      const entry = packs.get(edit.resourceId);
      if (!entry || entry.resource.pack.sha256 !== edit.packSha256) throw new Error("Changed correction edition");
      let node = { children: entry.pack.units.find((unit) => unit.id === edit.unitId)?.nodes };
      for (const index of edit.nodePath) node = node?.children?.[index];
      const nodeText = (value) => (typeof value === "string" ? value : value?.children?.map(nodeText).join(""));
      if (nodeText(node) !== edit.before || hash(edit.before) !== edit.beforeSha256)
        throw new Error("Changed original correction target");
      if (!edit.sourceIds.every((id) => copy.sourceIds.includes(id))) throw new Error("Missing correction source");
      if (edit.editorialQualification) verifyEditorialQualification(primary, copy.sourceIds, edit);
      else if (edit.editorialPunctuation && !edit.sourceSpan) verifyEditorialPunctuation(edit.before, edit.after);
      else if (edit.sourceAlternatives) verifyPrimaryAlternatives(primary, copy.sourceIds, edit);
      else if (edit.sourceSpan || !edit.id.endsWith("/citation"))
        verifyPrimaryReadingReplacement(source.arabicWithChain, reading, edit);
    }
    const bindings = [
      ...new Map(
        edits.map(({ resourceId, unitId, packSha256 }) => [
          `${resourceId}:${unitId}`,
          { resourceId, unitId, packSha256 },
        ]),
      ).values(),
    ];
    for (const { resourceId, page } of copy.additionalSourcePages ?? []) {
      const entry = packs.get(resourceId);
      const unit = entry?.pack.units.find((unit) => unit.sourcePage === page);
      if (!unit) throw new Error("Missing continuation source page");
      if (!bindings.some((binding) => binding.resourceId === resourceId && binding.unitId === unit.id))
        bindings.push({ resourceId, unitId: unit.id, packSha256: entry.resource.pack.sha256 });
    }
    const references = copy.sourceIds.map((id) => {
      const reference = primary.get(id);
      const [collection, number] = id.split(":");
      if (
        !reference ||
        !names[collection] ||
        !(
          reference.kind === "original-book-excerpt" ||
          /^https:\/\/(?:sunnah\.com|dorar\.net|islamicurdubooks\.com|www\.islamweb\.net)\//.test(reference.url) ||
          (collection === "ilal" && reference.url === "https://khzanah.com/books/1350/text/ar/85")
        )
      )
        throw new Error("Unrecognized additional primary reference");
      return { collection: names[collection], number: number.replace("-m7", " (M7)"), url: reference.url };
    });
    if (!copy.explanation.ar || !copy.explanation.en || !copy.title.ar || !copy.title.en)
      throw new Error("Missing bilingual correction note");
    notes.push({ id: copy.id, title: copy.title, explanation: copy.explanation, reading, references, bindings });
    evidence.push({
      id: copy.id,
      application: "sourced-loaded-reading-correction",
      originalTextChanged: false,
      independentReview: "not-claimed",
      bindings,
      primarySourceId: source.id ?? copy.sourceIds[0],
      primaryArabicSha256: hash(source.arabicWithChain),
      preferredReadingSha256: reading ? hash(reading) : null,
      referenceUrls: references.map((reference) => reference.url),
    });
  }
  const words = [];
  const wordIndices = new Map();
  const encodeReplacement = (before, after) => {
    let prefix = 0;
    let suffix = 0;
    while (prefix < before.length && prefix < after.length && before[prefix] === after[prefix]) prefix++;
    while (
      suffix < before.length - prefix &&
      suffix < after.length - prefix &&
      before.at(-1 - suffix) === after.at(-1 - suffix)
    )
      suffix++;
    const delta = [prefix, suffix, after.slice(prefix, after.length - suffix)];
    return Buffer.byteLength(JSON.stringify(delta)) < Buffer.byteLength(JSON.stringify(after)) ? delta : after;
  };
  const encodeOriginal = (text) =>
    text.split(" ").map((word) => {
      if (!wordIndices.has(word)) {
        wordIndices.set(word, words.length);
        words.push(word);
      }
      return wordIndices.get(word);
    });
  const runtimeResources = [...new Set(corrections.map((change) => change.resourceId))].map((resourceId) => {
    const edits = corrections.filter((change) => change.resourceId === resourceId);
    return [
      resourceId,
      edits[0].packSha256,
      edits.map((change) => [
        change.unitId,
        change.nodePath,
        encodeOriginal(change.before),
        notes.find((note) => note.id === change.sourceNoteId)?.reading === change.after
          ? null
          : encodeReplacement(change.before, change.after),
        notes.findIndex((note) => note.id === change.sourceNoteId),
      ]),
    ];
  });
  return {
    notes,
    // Keep original evidence in authoring; ship only fields the reader uses and reuse modal readings.
    corrections: { words, resources: runtimeResources },
    evidence: {
      schema: 1,
      date: "2026-11-29",
      scope: "owner-authorized-sourced-reader-corrections-and-notes",
      authorization:
        "Owner authorizes source-supported reader corrections with concise Info references, complete intact supplications and personal review after publication. Original PDFs remain unchanged; independent acceptance is not claimed.",
      inputs: [
        authoringPath,
        proposalsPath,
        primaryPath,
        archivePath,
        cataloguePath,
        fullPath,
        additionalAuthoringPath,
        supplementaryPath,
        correctionsPath,
        originalExcerptsPath,
      ].map((file) => ({
        file,
        sha256: hash(fs.readFileSync(file)),
      })),
      notes: evidence,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = buildLearningSourceNotes();
  for (const [file, value] of [
    [sourceNotesPath, result.notes],
    [sourceNotesEvidencePath, result.evidence],
    [readingCorrectionsRuntimePath, result.corrections],
  ])
    fs.writeFileSync(file, await format(JSON.stringify(value), { ...(await resolveConfig(file)), filepath: file }));
  fs.writeFileSync(
    editorialDataRuntimePath,
    packLearningEditorialData({
      notes: result.notes,
      corrections: {
        resources: result.corrections.resources.map(([id, digest, edits]) => [
          id,
          digest,
          edits.map(([unit, path, words, ...tail]) => [
            unit,
            path,
            words.map((index) => result.corrections.words[index]).join(" "),
            ...tail,
          ]),
        ]),
      },
    }),
  );
  console.log(
    `${result.notes.length} sourced annotations; ${result.notes.reduce((sum, note) => sum + note.bindings.length, 0)} exact edition/unit bindings`,
  );
}
