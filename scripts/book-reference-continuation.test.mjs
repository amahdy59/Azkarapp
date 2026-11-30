import fs from "node:fs";
import { createHash } from "node:crypto";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { correctedSourcePage } from "../docs/external-sources/book-content.mjs";

const plain = (text) =>
  text
    .normalize("NFC")
    .replace(/[\u064b-\u065f\u0670ـ]/g, "")
    .replace(/ٱ/g, "ا");
const repaired = (book, page) => {
  const file = book === "al-mukhtar" ? "book1_al_mukhtar_pages.json" : "book3_al_wird_an_nabawi_pages.json";
  const original = JSON.parse(fs.readFileSync(`docs/external-sources/${file}`, "utf8"))[page - 1];
  return new JSDOM(correctedSourcePage(book, original)).window.document;
};

describe("original-page reference continuation, 2026-11-29", () => {
  it("retains the actual cover and closing wording without unsupported publishing or grading claims", () => {
    expect(repaired("al-mukhtar", 1).body.textContent).toBe(
      "المختار\nمن صحيح\nالأدعية\nاعتنى بجمعه\nأبو محمد\nيوسف بن زبن الله العطير\nيوزع مجاناً ولا يباع\nالطبعة الثانية عشرة",
    );
    const closing = repaired("al-mukhtar", 64);
    expect(closing.querySelectorAll("p")).toHaveLength(2);
    expect(plain(closing.body.textContent)).toContain("والحمد لله الذي بنعمته تتم الصالحات.");
    expect(closing.body.textContent).not.toMatch(/رواه|الترمذي|صحيح|جمع وترتيب/);
  });

  it("preserves repentance alternatives in order and leaves the final phrase for its source continuation", () => {
    const page = repaired("al-wird-an-nabawi", 32);
    const text = plain(page.body.textContent);
    expect(text).toContain("يحدث ابن عمر رضي الله عنهما قال: قال رسول الله ﷺ:");
    expect(text).toContain("فإني أتوب في اليوم إليه مائة مرة");
    expect(text).toContain("وإني لأستغفر الله في اليوم مائة مرة");
    expect(text).toContain("أستغفر الله الذي لا إله إلا هو الحي القيوم وأتوب إليه");
    expect(text.trim()).toMatch(/أو «رب$/);
    expect(page.querySelectorAll(".source-note")).toHaveLength(1);
  });

  it("restores the complete entering-home narration and keeps the compiler's instruction separate", () => {
    const page = repaired("al-wird-an-nabawi", 54);
    const paragraphs = [...page.querySelectorAll("p")].map((p) => plain(p.textContent));
    expect(paragraphs[1]).toContain("إذا دخل الرجل بيته فذكر الله عند دخوله وعند طعامه");
    expect(paragraphs[1]).toContain("لا مبيت لكم ولا عشاء");
    expect(paragraphs.at(-1)).toBe("أن يذكر الله، كأن يقول: بسم الله، وأن يسلم على أهله.");
  });

  it("retains both neighbouring-page boundaries and the tenfold reward without creating a repetition", () => {
    const text = plain(repaired("al-wird-an-nabawi", 64).body.textContent);
    expect(text).toMatch(/^ذنبه»/);
    expect(text).toContain("حي على الصلاة حي على الفلاح");
    expect(text).toContain("لا حول ولا قوة إلا بالله");
    expect(text).toContain("من صلى علي صلاة صلى الله عليه بها عشرا");
    expect(text.trim()).toMatch(/وأرجو$/);
  });

  it("keeps the post-prayer versions, count, glossary and final continuation in source order", () => {
    const page = repaired("al-wird-an-nabawi", 94);
    const text = plain(page.body.textContent);
    expect(text).toContain("اللهم لا مانع لما أعطيت، ولا معطي لما منعت");
    expect(text).toContain("بعد وهو على كل شيء قدير «ثلاث مرات»");
    expect(text.indexOf("ذا الجد منك الجد: لا ينفع")).toBeLessThan(text.indexOf("عن أبي الزبير"));
    expect(text.trim()).toMatch(/ولو كره$/);
  });

  it("pins every new correction to an unchanged original record and rejects stale inputs", () => {
    const ledger = JSON.parse(fs.readFileSync("docs/external-sources/book-source-corrections.json", "utf8"));
    const changes = ledger.changes.filter((entry) => entry.comparisonDate === "2026-11-29" && !entry.comparisonBatch);
    expect(changes).toHaveLength(22);
    for (const entry of changes) {
      const file = entry.book === "al-mukhtar" ? "book1_al_mukhtar_pages.json" : "book3_al_wird_an_nabawi_pages.json";
      const original = JSON.parse(fs.readFileSync(`docs/external-sources/${file}`, "utf8"))[entry.page - 1];
      expect(createHash("sha256").update(JSON.stringify(original)).digest("hex")).toBe(entry.beforeSha256);
      expect(() => correctedSourcePage(entry.book, { ...original, lines: [] })).toThrow(/Changed source/);
    }
  });

  it("restores the nightmare report, repeated quotation and four source instructions without merging alternatives", () => {
    const report = plain(repaired("al-wird-an-nabawi", 48).body.textContent);
    expect(report).toContain("عن أبيه، عن جده أن رسول الله ﷺ قال");
    expect(report.match(/أعوذ بكلمات الله التامة من غضبه/g)).toHaveLength(2);
    expect(report).toContain("فإنها لن تضره");
    expect(report).toContain("أولا: النفث ثلاثا");
    expect(report).toContain("ثانيا: التعوذ بالله من شرها، ومن شر الشيطان");
    const continuation = plain(repaired("al-wird-an-nabawi", 49).body.textContent);
    expect(continuation).toMatch(/^ثالثا: التحول عن جنبه/);
    expect(continuation).toContain("رابعا: لا يحدث بها أحدا");
    expect(continuation).toContain("ولا يحدث بها إلا من يحب");
  });

  it("retains all three bowing chains, exact Quran excerpt and the next-page glossary before the following report", () => {
    const first = repaired("al-wird-an-nabawi", 75);
    const text = plain(first.body.textContent);
    expect(text).toContain("عن صلة بن زفر، عن حذيفة");
    expect(text).toContain("فافتتح البقرة.. ثم ركع فجعل يقول");
    expect(text).toContain("عن مسروق، عن عائشة");
    expect(text.trim()).toMatch(/أن رسول الله ﷺ كان$/);
    expect(first.querySelectorAll(".quran-quote")).toHaveLength(1);
    const second = plain(repaired("al-wird-an-nabawi", 76).body.textContent);
    expect(second).toMatch(/^يقول في ركوعه وسجوده/);
    expect(second.indexOf("والروح: قيل: ملك عظيم")).toBeLessThan(second.indexOf("عن عاصم بن حميد"));
    expect(second).toContain("لا يمر بآية رحمة إلا وقف فسأل");
    expect(second).toContain("سبحان ذي الجبروت والملكوت والكبرياء والعظمة");
  });

  it("preserves the food report across its original boundary and all three named wording alternatives", () => {
    const first = plain(repaired("al-wird-an-nabawi", 100).body.textContent);
    expect(first).toContain("يا غلام، سم الله، وكل بيمينك، وكل مما يليك");
    expect(first).toContain("فما زالت تلك طعمتي بعد");
    expect(first).toMatch(/فأكله بلقمتين،$/);
    const second = plain(repaired("al-wird-an-nabawi", 101).body.textContent);
    expect(second).toMatch(/^فقال النبي ﷺ/);
    expect(second).toContain("وعند النسائي:");
    expect(second).toContain("وعند الترمذي وابن ماجه:");
    for (const wording of ["بسم الله أوله وآخره", "بسم الله في أوله وفي آخره", "بسم الله في أوله وآخره"])
      expect(second.match(new RegExp(wording, "g"))).toHaveLength(2);
  });

  it("restores the distress chains while retaining the source's partial verse and its precise continuation", () => {
    const first = repaired("al-wird-an-nabawi", 113);
    const text = plain(first.body.textContent);
    expect(text).toContain("عن أبي الضحى مسلم بن صبيح، عن ابن عباس");
    expect(text).toContain("عن أبي العالية، عن ابن عباس");
    const quotes = [...first.querySelectorAll(".quran-quote")].map((node) => plain(node.textContent));
    expect(quotes).toHaveLength(2);
    expect(quotes[1]).toMatch(/^﴿إن الناس قد/);
    expect(quotes[1]).not.toContain("الذين قال لهم الناس");
    expect(text.trim()).toMatch(/ورب الأرض$/);
    const continuation = plain(repaired("al-wird-an-nabawi", 114).body.textContent);
    expect(continuation).toMatch(/^رب العرش الكريم»/);
    expect(continuation).toContain("اللهم رحمتك أرجو، فلا تكلني إلى نفسي طرفة عين");
    expect(continuation).toContain("دعوة ذي النون إذ دعا وهو في بطن الحوت");
  });

  it("keeps neighbouring-page completions and alternatives attached to their source reports", () => {
    const adhan = plain([63, 64, 65].map((page) => repaired("al-wird-an-nabawi", page).body.textContent).join(" "));
    expect(adhan).toContain("غفر له ذنبه»");
    expect(adhan).toContain("وأرجو أن أكون أنا هو");
    expect(adhan).toContain("حلت له الشفاعة");
    expect(adhan.match(/اللهم صل على محمد وعلى آل محمد/g)).toHaveLength(2);
    const afterPrayer = plain(
      [93, 94, 95].map((page) => repaired("al-wird-an-nabawi", page).body.textContent).join(" "),
    );
    expect(afterPrayer).toContain("كل صلاة مكتوبة: «لا إله إلا الله");
    expect(afterPrayer).toContain("ولو كره الكافرون");
    expect(afterPrayer).toContain("والله أكبر «ثلاثا وثلاثين» ويقول تمام المئة");
  });

  it("keeps full dua continuations in reading type and restores the original separated citations in every theme", () => {
    for (const theme of ["light", "dark", "navy"]) {
      const document = new JSDOM(
        fs.readFileSync(`docs/external-sources/book1_al_mukhtar/al_mukhtar_${theme}.html`, "utf8"),
      ).window.document;
      const page = (number) => [...document.querySelectorAll(`.page[data-source-page="${number}"]`)];
      const reading = (number) =>
        plain(
          page(number)
            .flatMap((p) => [...p.querySelectorAll(".dua-text")].map((text) => text.textContent))
            .join(" ")
            .replace(/\s+/g, " "),
        );
      expect(reading(39)).toContain("وعن يميني نورا، وعن شمالي نورا");
      expect(reading(33)).toContain("عن رحمة من سواك");
      expect(reading(45)).toContain("وأعوذ بك من أن أظلم أو أظلم");
      expect(reading(54)).toContain("لربي الحمد، لربي الحمد");
      const references = (number) =>
        page(number).flatMap((p) => [...p.querySelectorAll(".takhrij-inline")].map((text) => text.textContent));
      expect(references(45)).toContain("[أبو داود والنسائي، بإسناد صحيح]");
      expect(references(54)).toContain("[أحمد وأبو داود والنسائي]");
      expect(references(28)).toContain("[ابن حبان، بإسناد صحيح]");
    }
  });

  it("paginates the restored bowing reports at narrator boundaries without dropping or duplicating source paragraphs", () => {
    for (const theme of ["light", "dark", "navy"]) {
      const document = new JSDOM(
        fs.readFileSync(`docs/external-sources/book3_al_wird_an_nabawi/al_wird_an_nabawi_${theme}.html`, "utf8"),
      ).window.document;
      const sheets = [...document.querySelectorAll('.page[data-source-page="75"]')];
      expect(sheets.length).toBeGreaterThan(1);
      const paragraphs = sheets.flatMap((sheet) => [...sheet.querySelectorAll(".hadith-text > p")]);
      const source = [...repaired("al-wird-an-nabawi", 75).querySelectorAll("p")];
      expect(paragraphs.map((paragraph) => paragraph.textContent.replace(/\s+/g, " ").trim())).toEqual(
        source.map((paragraph) => paragraph.textContent.replace(/\s+/g, " ").trim()),
      );
      expect(sheets[1].querySelector(".chapter-banner")).toBeNull();
      expect(sheets[1].querySelector(".narrator-line").textContent.trim()).toMatch(/^عَنْ /);
    }
  });
});
