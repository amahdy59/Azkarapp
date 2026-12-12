import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { tajweedText as tt } from "../src/app/i18n/tajweed";
import { TAJWEED_CACHE } from "../src/app/content/tajweedStudy";

test.use({ isMobile: false, hasTouch: false, deviceScaleFactor: 1 });
async function seed(page: Page, language: "ar" | "en", mode: Record<string, unknown> = {}) {
  await page.addInitScript(
    ({ language, mode }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      if (!localStorage.getItem("azkarapp.state.v1"))
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "light", appMaterial: "solid", reduceMotion: true, ...mode },
            profile: { isGuest: true },
            mushafLayout: "single",
          }),
        );
    },
    { language, mode },
  );
}
async function open(page: Page, language: "ar" | "en") {
  await page.goto("/#/quran/42");
  const opener = page.locator('button[data-ayah-key="2:255"]').first();
  await expect(opener).toBeVisible();
  await opener.click({ button: "right" });
  const section = page.getByTestId("ayah-tajweed");
  await expect(section).not.toHaveAttribute("open");
  await section.getByText(tt(language, "title"), { exact: true }).click();
  await expect(section.getByTestId("tajweed-word-select")).toBeVisible();
  await expect(section.getByTestId("tajweed-rule")).not.toHaveCount(0);
  return { section, opener };
}
for (const language of ["ar", "en"] as const) {
  test(`exact word study is optional and preserves canonical selection/sharing/reader ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await seed(page, language);
    let requests = 0;
    page.on("request", (request) => {
      if (request.url().includes("/__tajweed-assets__/")) requests++;
    });
    await page.goto("/#/quran/42");
    const paper = page.locator(".mushaf-paper").first();
    const before = await paper.boundingBox();
    await page.locator('button[data-ayah-key="2:255"]').first().click({ button: "right" });
    const section = page.getByTestId("ayah-tajweed");
    await expect(section).toBeVisible();
    expect(requests).toBe(0);
    await section.locator("summary").first().click();
    const select = section.getByTestId("tajweed-word-select");
    await expect(select).toBeVisible();
    await expect(section.getByTestId("tajweed-rule")).not.toHaveCount(0);
    await select.selectOption("20");
    const word = await select.locator('option[value="20"]').textContent();
    const displayed = await section.getByTestId("tajweed-focus-word").first().textContent();
    expect(word).toContain(displayed!);
    await expect(section.getByTestId("tajweed-focus-word").first().locator("mark")).not.toHaveCount(0);
    await expect(section).toContainText(tt(language, "coverage"));
    await expect(section.getByRole("link", { name: /تحفة|Tuhfat/ })).toBeVisible();
    await select.selectOption("2");
    await expect(section.getByTestId("tajweed-no-coverage")).toBeVisible();
    await expect(section.getByTestId("tajweed-rule")).toHaveCount(0);
    await select.selectOption("20");
    await select.focus();
    await page.screenshot({ path: info.outputPath(`tajweed-${language}-desktop.png`) });
    expect(
      (await new AxeBuilder({ page }).include('[data-testid="ayah-interaction-sheet"]').analyze()).violations,
    ).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("ayah-interaction-sheet")).not.toBeVisible();
    const after = await paper.boundingBox();
    expect(Math.abs(before!.height - after!.height)).toBeLessThan(1);
    expect(requests).toBe(2);
  });

  test(`explicit study saving survives fresh resource-offline reload and scoped removal ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await seed(page, language);
    let { section } = await open(page, language);
    await section.getByRole("button", { name: tt(language, "save"), exact: true }).click();
    await expect(section.getByRole("status")).toHaveText(tt(language, "saved"));
    await page.route("**/__tajweed-assets__/**", (route) => route.abort());
    await page.reload();
    ({ section } = await open(page, language));
    await expect(section.getByRole("status")).toHaveText(tt(language, "saved"));
    await expect(section.getByTestId("tajweed-rule")).not.toHaveCount(0);
    await section.getByTestId("tajweed-word-select").focus();
    await page.screenshot({ path: info.outputPath(`tajweed-${language}-saved.png`) });
    const remove = section.getByRole("button", { name: tt(language, "remove"), exact: true });
    await remove.focus();
    await remove.press("Enter");
    const confirm = page.getByRole("alertdialog");
    await confirm.getByRole("button", { name: tt(language, "confirm"), exact: true }).click();
    await expect(confirm).not.toBeVisible();
    await expect(remove).toBeFocused();
    await expect.poll(() => page.evaluate((name) => caches.has(name), TAJWEED_CACHE)).toBe(false);
    await expect(page.getByTestId("ayah-sheet-text")).not.toBeEmpty();
    await expect(page.getByTestId("tafsir-text")).not.toBeEmpty();
  });
}

