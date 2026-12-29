import { chooseLearnOption } from "./helpers/learn-options";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const config of [
  { language: "ar", width: 390, height: 844, scale: "100%", theme: "midnight", material: "glass" },
  { language: "en", width: 390, height: 844, scale: "100%", theme: "light", material: "solid" },
  { language: "ar", width: 320, height: 900, scale: "200%", theme: "light", material: "solid" },
  { language: "en", width: 768, height: 1024, scale: "100%", theme: "dark", material: "solid" },
  { language: "en", width: 1440, height: 900, scale: "100%", theme: "light", material: "solid" },
]) {
  test(`@cross-browser compact worship ${config.language} ${config.width} ${config.scale} keeps reading and focus stable`, async ({
    page,
  }, info) => {
    const ar = config.language === "ar";
    await page.setViewportSize({ width: config.width, height: config.height });
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
    await page.addInitScript((config) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: config.language,
            themeMode: config.theme,
            appMaterial: config.material,
            reduceMotion: true,
          },
        }),
      );
    }, config);
    const scroll = () =>
      page
        .locator(".worship-lesson-shell, .curriculum-screen:not(.worship-lesson-shell)")
        .evaluate((el) => ({ pane: el.scrollTop, document: document.scrollingElement?.scrollTop ?? 0 }));
    for (const guide of ["wudu", "prayer"]) {
      await page.goto(`/#/learn/guides/${guide}/lesson-${guide === "wudu" ? "W-00" : "P-00"}`);
      const lesson = page.locator(".worship-curriculum[data-lesson]");
      await expect(lesson).toBeVisible();
      const lessonSurface = await lesson.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          radius: Number.parseFloat(style.borderTopLeftRadius),
          background: style.backgroundColor,
          border: style.borderTopWidth,
        };
      });
      expect(lessonSurface.radius).toBeGreaterThanOrEqual(16);
      expect(lessonSurface.border).toBe("1px");
      expect(lessonSurface.background).not.toBe("rgba(0, 0, 0, 0)");
      const chromeGeometry = await page.evaluate(() => {
        const nav = document.querySelector<HTMLElement>(".worship-navigation");
        const controls = document.querySelector<HTMLElement>(".worship-step-controls");
        const frame = document.querySelector<HTMLElement>(".worship-image-frame");
        const image = document.querySelector<HTMLImageElement>(".worship-image-frame img");
        return {
          navRadius: nav ? Number.parseFloat(getComputedStyle(nav).borderTopLeftRadius) : 0,
          controlsRadius: controls ? Number.parseFloat(getComputedStyle(controls).borderTopLeftRadius) : 0,
          mediaDelta:
            frame && image ? Math.abs(frame.getBoundingClientRect().height - image.getBoundingClientRect().height) : 0,
        };
      });
      expect(chromeGeometry.navRadius).toBeGreaterThanOrEqual(12);
      expect(chromeGeometry.controlsRadius).toBeGreaterThanOrEqual(12);
      expect(chromeGeometry.mediaDelta).toBeLessThanOrEqual(2);
      await page.evaluate((scale) => {
        document.documentElement.style.fontSize = scale;
      }, config.scale);
      if (config.scale === "200%") {
        expect(
          await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize)),
        ).toBeGreaterThanOrEqual(32);
      }
      await page.evaluate(() => document.fonts.ready);
      const pane = page.locator("[data-worship-scroll]");
      const shell = page.locator(".worship-lesson-shell");
      await expect(pane).toHaveCSS("overflow-y", "visible");
      await expect(shell).toHaveCSS("overflow-y", "auto");
      const nav = page.locator(".worship-navigation");
      await shell.evaluate((element) => (element.scrollTop = element.scrollHeight));
      await expect(nav).toBeInViewport({ ratio: 1 });
      await expect(page.locator(".worship-step-controls")).toBeInViewport({ ratio: 1 });
      await shell.evaluate((element) => (element.scrollTop = 0));
      if (config.width >= 1024) {
        const frameBounds = await page.locator(".worship-lesson-viewport").boundingBox();
        const navBounds = await nav.boundingBox();
        const controlsBounds = await page.locator(".worship-step-controls").boundingBox();
        expect(Math.abs(navBounds!.x - frameBounds!.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(controlsBounds!.x - frameBounds!.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(navBounds!.width - controlsBounds!.width)).toBeLessThanOrEqual(1);
      }
      const heading = page.locator("#curriculum-step-heading");
      const title = nav.locator(".worship-navigation-title-text");
      await expect(page.locator(".curriculum-step-progress")).toHaveText(
        ar ? /الخطوة (?:[١-٩٠-٩]+|\d+) من (?:[١-٩٠-٩]+|\d+)/u : /Step \d+ of \d+/u,
      );
      const titleBounds = await title.evaluate((el) => ({
        width: el.closest("h1")!.getBoundingClientRect().width,
        overflow: el.scrollWidth > el.clientWidth + 1,
      }));
      expect(titleBounds.width).toBeGreaterThan(140);
      expect(titleBounds.overflow).toBe(false);
      await expect(nav.getByRole("heading", { level: 1 })).toHaveText(
        guide === "wudu"
          ? ar
            ? "الوضوء خطوة خطوة"
            : "Wudu, step by step"
          : ar
            ? "صلاة ركعتين خطوة خطوة"
            : "A complete two-rakah prayer",
      );
      if (config.width <= 768) {
        await expect(page.locator(".curriculum-step-header")).toBeHidden();
        await expect(page.locator(".curriculum-inline-step")).toBeVisible();
        await expect(page.locator(".curriculum-step-progress")).toBeHidden();
        const gap = (await heading.boundingBox())!.y - (await nav.boundingBox())!.y - (await nav.boundingBox())!.height;
        expect(gap).toBeGreaterThanOrEqual(0);
        expect(gap).toBeLessThan((20 * parseFloat(config.scale)) / 100);
        const reading = page.locator(".curriculum-reading-flow");
        const media = page.locator(".curriculum-stage-visual");
        expect(
          await reading.evaluate((el) =>
            Boolean(el.compareDocumentPosition(el.nextElementSibling!) & Node.DOCUMENT_POSITION_FOLLOWING),
          ),
        ).toBe(true);
        const columns = await page
          .locator(".curriculum-step-body")
          .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
        if (columns === 1)
          expect((await reading.boundingBox())!.y + (await reading.boundingBox())!.height).toBeLessThanOrEqual(
            (await media.boundingBox())!.y,
          );
        else expect((await reading.boundingBox())!.y).toBeCloseTo((await media.boundingBox())!.y, 0);
      }
      await expect(page.locator(".worship-stepper-bar")).toHaveCount(0);
      const words = page.locator(".worship-supplication-section");
      await expect(words).toBeVisible();
      await expect(words.locator("summary, details")).toHaveCount(0);
      expect(await pane.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);

      if (guide === "wudu") {
        const choices = page.getByRole("group", { name: ar ? "صور هذه الخطوة" : "Views for this instruction" });
        const choice = choices.getByRole("combobox");
        await choice.scrollIntoViewIfNeeded();
        const before = await scroll();
        const frameBefore = await page.locator(".worship-image-frame").boundingBox();
        await choice.focus();
        await chooseLearnOption(choice, { index: 1 });
        await expect(choice).toHaveAttribute("data-selected-value", "hands-detail");
        await expect(choice).toBeFocused();
        expect(Math.abs((await scroll()).pane - before.pane)).toBeLessThanOrEqual(1);
        expect((await scroll()).document).toBe(before.document);
        expect((await page.locator(".worship-image-frame").boundingBox())!.height).toBeCloseTo(frameBefore!.height, 0);
        await expect(page.locator(".worship-media-arrow, .worship-media-count")).toHaveCount(0);
        const expand = page.getByRole("button", { name: ar ? "تكبير الصورة" : "Enlarge image", exact: true });
        await expand.scrollIntoViewIfNeeded();
        const beforeDialog = await scroll();
        await expand.click();
        await expect(page.getByTestId("worship-image-lightbox")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(expand).toBeFocused();
        expect(Math.abs((await scroll()).pane - beforeDialog.pane)).toBeLessThanOrEqual(1);
      }

      await shell.evaluate((el) => {
        el.scrollTop = 0;
      });
      if (info.project.name === "desktop-chromium")
        await page.screenshot({
          path: info.outputPath(`${guide}-${config.language}-${config.width}-${config.scale}.png`),
        });
      const next = page.getByRole("button", { name: ar ? "الخطوة التالية" : "Next step", exact: true });
      const previous = page.getByRole("button", { name: ar ? "السابق" : "Previous", exact: true });
      await next.click();
      await expect(heading).toBeFocused();
      expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(
        (await nav.boundingBox())!.y + (await nav.boundingBox())!.height,
      );
      const position = await scroll();
      expect(position.document).toBe(0);
      if (guide === "prayer") {
        await expect(words.locator("[data-recitation]")).toHaveCount(5);
        await expect(words.locator("details,summary")).toHaveCount(0);
        for (const arabic of await words.locator(".worship-supplication-arabic").all()) {
          await expect(arabic).toBeVisible();
          expect(await arabic.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeLessThanOrEqual(
            config.scale === "200%" ? 70 : 35,
          );
        }
      }
      await previous.click();
      await expect(heading).toBeFocused();
      await next.click();
      expect(Math.abs((await scroll()).pane - position.pane)).toBeLessThanOrEqual(1);
      const sources = page.getByRole("button", { name: ar ? "المصادر وتفصيل التعليم" : "Sources and teaching detail" });
      await sources.scrollIntoViewIfNeeded();
      const beforeSource = await scroll();
      await sources.click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      const destinations = await dialog
        .getByRole("link")
        .evaluateAll((nodes) => nodes.map((el) => `${el.getAttribute("href")}|${el.textContent}`));
      expect(new Set(destinations).size).toBe(destinations.length);
      await page.keyboard.press("Escape");
      await expect(sources).toBeFocused();
      expect(Math.abs((await scroll()).pane - beforeSource.pane)).toBeLessThanOrEqual(1);
      const about = page.locator("#curriculum-about > summary");
      await about.scrollIntoViewIfNeeded();
      await about.focus();
      const beforeAbout = await scroll();
      await page.keyboard.press("Enter");
      await expect(page.locator(".curriculum-objective")).toBeVisible();
      expect(Math.abs((await scroll()).pane - beforeAbout.pane)).toBeLessThanOrEqual(1);
      await page.keyboard.press("Enter");
      await expect(about).toBeFocused();
      const axe = await new AxeBuilder({ page })
        .include(".curriculum-screen")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(axe.violations).toEqual([]);
      await nav.getByRole("button", { name: ar ? "كل الدروس" : "All lessons", exact: true }).click();
      await expect(page.locator(".curriculum-contents")).toBeVisible();
      expect((await scroll()).pane).toBe(0);
      await page.getByRole("button", { name: ar ? "واصل التعلّم" : "Continue learning", exact: true }).click();
      await expect(heading).toHaveAccessibleName(/(?:Step 2|الخطوة 2)/);
      expect((await scroll()).pane).toBe(0);
    }
  });
}
