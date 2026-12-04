/* global document, innerWidth */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import {
  lessonVisualPath,
  lessonVisualCss,
  loadLessonVisuals,
  renderLessonVisual,
  visualAssets,
  visualIcon,
} from "./worship-lesson-visuals.mjs";

export const manuscriptPath = "docs/learning/curriculum/manuscript-2026-12-02.json";
export const diagramPath = "docs/learning/curriculum/graphics/teaching-diagrams.json";
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const sha = (value) => createHash("sha256").update(value).digest("hex");
const escape = (s) =>
  String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export function validateWorshipManuscript(manuscript, diagramDocument) {
  const approved = read("src/app/learning/worshipContent.json");
  const sources = new Map(manuscript.references.map((s) => [s.id, s]));
  const graphics = new Map(diagramDocument.graphics.map((g) => [g.id, g]));
  if (manuscript.lessons.length !== 37 || new Set(manuscript.lessons.map((l) => l.id)).size !== 37)
    throw Error("Expected 37 distinct lessons");
  if (graphics.size !== 35 || diagramDocument.graphics.length !== 35) throw Error("Expected 35 distinct graphics");
  if (manuscript.review.independentAcceptance !== false) throw Error("Independent acceptance is not established");
  for (const input of manuscript.inputs)
    if (sha(fs.readFileSync(input.file ?? input.path)) !== input.sha256)
      throw Error("Stale manuscript input: " + (input.file ?? input.path));
  for (const lesson of manuscript.lessons) {
    if (
      !lesson.title.ar ||
      !lesson.title.en ||
      !lesson.objective.ar ||
      !lesson.objective.en ||
      !lesson.fiqh.ar ||
      !lesson.fiqh.en ||
      !lesson.practice.answer.ar ||
      !lesson.practice.answer.en ||
      lesson.steps.length < 3
    )
      throw Error("Incomplete lesson " + lesson.id);
    for (const step of lesson.steps) {
      if (!step.text.ar || !step.text.en || !step.sources.length || step.sources.some((id) => !sources.has(id)))
        throw Error("Unresolved instruction reference: " + lesson.id);
    }
    const graphic = graphics.get(lesson.graphic);
    const binding = graphic?.lessonSha256.find((b) => b.id === lesson.id);
    if (!binding || binding.sha256 !== sha(JSON.stringify(lesson))) throw Error("Stale graphic binding: " + lesson.id);
    if (graphic.sourceIds.some((id) => !sources.has(id)) || graphic.nodes.some((n) => !n.ar || !n.en))
      throw Error("Unresolved graphic reference");
  }
  if (
    manuscript.recitationCards.length !== 18 ||
    new Set(manuscript.recitationCards.map((card) => card.id)).size !== 18
  )
    throw Error("Expected complete recitation cards");
  for (const card of manuscript.recitationCards) {
    if (sha(card.arabic) !== card.provenance.arabicSha256) throw Error("Changed recitation " + card.id);
    if (!card.meaningEn || card.sourceIds.some((id) => !sources.has(id)))
      throw Error("Unresolved recitation reference " + card.id);
    if (card.provenance.clipId) {
      const original = approved.clips.find((c) => c.id === card.provenance.clipId);
      if (
        !original ||
        original.spokenText !== card.arabic ||
        JSON.stringify(original.sourceIds) !== JSON.stringify(card.sourceIds)
      )
        throw Error("Approved recitation differs " + card.id);
    } else {
      const source = sources.get(card.provenance.sourceId);
      if (!source?.arabicWithChain.includes(card.arabic)) throw Error("Recitation is not an exact source excerpt");
    }
  }
  for (const source of sources.values()) {
    if (!source.url?.startsWith("https://")) throw Error("Missing reference URL " + source.id);
    if (source.arabicWithChain && sha(source.arabicWithChain) !== source.arabicSha256)
      throw Error("Source hash mismatch " + source.id);
  }
  return {
    lessons: 37,
    steps: manuscript.lessons.reduce((n, l) => n + l.steps.length, 0),
    diagrams: 35,
    recitationCards: 18,
    independentAcceptance: false,
  };
}

