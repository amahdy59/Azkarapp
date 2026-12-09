import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import { createHash } from "node:crypto";

const currentUmrahPdfs = JSON.parse(fs.readFileSync("docs/learning/source-editions/umrah-current-pdfs.json", "utf8"));
const sourceEnglish = JSON.parse(
  fs.readFileSync("docs/learning/source-editions/english-source-export-manifest.json", "utf8"),
);

for (const viewport of [
  { width: 320, height: 900, themeMode: "light", enlarged: true },
  { width: 390, height: 844, themeMode: "dark", enlarged: false },
  { width: 768, height: 1024, themeMode: "navy", enlarged: false },
  { width: 1440, height: 1000, themeMode: "light", enlarged: false },
]) {
  test(`@cross-browser completed book review preserves full readings at ${viewport.width}`, async ({ page }, info) => {
    await page.setViewportSize(viewport);
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript((themeMode) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({ settings: { language: "en", themeMode, appMaterial: "glass", reduceMotion: true } }),
      );
    }, viewport.themeMode);
    const content = page.getByTestId("learning-content");
    await page.goto("/#/learn/al-mukhtar/p-62?lang=en");
    await expect(content).toHaveAttribute("lang", "en");
    for (const clause of [
      "face the Qibla on Safa",
      "There is no deity except Allah alone, without partner.",
      "He fulfilled His promise, supported His servant and defeated the confederates alone.",
      "Then supplicate as you wish, raising your hands.",
      "Repeat this remembrance three times, making supplication between the repetitions",
    ])
      await expect(content).toContainText(clause);
    await expect(content).not.toContainText("without a supplication");
    if (viewport.enlarged) await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
    await page.evaluate(() => document.fonts.ready);
    expect(await content.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
    await page.screenshot({ path: info.outputPath(`safa-complete-${viewport.width}.png`), scale: "css" });
    for (const language of ["ar", "en"]) {
      await page.goto(`/#/learn/al-wird-an-nabawi/p-32?lang=${language}`);
      await expect(content).toHaveAttribute("lang", language);
      await expect(content).toContainText(language === "ar" ? "ويقترح المصنف" : "the compiler recommends");
      await expect(content).toContainText(language === "ar" ? "مائة مرة" : "a hundred times");
      await page.goto(`/#/learn/al-wird-an-nabawi/p-96?lang=${language}`);
      await expect(content).toContainText(
        language === "ar" ? "البخاري ٦٣٢٩ بهذا العدد" : "Sahih al-Bukhari 6329; this tenfold wording",
      );
      await page.goto(`/#/learn/al-wird-an-nabawi/p-130?lang=${language}`);
      await expect(content).toContainText(language === "ar" ? "العلل لابن أبي حاتم ٤٧٢" : "Al-Ilal, question 472");
      await expect(content).toContainText(
        language === "ar" ? "يزيد بن عبد الله بن ركانة" : "Yazid ibn Abd Allah ibn Rukanah",
      );
      expect(await content.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
    }
    expect((await new AxeBuilder({ page }).include('[data-testid="learning-content"]').analyze()).violations).toEqual(
      [],
    );
    await page.screenshot({ path: info.outputPath(`wird-critical-assessments-${viewport.width}.png`), scale: "css" });
  });
}

test("@cross-browser Umrah delegation assessments and travel quotation stay distinct", async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
  const content = page.getByTestId("learning-content");
  await page.goto("/#/learn/dalil-al-mutamir-full/p-10?lang=ar");
  await expect(content).toContainText("حسّنه حكم دار السلام، وضعّفه الألباني");
  await expect(content).toContainText("ولا تتضمن جملتي الدعاء والاستغفار");
  await page.goto("/#/learn/dalil-al-mutamir-full/p-10?lang=en");
  await expect(content).toContainText("graded hasan by Darussalam and weak by Al-Albani");
  await expect(content).toContainText("Nasai 2625 is a distinct report");
  await page.goto("/#/learn/dalil-al-mutamir-full/p-15?lang=en");
  await expect(content).toContainText("three times and say: “");
  const closing = content.locator("p").filter({ hasText: "ill return in property and family.”" }).first();
  const note = page
    .locator(".learn-endnotes li")
    .filter({ hasText: "Opens the full outward travel quotation" })
    .first();
  await expect(closing).toBeVisible();
  await expect(note).toHaveCount(1);
  expect(
    await closing.evaluate((element) => {
      const notes = [...document.querySelectorAll(".learn-endnotes li")];
      const target = notes.find((n) => n.textContent?.includes("Opens the full outward travel quotation"));
      return target ? Boolean(element.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING) : false;
    }),
  ).toBe(true);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  expect(await content.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  await note.scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("umrah-complete-travel-before-note.png"), scale: "css" });
});

