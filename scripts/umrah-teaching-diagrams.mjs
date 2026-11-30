import { umrahDiagramDrawing } from "../src/app/learning/umrahDiagramGeometry.ts";

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );
export const umrahTeachingPresentation = {
  "tawaf-landmarks": {
    title: "معالم الكعبة واتجاه الطواف",
    description:
      "كل رقم متصل بالمعلم المقصود بخط قصير ونقطة. طابق الرقم بتسميته أسفل الرسم. الخط المتقطع يربط الحجر الأسود ببداية الشوط ونهايته؛ الرسم تخطيطي وليس مقياسًا للمسافات.",
  },
  "sai-route": {
    title: "السعي بين الصفا والمروة",
    description:
      "من الصفا إلى المروة شوط، ومن المروة إلى الصفا شوط. الصفوف تفصل الأشواط للتعلّم؛ الذهاب والعودة في المسعى نفسه.",
  },
};
export function umrahTeachingDiagram(block) {
  const presentation = umrahTeachingPresentation[block.kind];
  if (!presentation) throw new Error("Unknown educational source diagram");
  const drawing = umrahDiagramDrawing(block.kind),
    id = `source-diagram-${block.kind}`;
  const shapes = drawing.shapes
    .map((shape) => {
      const { "data-arrow": arrow, ...attributes } = shape.attributes;
      const attrs = Object.entries({ ...attributes, ...(arrow ? { "marker-end": `url(#${id}-arrow)` } : {}) })
        .map(([key, value]) => `${key}="${escape(value)}"`)
        .join(" ");
      return `<${shape.tag} ${attrs}>${escape(shape.text?.replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]) ?? "")}</${shape.tag}>`;
    })
    .join("");
  const passages =
    block.kind === "sai-route"
      ? '<table class="umrah-key-table source-passage-key"><caption>الأشواط السبعة</caption><thead><tr><th scope="col">رقم</th><th scope="col">من</th><th scope="col">إلى</th></tr></thead><tbody>' +
        Array.from(
          { length: 7 },
          (_, index) =>
            '<tr><th scope="row"><span class="umrah-table-number">' +
            String(index + 1).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]) +
            "</span></th><td>" +
            (index % 2 === 0 ? "الصفا" : "المروة") +
            "</td><td>" +
            (index % 2 === 0 ? "المروة" : "الصفا") +
            "</td></tr>",
        ).join("") +
        "</tbody></table>"
      : "";
  const keys = block.kind === "tawaf-landmarks" ? block.labels.slice(0, 10) : [];
  const guidance = block.kind === "tawaf-landmarks" ? block.labels.slice(10) : block.labels;
  return `<figure class="umrah-teaching-diagram" data-source-teaching="${block.kind}" data-diagram-title="${escape(presentation.title)}" data-diagram-description="${escape(presentation.description)}"><h3 id="${id}-title">${escape(presentation.title)}</h3><p id="${id}-description">${escape(presentation.description)}</p><div class="umrah-diagram-canvas">${block.kind === "sai-route" ? '<div class="source-endpoints" dir="ltr"><span>الصفا</span><span>المروة</span></div>' : ""}<svg viewBox="${drawing.viewBox}" role="img" aria-labelledby="${id}-title ${id}-description" focusable="false" lang="ar"><defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10Z" fill="currentColor"/></marker></defs>${shapes}</svg>${block.kind === "sai-route" ? '<div class="source-marker-labels" dir="ltr"><span>العلم الأخضر الأول</span><span>العلم الأخضر الثاني</span></div>' : ""}</div>${passages}<figcaption>${keys.length ? `<table class="umrah-key-table source-diagram-keys"><caption>مفتاح معالم الكعبة</caption><thead><tr><th scope="col">رقم</th><th scope="col">المعلم</th></tr></thead><tbody>${keys.map((label, index) => `<tr><th scope="row"><span class="umrah-table-number">${String(index + 1).replace(/\d/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)])}</span></th><td>${escape(label)}</td></tr>`).join("")}</tbody></table>` : ""}<table class="umrah-key-table source-diagram-guidance"><caption>${block.kind === "tawaf-landmarks" ? "إرشادات الطواف في الرسم الأصلي" : "تسميات السعي وإرشاداته في المصدر"}</caption><thead><tr><th scope="col">بيان المصدر</th></tr></thead><tbody>${guidance.map((label) => `<tr><td>${escape(label)}</td></tr>`).join("")}</tbody></table></figcaption></figure>`;
}