const labels = {
  ar: {
    purification: "الطهارة والوضوء",
    prayer: "الصلاة",
    proof: "نسخة تحريرية للمراجعة · ٢ ديسمبر ٢٠٢٦",
    aim: "نتعلم",
    practice: "جرّب وراجع",
    answer: "الإجابة",
    fiqh: "التفصيل الفقهي",
    sources: "المراجع",
    cards: "بطاقات القراءة والذكر",
    meaning: "معنى النص بالإنجليزية",
    contents: "دليل الدروس",
    method: "طريقة التعلم",
    boundary: "أُعدت النصوص والخرائط للمراجعة. لا تمثل اعتمادًا علميًا مستقلاً أو اختبارًا للنطق والحركة.",
    caption: "رسم سياقي للاستعداد؛ لا يبين هيئة فعل أو اتجاه قبلة.",
    return: "دليل الدروس",
    map: "خريطة تذكير",
    before: "قبل",
    after: "بعد",
    obligatory: "الفريضة",
    resident: "المقيم",
    travel: "عند القصر",
    first: "تشهد أول",
    final: "تشهد أخير وتسليم",
    rakah: "ركعة",
  },
  en: {
    purification: "Purification & Wudu",
    prayer: "Salat",
    proof: "Editorial review proof · 2 December 2026",
    aim: "Learning aim",
    practice: "Practise and review",
    answer: "Answer",
    fiqh: "Attributed fiqh detail",
    sources: "References",
    cards: "Recitation & remembrance cards",
    meaning: "English rendering of meaning",
    contents: "Lesson guide",
    method: "Learning method",
    boundary:
      "Scripts and diagrams are prepared for review. Independent scholarly acceptance, pronunciation and movement assessment remain pending.",
    caption: "Context illustration for preparation; it does not demonstrate a posture or qibla.",
    return: "Lesson guide",
    map: "Reminder map",
    before: "Before",
    after: "After",
    obligatory: "Obligation",
    resident: "Resident",
    travel: "When shortening",
    first: "First tashahhud",
    final: "Final tashahhud and salam",
    rakah: "Rakah",
  },
};

