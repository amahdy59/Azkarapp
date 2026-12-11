import { expect, test } from "@playwright/test";
import { tafsirText as tt } from "../src/app/i18n/tafsir";
import { studyText } from "../src/app/i18n/mushafStudy";
import { openAyahDetails } from "./helpers/mushaf-ayah";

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
    test(`nested tafsir confirmation geometry ${language} ${mode.id}`, async ({ page }, info) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.addInitScript(
        ({ language, mode }) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: { language, reduceMotion: true, ...mode },
              profile: { isGuest: true },
              mushafLayout: "single",
            }),
          );
        },
        { language, mode },
      );
      await page.goto("/#/quran/42");
      const marker = page.locator("button[data-ayah-key]").first();
      const { sheet } = await openAyahDetails(page, language);
      const section = sheet.getByTestId("ayah-tafsir");
      await expect(section.getByTestId("tafsir-text")).not.toBeEmpty();
      await section.getByTestId("tafsir-offline").locator("summary").click();
      await section.getByRole("button", { name: tt(language, "save"), exact: true }).click();
      await expect(section.getByTestId("tafsir-readiness")).toHaveText(tt(language, "saved"));
      await page.keyboard.press("Escape");
      for (const view of [
        { id: "desktop", width: 1440, height: 900, font: "" },
        { id: "tablet", width: 768, height: 1024, font: "" },
        { id: "phone", width: 390, height: 844, font: "" },
        { id: "320-text200", width: 320, height: 844, font: "200%" },
      ]) {
        await page.setViewportSize(view);
        await page.locator("html").evaluate((el, font) => (el.style.fontSize = font), view.font);
        await marker.focus();
        if ((await marker.getAttribute("data-study-selected")) !== "true") await marker.press("Enter");
        const ayahActions = page
          .getByTestId("mushaf-ayah-selection")
          .getByRole("button", { name: studyText(language, "shareOptions"), exact: true });
        await expect(ayahActions).toBeVisible();
        await ayahActions.focus();
        await ayahActions.press("Enter");
        await page.getByRole("menuitem", { name: studyText(language, "ayahDetails"), exact: true }).press("Enter");
        await expect(section.getByTestId("tafsir-text")).not.toBeEmpty();
        if (!view.font) {
          for (const label of await sheet.getByTestId("ayah-sheet-actions").locator("[data-action-label]").all()) {
            if (!(await label.isVisible())) continue;
            expect(
              await label.evaluate(
                (el) => el.getBoundingClientRect().height <= parseFloat(getComputedStyle(el).lineHeight) + 1,
              ),
            ).toBe(true);
          }
        }
        if (!view.font) {
          const row = await Promise.all(
            (await sheet.getByTestId("ayah-sheet-actions").getByRole("button").all()).map((button) =>
              button.boundingBox(),
            ),
          );
          expect(Math.max(...row.map((box) => box!.y)) - Math.min(...row.map((box) => box!.y))).toBeLessThan(1);
          if (mode.id === "light-solid")
            await sheet
              .getByTestId("ayah-sheet-actions")
              .screenshot({ path: info.outputPath(`ayah-actions-${language}-${view.id}.png`) });
        }
        const offline = section.getByTestId("tafsir-offline");
        if (!(await offline.evaluate((el) => (el as HTMLDetailsElement).open)))
          await offline.locator("summary").click();
        const remove = section.getByRole("button", { name: tt(language, "remove"), exact: true });
        await expect(remove).toBeEnabled();
        await remove.focus();
        await remove.press("Enter");
        const confirm = page.getByRole("alertdialog");
        await expect(confirm).toBeVisible();
        const bounds = (await confirm.boundingBox())!;
        expect(bounds.x).toBeGreaterThanOrEqual(-1);
        expect(bounds.y).toBeGreaterThanOrEqual(-1);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(view.width + 1);
        expect(bounds.y + bounds.height).toBeLessThanOrEqual(view.height + 1);
        expect(await confirm.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
        const alpha = await confirm.evaluate((el) => {
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 1;
          const context = canvas.getContext("2d")!;
          context.fillStyle = "rgba(0,0,0,0)";
          context.fillStyle = getComputedStyle(el).backgroundColor;
          context.fillRect(0, 0, 1, 1);
          return context.getImageData(0, 0, 1, 1).data[3];
        });
        expect(alpha).toBe(255);
        const titleBox = (await confirm.getByRole("heading").boundingBox())!;
        expect(titleBox.y).toBeGreaterThanOrEqual(bounds.y - 1);
        for (const label of [tt(language, "keep"), tt(language, "confirm")]) {
          const action = confirm.getByRole("button", { name: label, exact: true });
          await action.focus();
          await expect(action).toBeInViewport();
          expect(
            await action.evaluate((el) => {
              const r = el.getBoundingClientRect();
              const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
              const span = el.querySelector("span");
              const singleWordSingleLine =
                !span ||
                /\s/.test(span.textContent?.trim() ?? "") ||
                span.getBoundingClientRect().height <= parseFloat(getComputedStyle(span).lineHeight) + 2;
              return {
                hit: !!hit && (hit === el || el.contains(hit)),
                width: r.width,
                height: r.height,
                singleWordSingleLine,
              };
            }),
          ).toMatchObject({ hit: true, singleWordSingleLine: true });
          const box = (await action.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        if (view.id === "320-text200" || (view.id === "desktop" && mode.id.includes("glass")))
          await page.screenshot({ path: info.outputPath(`${language}-${mode.id}-${view.id}.png`) });
        await page.keyboard.press("Escape");
        await expect(confirm).not.toBeVisible();
        await expect(sheet).toBeVisible();
        await expect(remove).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(sheet).not.toBeVisible();
      }
    });
  }