test("@cross-browser Wird callouts stay beside their readings at enlarged narrow widths", async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
  const content = page.getByTestId("learning-content");
  for (const sample of [
    { number: 32, callout: "فِي الْيَوْمِ مِائَةَ مَرَّةٍ", next: "لَيُغَانُ" },
    { number: 37, callout: "مَنْ قَرَأَهُمَا فِي لَيْلَةٍ كَفَتَاهُ", next: "إِصْرًا" },
    { number: 125, callout: "كَبَّرَ ثَلَاثًا", next: "قَالَ ابْنُ جُرَيْجٍ" },
  ]) {
    await page.goto(`/#/learn/al-wird-an-nabawi/p-${sample.number}?lang=ar`);
    await expect(content).toHaveAttribute("dir", "rtl");
    const callout = content.locator("aside.learn-note").filter({ hasText: sample.callout });
    await expect(callout).toHaveCount(1);
    expect(await callout.evaluate((element) => element.nextElementSibling?.textContent)).toContain(sample.next);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    expect(await content.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
    if (sample.number === 37) {
      await callout.scrollIntoViewIfNeeded();
      await page.screenshot({ path: info.outputPath("wird-callout-320-200.png"), scale: "css" });
      expect((await new AxeBuilder({ page }).include('[data-testid="learning-content"]').analyze()).violations).toEqual(
        [],
      );
    }
  }
});

test("@cross-browser Wird source routes, grading and quotation endings agree across languages", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
  const content = page.getByTestId("learning-content");
  await page.goto("/#/learn/al-wird-an-nabawi/p-22?lang=ar");
  await expect(content).toContainText("ضعّف الألباني إسناده");
  await expect(content).toContainText("دون تفصيل النصف وثلاثة الأرباع");
  await page.goto("/#/learn/al-wird-an-nabawi/p-23?lang=ar");
  await expect(content).toContainText("بهذا اللفظ");
  await expect(content).toContainText("الضياء في المختارة ١٢٨");
  await expect(content).toContainText("لا يدل الإدراج على اتفاق النقاد");
  await page.goto("/#/learn/al-wird-an-nabawi/p-115?lang=ar");
  await expect(content).toContainText("عُرْوَةَ عَنْهَا رَضِيَ اللَّهُ عَنْهَا");
  await expect(content).not.toContainText("عَنْهَا ﷺ");
  for (const number of [33, 118]) {
    await page.goto(`/#/learn/al-wird-an-nabawi/p-${number}?lang=ar`);
    await expect(content).toContainText(number === 33 ? "﴾»" : "» أخرجه مسلم.");
  }
  await page.goto("/#/learn/al-wird-an-nabawi/p-22?lang=en");
  await expect(content).toContainText("Al-Albani grades its chain weak");
  await expect(content).toContainText("without specifying the half and three-quarter rewards");
  await page.goto("/#/learn/al-wird-an-nabawi/p-23?lang=en");
  await expect(content).toContainText("continuous numbering 4001");
  await expect(content).toContainText("Inclusion does not establish agreement among critics");
  await expect(page.locator('.learn-endnotes a[href="https://sunnah.com/abudawud:5073"]')).toHaveCount(1);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  expect(await content.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  expect((await new AxeBuilder({ page }).include('[data-testid="learning-content"]').analyze()).violations).toEqual([]);
  await page.screenshot({ path: info.outputPath("wird-thanksgiving-english-320-200.png"), scale: "css" });
  await page.goto("/#/learn/al-wird-an-nabawi/p-118?lang=en");
  await expect(content).toContainText("” Narrated by Muslim.");
});