export function renderTeachingGraphic(graphic, lang) {
  const t = labels[lang];
  const name = (ar, en) => escape(lang === "ar" ? ar : en);
  const table = (head, rows) =>
    `<table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((v, i) => (i === 0 ? `<th scope="row">${v}</th>` : `<td>${v}</td>`)).join("")}</tr>`).join("")}</tbody></table>`;
  let body;
  if (graphic.type === "rakahs") {
    body = `<div class="rakah-routes">${[2, 3, 4].map((count) => `<div class="route"><b>${count} ${t.rakah}</b><ol>${Array.from({ length: count }, (_, i) => `<li><span class="round">${i + 1}</span>${i + 1 === count ? `<strong>${t.final}</strong>` : i === 1 ? `<span>${t.first}</span>` : ""}</li>`).join("")}</ol></div>`).join("")}</div>`;
  } else if (graphic.type === "travel") {
    body = table(
      [t.obligatory, t.resident, t.travel],
      [
        [name("الفجر", "Fajr"), 2, 2],
        [name("الظهر", "Zuhr"), 4, 2],
        [name("العصر", "Asr"), 4, 2],
        [name("المغرب", "Maghrib"), 3, 3],
        [name("العشاء", "Isha"), 4, 2],
      ],
    );
  } else if (graphic.type === "rawatib") {
    body = table(
      [t.obligatory, t.before, t.after],
      [
        [name("الفجر", "Fajr"), 2, "—"],
        [name("الظهر", "Zuhr"), 4, 2],
        [name("العصر", "Asr"), "—", "—"],
        [name("المغرب", "Maghrib"), "—", 2],
        [name("العشاء", "Isha"), "—", 2],
      ],
    );
  } else {
    const sequence = new Set([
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
    const ordered = sequence.has(graphic.id);
    const tag = ordered ? "ol" : "ul";
    body = `<${tag} class="flow ${ordered ? "sequence" : "concepts"}">${graphic.nodes.map((n, i) => `<li>${ordered ? `<span class="round" aria-hidden="true">${i + 1}</span>` : '<span class="node-dot" aria-hidden="true"></span>'}<span>${escape(n[lang])}</span></li>`).join("")}</${tag}>`;
  }
  return `<figure class="teaching-graphic" data-graphic="${graphic.id}"><figcaption><b>${escape(graphic.title[lang])}</b></figcaption>${body}<p class="caption">${escape(graphic.caption[lang])}</p></figure>`;
}

export function renderWorshipPublication(manuscript, diagramDocument, lang, module) {
  validateWorshipManuscript(manuscript, diagramDocument);
  const lessonVisuals = new Map(loadLessonVisuals(manuscript).lessons.map((v) => [v.lessonId, v]));
  const lessonImages = new Map(
    Object.entries(visualAssets).map(([id, asset]) => [id, fs.readFileSync(asset.file).toString("base64")]),
  );
  if (!["ar", "en"].includes(lang) || !["purification", "prayer"].includes(module)) throw Error("Unsupported edition");
  const t = labels[lang],
    dir = lang === "ar" ? "rtl" : "ltr";
  const lessons = manuscript.lessons.filter((l) => l.module === module);
  const graphics = new Map(diagramDocument.graphics.map((g) => [g.id, g]));
  const sources = new Map(manuscript.references.map((s) => [s.id, s]));
  const fonts = read("docs/external-sources/fonts_base64.json");
  // The static Plex face preserves searchable Arabic in Chrome PDF exports.
  fonts.amiri = fonts.plex400;
  const imageFile = `docs/learning/curriculum/graphics/${module === "purification" ? "purification" : "prayer"}-context.webp`;
  const imageData = fs.readFileSync(imageFile).toString("base64");
  const refs = (ids) =>
    ids
      .map((id) => {
        const s = sources.get(id);
        const number = s.url.match(/\/(fatwas|audios)\/(\d+)/u);
        const label =
          s.type === "attributed-fiqh" && number
            ? `${lang === "ar" ? "ابن باز" : "Ibn Baz"} · ${number[1] === "fatwas" ? (lang === "ar" ? "فتوى" : "fatwa") : lang === "ar" ? "درس" : "lesson"} ${number[2]}`
            : (s.title ?? s.reference?.replace(/^Reference\s*\|\s*:\s*/u, "") ?? s.id);
        return `<a href="${escape(s.url)}" title="${escape(s.title ?? s.reference ?? s.id)}" dir="auto">${escape(label)}</a>`;
      })
      .join(" · ");
  const ornament = `<svg viewBox="0 0 120 30" width="120" height="30" aria-hidden="true"><path d="M0 15H42M78 15H120M60 3L72 15 60 27 48 15Z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M60 9L66 15 60 21 54 15Z" fill="currentColor"/></svg>`;
  const cards = manuscript.recitationCards.filter((c) => c.module === module);
  const renderSteps = (lesson) => {
    const list = (steps, start = 1) =>
      `<ol class="script" start="${start}">${steps.map((s, i) => `<li id="${lesson.id}-step-${start + i}"><span>${escape(s.text[lang])}</span><span class="citations" dir="ltr">${s.sources.map((id) => `<a href="${escape(sources.get(id).url)}">${escape(id)}</a>`).join(" · ")}</span></li>`).join("")}</ol>`;
    if (lesson.id !== "P-00") return list(lesson.steps);
    return `${list(lesson.steps.slice(0, 4))}<div class="continued"><h3>${escape(lesson.title[lang])} · ${lang === "ar" ? "متابعة" : "continued"}</h3>${list(lesson.steps.slice(4), 5)}</div>`;
  };
  return `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t[module]} · Azkarapp</title><style>
