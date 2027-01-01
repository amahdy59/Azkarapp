import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { formatNumerals } from "../src/app/formatting";

for (const scenario of [
  { language: "ar", width: 1440, height: 900, owner: "wird", theme: "midnight", material: "solid", scale: 1 },
  { language: "en", width: 1280, height: 720, owner: "surah", theme: "light", material: "glass", scale: 1 },
  { language: "ar", width: 1024, height: 600, owner: "wird", theme: "dark", material: "glass", scale: 1 },
  { language: "en", width: 1440, height: 900, owner: "wird", theme: "midnight", material: "solid", scale: 2 },
] as const) {
  test.describe(`edge chrome ${scenario.owner}/${scenario.language}/${scenario.width}/${scenario.scale}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize(scenario);
      await page.addInitScript((scenario) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: {
              language: scenario.language,
              themeMode: scenario.theme,
              appMaterial: scenario.material,
              reduceMotion: true,
            },
            profile: { isGuest: true },
            khatmahPage: 562,
            mushafLayout: "spread",
            mushafTheme: scenario.theme,
          }),
        );
      }, scenario);
      await page.goto(scenario.owner === "wird" ? "/#/quran/562" : "/#/azkar/friday-kahf/1");
      if (scenario.owner === "surah") await page.getByTestId("reader-mushaf-button").click();
      const reader = page.locator(".mushaf-reader-viewer");
      const toolbar = reader.locator('[data-mushaf-chrome="rail"]');
      if ((await toolbar.getAttribute("data-rail-collapsed")) === "true")
        await reader.getByTestId("mushaf-tools-toggle").click();
      await expect(reader.getByTestId("mushaf-tools-dock")).toHaveAttribute("aria-pressed", "true");
      await expect(reader.locator('[data-mushaf-chrome="rail"]')).toHaveAttribute("data-rail-docked", "true");
      // Exercise the optional floating presentation after proving the new default.
      await reader.getByTestId("mushaf-tools-dock").click();
      await expect(reader.locator("[data-mushaf-page]")).toHaveCount(2);
      await expect(reader.locator("[data-mushaf-column] > div")).toHaveCount(30);
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate((scale) => {
        document.documentElement.style.fontSize = `${scale * 100}%`;
      }, scenario.scale);
    });

    test(`edge chrome preserves page identity through menus ${scenario.owner}/${scenario.language}/${scenario.width}/${scenario.scale} @cross-browser`, async ({
      page,
    }) => {
      const reader = page.locator(".mushaf-reader-viewer");
      const canvases = reader.locator("[data-mushaf-page]");
      const source = await canvases.evaluateAll((nodes) =>
        nodes.map((node) => ({
          page: node.getAttribute("data-mushaf-page"),
          words: node.querySelector("[data-mushaf-column]")!.textContent,
          rendering: node.getAttribute("data-mushaf-rendering"),
        })),
      );
      const jumps = reader.getByTestId("mushaf-desktop-page-jump");
      await expect(jumps).toHaveCount(2);
      for (const jump of await jumps.all()) {
        const sourcePage = await jump.getAttribute("data-page-number");
        await jump.focus();
        await jump.press("Enter");
        const modal = page.getByTestId("mushaf-index-modal");
        await expect(modal).toBeVisible();
        await expect(modal.locator("#page-jump-input")).toHaveValue(
          formatNumerals(Number(sourcePage), scenario.language),
        );
        await page.keyboard.press("Escape");
        await expect(jump).toBeFocused();
      }
      await expect(reader.getByTestId("mushaf-desktop-search")).toHaveCount(0);
      const search = reader.getByTestId("mushaf-rail-index");
      await search.focus();
      await search.press("Enter");
      await expect(page.getByTestId("mushaf-index-modal").getByRole("searchbox")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(search).toBeFocused();
      const settings = reader.getByTestId("mushaf-settings-trigger");
      await expect(reader.locator(".mushaf-desktop-header").getByTestId("mushaf-settings-trigger")).toHaveCount(0);
      await expect(reader.locator('[data-mushaf-chrome="rail"]').getByTestId("mushaf-settings-trigger")).toBeVisible();
      await expect(reader.getByTestId("mushaf-tool-rail").getByTestId("mushaf-settings-trigger")).toHaveCount(0);
      await expect(settings).toContainText(scenario.language === "ar" ? "خيارات" : "Options");
      await settings.focus();
      await settings.press("Enter");
      await expect(page.getByTestId("mushaf-settings-sheet")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(settings).toBeFocused();
      await expect(page).not.toHaveURL(/settings/u);
      expect(
        await canvases.evaluateAll((nodes) =>
          nodes.map((node) => ({
            page: node.getAttribute("data-mushaf-page"),
            words: node.querySelector("[data-mushaf-column]")!.textContent,
            rendering: node.getAttribute("data-mushaf-rendering"),
          })),
        ),
      ).toEqual(source);
    });

    test(`edge chrome preserves page geometry and rail controls ${scenario.owner}/${scenario.language}/${scenario.width}/${scenario.scale} @cross-browser`, async ({
      page,
    }, info) => {
      const reader = page.locator(".mushaf-reader-viewer");
      const canvases = reader.locator("[data-mushaf-page]");
      const source = await canvases.evaluateAll((nodes) =>
        nodes.map((node) => ({
          page: node.getAttribute("data-mushaf-page"),
          words: node.querySelector("[data-mushaf-column]")!.textContent,
          rendering: node.getAttribute("data-mushaf-rendering"),
        })),
      );
      const metrics = await reader.evaluate((node) => {
        const r = node.getBoundingClientRect();
        const header = node.querySelector(".mushaf-desktop-header")!.getBoundingClientRect();
        const footer = node.querySelector(".mushaf-desktop-footer")!.getBoundingClientRect();
        const paper = node.querySelector(".mushaf-paper")!;
        const paperBox = paper.getBoundingClientRect();
        const rail = node.querySelector('[data-mushaf-chrome="rail"]')!.getBoundingClientRect();
        const columns = [...node.querySelectorAll("[data-mushaf-column]")].map((column) =>
          column.getBoundingClientRect(),
        );
        const arrows = [...node.querySelectorAll(".mushaf-canvas-turns button")].map((arrow) => {
          const b = arrow.getBoundingClientRect();
          return {
            insideCanvas:
              b.left >= paperBox.left &&
              b.right <= paperBox.right &&
              b.top >= paperBox.top &&
              b.bottom <= paperBox.bottom,
            clearOfText: columns.every(
              (c) => b.right <= c.left || b.left >= c.right || b.bottom <= c.top || b.top >= c.bottom,
            ),
            centerOffset: Math.abs((b.top + b.bottom - paperBox.top - paperBox.bottom) / 2),
          };
        });
        const controls = [...node.querySelectorAll<HTMLElement>(".mushaf-chrome-action")].map((control) => {
          const box = control.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return {
            width: box.width,
            height: box.height,
            inside: box.top >= r.top && box.bottom <= r.bottom && box.left >= r.left && box.right <= r.right,
            hittable: hit === control || Boolean(hit && control.contains(hit)),
          };
        });
        return {
          top: header.top - r.top,
          bottom: r.bottom - footer.bottom,
          headerHeight: header.height,
          footerHeight: footer.height,
          paperGap: [getComputedStyle(paper).paddingBlockStart, getComputedStyle(paper).paddingBlockEnd],
          overflow: node.scrollWidth - node.clientWidth,
          paperOverflow: paper.scrollHeight - paper.clientHeight,
          controls,
          arrows,
          floatingRail: rail.top > paperBox.top && rail.bottom < paperBox.bottom,
          menuTopSpace:
            node.querySelector('[data-testid="mushaf-tools-toggle"]')!.getBoundingClientRect().top - rail.top,
          menuBottomSpace:
            rail.bottom - node.querySelector(".mushaf-rail-enlarge button")!.getBoundingClientRect().bottom,
          overflowingNodes: [...node.querySelectorAll<HTMLElement>("*")]
            .filter((child) => child.getBoundingClientRect().right > r.right + 1)
            .slice(0, 8)
            .map((child) => ({
              className: child.className,
              right: child.getBoundingClientRect().right,
              width: child.getBoundingClientRect().width,
            })),
        };
      });
      expect(metrics.top).toBe(0);
      expect(metrics.bottom).toBe(0);
      expect(metrics.overflow, JSON.stringify(metrics.overflowingNodes)).toBeLessThanOrEqual(1);
      if (scenario.scale === 1) {
        expect(metrics.headerHeight).toBe(56);
        expect(metrics.footerHeight).toBe(56);
        expect(metrics.paperGap).toEqual(["4px", "4px"]);
        expect(metrics.paperOverflow).toBeLessThanOrEqual(1);
        expect(metrics.floatingRail).toBe(true);
        expect(metrics.menuTopSpace).toBeGreaterThanOrEqual(12);
        expect(metrics.menuBottomSpace).toBeGreaterThanOrEqual(12);
      }
      expect(metrics.arrows).toHaveLength(2);
      for (const arrow of metrics.arrows) {
        expect(arrow.insideCanvas).toBe(true);
        expect(arrow.clearOfText).toBe(true);
        expect(arrow.centerOffset).toBeLessThanOrEqual(1);
      }
      for (const control of metrics.controls) {
        expect(control.width).toBeGreaterThanOrEqual(44);
        expect(control.height).toBeGreaterThanOrEqual(44);
        expect(control.inside).toBe(true);
        expect(control.hittable).toBe(true);
      }
      expect(
        (
          await new AxeBuilder({ page })
            .include(".mushaf-reader-viewer")
            .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.mouse.move(0, 0);
      await page.screenshot({ path: info.outputPath("edge-reader.png"), scale: "css" });
      const railSurface = reader.locator('[data-mushaf-chrome="rail"]');
      const toggle = reader.getByTestId("mushaf-tools-toggle");
      const dock = reader.getByTestId("mushaf-tools-dock");
      const play = reader.getByTestId("mushaf-rail-listen");
      const bounds = () =>
        canvases.evaluateAll((nodes) =>
          nodes.map((node) => {
            const box = node.getBoundingClientRect();
            return [box.x, box.y, box.width, box.height];
          }),
        );
      const originalBounds = await bounds();
      await expect(play).toBeVisible();
      await expect(play).toContainText(scenario.language === "ar" ? "تشغيل" : "Play");
      await toggle.focus();
      await toggle.press("Enter");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(toggle).toBeFocused();
      await expect(railSurface).toHaveAttribute("data-rail-collapsed", "true");
      await expect(reader.getByTestId("mushaf-tool-rail")).toBeVisible();
      await expect(reader.getByTestId("mushaf-tool-rail").locator(".mushaf-rail-label").first()).toBeHidden();
      await expect(play).toBeVisible();
      // Owner-approved live clearance returns unused sidebar width to the fitter.
      await expect
        .poll(async () => (await bounds()).every((box, index) => box[2]! >= originalBounds[index]![2]!))
        .toBe(true);
      expect(await canvases.locator("[data-mushaf-column]").allTextContents()).toEqual(
        source.map((entry) => entry.words),
      );
      await page.screenshot({ path: info.outputPath("tools-collapsed.png"), scale: "css" });
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await dock.click();
      await expect(dock).toHaveAttribute("aria-pressed", "true");
      await expect(railSurface).toHaveAttribute("data-rail-docked", "true");
      await expect(play).toBeVisible();
      expect(await canvases.locator("[data-mushaf-column]").allTextContents()).toEqual(
        source.map((entry) => entry.words),
      );
      expect((await bounds()).every((box) => box[2]! > 0 && box[3]! > 0)).toBe(true);
      await page.screenshot({ path: info.outputPath("tools-docked.png"), scale: "css" });
      await dock.click();
      await expect(dock).toHaveAttribute("aria-pressed", "false");
      await expect.poll(bounds).toEqual(originalBounds);
      await expect(reader.getByTestId("mushaf-app-settings")).toHaveCount(0);
      const next = reader.locator(".mushaf-canvas-turns").getByTestId("mushaf-rail-next");
      const previous = reader.locator(".mushaf-canvas-turns").getByTestId("mushaf-rail-previous");
      expect((await next.boundingBox())!.x).toBeLessThan((await previous.boundingBox())!.x);
      await next.focus();
      await next.press("Enter");
      await expect(page.locator("[data-mushaf-page]").first()).not.toHaveAttribute(
        "data-mushaf-page",
        source[0]!.page!,
      );
      await previous.click();
      await expect(page.locator("[data-mushaf-page]").first()).toHaveAttribute("data-mushaf-page", source[0]!.page!);
    });
  });
}
