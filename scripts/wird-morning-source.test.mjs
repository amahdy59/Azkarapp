import fs from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { correctedSourcePage } from "../docs/external-sources/book-content.mjs";

const raw = JSON.parse(fs.readFileSync("docs/external-sources/book3_al_wird_an_nabawi_pages.json", "utf8"));
const changes = JSON.parse(
  fs.readFileSync("docs/external-sources/book-source-corrections.json", "utf8"),
).changes.filter((entry) => entry.comparisonBatch === "wird-morning-evening-continuations");
const source = (page) => new JSDOM(correctedSourcePage("al-wird-an-nabawi", raw[page - 1])).window.document;
const body = (page) => source(page).body.textContent;
const digest = (text) => createHash("sha256").update(text).digest("hex");
const spacing = (text) => text.replace(/\s+/g, " ").trim();

describe("printed Wird morning/evening continuations", () => {
  it("pins thirteen original records and source images without granting independent approval", () => {
    expect(changes.map((entry) => entry.page)).toEqual(Array.from({ length: 13 }, (_, i) => i + 19));
    for (const change of changes) {
      expect(digest(JSON.stringify(raw[change.page - 1]))).toBe(change.beforeSha256);
      expect(change.sourceImageSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(change.scope).toContain("independent primary-reference and diacritic review pending");
      expect(() => correctedSourcePage("al-wird-an-nabawi", { ...raw[change.page - 1], lines: [] })).toThrow();
    }
  });

  it("retains source boundaries, alternatives and glossary continuations in their printed order", () => {
    expect(body(19).trim()).toMatch(/بروايات$/);
    expect(body(20)).toMatch(/^مختلفة في لفظتي «النشور» و «المصير»/);
    expect(body(19)).toContain("وإليك النشور، وإذا أمسى فليقل: اللهم بك أمسينا");
    expect(body(19)).toContain("وإليك المصير");
    expect(body(21).trim()).toMatch(/ما عاهدتك عليه من$/);
    expect(body(22)).toMatch(/^الإيمان بك والإقرار بوحدانيتك/);
    expect(body(22).trim()).toMatch(/عن رسول الله ﷺ أنه$/);
    expect(body(23)).toMatch(/^قال: «من قال حين يصبح/);
    expect(body(23)).toContain("دون قوله «حين يمسي..»");
    expect(body(26).trim()).toMatch(/سمعته من رسول$/);
    expect(body(27)).toMatch(/^الله ﷺ لا يتداوله/);
    expect(body(27).trim()).toMatch(/أصلح لي شأني$/);
    expect(body(28)).toMatch(/^كله، ولا تكلني/);
    expect(body(28).trim()).toMatch(/عدد خلقه، ورضا$/);
    expect(body(29)).toMatch(/^نفسه، وزنة عرشه، ومداد كلماته/);
    expect(body(30).trim()).toMatch(/«من قال: سبحان$/);
    expect(body(31)).toMatch(/^الله وبحمده في يوم مائة مرة/);
  });

  it("preserves the selected chains, original counts and conditional benefit wording", () => {
    expect(body(20)).toContain("عبد الله بن عبد الرحمن بن أبزى، عن أبيه");
    expect(body(21)).toContain("حدثني شداد بن أوس");
    expect(body(21)).toContain("موقنا بها فمات من يومه قبل أن يمسي");
    expect(body(21)).toContain("ومن قالها من الليل وهو موقن بها");
    expect(body(22)).toContain("مرتين أعتق الله نصفه");
    expect(body(22)).toContain("ثلاثا أعتق ثلاثة أرباعه");
    expect(body(22)).toContain("أربعا أعتقه الله من النار");
    expect(body(23)).toContain("وأشهد أن لا إله إلا الله ثلاثا");
    expect(body(24)).toContain("جبير بن أبي سليمان بن جبير بن مطعم");
    expect(body(25)).toContain("ومن شر الشيطان وشركه");
    expect(body(25)).toContain("وأن أقترف على نفسي سوءا أو أجره إلى مسلم");
    expect(body(26)).toContain("وهو السميع العليم ثلاث مرات");
    expect(body(27)).toContain("يصبح وحين يمسي ثلاث مرات");
    expect(body(28)).toContain("أربع كلمات، ثلاث مرات");
    expect(body(31).match(/مائة مرة/g)).toHaveLength(2);
    expect(body(31)).toContain("عدل عشر رقاب وكتبت له مائة حسنة ومحيت عنه مائة سيئة");
    expect(body(31)).toContain("إلا أحد عمل أكثر من ذلك");
  });

  for (const theme of ["light", "dark", "navy"])
    it(`retains every source paragraph once and in order in saved ${theme} output`, () => {
      const d = new JSDOM(
        fs.readFileSync(`docs/external-sources/book3_al_wird_an_nabawi/al_wird_an_nabawi_${theme}.html`, "utf8"),
      ).window.document;
      for (const change of changes) {
        const actual = [...d.querySelectorAll(`.page[data-source-page='${change.page}'] .hadith-text`)].flatMap(
          (block) => [...block.children].map((p) => spacing(p.textContent)),
        );
        expect(actual).toEqual([...source(change.page).body.children].map((p) => spacing(p.textContent)));
      }
    });

  it("carries the complete corrected source into the native pack with unchanged 137 page identities", () => {
    const c = JSON.parse(fs.readFileSync("src/app/learning/catalogue.json", "utf8"));
    const resource = c.find((item) => item.id === "al-wird-an-nabawi" && item.language === "ar");
    const pack = JSON.parse(gunzipSync(fs.readFileSync(`docs/learning/assets/${resource.pack.path}`)));
    expect(pack.units.map((unit) => unit.id)).toEqual(Array.from({ length: 137 }, (_, i) => `p-${i + 1}`));
    for (const change of changes) {
      const unit = pack.units.find((unit) => unit.id === `p-${change.page}`);
      for (const block of change.blocks) expect(unit.text).toContain(block.text.trim());
    }
  });
});