test("@cross-browser Abu Dawud 873 narrator stays correct in both repeated readings and languages", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
  const content = page.getByTestId("learning-content");
  for (const number of [11, 53]) {
    await page.goto(`/#/learn/al-mukhtar/p-${number}?lang=en`);
    await expect(page.locator(".learn-endnotes")).toContainText(
      "Identifies Awf ibn Malik al-Ashjai’s report in Abu Dawud 873.",
    );
    await expect(content).not.toContainText("Identifies Hudhayfah’s report");
    await expect(page.locator('.learn-endnotes a[href="https://sunnah.com/abudawud:873"]')).toHaveCount(1);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    expect(await content.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  }
  await page
    .locator(".learn-endnotes")
    .getByText("Identifies Awf ibn Malik", { exact: false })
    .scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("narrator-english-320-200.png"), scale: "css" });
  for (const number of [11, 53]) {
    await page.goto(`/#/learn/al-mukhtar/p-${number}?lang=ar`);
    await expect(content).toContainText("أبو داود ٨٧٣؛ رواية عوف بن مالك");
    await expect(content).not.toContainText("٨٧٣؛ رواية حذيفة");
  }
  await page.getByRole("button", { name: "Text and source notes", exact: true }).click();
  const note = page.getByRole("dialog").locator('[data-source-note="majesty-bowing-abu-dawud-identity"]');
  await expect(note).toContainText("Awf ibn Malik");
  await expect(note).not.toContainText("Hudhayfah");
  await note.scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("narrator-source-note-320-200.png"), scale: "css" });
  expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations).toEqual([]);
});

test("@cross-browser corrected English guidance keeps distinct routes and readable reference links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
  await page.goto("/#/learn/dalil-al-mutamir-full/p-107?lang=en");
  const content = page.getByTestId("learning-content");
  await expect(content).toContainText("“O Allah, guide me and direct me aright.” [Sahih Muslim 2725a]. Or:");
  const first = page.locator(".learn-endnotes").getByRole("link", { name: "Sahih Muslim 2725a", exact: true });
  const second = page.locator(".learn-endnotes").getByRole("link", { name: "Sahih Muslim 2725b", exact: true });
  await expect(first).toHaveAttribute("href", "https://sunnah.com/muslim:2725a");
  await expect(second).toHaveAttribute("href", "https://sunnah.com/muslim:2725b");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  const firstBox = await first.boundingBox(),
    secondBox = await second.boundingBox();
  expect(firstBox).not.toBeNull();
  expect(secondBox).not.toBeNull();
  const pixelRatio = await page.evaluate(() => window.devicePixelRatio);
  // Firefox may report a shared edge a fraction of a layout unit apart.
  // Compare painted device-pixel edges while retaining the no-overlap check.
  expect(Math.round(secondBox!.y * pixelRatio)).toBeGreaterThanOrEqual(
    Math.round((firstBox!.y + firstBox!.height) * pixelRatio),
  );
  expect(await content.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  expect((await new AxeBuilder({ page }).include('[data-testid="learning-content"]').analyze()).violations).toEqual([]);
});

