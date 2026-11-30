import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import { createHash } from "node:crypto";

const sourceEnglish = JSON.parse(
  fs.readFileSync("docs/learning/source-editions/english-source-export-manifest.json", "utf8"),
);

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
    await page.route(`**/__learning-assets__/${resource.pack.path}`, (route) => route.abort());
    await page.reload();
    await expect(content).toContainText(sample.phrase);
    await expect(page.getByRole("button", { name: "Remove this bookmark", exact: true })).toBeVisible();
    const records = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!));
    expect(records[sample.id]).toEqual({ position: { unitId: "p-5", offset: 0.3 }, bookmarks: ["p-5"] });
    expect(records[`${sample.id}:en`].bookmarks).toEqual([`p-${sample.page}`]);
    await page.getByRole("button", { name: "Reading options", exact: true }).click();
    const dialog = page.getByRole("dialog");
    for (const appearance of ["light", "dark", "navy"]) {
      await dialog.getByRole("radio", { name: appearance, exact: false }).check();
      const waiting = page.waitForEvent("download");
      await dialog.getByRole("button", { name: "Download PDF", exact: true }).click();
      const download = await waiting;
      const bytes = fs.readFileSync((await download.path())!);
      expect(bytes.length).toBe(resource.pdfs[appearance].bytes);
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(resource.pdfs[appearance].sha256);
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
