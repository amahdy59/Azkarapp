import fs from "node:fs";
import { createHash } from "node:crypto";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { correctedSourcePage, exactNotes } from "../docs/external-sources/book-content.mjs";
import { omitRepeatedWirdHeading } from "../docs/external-sources/wird-source-navigation.mjs";

const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const original = read("docs/external-sources/book3_al_wird_an_nabawi_pages.json");
const changes = read("docs/external-sources/book-source-corrections.json").changes.filter(
  (change) => change.comparisonBatch === "wird-remaining-source-order",
);
const hash = (value) => createHash("sha256").update(value).digest("hex");
const plain = (value) =>
  value
    .normalize("NFC")
    .replace(/[\u064b-\u065f\u0670ـ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
const source = (page) => new JSDOM(correctedSourcePage("al-wird-an-nabawi", original[page - 1])).window.document;
const text = (page) => plain(source(page).body.textContent);

describe("remaining Wird source-order restoration", () => {
  it("keeps one opening heading while preserving different and mid-page headings", () => {
    const opening = '<h3 class="section-title">التَّشَهُّدُ:</h3><p>النص</p>';
    expect(omitRepeatedWirdHeading(opening, "التشهد")).toBe("<p>النص</p>");
    expect(omitRepeatedWirdHeading(opening, "دعاء الاستفتاح")).toBe(opening);
    expect(
      omitRepeatedWirdHeading(
        '<p class="source-note">الصَّلَاةُ عَلَى النَّبِيِّ ﷺ بَعْدَ التَّشَهُّدِ:</p><p>متن الحديث</p>',
        "الصلاة على النبي ﷺ بعد التشهد",
      ),
    ).toBe("<p>متن الحديث</p>");
  });
  it("binds every repaired page to its unchanged original and rejects stale extraction", () => {
    expect(changes).toHaveLength(62);
    expect(new Set(changes.map((change) => change.page)).size).toBe(62);
    for (const change of changes) {
      expect(hash(JSON.stringify(original[change.page - 1]))).toBe(change.beforeSha256);
      expect(change.sourceImageSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(change.blocks.every((block) => block.text?.trim())).toBe(true);
      expect(source(change.page).body.textContent).not.toMatch(/[♣◙¶▲♠\ue000-\uf8ff\ufffd]/u);
      expect(() => correctedSourcePage("al-wird-an-nabawi", { ...original[change.page - 1], lines: [] })).toThrow(
        /Changed source extraction/,
      );
    }
  });

  it("keeps narrator, quotation, reference and glossary in reading order", () => {
    const page = source(51);
    expect([...page.querySelectorAll("p")].map((node) => node.className)).toEqual([
      "source-note-meta narrator-line",
      "body-text",
      "source-note-meta narrator-line",
      "source-note",
    ]);
    expect(text(50)).toContain("من تعار من الليل فقال: لا إله إلا الله وحده لا شريك له");
    expect(text(50)).toContain("ثم قال: اللهم اغفر لي، أو دعا، استجيب، فإن توضأ قبلت صلاته");
    // Preserve the printed omission here; its primary-source correction belongs to the reader layer.
    expect(text(50)).not.toContain("توضأ وصلى");
    expect(text(53)).toContain("ثم يقول: أشهد أن لا إله إلا الله وأن محمدا عبد الله ورسوله");
    expect(text(53)).toContain("أبواب الجنة الثمانية يدخل من أيها شاء");
  });

  it("retains connected prayers and narrator chains across source pages", () => {
    expect(text(55)).toMatch(/اللهم إني أعوذ بك أن$/);
    expect(text(56)).toMatch(/^أضل، أو أضل/);
    expect(text(61)).toMatch(/الرجيم» قال:$/);
    expect(text(62)).toMatch(/^أقط؟/);
    expect(text(69)).toMatch(/لا يهدي لأحسنها إلا أنت،$/);
    expect(text(70)).toMatch(/^واصرف عني سيئها/);
    expect(text(78)).toMatch(/عن عبيد$/);
    expect(text(79)).toMatch(/^الله بن أبي رافع/);
    expect(text(123)).toMatch(/فاقدره$/);
    expect(text(124)).toMatch(/^لي، ويسره لي، ثم بارك لي فيه/);
    expect(text(131)).toMatch(/وإنا إن شاء الله$/);
    expect(text(132)).toMatch(/^بكم للاحقون/);
  });

  it("preserves alternatives, actual counts and their conditions without inventing a combined route", () => {
    const between = text(82) + " " + text(83);
    for (const source of ["أبو داود وهذا لفظه", "الترمذي ولفظه", "ابن ماجه ولفظه", "أحمد ولفظه", "البزار ولفظه"])
      expect(between).toContain(source);
    expect(text(83)).toContain("أو نحو ذلك");
    expect(text(109)).toContain("وقل: باسم الله ثلاثا، وقل سبع مرات");
    expect(exactNotes(source(109).body.textContent, 109)[0].quotes).toHaveLength(1);
    expect(exactNotes(source(107).body.textContent, 107)[0].quotes).toHaveLength(2);
    expect(text(128)).toContain("عذاب القبر، أو من عذاب النار");
    expect(text(129)).toContain("على الإيمان، ومن توفيته منا فتوفه على الإسلام");
    expect(text(133)).toContain("أنتم لنا فرط ونحن لكم تبع");
    expect(source(133).querySelector(".source-note").textContent).not.toContain("تم بحمد الله");
  });
});