const modes = [
  { id: "light-solid", themeMode: "light", appMaterial: "solid" },
  { id: "dark-solid", themeMode: "dark", appMaterial: "solid" },
  { id: "midnight-solid", themeMode: "midnight", appMaterial: "solid" },
  { id: "light-glass", themeMode: "light", appMaterial: "glass" },
  { id: "dark-glass", themeMode: "dark", appMaterial: "glass" },
  { id: "midnight-glass", themeMode: "midnight", appMaterial: "glass" },
  { id: "high-contrast", themeMode: "light", appMaterial: "glass", highContrast: true },
  { id: "reduced-transparency", themeMode: "dark", appMaterial: "glass", reduceTransparency: true },
];
for (const language of ["ar", "en"] as const)
  for (const mode of modes) {
    for (const group of ["wide", "compact"] as const) {
      test(`word study and nested removal geometry ${language} ${mode.id} ${group}`, async ({ page }, info) => {
        await seed(page, language, mode);
        await page.setViewportSize({ width: 1440, height: 900 });
        const { section } = await open(page, language);
        for (const view of [
          { id: "desktop", width: 1440, height: 900, font: "" },
          { id: "tablet", width: 820, height: 1180, font: "" },
          { id: "phone", width: 390, height: 844, font: "" },
          { id: "320-text200", width: 320, height: 844, font: "200%" },
        ]) {
          if (view.width >= 600 !== (group === "wide")) continue;
          await page.setViewportSize(view);
          await page.locator("html").evaluate((el, font) => {
            el.style.fontSize = font;
          }, view.font);
          if (!(await section.evaluate((el) => (el as HTMLDetailsElement).open)))
            await section.locator("summary").first().click();
          const select = section.getByTestId("tajweed-word-select");
          await select.selectOption("20");
          await select.scrollIntoViewIfNeeded();
          await select.focus();
          await expect(select).toBeInViewport();
          const sheet = page.getByTestId("ayah-interaction-sheet");
          expect(await sheet.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
          const remove = section.getByRole("button", { name: tt(language, "remove"), exact: true });
          await remove.focus();
          await remove.press("Enter");
          const confirm = page.getByRole("alertdialog");
          await expect(confirm).toBeVisible();
          const box = (await confirm.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(-1);
          expect(box.y).toBeGreaterThanOrEqual(-1);
          expect(box.x + box.width).toBeLessThanOrEqual(view.width + 1);
          expect(box.y + box.height).toBeLessThanOrEqual(view.height + 1);
          expect(await confirm.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
          const titleBox = (await confirm.getByRole("heading").boundingBox())!;
          expect(titleBox.y).toBeGreaterThanOrEqual(box.y - 1);
          expect(
            await confirm.evaluate((el) => {
              const canvas = document.createElement("canvas");
              canvas.width = canvas.height = 1;
              const c = canvas.getContext("2d")!;
              c.fillStyle = getComputedStyle(el).backgroundColor;
              c.fillRect(0, 0, 1, 1);
              return c.getImageData(0, 0, 1, 1).data[3];
            }),
          ).toBe(255);
          for (const label of [tt(language, "keep"), tt(language, "confirm")]) {
            const button = confirm.getByRole("button", { name: label, exact: true });
            await button.focus();
            await expect(button).toBeInViewport();
            const hit = await button.evaluate((el) => {
              const r = el.getBoundingClientRect();
              const node = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
              const span = el.querySelector("span");
              const singleWordSingleLine =
                !span ||
                /\s/.test(span.textContent?.trim() ?? "") ||
                span.getBoundingClientRect().height <= parseFloat(getComputedStyle(span).lineHeight) + 2;
              return {
                hit: !!node && (el === node || el.contains(node)),
                w: r.width,
                h: r.height,
                singleWordSingleLine,
              };
            });
            expect(hit.hit).toBe(true);
            expect(hit.singleWordSingleLine).toBe(true);
            expect(hit.w).toBeGreaterThanOrEqual(44);
            expect(hit.h).toBeGreaterThanOrEqual(44);
          }
          if (view.font) await page.screenshot({ path: info.outputPath(`tajweed-confirm-${language}-${mode.id}.png`) });
          await confirm.getByRole("button", { name: tt(language, "keep"), exact: true }).click();
          await expect(remove).toBeFocused();
          if (mode.id === "light-solid") {
            await select.scrollIntoViewIfNeeded();
            await select.focus();
            await page.screenshot({ path: info.outputPath(`tajweed-${language}-${view.id}.png`) });
          }
        }
      });
    }
  }