@font-face{font-family:PlexArabic;src:url(data:font/woff2;base64,${fonts.plex400}) format('woff2');font-weight:400}@font-face{font-family:PlexArabic;src:url(data:font/woff2;base64,${fonts.plex600}) format('woff2');font-weight:600}@font-face{font-family:SacredArabic;src:url(data:font/woff2;base64,${fonts.amiri}) format('woff2')}
*{box-sizing:border-box}body{overflow-wrap:anywhere}html{background:#e7eae5;color:#173c38}body{font-family:PlexArabic,Arial,sans-serif;margin:0;line-height:1.85;font-size:16px}main{max-width:850px;margin:auto;background:#fffdf8;padding:48px 56px}a{color:#175d57;text-underline-offset:3px;overflow-wrap:anywhere}a:focus-visible{outline:3px solid #9b621c;outline-offset:4px}h1{font-size:48px;line-height:1.35;margin:16px 0}h2{font-size:29px;line-height:1.5;margin:10px 0}h3{font-size:18px;margin:0 0 6px}.eyebrow{font-size:12px;font-weight:600;letter-spacing:.06em}.cover{padding:16px 0 36px}.cover img{display:block;width:100%;height:auto;border-radius:70px 6px 6px 6px;margin:24px 0 6px}.caption,.references{font-size:11px;line-height:1.7;color:#48635e}.intro{border-block-start:1px solid #b7c9be;padding-top:22px}.notice{padding:12px 16px;border-inline-start:3px solid #9a7545;background:#f6efdf}.toc{columns:2;column-gap:28px;padding-inline-start:24px}.toc li{break-inside:avoid;margin:6px 0}.lesson{padding:30px 0;border-block-start:1px solid #c8d6cc;margin-top:24px}.lesson header svg{color:#967443}.aim{color:#42645b;margin:8px 0 16px}.script{padding-inline-start:26px}.script li{padding-inline-start:7px;margin:10px 0}.script li::marker{font-weight:600;color:#286358}.script .citations{display:block;font-size:9px;line-height:1.6;color:#53776c}.script .citations a{white-space:nowrap}.fiqh{background:#f2f4eb;padding:12px 16px;border-radius:6px;margin:18px 0;font-size:13px}.practice{border:1px solid #b6c9be;border-radius:6px;padding:13px 16px;font-size:13px}.practice p{margin:5px 0}.answer{padding-block-start:7px;border-block-start:1px solid #d7dfd5}.teaching-graphic{margin:20px 0;padding:16px;background:#e8eee5;border-radius:9px;break-inside:avoid}.teaching-graphic figcaption{margin-bottom:12px}.flow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;list-style:none;padding:0;margin:0;counter-reset:flow}.flow li{display:flex;align-items:flex-start;gap:8px;background:#fffdf8;padding:10px;border:1px solid #b9cbbd;border-radius:6px;font-size:12px;line-height:1.7}.round{flex:none;display:inline-grid;place-items:center;border:1px solid #537c6f;border-radius:50%;width:24px;height:24px;font:600 12px/1 Arial;color:#174f43;background:#f5f5e9}.teaching-graphic .caption{margin:10px 0 0}.rakah-routes{display:grid;gap:12px}.route{background:#fffdf8;border:1px solid #b9cbbd;border-radius:6px;padding:10px;font-size:12px}.route ol{display:flex;list-style:none;gap:12px;margin:8px 0 0;padding:0}.route li{display:flex;align-items:center;gap:6px;flex:1}.route strong{font-size:10px}.route li span:not(.round){font-size:10px}table{border-collapse:collapse;width:100%;font-size:12px;background:#fffdf8}th,td{text-align:start;border-bottom:1px solid #c5d5c8;padding:7px 10px}td{text-align:center}thead{background:#d2dfd1}.cards{padding-top:24px}.card{break-inside:avoid;padding:20px 0;border-bottom:1px solid #b9cbbd}.sacred{font-family:SacredArabic,serif;font-size:23px;line-height:2;white-space:pre-line;direction:rtl;text-align:right;color:#143f34}.meaning{font-family:Arial,sans-serif;direction:ltr;text-align:left;font-size:13px;line-height:1.7;color:#3f514c}.back{font-size:11px}footer{font-size:11px;margin-top:24px;padding-top:12px;border-top:1px solid #b9cbbd}
@media(max-width:600px){main{padding:24px 18px}h1{font-size:36px}h2{font-size:24px}.toc{columns:1}.flow{grid-template-columns:1fr}.route ol{flex-wrap:wrap}.route li{min-width:70px}.sacred{font-size:22px}}
@page{size:A4;margin:17mm 16mm 20mm}@media print{html{background:white}body{font-size:14px;line-height:1.75;color:#14372f}main{max-width:none;padding:0;background:white}.cover{break-after:page;padding:20mm 0 0}.cover img{margin-top:12mm}.intro{break-after:page}.lesson{break-before:page;margin:0;padding:0;border:0}h1{font-size:40px}h2{font-size:24px}h3{font-size:14px}.aim{font-size:12px}.eyebrow{font-size:10px}.script{padding-inline-start:22px}#W-00 .flow{grid-template-columns:repeat(4,minmax(0,1fr))}.script li{margin:7px 0}.references{margin:6px 0;line-height:1.45}.continued{break-before:page;padding-top:6mm}.script .citations{font-size:8px}.teaching-graphic{padding:12px;margin:14px 0}.flow li{font-size:10px;padding:8px}.flow{gap:7px}.round{width:20px;height:20px;font-size:10px}.fiqh,.practice{font-size:11px;padding:9px 12px;margin:12px 0}.caption,.references{font-size:8px}.back{display:none}.cards{break-before:page}h2,h3,figcaption{break-after:avoid}.card{padding:14px 0}.sacred{font-size:20px;line-height:1.85}.meaning{font-size:10px}.toc{font-size:12px}a{text-decoration:none;color:inherit}table{font-size:10px}th,td{padding:5px 8px}.notice{font-size:11px}.cover .notice{margin-top:18px}footer{font-size:9px}}
${lessonVisualCss}</style></head><body><main><section class="cover"><div class="eyebrow">AZKARAPP · ${t.proof}</div><h1>${t[module]}</h1><p>${escape(manuscript.title[lang])}</p>${ornament}<figure style="margin:0"><img src="data:image/webp;base64,${imageData}" width="1280" height="720" alt="${module === "purification" ? (lang === "ar" ? "حوض نظيف وماء ومنشفة في مكان هادئ" : "A clean basin, water and folded towel in a calm setting") : lang === "ar" ? "مكان صلاة منزلي هادئ وسجادة بسيطة" : "A calm home prayer space with a plain mat"}"><figcaption class="caption">${t.caption}</figcaption></figure><p class="notice">${t.boundary}</p></section>
<section class="intro" id="contents"><h2>${t.contents}</h2><ol class="toc">${lessons.map((l) => `<li><a href="#${l.id}">${escape(l.title[lang])}</a></li>`).join("")}</ol><h3>${t.method}</h3><p>${escape(manuscript.teacherMethod[lang])}</p><p>${escape(manuscript.sourcePolicy[lang])}</p><p class="caption">${t.boundary}</p></section>
${lessons.map((l) => `<article class="lesson" id="${l.id}" data-lesson="${l.id}"><div class="lesson-visual-page"><header><span class="eyebrow" dir="ltr">${l.id}</span>${ornament}<h2>${escape(l.title[lang])}</h2><p class="aim"><b>${t.aim}:</b> ${escape(l.objective[lang])}</p></header>${renderLessonVisual(lessonVisuals.get(l.id), lang, lessonImages)}${renderTeachingGraphic(graphics.get(l.graphic), lang)}<aside class="visual-question"><b>${lang === "ar" ? "توقف وفكر" : "Pause and think"}</b><p>${escape(l.practice.question[lang])}</p><span class="caption">${lang === "ar" ? "اقرأ التعليمات ثم راجع إجابتك في التدريب." : "Read the instructions, then check your answer in the practice panel."}</span></aside></div><div class="lesson-body"><header class="lesson-body-heading"><span class="eyebrow" dir="ltr">${l.id}</span><h3>${escape(l.title[lang])}</h3></header>${renderSteps(l)}<aside class="fiqh"><h3>${t.fiqh}</h3>${escape(l.fiqh[lang])}</aside><section class="practice"><h3>${visualIcon("question")}${t.practice}</h3><p>${escape(l.practice.question[lang])}</p><p class="answer"><b>${t.answer}:</b> ${escape(l.practice.answer[lang])}</p></section><p class="references"><b>${t.sources}:</b> ${refs([...new Set(l.steps.flatMap((s) => s.sources))])}</p><a class="back" href="#contents">${t.return}</a></div></article>`).join("")}
<section class="cards"><h2>${t.cards}</h2><p class="caption">${lang === "ar" ? "النص العربي هو نص القراءة. المعنى الإنجليزي للشرح، ولا يحل محل التلاوة." : "Arabic is the recited text. The English rendering explains the meaning and does not replace recitation."}</p>${cards.map((c) => `<article class="card" data-card="${c.id}"><h3 lang="ar" dir="rtl">${escape(c.title)}</h3>${c.context ? `<p class="notice">${escape(c.context[lang])}</p>` : ""}${c.assessment ? `<p class="caption">${escape(c.assessment[lang])}</p>` : ""}<div class="sacred" lang="ar" dir="rtl">${escape(c.arabic)}</div>${lang === "en" ? `<p class="meaning" lang="en" dir="ltr">${escape(c.meaningEn)}</p>` : ""}<p class="references">${refs(c.sourceIds.length ? c.sourceIds : [c.id === "quran-1" ? "q1" : "q112"])}</p></article>`).join("")}</section>
<footer>Azkarapp · ${t.proof} · ${t.boundary}</footer></main></body></html>`;
}

export async function buildWorshipPublication() {
  const manuscript = read(manuscriptPath),
    diagrams = read(diagramPath);
  const result = validateWorshipManuscript(manuscript, diagrams);
  fs.mkdirSync("output/pdf", { recursive: true });
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const editions = [];
  try {
    for (const module of ["purification", "prayer"])
      for (const lang of ["ar", "en"]) {
        const basename = `${module === "purification" ? "ablution" : "salat"}-curriculum-${lang}`;
        const html = `output/pdf/${basename}.html`,
          pdf = `output/pdf/${basename}.pdf`;
        fs.writeFileSync(html, renderWorshipPublication(manuscript, diagrams, lang, module));
        const page = await browser.newPage({ viewport: { width: 900, height: 1100 } });
        await page.goto(pathToFileURL(path.resolve(html)).href);
        await page.evaluate(() => document.fonts.ready);
        const checks = await page.evaluate(() => ({
          brokenImages: [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).length,
          horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
        }));
        if (checks.brokenImages || checks.horizontalOverflow) throw Error("Broken publication layout " + basename);
        await page.pdf({
          path: pdf,
          format: "A4",
          printBackground: true,
          preferCSSPageSize: true,
          tagged: true,
          outline: true,
          displayHeaderFooter: true,
          headerTemplate: "<span></span>",
          footerTemplate: `<div style="width:100%;text-align:center;font:9px Arial;color:#48635e">Azkarapp · ${module === "purification" ? "Wudu" : "Salat"} · <span class="pageNumber"></span> / <span class="totalPages"></span></div>`,
        });
        await page.close();
        execFileSync(process.env.BOOK_PYTHON || "python", ["scripts/finalize-worship-pdf.py", pdf], {
          stdio: "inherit",
        });
        editions.push({
          module,
          language: lang,
          html,
          pdf,
          pdfSha256: sha(fs.readFileSync(pdf)),
          htmlSha256: sha(fs.readFileSync(html)),
          ...checks,
        });
      }
  } finally {
    await browser.close();
  }
  const inputs = [
    manuscriptPath,
    diagramPath,
    lessonVisualPath,
    "scripts/worship-lesson-visuals.mjs",
    "docs/learning/curriculum/graphics/generation-prompts.json",
    ...Object.values(visualAssets).map((asset) => asset.file),
    "scripts/build-worship-publication.mjs",
    "scripts/finalize-worship-pdf.py",
    "docs/learning/curriculum/graphics/pdf-font-unicode.json",
    "docs/external-sources/fonts_base64.json",
    "docs/learning/curriculum/graphics/purification-context.webp",
    "docs/learning/curriculum/graphics/prayer-context.webp",
  ].map((file) => ({ file, sha256: sha(fs.readFileSync(file)) }));
  const report = {
    date: "2026-12-02",
    status: "publication-proofs-independent-acceptance-pending",
    ...result,
    inputs,
    editions,
  };
  fs.writeFileSync("output/pdf/worship-publication-manifest.json", JSON.stringify(report, null, 2) + "\n");
  console.log(JSON.stringify(report, null, 2));
  return report;
}
if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url)
  await buildWorshipPublication();