test("@cross-browser corrected Umrah advice distinguishes source text from consensus claims", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
  await page.goto("/#/learn/dalil-al-mutamir-full/p-123?lang=en");
  const content = page.getByTestId("learning-content");
  await expect(content).toContainText("does not affirm a consensus of all four schools");
  await expect(content).toContainText("silk, wine and musical instruments");
  await expect(content).toContainText("Bukhari 952");
  await expect(
    page.locator('.learn-endnotes a[href^="https://www.islamweb.net/ar/library/content/20/10335/"]'),
  ).toHaveCount(1);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  expect(await content.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
  expect((await new AxeBuilder({ page }).include('[data-testid="learning-content"]').analyze()).violations).toEqual([]);
  await page.screenshot({ path: info.outputPath("umrah-advice-english-320-200.png"), scale: "css" });
  await page.goto("/#/learn/dalil-al-mutamir-full/p-123?lang=ar");
  await expect(content).toHaveAttribute("lang", "ar");
  await expect(content).toContainText("وَالْخَمْرَ وَالْمَعَازِفَ");
  await expect(content).toContainText("فلا تُجزم بها هذه الطبعة");
  expect(await content.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
});

test("@cross-browser editorial notes follow the complete English istikhara continuation", async ({ page }, info) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
  await page.goto("/#/learn/al-mukhtar/p-47?lang=en");
  const content = page.getByTestId("learning-content");
  await expect(content).toContainText("two non-obligatory");
  await expect(content).not.toContainText("Restores ويسره");
  await page.goto("/#/learn/al-mukhtar/p-48?lang=en");
  await expect(content).toContainText("make me content with it");
  const note = page.locator(".learn-endnotes li").filter({ hasText: "Restores ويسره" }).first();
  await expect(note).toBeVisible();
  const number = (await note.getAttribute("id"))!.replace("learning-endnote-", "");
  const marker = content.locator(`[data-endnote="${number}"]`);
  await expect(marker.locator("..")).toContainText("make me content with it");
  await marker.click();
  await expect(note).toBeFocused();
  await note.getByRole("button", { name: "Return to the passage" }).click();
  await expect(marker).toBeFocused();
  await note.scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("istikhara-complete-before-note.png"), scale: "css" });
});

test("Wird original back-cover corrections reach digital reading with facsimile evidence", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
  await page.goto("/#/learn/al-wird-an-nabawi/p-137");
  const content = page.getByTestId("learning-content");
  for (const text of ["وأرفعها", "وإنابته", "وترضى في الدنيا"]) await expect(content).toContainText(text);
  for (const text of ["وأوفاها", "إضاءته", "وتهنأ"]) await expect(content).not.toContainText(text);
  await page.getByRole("button", { name: "Text and source notes", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator('[data-source-note^="wird-back-cover-"]')).toHaveCount(3);
  await expect(dialog.locator('a[href$=".pdf#page=137"]')).toHaveCount(3);
  await expect(dialog.getByText(/not a prophetic report/)).toHaveCount(3);
});

