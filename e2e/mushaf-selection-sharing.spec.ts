import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { studyText } from "../src/app/i18n/mushafStudy";
import { t } from "../src/app/i18n";

const scenarios = [
  { host: "wird", language: "en", width: 1440, height: 900 },
  { host: "surah", language: "ar", width: 1440, height: 900 },
  { host: "wird", language: "ar", width: 390, height: 844 },
  { host: "surah", language: "en", width: 390, height: 844 },
  { host: "wird", language: "en", width: 320, height: 812, enlarged: true },
  { host: "wird", language: "ar", width: 834, height: 1112 },
] as const;

for (const scenario of scenarios) {
  test(`direct selection and sharing ${scenario.host}-${scenario.language}-${scenario.width} @cross-browser`, async ({
    page,
  }, info) => {
    const { language } = scenario;
    await page.setViewportSize(scenario);
    await page.route("https://verses.quran.foundation/**", (route) => route.abort());
    await page.addInitScript(
      ({ language, layout }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: {
              language,
              themeMode: "midnight",
              mushafTheme: "midnight",
              appMaterial: "solid",
              reduceMotion: true,
              mushafLayout: "single",
            },
            profile: { isGuest: true },
            khatmahPage: 293,
            mushafLayout: layout,
            mushafTheme: "midnight",
          }),
        );
      },
      { language, layout: scenario.width >= 1280 ? "spread" : "single" },
    );
    await page.goto(scenario.host === "wird" ? "/#/quran/293" : "/#/azkar/friday-kahf/1");
    if (scenario.host === "surah") await page.getByTestId("reader-mushaf-button").click();
    await page.evaluate(() => document.fonts.ready);
    const reader = page.locator(".mushaf-reader-viewer");
    const words = reader.locator('[data-mushaf-page] span[data-ayah-key]:not([role="button"])');
    const word = words.nth(1);
    await expect(word).toBeVisible();
    const key = (await word.getAttribute("data-ayah-key"))!;
    const sourcePage = await word.evaluate((node) =>
      node.closest("[data-mushaf-page]")!.getAttribute("data-mushaf-page"),
    );
    const chrome = () =>
      reader.evaluate((node) => {
        const footer = node.querySelector(".mushaf-desktop-footer, .mushaf-control-band--bottom")!;
        const header = node.querySelector(".mushaf-desktop-header, .mushaf-control-band--top")!;
        return { footer: footer.getBoundingClientRect().height, header: header.getBoundingClientRect().height };
      });
    const beforeChrome = await chrome();
    await word.click();
    const row = page.getByTestId("mushaf-ayah-selection");
    await expect(row).toContainText(key.replace(/\d/g, (n) => (language === "ar" ? "٠١٢٣٤٥٦٧٨٩"[Number(n)]! : n)));
    await expect(page.getByTestId("ayah-interaction-sheet")).toHaveCount(0);
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(reader.locator('[data-study-selected="true"]').first()).toHaveAttribute("data-ayah-key", key);
    await expect(reader.locator("[data-mushaf-page]").first()).toHaveAttribute("data-mushaf-page", sourcePage!);
    expect(await chrome()).toEqual(beforeChrome);
    await expect(
      row.locator(
        'xpath=ancestor::*[contains(@class,"mushaf-desktop-footer") or contains(@class,"mushaf-control-band--bottom")]',
      ),
    ).toHaveCount(1);
    if ("enlarged" in scenario) await page.addStyleTag({ content: "html {font-size:200% !important}" });
    const share = page.getByTestId("mushaf-selection-share");
    await share.click();
    await page
      .getByRole("menuitem", {
        name: studyText(language, "shareAyah", {
          reference: key.replace(/\d/g, (n) => (language === "ar" ? "٠١٢٣٤٥٦٧٨٩"[Number(n)]! : n)),
        }),
        exact: true,
      })
      .click();
    const studio = page.getByTestId("ayah-share-studio");
    await expect(studio).toBeVisible();
    await expect(page.getByTestId("ayah-sheet-actions")).toHaveCount(0);
    await studio.getByRole("button", { name: t(language, "common.close"), exact: true }).click();
    await expect(studio).toHaveCount(0);
    await expect(share).toBeFocused();
    await expect(reader.locator('[data-study-selected="true"]').first()).toHaveAttribute("data-ayah-key", key);
    const more = row.getByRole("button", { name: studyText(language, "shareOptions") });
    await more.click();
    const menu = page.getByRole("menu");
    await expect(menu).toHaveAttribute("data-dropdown-surface", "");
    expect(
      await menu.evaluate((node) => {
        const s = getComputedStyle(node),
          r = node.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {
          opaque: /^rgb\(/.test(s.backgroundColor),
          inside: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight,
          hit: !!hit && node.contains(hit),
        };
      }),
    ).toEqual({ opaque: true, inside: true, hit: true });
    await page.keyboard.press("Escape");
    await expect(more).toBeFocused();
    await expect(row).toBeVisible();
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="mushaf-ayah-selection"]').analyze()).violations,
    ).toEqual([]);
    if (info.project.name === "desktop-chromium")
      await page.screenshot({ path: info.outputPath("quran-only.png"), scale: "css" });
    await page.getByTestId("mushaf-study-trigger").click();
    const panel = page.getByTestId("mushaf-study");
    await expect(panel).toBeVisible();
    if (language === "ar") {
      await page.getByTestId("mushaf-study-resource").click();
      await page.getByRole("menuitemradio", { name: studyText(language, "openTranslation"), exact: true }).click();
    }
    const verse = panel.locator(`[data-translation-verse="${key}"]`);
    await expect(verse).toHaveAttribute("aria-current", "true");
    const studyMore = page
      .getByTestId("mushaf-study-header")
      .getByRole("button", { name: studyText(language, "options"), exact: true });
    await studyMore.click();
    await expect(page.getByRole("menuitemradio", { name: studyText(language, "medium"), exact: true })).toBeVisible();
    await expect(page.getByRole("menuitemradio", { name: studyText(language, "medium"), exact: true })).toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
    await expect(
      page.getByRole("menuitemcheckbox", { name: studyText(language, "linked"), exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("menuitem", { name: t(language, "reader.copyAyah"), exact: true })).toHaveCount(1);
    if (info.project.name === "desktop-chromium" && scenario.width === 1440)
      await page.screenshot({ path: info.outputPath("study-options.png"), scale: "css" });
    await page.keyboard.press("Escape");
    const ayahMore = page
      .getByTestId("mushaf-study-header")
      .getByRole("button", { name: studyText(language, "options"), exact: true });
    await ayahMore.click();
    await expect(page.getByRole("menuitem", { name: t(language, "reader.copyAyah"), exact: true })).toBeVisible();
    await expect(page.getByRole("menuitem", { name: studyText(language, "ayahDetails"), exact: true })).toBeVisible();
    await expect(
      page.getByRole("menuitem", {
        name: studyText(language, "shareAyah", {
          reference: key.replace(/\d/g, (n) => (language === "ar" ? "٠١٢٣٤٥٦٧٨٩"[Number(n)]! : n)),
        }),
        exact: true,
      }),
    ).toHaveCount(1);
    if (info.project.name === "desktop-chromium" && scenario.width === 1440)
      await page.screenshot({ path: info.outputPath("selected-ayah-menu.png"), scale: "css" });
    await page.keyboard.press("Escape");
    await expect(ayahMore).toBeFocused();
    await expect(page.getByTestId("mushaf-ayah-selection")).toHaveCount(0);
    const prose = panel.locator(".quran-meaning-text");
    await expect(prose.locator("[data-translation-verse]").first()).toHaveAttribute("lang", "en");
    await expect(prose.locator(".tafsir-page-reference").first()).toHaveAttribute("lang", language);
    const referenceGeometry = await prose.evaluate((node) => {
      const marker = node.querySelector<HTMLElement>(".tafsir-page-reference")!;
      const body = node.querySelector<HTMLElement>(".quran-meaning-verse-text")!;
      return {
        width: marker.getBoundingClientRect().width,
        height: marker.getBoundingClientRect().height,
        font: parseFloat(getComputedStyle(marker).fontSize),
        bodyFont: parseFloat(getComputedStyle(body).fontSize),
        inset: body.getBoundingClientRect().left - node.getBoundingClientRect().left,
      };
    });
    expect(referenceGeometry.width).toBeGreaterThanOrEqual(44);
    expect(referenceGeometry.height).toBeGreaterThanOrEqual(44);
    expect(referenceGeometry.font / referenceGeometry.bodyFont).toBe(1);
    if (!("enlarged" in scenario)) expect(referenceGeometry.inset).toBeLessThan(85);
    const textRhythm = await prose.evaluate((node) => {
      const style = getComputedStyle(node);
      const paragraphs = [...node.querySelectorAll<HTMLElement>("[data-translation-verse]")];
      const lineDistances: number[] = [];
      const starts: number[] = [];
      for (const paragraph of paragraphs) {
        const text = paragraph.querySelector<HTMLElement>(".quran-meaning-verse-text")!;
        starts.push(paragraph.getBoundingClientRect().left);
        const range = document.createRange();
        range.selectNodeContents(text);
        const tops = [...range.getClientRects()]
          .map((r) => r.top)
          .filter((top, i, all) => i === 0 || top !== all[i - 1]);
        // The first line includes the native 44px reference target; only
        // subsequent prose lines use the unmodified text line box.
        for (let i = 2; i < tops.length; i++) lineDistances.push(tops[i]! - tops[i - 1]!);
      }
      return {
        lineHeight: parseFloat(style.lineHeight),
        fontSize: parseFloat(style.fontSize),
        lineDistances,
        starts,
        letterSpacing: style.letterSpacing,
        wordSpacing: style.wordSpacing,
      };
    });
    expect(textRhythm.lineHeight / textRhythm.fontSize).toBeCloseTo(1.65, 2);
    expect(textRhythm.letterSpacing).toBe("normal");
    expect(textRhythm.wordSpacing).toBe("0px");
    expect(Math.max(...textRhythm.starts) - Math.min(...textRhythm.starts)).toBeLessThanOrEqual(1);
    for (const distance of textRhythm.lineDistances)
      expect(Math.abs(distance - textRhythm.lineHeight)).toBeLessThanOrEqual(1);
    if (scenario.width >= 1024) {
      const geometry = () =>
        panel.evaluate((node) => {
          const arabic = node.closest(".mushaf-paper")!.querySelector("[data-mushaf-page]")!.getBoundingClientRect();
          return Math.abs(node.getBoundingClientRect().width - arabic.width);
        });
      await expect.poll(geometry).toBeLessThanOrEqual(2);
      await expect(prose).toHaveCSS("font-family", /Segoe UI/);
      await expect(verse).toHaveCSS("margin-bottom", "8px");
    }
    await prose.evaluate((node) => {
      node.scrollTop = 60;
    });
    const scroll = await prose.evaluate((node) => node.scrollTop);
    await studyMore.click();
    await page
      .getByRole("menuitem", {
        name: studyText(language, "shareAyah", {
          reference: key.replace(/\d/g, (n) => (language === "ar" ? "٠١٢٣٤٥٦٧٨٩"[Number(n)]! : n)),
        }),
        exact: true,
      })
      .click();
    await expect(studio).toBeVisible();
    await studio.getByRole("button", { name: t(language, "common.close"), exact: true }).click();
    await expect(studyMore).toBeFocused();
    expect(await prose.evaluate((node) => node.scrollTop)).toBe(scroll);
    await expect(verse).toHaveAttribute("aria-current", "true");
    expect((await new AxeBuilder({ page }).include('[data-testid="mushaf-study"]').analyze()).violations).toEqual([]);
    if (info.project.name === "desktop-chromium") {
      await prose.evaluate((node) => {
        node.scrollTop = 0;
      });
      await page.screenshot({ path: info.outputPath("study.png"), scale: "css" });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
