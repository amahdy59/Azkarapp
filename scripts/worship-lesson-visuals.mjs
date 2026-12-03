import fs from "node:fs";
import { createHash } from "node:crypto";

export const lessonVisualPath = "docs/learning/curriculum/graphics/lesson-visuals.json";
const root = "docs/learning/curriculum/graphics/";
const escape = (s) =>
  String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const sha = (s) => createHash("sha256").update(s).digest("hex");
const icons = {
  water: '<path d="M32 8C28 18 15 28 15 39a17 17 0 0 0 34 0C49 28 36 18 32 8Z"/><path d="M24 40a8 8 0 0 0 8 8"/>',
  wipe: '<path d="M10 36c10-12 24-12 44 0M10 46c10-12 24-12 44 0M19 14h26M39 8l6 6-6 6"/>',
  shield: '<path d="M32 7 12 15v16c0 13 9 22 20 27 11-5 20-14 20-27V15Z"/><path d="m22 31 7 7 14-15"/>',
  question: '<circle cx="32" cy="32" r="24"/><path d="M25 24a8 8 0 1 1 12 7c-4 2-5 4-5 8M32 46v1"/>',
  privacy: '<rect x="13" y="27" width="38" height="29" rx="5"/><path d="M21 27V19a11 11 0 0 1 22 0v8M32 38v8"/>',
  earth: '<path d="M8 48h48M11 40l8-12 12-4 14 7 8 9Z"/><path d="m22 38 3-3m12 3 3 2M16 54h3m12 0h3m12 0h3"/>',
  footwear: '<path d="M23 9h19v26l11 8v10H12V41l11-8ZM12 47h41M29 16h7M29 23h7M29 30h7"/>',
  clock: '<circle cx="32" cy="32" r="24"/><path d="M32 15v18l12 7M32 8v4M8 32h4M52 32h4M32 52v4"/>',
  dressing:
    '<rect x="6" y="21" width="52" height="22" rx="10" transform="rotate(-35 32 32)"/><rect x="24" y="23" width="16" height="18" rx="2" transform="rotate(-35 32 32)"/>',
  count:
    '<rect x="8" y="11" width="19" height="19" rx="4"/><rect x="37" y="11" width="19" height="19" rx="4"/><rect x="8" y="39" width="19" height="19" rx="4"/><rect x="37" y="39" width="19" height="19" rx="4"/>',
  sun: '<circle cx="32" cy="32" r="12"/><path d="M32 5v8M32 51v8M5 32h8M51 32h8M13 13l6 6M45 45l6 6M13 51l6-6M45 19l6-6"/>',
  dawn: '<path d="M7 43h50M16 38a16 16 0 0 1 32 0M32 6v10M9 20l7 7M48 27l7-7M17 52h30"/>',
  pillar: '<path d="M11 12h42v8H11ZM18 20v30M46 20v30M11 50h42v7H11ZM28 23v24M36 23v24"/>',
  book: '<path d="M32 16C23 10 14 10 6 14v39c8-4 17-4 26 2 9-6 18-6 26-2V14c-8-4-17-4-26 2Zm0 0v39M13 23h11M13 31h11M40 23h11M40 31h11"/>',
  rows: '<path d="M22 8h20v10H22ZM7 29h50M7 42h50M7 55h50M14 27v4M32 27v4M50 27v4M14 40v4M32 40v4M50 40v4"/>',
  pause: '<circle cx="32" cy="32" r="24"/><path d="M25 22v20M39 22v20"/>',
  chair: '<path d="M18 10h28v25H18ZM14 35h36v8H14ZM18 43v14M46 43v14M10 26v17M54 26v17"/>',
  moon: '<path d="M43 8a24 24 0 1 0 13 36A23 23 0 0 1 43 8Z"/>',
  listen:
    '<path d="M22 34c-5-10-2-22 10-24 12-2 20 7 18 17-1 8-9 10-12 17-3 8-5 12-11 12-5 0-8-3-8-8M28 29c-2-7 7-13 12-7 4 5-2 10-5 12"/>',
  compass: '<circle cx="32" cy="32" r="24"/><path d="m42 18-6 19-15 9 6-19Z"/>',
  heart: '<path d="M32 54 11 34C-4 18 17 2 32 19 47 2 68 18 53 34Z"/>',
  fabric: '<path d="m20 9 12 6 12-6 13 15-10 8-3-4v28H20V28l-3 4-10-8ZM25 34h14M25 42h14"/>',
};
export const visualAssets = {
  purification: {
    file: root + "purification-context.webp",
    alt: { ar: "ماء وحوض نظيف ومنشفة", en: "Water, a clean basin and a towel" },
  },
  prayer: {
    file: root + "prayer-context.webp",
    alt: { ar: "مكان هادئ للاستعداد للصلاة", en: "A calm space for preparing to pray" },
  },
  illness: {
    file: root + "illness-context.webp",
    alt: { ar: "كرسي ثابت ومكان صلاة يسهل الوصول إليه", en: "A stable chair and accessible prayer space" },
  },
  travel: {
    file: root + "travel-context.webp",
    alt: { ar: "حقيبة سفر ومفرش مطوي في محطة قطار", en: "A travel bag and folded mat in a railway station" },
  },
  congregation: {
    file: root + "congregation-context.webp",
    alt: { ar: "مسجد خال بصفوف متوازية وممر واضح", en: "An empty mosque with parallel rows and a clear aisle" },
  },
  "purification-tools": {
    file: root + "purification-tools-context.webp",
    alt: {
      ar: "ماء وخفان ومنشفة وحجر ترابي منفصلة في رسم تعليمي",
      en: "Separated water, leather footwear, a towel and an earthen stone in a teaching illustration",
    },
  },
};
export function loadLessonVisuals(manuscript) {
  const doc = JSON.parse(fs.readFileSync(lessonVisualPath, "utf8"));
  if (
    doc.lessons.length !== manuscript.lessons.length ||
    new Set(doc.lessons.map((v) => v.lessonId)).size !== manuscript.lessons.length
  )
    throw Error("Incomplete lesson visual inventory");
  for (const lesson of manuscript.lessons) {
    const v = doc.lessons.find((v) => v.lessonId === lesson.id);
    if (!v || v.lessonSha256 !== sha(JSON.stringify(lesson))) throw Error("Stale visual explanation: " + lesson.id);
    if (
      !visualAssets[v.image] ||
      !fs.existsSync(visualAssets[v.image].file) ||
      !["compare", "sequence", "decision", "timeline"].includes(v.layout) ||
      v.panels.length !== 2
    )
      throw Error("Incomplete visual explanation: " + lesson.id);
    for (const p of v.panels) {
      const step = lesson.steps[p.step];
      if (
        !icons[p.icon] ||
        !p.title.ar ||
        !p.title.en ||
        !p.detail.ar ||
        !p.detail.en ||
        !step ||
        JSON.stringify(p.sourceIds) !== JSON.stringify(step.sources)
      )
        throw Error("Unbound visual panel: " + lesson.id);
    }
  }
  return doc;
}
export function visualIcon(name) {
  return `<svg class="concept-icon" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}
function concreteAid(id, lang) {
  const text = (ar, en) => (lang === "ar" ? ar : en);
  const group = (title, items) =>
    `<div class="model-group"><b>${title}</b><div class="model-items">${items.map((s) => `<span>${s}</span>`).join("")}</div></div>`;
  let body = "";
  if (id === "W-00")
    body = group(text("غسلة تشمل الجميع", "One wash includes all three"), [
      text("الكف", "Hand"),
      text("الساعد", "Forearm"),
      text("المرفق", "Elbow"),
    ]);
  if (id === "P-00")
    body = group(text("ركعة واحدة", "One rakah"), [
      text("سجدة أولى", "First prostration"),
      text("جلوس بينهما", "Sitting between"),
      text("سجدة ثانية", "Second prostration"),
    ]);
  if (id === "P-A")
    body = `<div class="night-model">${[text("الغروب", "Sunset"), text("نصف المدة", "Half the interval"), text("الفجر", "Dawn")].map((s, i) => `<span${i === 1 ? ' class="midpoint"' : ""}>${s}</span>`).join("")}</div>`;
  if (id === "P-E")
    body = group(text("مثال: أدركت آخر ركعة من المغرب", "Example: catching Maghrib’s last rakah"), [
      text("الأولى لي: مع الإمام", "My first: with the imam"),
      text("الثانية لي: تشهد أول", "My second: first tashahhud"),
      text("الثالثة لي: تشهد أخير", "My third: final tashahhud"),
    ]);
  if (id === "P-I")
    body = `<div class="separate-prayers">${group(text("الظهر", "Zuhr"), [text("تكبيرة إحرام", "Opening takbir"), text("… تسليم", "… salam")])}${group(text("العصر", "Asr"), [text("تكبيرة إحرام", "Opening takbir"), text("… تسليم", "… salam")])}</div>`;
  if (id === "S-D")
    body = `<div class="separate-prayers">${[1, 2].map((n) => group(text(`الركعة ${n}`, `Rakah ${n}`), [text("ركوعان", "Two bowings"), text("ثم سجدتان", "Then two prostrations")])).join("")}</div>`;
  return body ? `<div class="concrete-aid" data-concrete-aid="${id}">${body}</div>` : "";
}
export function renderLessonVisual(visual, lang, images) {
  const asset = visualAssets[visual.image];
  const t =
    lang === "ar"
      ? {
          compare: "أميز بين",
          sequence: "أربط الخطوات",
          decision: "أفهم الحالة",
          timeline: "أفهم التوقيت",
          caption: "صورة للسياق؛ الأدوات والديكور ليست شروطًا للعبادة.",
          detail: "ملخص بصري؛ اقرأ التعليمات والتفصيل الفقهي كاملين.",
        }
      : {
          compare: "See the difference",
          sequence: "Connect the steps",
          decision: "Understand the case",
          timeline: "Understand the timing",
          caption: "Context illustration; objects and decoration are not ritual requirements.",
          detail: "Visual summary; read the complete instructions and attributed fiqh detail.",
        };
  return `<section class="lesson-visual" data-visual-lesson="${visual.lessonId}"><figure class="lesson-scene"><img src="data:image/webp;base64,${images.get(visual.image)}" width="1280" height="720" alt="${escape(asset.alt[lang])}"><figcaption class="caption">${t.caption}</figcaption></figure><h3 class="visual-heading">${t[visual.layout]}</h3><div class="concept-pair" data-layout="${visual.layout}">${visual.panels.map((p, i) => `<section class="concept-panel">${visualIcon(p.icon)}<div><h4>${escape(p.title[lang])}</h4><p>${escape(p.detail[lang])}</p><a class="panel-source" href="#${visual.lessonId}-step-${p.step + 1}">${lang === "ar" ? "انظر الخطوة" : "See step"} ${p.step + 1}</a></div>${visual.layout === "sequence" || visual.layout === "timeline" ? `<span class="panel-order" aria-hidden="true">${i + 1}</span>` : ""}</section>`).join("")}</div>${concreteAid(visual.lessonId, lang)}<p class="caption">${t.detail}</p></section>`;
}

export const lessonVisualCss = `
.concrete-aid{margin:14px 0;padding:12px;border:1px solid #8ca99a;border-radius:6px;break-inside:avoid}.model-group{font-size:12px;line-height:1.7}.model-items{display:flex;gap:6px;margin-top:8px}.model-items>span{flex:1;padding:6px;background:#f5f0df;border:1px solid #b3c6b6;border-radius:3px;text-align:center}.separate-prayers{display:grid;grid-template-columns:1fr 1fr;gap:16px}.separate-prayers .model-group{padding:8px;border:2px solid #628372;border-radius:5px}.night-model{display:flex;justify-content:space-between;gap:5px;border-top:5px solid #365b51;padding-top:8px;font-size:12px}.night-model>span{flex:1}.night-model>span:last-child{text-align:end}.night-model .midpoint{text-align:center;font-weight:600;border-top:5px solid #a38247;margin-top:-13px;padding-top:8px}
.lesson-scene{margin:14px 0 18px}.lesson-scene img{display:block;width:100%;height:auto;max-height:280px;object-fit:contain;background:#f8f2e7;border-radius:32px 6px 6px 6px}.lesson-scene figcaption{margin-top:5px}.visual-heading{font-size:16px;color:#254e44;margin:14px 0 10px}.concept-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.concept-panel{position:relative;display:flex;align-items:center;gap:14px;padding:16px;border:1px solid #a8bfb1;border-radius:8px;background:#f5f4e9}.concept-panel:nth-child(2){background:#e8f0e8}.concept-icon{flex:none;width:52px;height:52px;color:#32675c}.concept-panel h4{font-size:15px;line-height:1.6;margin:0 0 5px}.concept-panel p{font-size:12px;line-height:1.7;margin:0}.panel-source{display:inline-block;font-size:10px;padding-top:6px}.panel-order{position:absolute;inset-inline-end:8px;top:2px;font:bold 11px Arial;color:#48635e}.visual-question{border-inline-start:4px solid #95713e;background:#f5eedf;padding:12px 16px;margin:16px 0}.visual-question b{font-size:13px}.visual-question p{font-size:13px;margin:4px 0}.lesson-body-heading{display:none}.practice h3{display:flex;gap:10px;align-items:center}.practice .concept-icon{width:30px;height:30px}.practice .answer{background:#edf3e9;border:1px solid #b6c9be;border-inline-start:4px solid #426b53;padding:10px 12px;border-radius:3px}.flow.concepts li{border-inline-start:3px solid #628372}.flow.concepts .node-dot{flex:none;width:8px;height:8px;margin-top:7px;background:#628372;border-radius:50%}.flow.sequence li{position:relative}.script li{break-inside:avoid}.script li:target{background:#f1edda;outline:2px solid #9b753f;outline-offset:4px}
@media(max-width:600px){.concept-pair,.separate-prayers{grid-template-columns:1fr}.model-items{flex-wrap:wrap}.model-items>span{min-width:60px}.concept-panel{padding:13px;gap:12px}.lesson-scene img{max-height:none}.concept-panel h4{font-size:15px}.concept-icon{width:45px;height:45px}}
@media print{#W-00 .lesson-scene img,#P-00 .lesson-scene img,#P-A .lesson-scene img,#P-C .lesson-scene img,#P-E .lesson-scene img,#P-H .lesson-scene img,#P-I .lesson-scene img,#S-A .lesson-scene img,#S-D .lesson-scene img{height:180px}.visual-question{break-inside:avoid}.lesson-visual-page{break-after:page}.lesson-body-heading{display:block;padding:0 0 12px;border-bottom:1px solid #b7c9be;margin-bottom:14px}.lesson-body-heading h3{font-size:20px}.lesson-body-heading .eyebrow{font-size:9px}.lesson-scene{margin:12px 0}.lesson-scene img{max-height:none;height:240px;border-radius:24px 4px 4px 4px}.concept-pair{gap:10px}.concept-panel{padding:12px;gap:10px}.concept-icon{width:48px;height:48px}.concept-panel h4{font-size:14px}.concept-panel p{font-size:12px}.visual-heading{font-size:15px}.panel-source{font-size:9px}.lesson-body .script{font-size:16px;line-height:1.85}.lesson-body .fiqh,.lesson-body .practice{font-size:13px;line-height:1.85}.lesson-body .references{font-size:9px}.lesson-body .script .citations{font-size:9px}.visual-question{margin:15px 0;padding:12px 15px}.visual-question p{font-size:13px}.practice{break-inside:avoid}.concept-pair,.lesson-scene{break-inside:avoid}}
`;