for (const sample of [
  { id: "al-mukhtar", page: 4, phrase: "Praise be to Allah" },
  { id: "al-wird-an-nabawi", page: 137, phrase: "Remember your Creator" },
  { id: "dalil-al-mutamir-full", page: 138, phrase: "Scan with your mobile phone" },
]) {
  test(`@cross-browser complete source English edition ${sample.id} preserves saved Arabic and exports`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript((id) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
      if (!localStorage.getItem("azkar.learning.v1"))
        localStorage.setItem(
          "azkar.learning.v1",
          JSON.stringify({ [id]: { position: { unitId: "p-5", offset: 0.3 }, bookmarks: ["p-5"] } }),
        );
    }, sample.id);
    await page.goto(`/#/learn/${sample.id}/p-${sample.page}?lang=en`);
    const content = page.getByTestId("learning-content");
    await expect(content).toHaveAttribute("lang", "en");
    await expect(content).toHaveAttribute("dir", "ltr");
    await expect(content).toContainText(sample.phrase);
    await page.getByRole("button", { name: "Bookmark this section", exact: true }).click();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    expect(await content.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(1);
    expect((await new AxeBuilder({ page }).include('[data-testid="learning-content"]').analyze()).violations).toEqual(
      [],
    );
    await page.screenshot({ path: info.outputPath(`${sample.id}-english-320-200.png`), scale: "css" });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
    });
    const resource = sourceEnglish.resources.find((item: { id: string }) => item.id === sample.id);
    if (sample.id === "dalil-al-mutamir-full") {
      const current = JSON.parse(fs.readFileSync("docs/learning/source-editions/umrah-current-pdfs.json", "utf8"));
      for (const appearance of ["light", "dark", "navy"]) {
        const [sha256, bytes, ext] = current.en[appearance];
        resource.pdfs[appearance] = { sha256, bytes, path: `${sha256}.${ext}` };
      }
    }
    await page.route(`**/__learning-assets__/${resource.pack.path}`, (route) => route.abort());
    await page.reload();
    await expect(content).toContainText(sample.phrase);
    await expect(page.getByRole("button", { name: "Remove this bookmark", exact: true })).toBeVisible();
    const records = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!));
    expect(records[sample.id]).toEqual({ position: { unitId: "p-5", offset: 0.3 }, bookmarks: ["p-5"] });
    expect(records[`${sample.id}:en`].bookmarks).toEqual([`p-${sample.page}`]);
    await page.getByRole("button", { name: "Reading options", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("tab", { name: "About this book", exact: true }).click();
    await dialog.getByTestId("learning-file-tools").locator("summary").first().click();
    await dialog.getByText("Other PDF appearances", { exact: true }).click();
    for (const appearance of ["light", "dark", "navy"]) {
      await dialog.getByRole("radio", { name: appearance, exact: false }).check();
      const waiting = page.waitForEvent("download");
      await dialog.getByRole("button", { name: /^Download PDF \(/ }).click();
      const download = await waiting;
      const bytes = fs.readFileSync((await download.path())!);
      const expected =
        sample.id === "dalil-al-mutamir-full"
          ? { sha256: currentUmrahPdfs.en[appearance][0], bytes: currentUmrahPdfs.en[appearance][1] }
          : resource.pdfs[appearance];
      expect(bytes.length).toBe(expected.bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(expected.sha256);
      await expect(dialog.getByText("PDF sent to your device’s download destination.", { exact: true })).toBeVisible();
    }
  });
}

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser owner-published Umrah editions and complete dua remain distinct ${language}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript((language) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language, reduceMotion: true } }));
      if (!localStorage.getItem("azkar.learning.v1"))
        localStorage.setItem(
          "azkar.learning.v1",
          JSON.stringify({
            "dalil-al-mutamir-full": { position: { unitId: "p-103", offset: 0.4 }, bookmarks: ["p-103"] },
          }),
        );
    }, language);
    await page.goto("/#/learn");
    await expect(page.getByRole("heading", { name: "دليل المعتمر — الأصل الكامل", exact: true })).toBeVisible();
    const headings = await page.getByRole("article").getByRole("heading").allTextContents();
    expect(headings.indexOf("دليل المعتمر — الأصل الكامل")).toBeGreaterThanOrEqual(0);
    expect(headings.indexOf("دليل المعتمر — الأصل الكامل")).toBeLessThan(headings.indexOf("دليل المعتمر — المختصر"));
    await page.goto("/#/learn/dalil-al-mutamir-full/p-5");
    await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "ar");
    await expect(page.getByTestId("learning-content")).toContainText("أركان العمرة");
    await page.goto(`/#/learn/dalil-al-mutamir/p-15${language === "en" ? "?lang=en" : ""}`);
    const content = page.getByTestId("learning-content");
    await expect(content).toHaveAttribute("lang", language);
    await page.locator("html").evaluate((node) => {
      node.style.fontSize = "32px";
    });
    if (language === "ar") {
      await expect(content).toContainText("وَأَعُوذُ بِكَ مِنَ النَّارِ");
      await expect(content).toContainText("كُلَّ قَضَاءٍ قَضَيْتَهُ لِي خَيْرًا");
      await page.getByRole("button", { name: "توضيح النص والمصدر", exact: true }).click();
      const note = page.locator('[data-source-note="complete-umrah-comprehensive-dua-ibnmajah-3846"]');
      await expect(note.locator('a[href="https://sunnah.com/ibnmajah:3846"]')).toBeVisible();
      await page.keyboard.press("Escape");
    } else {
      await expect(content).toContainText("I seek refuge in You from the Fire");
      await expect(content).toContainText("every decree You have decreed for me good");
      await expect(content).toContainText("The Arabic adaptation abbreviates this supplication");
      await expect(content.locator('a[href="https://sunnah.com/ibnmajah:3846"]')).toBeAttached();
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
    ).toBeLessThanOrEqual(1);
    expect((await new AxeBuilder({ page }).include('[data-testid="learning-content"]').analyze()).violations).toEqual(
      [],
    );
    const records = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!));
    expect(records["dalil-al-mutamir-full"].bookmarks).toEqual(["p-103"]);
    expect(records["dalil-al-mutamir-full"].position.unitId).toBe("p-5");
    await page.screenshot({ path: info.outputPath(`complete-umrah-dua-${language}-320-200.png`), scale: "css" });
  });
}
