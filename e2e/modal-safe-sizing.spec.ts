import { expect, test, type Locator, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { getAzkarForMode } from "../src/app/content/azkar";
import { t } from "../src/app/i18n";
import { sharingStep } from "./helpers/sharing";

const insets = { top: 32, right: 12, bottom: 24, left: 8 };
const scenarios = [
  { width: 390, height: 872, language: "ar", themeMode: "midnight", appMaterial: "glass", scale: 1 },
  { width: 390, height: 844, language: "en", themeMode: "light", appMaterial: "solid", scale: 1 },
  { width: 320, height: 740, language: "ar", themeMode: "light", appMaterial: "solid", scale: 2 },
  { width: 834, height: 1112, language: "en", themeMode: "dark", appMaterial: "glass", scale: 1 },
  { width: 1440, height: 900, language: "ar", themeMode: "midnight", appMaterial: "solid", scale: 1 },
  { width: 740, height: 390, language: "en", themeMode: "light", appMaterial: "solid", scale: 1 },
] as const;

async function supplyInsets(page: Page, values = insets) {
  await page.evaluate((values) => {
    for (const [edge, value] of Object.entries(values))
      document.documentElement.style.setProperty(`--safe-area-inset-${edge}`, `${value}px`);
  }, values);
}

async function expectBounds(page: Page, dialog: Locator, values = insets) {
  await expect
    .poll(async () => {
      const box = (await dialog.boundingBox())!;
      const viewport = page.viewportSize()!;
      return (
        box.x >= values.left + 15 &&
        box.y >= values.top + 15 &&
        box.x + box.width <= viewport.width - values.right - 15 &&
        box.y + box.height <= viewport.height - values.bottom - 15
      );
    })
    .toBe(true);
  const overflow = await dialog.evaluate((node) => ({
    amount: node.scrollWidth - node.clientWidth,
    children: [...node.querySelectorAll<HTMLElement>("*")]
      .filter((child) => child.scrollWidth > child.clientWidth + 2)
      .map((child) => ({ name: child.className, width: child.clientWidth, scroll: child.scrollWidth })),
  }));
  expect(overflow.amount, JSON.stringify(overflow)).toBeLessThanOrEqual(1);
}

async function expectTarget(control: Locator) {
  await control.scrollIntoViewIfNeeded();
  await expect(control).toBeInViewport();
  const box = (await control.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(
    await control.evaluate((node) => {
      const box = node.getBoundingClientRect();
      return node.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    }),
  ).toBe(true);
}

for (const scenario of scenarios) {
  const label = `${scenario.language}-${scenario.width}-${scenario.scale}`;
  test.describe(label, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize(scenario);
      await page.addInitScript((scenario) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: {
              language: scenario.language,
              themeMode: scenario.themeMode,
              appMaterial: scenario.appMaterial,
              highContrast: scenario.width === 320,
              reduceMotion: true,
              routineModes: { before_sleep: "complete" },
            },
            profile: { isGuest: true },
          }),
        );
      }, scenario);
    });

    test("sharing respects system bars, dropdown bounds and focus @cross-browser", async ({ page }, info) => {
      await page.goto("/#/azkar/before-sleep");
      const opener = page.getByTestId("share-collection-button");
      await opener.click();
      const dialog = page.getByTestId("collection-share-modal");
      await expect(dialog.getByTestId("sharing-preview").getByRole("img")).toBeVisible();
      await supplyInsets(page);
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
      }, scenario.scale);
      await expectBounds(page, dialog);
      const close = dialog.getByTestId("modal-close-button");
      await expectTarget(close);
      await page.evaluate(() => document.fonts.ready);
      const custom = dialog.getByRole("radio", { name: /^(Custom design|تصميم مخصص)$/u });
      await custom.check();
      await expect(custom).toBeChecked();
      await expect(dialog.locator(".sharing-collection")).not.toHaveAttribute("data-curated", "true");
      await sharingStep(dialog, "content");
      const select = dialog.getByRole("combobox").first();
      await select.click();
      const popup = page.getByRole("listbox");
      await expect(popup).toBeVisible();
      const bounds = (await popup.boundingBox())!;
      expect(bounds.y).toBeGreaterThanOrEqual(insets.top);
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(scenario.height - insets.bottom + 1);
      await page.keyboard.press("Escape");
      await expect(popup).toBeHidden();
      await expect(dialog).toBeVisible();
      await expect(select).toBeFocused();
      await expectTarget(close);
      await close.focus();
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
      expect(
        (await new AxeBuilder({ page }).include('[data-testid="collection-share-modal"]').analyze()).violations,
      ).toEqual([]);
      await page.screenshot({ path: info.outputPath(`sharing-${label}-simulated-insets.png`), scale: "css" });
      const larger = { ...insets, top: 64, bottom: 48 };
      await supplyInsets(page, larger);
      await expectBounds(page, dialog, larger);
      const zero = { top: 0, right: 0, bottom: 0, left: 0 };
      await supplyInsets(page, zero);
      await expectBounds(page, dialog, zero);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
    });

    test("inline excerpt preserves every word and safe-area scroll recovery @cross-browser", async ({ page }, info) => {
      const position = getAzkarForMode("before_sleep", "complete").findIndex(({ id }) => id === "s-hm-99-ikhlas") + 1;
      expect(position).toBeGreaterThan(0);
      await page.goto(`/#/azkar/before-sleep/${position}`);
      const passage = page.getByTestId("canonical-surah-passage");
      const words = passage.locator("[data-quran-word]");
      await expect(words.first()).toBeVisible();
      await expect(passage.locator("[data-quran-passage]")).toContainText("قُلْ");
      expect(await words.count()).toBeGreaterThanOrEqual(15);
      const original = await words.allTextContents();
      // The approved inline-zikr contract omits a separate enlargement dialog.
      // Interface resizing retains the scripture and native scroll recovery.
      await expect(
        passage.getByRole("button", { name: t(scenario.language, "quranZoom.open"), exact: true }),
      ).toHaveCount(0);
      await supplyInsets(page);
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
      }, scenario.scale);
      await page.evaluate(() => document.fonts.ready);
      expect(await words.allTextContents()).toEqual(original);
      expect(await passage.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
      for (const word of await words.all()) {
        await word.scrollIntoViewIfNeeded();
        await expect(word).toBeInViewport();
        const box = (await word.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(insets.left);
        expect(box.x + box.width).toBeLessThanOrEqual(scenario.width - insets.right);
      }
      const action = page.getByTestId("reader-screen").locator("button:visible").first();
      await expectTarget(action);
      await action.focus();
      await expect(action).toBeFocused();
      expect(
        (await new AxeBuilder({ page }).include('[data-testid="canonical-surah-passage"]').analyze()).violations,
      ).toEqual([]);
      await page.screenshot({ path: info.outputPath(`excerpt-${label}-simulated-insets.png`), scale: "css" });
      await expect(page).toHaveURL(new RegExp(`before-sleep/${position}$`));
    });
  });
}
