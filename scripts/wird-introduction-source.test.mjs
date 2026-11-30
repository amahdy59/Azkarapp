import fs from "node:fs";
import { createHash } from "node:crypto";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { correctedSourcePage } from "../docs/external-sources/book-content.mjs";

const raw = JSON.parse(fs.readFileSync("docs/external-sources/book3_al_wird_an_nabawi_pages.json", "utf8"));
const ledger = JSON.parse(fs.readFileSync("docs/external-sources/book-source-corrections.json", "utf8"));
const changes = ledger.changes.filter((entry) => entry.comparisonBatch === "wird-introduction-and-sleep-continuations");
const source = (page) => new JSDOM(correctedSourcePage("al-wird-an-nabawi", raw[page - 1])).window.document;
const plain = (text) =>
  text
    .normalize("NFC")
    .replace(/[\u064b-\u065f\u0670ـ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
const words = (pages) =>
  pages.flatMap((page) => changes.find((entry) => entry.page === page).blocks.flatMap((block) => block.ranges ?? []));

describe("printed Wird introduction and sleep continuations", () => {
  it("pins all 23 compared pages to exact original records and original-image identities", () => {
    expect(changes.map((entry) => entry.page).sort((a, b) => a - b)).toEqual([
      4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 35, 38, 39, 40, 41, 42, 43, 44, 45, 46,
    ]);
    for (const change of changes) {
      expect(change.sourceImageSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(
        createHash("sha256")
          .update(JSON.stringify(raw[change.page - 1]))
          .digest("hex"),
      ).toBe(change.beforeSha256);
      expect(() => correctedSourcePage("al-wird-an-nabawi", { ...raw[change.page - 1], lines: [] })).toThrow(
        /Changed source/,
      );
    }
  });

  it("restores exact Quran page boundaries without duplication or replacing the compiler's selected verses", () => {
    expect(words([6, 7]).filter(([key]) => key === "7:205")).toEqual([
      ["7:205", 1, 12],
      ["7:205", 13, 16],
    ]);
    expect(words([7, 8]).filter(([key]) => /^20:3[34]$/.test(key))).toEqual([
      ["20:33", 1, 3],
      ["20:34", 1, 2],
    ]);
    expect(words([8, 9]).filter(([key]) => key === "33:35")).toEqual([
      ["33:35", 1, 10],
      ["33:35", 11, 30],
    ]);
    expect(words([10, 11]).filter(([key]) => key === "58:19")).toEqual([
      ["58:19", 1, 8],
      ["58:19", 9, 15],
    ]);
    expect(words([12]).map(([key]) => key)).toEqual(["4:103", "2:239", "62:9", "62:10"]);
    expect(words([12]).some(([key]) => key === "2:198")).toBe(false);
    expect(words([13]).map(([key]) => key)).toEqual(["2:200", "8:45", "29:45"]);
    expect(words([7]).find(([key]) => key === "3:41")).toEqual(["3:41", 6, 20]);
    expect(words([10]).find(([key]) => key === "72:17")).toEqual(["72:17", 3, 10]);
    const verses = new Map();
    for (const file of fs.readdirSync("public/data/mushaf"))
      for (const verse of JSON.parse(fs.readFileSync(`public/data/mushaf/${file}`, "utf8")))
        verses.set(verse.k, [...(verses.get(verse.k) ?? []), ...verse.w.filter((word) => !word[2])]);
    for (const change of changes) {
      const expected = change.blocks
        .filter((block) => block.ranges)
        .map(
          (block) =>
            "﴿" +
            block.ranges
              .map(([key, start, end]) =>
                verses
                  .get(key)
                  .filter(([index]) => index >= start && index <= end)
                  .sort((a, b) => a[0] - b[0])
                  .map((word) => word[3])
                  .join(" "),
              )
              .join(" ") +
            "﴾",
        );
      expect([...source(change.page).querySelectorAll(".quran-quote")].map((element) => element.textContent)).toEqual(
        expected,
      );
    }
  });

  it("keeps original introduction comments, selected chains and separate Companion attribution", () => {
    expect(source(6).body.textContent).toContain("وفي الباب عن أبي أيوب");
    expect(source(6).body.textContent).toContain("حديث حسن غريب من هذا الوجه من حديث ابن مسعود");
    expect(source(8).body.textContent).toContain("ولقد أثنى الله على الذاكرين ووعدهم بالأجر العظيم");
    expect(source(9).body.textContent.trim()).toMatch(/لا يلهيهم$/);
    expect(source(10).body.textContent).toMatch(/^شيء عن ذكر الله تعالى:/);
    expect(source(14).body.textContent.trim()).toMatch(/فقال معاذ بن$/);
    expect(source(15).body.textContent).toMatch(/^جبل: ما شيء أنجى/);
    expect(source(15).querySelectorAll(".body-text")).toHaveLength(3);
  });

  it("retains the abridged Ramadan report and attaches its collection reference to the next page", () => {
    const text = source(35).body.textContent;
    expect(text).toContain("عن محمد بن سيرين عن أبي هريرة");
    expect(text).toContain("بحفظ زكاة رمضان");
    expect(text).toContain("فذكر الحديث فقال");
    expect(text.trim()).toMatch(/أخرجه$/);
    expect(plain(source(36).body.textContent)).toMatch(/^البخاري تعليقا بصيغة الجزم/);
  });

  it("places the completed glossary before the next report and preserves instruction/wording alternatives", () => {
    const page41 = source(41);
    const paragraphs = [...page41.querySelectorAll("p")];
    expect(paragraphs.slice(1, 3).map((element) => element.className)).toEqual(["source-note", "source-note"]);
    expect(paragraphs[1].textContent).toContain("والنواة فيخرج منها نخلة");
    expect(page41.body.textContent).toContain(
      "الحمد لله الذي أطعمنا، وسقانا، وكفانا، وآوانا فكم ممن لا كافي له، ولا مؤوي",
    );
    expect(page41.body.textContent.trim()).toMatch(/من شر نفسي وشر$/);
    expect(source(42).body.textContent).toMatch(/^الشيطان وشركه قال: قلها/);
    expect(source(42).body.textContent).toContain("أخرجه أبو داود والحاكم والطبراني في الكبير. وفي رواية للحاكم:");
    expect(source(42).body.textContent).toContain("«واجعلني في الملأ الأعلى»");
    expect(source(42).body.textContent.trim()).toMatch(/تحت خده$/);
  });

  it("keeps 33/33/34 counts, wording alternatives and the end of the introduction without invented instructions", () => {
    const page39 = plain(source(39).body.textContent);
    expect(page39).toContain("فسبحا ثلاثا وثلاثين، واحمدا ثلاثا وثلاثين، وكبرا أربعا وثلاثين");
    expect(page39).toContain("والله أكبر أربعا وثلاثين");
    expect(page39).not.toContain("بما جاء في الحديث");
    expect(source(43).body.textContent).toContain(
      "وفي بعض روايات حديث البراء وابن مسعود: «يوم تجمع عبادك» وليس فيهما ثلاث مرات",
    );
    expect(source(44).body.textContent).toContain("قلت: ورسولك، قال: «لا، ونبيك الذي أرسلت»");
    expect(source(45).body.textContent).toContain("ورد علي روحي، وأذن لي بذكره");
    expect(source(46).body.textContent.trim()).toMatch(/فإذا رأى$/);
    const closing = source(16).body.textContent;
    expect(closing.match(/نسأله من فضله العظيم/g)).toHaveLength(3);
    expect(closing).toContain("صبح يوم الجمعة الخامس من شهر ربيع الثاني لعام ١٤٤٥هـ");
    expect(closing).toContain("علي بن عبد الرحمن بن عبد الله العويشز");
    expect(source(38).body.textContent).toMatch(/^أرسلتها فاحفظها/);
    expect(source(43).body.textContent).toMatch(/^وقال:/);
    expect(source(44).body.textContent).toMatch(/^إليك،/);
    expect(source(45).body.textContent).toMatch(/^أن رسول الله/);
  });

  for (const theme of ["light", "dark", "navy"]) {
    it(`preserves every corrected source paragraph exactly once in saved ${theme} flow`, () => {
      const document = new JSDOM(
        fs.readFileSync(`docs/external-sources/book3_al_wird_an_nabawi/al_wird_an_nabawi_${theme}.html`, "utf8"),
      ).window.document;
      for (const change of changes) {
        const actual = [...document.querySelectorAll(`.page[data-source-page='${change.page}'] .hadith-text`)].flatMap(
          (text) => [...text.children].map((paragraph) => plain(paragraph.textContent)),
        );
        const expected = [...source(change.page).body.children].map((paragraph) => plain(paragraph.textContent));
        expect(actual).toEqual(expected);
      }
    });
  }
});
