import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { learningT } from "../src/app/i18n/learning";

for (const language of ["ar", "en"] as const) {
  for (const width of [320, 390, 1440]) {
    test(`book options disclose file tools without changing reading ${language} ${width} @cross-browser`, async ({
      page,
    }) => {
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({ settings: { language, themeMode: "light", reduceMotion: true } }),
        );
      }, language);
      await page.setViewportSize({ width, height: width === 320 ? 700 : 900 });
      await page.goto("/#/learn/al-mukhtar/p-4");
      await expect(page.getByTestId("learning-content")).toBeVisible();
      // The current-page marker follows scroll position in the continuous book.
      // Compare the complete book so text enlargement cannot change the locator's identity.
      const reading = page.locator(".learn-continuous-book");
      const before = await reading.innerText();
      let pdfRequests = 0;
      page.on("request", (request) => {
        if (new URL(request.url()).pathname.endsWith(".pdf")) pdfRequests++;
      });
      if (width === 320) await page.locator("html").evaluate((node) => (node.style.fontSize = "200%"));
      const trigger = page.getByRole("button", { name: learningT(language, "options"), exact: true });
      await trigger.click();
      const dialog = page.getByRole("dialog");
      const files = dialog.getByTestId("learning-file-tools");
      await expect(files).not.toHaveAttribute("open");
      await expect(files.getByRole("button", { name: learningT(language, "pdf"), exact: true })).toBeHidden();
      await files.locator("summary").focus();
      await page.keyboard.press("Enter");
      await expect(files).toHaveAttribute("open", "");
      const download = files.getByRole("button", { name: learningT(language, "pdf"), exact: true });
      await download.scrollIntoViewIfNeeded();
      await expect(download).toBeInViewport();
      expect(await dialog.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
      expect(pdfRequests).toBe(0);
      expect(
        (
          await new AxeBuilder({ page })
            .include('[role="dialog"]')
            .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      expect(await reading.innerText()).toBe(before);
    });
  }
}
