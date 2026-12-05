import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const language of ["ar", "en"] as const) {
  for (const width of [390, 1440]) {
    for (const flow of ["screens", "utilities", "reading"] as const) {
      test(`Home glass material ${flow} ${language} ${width} @cross-browser`, async ({ page }, testInfo) => {
        await page.setViewportSize({ width, height: 1000 });
        await page.clock.setFixedTime(new Date("2026-10-17T08:00:00+03:00"));
        await page.addInitScript((language) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: {
                language,
                themeMode: "midnight",
                appMaterial: "glass",
                homeMaterial: "glass",
                reduceMotion: true,
              },
              profile: { isGuest: true },
            }),
          );
        }, language);
        await page.goto("/#/home");
        // Phone tiles inherit the shared rail; wide tiles own their material.
        const home = page.getByTestId(width < 768 ? "home-all-prayers-row" : "prayer-card-asr");
        await expect(home).toHaveClass(/hero-glass.*home-glass-surface/);
        await expect(page.getByTestId("prayer-tracker-cards")).not.toHaveClass(/hero-glass/);
        if (width < 768) {
          await expect(home.locator(":scope > article")).toHaveCount(5);
          for (const tile of await home.locator(":scope > article").all()) {
            await expect(tile).toHaveCSS("backdrop-filter", "none");
            await expect(tile).toHaveCSS("background-image", "none");
          }
        }
        const filter = await home.evaluate((n) => getComputedStyle(n).backdropFilter);
        const tint = await home.evaluate((n) => getComputedStyle(n).backgroundColor);
        const scene = await page.getByTestId("time-of-day-scene-window").last().locator("img").getAttribute("src");
        await expect
          .poll(() =>
            page
              .getByTestId("time-of-day-scene-window")
              .last()
              .locator("img")
              .evaluate((n) => (n as HTMLImageElement).complete && (n as HTMLImageElement).naturalWidth > 0),
          )
          .toBe(true);
        await page.screenshot({ path: testInfo.outputPath("home-reference.png"), scale: "css" });
        await page.goto("/#/azkar");
        const card = page.getByTestId("category-card-morning");
        await expect(card).toHaveCSS("background-color", tint);
        await expect(card).toHaveCSS("backdrop-filter", filter);
        const osOpaque = await page.evaluate(() => matchMedia("(prefers-reduced-transparency: reduce)").matches);
        await expect(card).toHaveCSS("background-image", osOpaque ? /paper-grain/ : /linear-gradient/);
        await expect(page.getByTestId("app-scene").locator("img")).toHaveAttribute("src", scene!);
        if (width === 1440)
          await expect(page.locator(".app-sidebar")).toHaveCSS("backdrop-filter", "blur(32px) saturate(1.35)");
        if (flow === "utilities") {
          const filters = page.getByTestId("library-filter-disclosure");
          if (await filters.locator(".responsive-filter-trigger").isVisible())
            await filters.locator(".responsive-filter-trigger").click();
          await page.getByRole("textbox").fill(language === "ar" ? "اغفر" : "forgive");
          const sheet = page.getByTestId("library-filter-disclosure-sheet");
          if (await sheet.isVisible()) await sheet.getByTestId("modal-close-button").click();
          const result = page.getByTestId("matching-zikr-card").first();
          await expect(result).toHaveCSS("backdrop-filter", filter);
          await expect(result).toHaveCSS("background-color", tint);
          await page.screenshot({ path: testInfo.outputPath("search-card.png"), scale: "css" });
        }
        if (flow !== "reading") {
          const routes =
            flow === "screens"
              ? ["azkar", "progress", "settings/appearance", "quran-wird"]
              : ["qibla", "counter", "more", "benefits"];
          for (const route of routes) {
            await page.goto("/#/" + route);
            await expect(page.getByTestId("app-scene").locator("img")).toHaveAttribute("src", scene!);
            await expect
              .poll(() =>
                page
                  .getByTestId("app-scene")
                  .locator("img")
                  .evaluate((n) => (n as HTMLImageElement).complete && (n as HTMLImageElement).naturalWidth > 0),
              )
              .toBe(true);
            expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
            expect((await new AxeBuilder({ page }).include(".app-main").analyze()).violations).toEqual([]);
            await page.screenshot({ path: testInfo.outputPath(route.replaceAll("/", "-") + ".png"), scale: "css" });
          }
        } else {
          await page.goto("/#/azkar");
          await card.click();
          await expect(page.getByTestId("app-scene").locator("img")).toHaveCount(1);
          await expect(page.locator("[data-material-ui]")).toBeVisible();
          const readingSurface = page.getByTestId(width < 768 ? "reader-screen" : "reader-card").first();
          await expect(readingSurface).toHaveCSS("background-color", "rgba(15, 23, 42, 0.36)");
          await expect(readingSurface).toHaveCSS("backdrop-filter", filter);
          if (width < 768)
            await expect(page.getByTestId("reader-card")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
          await page.screenshot({ path: testInfo.outputPath("reader.png"), scale: "css" });
          await page.getByRole("button", { name: language === "ar" ? "الفائدة" : "Benefit", exact: true }).click();
          // Functional overlay text uses the shared fully opaque surface even
          // when the underlying reading canvas uses Glass.
          await expect(page.getByRole("dialog")).toHaveCSS("background-color", "rgb(15, 23, 42)");
          await expect(page.getByRole("dialog")).toHaveCSS("backdrop-filter", "blur(28px) saturate(1.35)");
          expect((await new AxeBuilder({ page }).include('[role="dialog"]').analyze()).violations).toEqual([]);
          await page.screenshot({ path: testInfo.outputPath("benefit-dialog.png"), scale: "css" });
          await page.keyboard.press("Escape");
          await page.goto("/#/quran-wird");
          await page
            .getByRole("button", { name: language === "ar" ? "متابعة القراءة" : "Continue reading", exact: true })
            .click();
          const mushaf = page.locator("[data-mushaf-chrome-mode]");
          await expect(mushaf).toBeVisible();
          const paperColor = await mushaf.evaluate((node) => {
            const probe = document.createElement("span");
            probe.style.backgroundColor = "var(--mushaf-paper)";
            node.append(probe);
            const color = getComputedStyle(probe).backgroundColor;
            probe.remove();
            return color;
          });
          await expect(mushaf).toHaveCSS("background-color", paperColor);
          await expect(mushaf).toHaveCSS("backdrop-filter", "none");
          expect((await new AxeBuilder({ page }).include(".app-main").analyze()).violations).toEqual([]);
          await page.screenshot({ path: testInfo.outputPath("mushaf.png"), scale: "css" });
        }
      });
    }
  }
}
