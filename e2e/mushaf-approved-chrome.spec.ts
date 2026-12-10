import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

for (const scenario of [
  { width: 390, height: 844, language: "ar", theme: "dark", owner: "wird" },
  { width: 834, height: 1112, language: "ar", theme: "light", owner: "wird" },
  { width: 1440, height: 900, language: "ar", theme: "dark", owner: "wird" },
  { width: 1920, height: 1080, language: "en", theme: "midnight", owner: "surah" },
  { width: 320, height: 800, language: "en", theme: "light", owner: "wird", enlarged: true },
] as const) {
  test(`approved Mushaf tools and centered reading ${scenario.owner}-${scenario.width}-${scenario.language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.setViewportSize(scenario);
    await page.addInitScript((scenario) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: scenario.language,
            themeMode: scenario.theme,
            mushafTheme: scenario.theme,
            mushafLayout: "spread",
            reduceMotion: true,
            appMaterial: "solid",
          },
          profile: { isGuest: true },
          khatmahPage: 42,
          mushafLayout: "spread",
          mushafTheme: scenario.theme,
        }),
      );
    }, scenario);
    await page.goto(scenario.owner === "surah" ? "/#/azkar/friday-kahf/1" : "/#/quran/42");
    if (scenario.owner === "surah") await page.getByTestId("reader-mushaf-button").click();
    const reader = page.locator(".mushaf-reader-viewer");
    const desktop = scenario.width >= 1024;
    await expect(reader.locator("[data-mushaf-column] > div")).toHaveCount(desktop ? 30 : 15);
    await page.evaluate(() => document.fonts.ready);
    if ("enlarged" in scenario) await page.locator("html").evaluate((node) => (node.style.fontSize = "200%"));
    await expect(reader).toHaveAttribute("data-desktop-chrome", String(desktop));
    const headerGeometry = async () =>
      reader.evaluate((node) => {
        const header = node.querySelector(".mushaf-desktop-header, .mushaf-control-band--top")!;
        const group = header.querySelector(".mushaf-location-group, .mushaf-title-control")!.getBoundingClientRect();
        const pages = [...node.querySelectorAll<HTMLElement>(".mushaf-paper [data-mushaf-page]")]
          .map((page) => page.getBoundingClientRect())
          .sort((a, b) => a.left - b.left);
        const center = (box: DOMRect) => (box.left + box.right) / 2;
        const offsets = header.matches(".mushaf-desktop-header")
          ? pages.length === 2
            ? [
                Math.abs(
                  center(header.querySelector('[data-testid="mushaf-rail-index"]')!.getBoundingClientRect()) -
                    center(pages[1]!),
                ),
                Math.abs(
                  center(header.querySelector('[data-testid="mushaf-desktop-juz"]')!.getBoundingClientRect()) -
                    center(pages[0]!),
                ),
              ]
            : [Math.abs(center(group) - center(pages[0]!))]
          : (() => {
              const track = header.querySelector('[data-testid="mushaf-control-top-center"]')!.getBoundingClientRect();
              const children = [...header.querySelectorAll(".mushaf-title-control, .mushaf-mobile-daily-progress")]
                .map((child) => child.getBoundingClientRect())
                .filter((box) => box.width > 0);
              return [
                Math.abs(
                  (Math.min(...children.map((box) => box.left)) + Math.max(...children.map((box) => box.right))) / 2 -
                    center(track),
                ),
              ];
            })();
        const labels = Array.from(header.querySelectorAll(".mushaf-location-label")).map((label) => {
          const text = label.getBoundingClientRect();
          const pill = (label.closest(".mushaf-location-summary") ??
            label.closest(".mushaf-furniture-pill"))!.getBoundingClientRect();
          return Math.abs((text.left + text.right - pill.left - pill.right) / 2);
        });
        const buttons = Array.from(header.querySelectorAll("button")).map((button) => {
          const box = button.getBoundingClientRect();
          const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
          return { box, hit: hit === button || button.contains(hit) };
        });
        return {
          groupOffset: Math.max(...offsets),
          labels,
          controlsClear: buttons.every(({ box }, index) =>
            buttons.every(
              ({ box: other }, otherIndex) =>
                index === otherIndex ||
                box.right <= other.left + 1 ||
                box.left >= other.right - 1 ||
                box.bottom <= other.top + 1 ||
                box.top >= other.bottom - 1,
            ),
          ),
          hit: buttons.every(({ hit }) => hit),
          overflow: header.scrollWidth - header.clientWidth,
        };
      });
    const expectSymmetricHeader = async () => {
      const geometry = await headerGeometry();
      expect(geometry.groupOffset).toBeLessThanOrEqual(1);
      expect(geometry.labels.length).toBeGreaterThan(0);
      for (const offset of geometry.labels) expect(offset).toBeLessThanOrEqual(1);
      expect(geometry.controlsClear).toBe(true);
      expect(geometry.hit).toBe(true);
      expect(geometry.overflow).toBeLessThanOrEqual(1);
      return geometry;
    };
    await info.attach("surah-juz-header-geometry", {
      body: JSON.stringify(await expectSymmetricHeader(), null, 2),
      contentType: "application/json",
    });
    if (desktop) {
      const actions = reader.locator(".mushaf-header-actions");
      await actions.evaluate((node) => {
        node.style.gap = "24px";
      });
      await expectSymmetricHeader();
      await actions.evaluate((node) => {
        node.style.removeProperty("gap");
      });
    }
    const controlRadii = await reader
      .locator(".mushaf-furniture-pill, [data-testid='mushaf-tool-rail'] button, .mushaf-tablet-turns button")
      .evaluateAll((nodes) =>
        nodes
          .filter((node) => node.getBoundingClientRect().width > 0)
          .map((node) => {
            const css = getComputedStyle(node);
            const expectedRadius = node.closest('[data-mushaf-chrome="rail"]') ? "10px" : "14px";
            return [
              css.borderTopLeftRadius,
              css.borderTopRightRadius,
              css.borderBottomLeftRadius,
              css.borderBottomRightRadius,
            ].every((radius) => radius === expectedRadius);
          }),
      );
    expect(controlRadii.length).toBeGreaterThan(0);
    expect(controlRadii.every(Boolean)).toBe(true);
    if (scenario.width === 834) {
      const frame = await reader.locator(".mushaf-page-frame").evaluate((node) => {
        const style = getComputedStyle(node);
        return { padding: parseFloat(style.paddingBlockStart), radius: parseFloat(style.borderTopLeftRadius) };
      });
      expect(frame.padding).toBe(8);
      expect(frame.radius).toBe(20);
    }
    if (desktop) {
      await expect(reader.getByTestId("mushaf-desktop-header")).toHaveCSS("height", "56px");
      await expect(reader.getByTestId("mushaf-desktop-footer")).toHaveCSS("height", "56px");
      for (const control of await reader.locator(".mushaf-chrome-action").all()) {
        if (!(await control.isVisible())) continue;
        const box = (await control.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
      const outward = await reader.getByTestId("mushaf-rail-back").evaluate((node) => {
        const path = node.querySelector("path")!;
        const tail = path.getPointAtLength(0).matrixTransform(path.getScreenCTM()!);
        const tip = path.getPointAtLength(path.getTotalLength() / 2).matrixTransform(path.getScreenCTM()!);
        return node.getBoundingClientRect().x > innerWidth / 2 === tip.x > tail.x;
      });
      expect(outward).toBe(true);
      await expect(reader.locator(".mushaf-page-furniture")).toHaveCount(0);
      const pageControls = reader.getByTestId("mushaf-desktop-page-jump");
      await expect(pageControls).toHaveCount(2);
      const keyHint = reader.locator(".mushaf-desktop-footer .mushaf-key-hint");
      await expect(keyHint).toBeVisible();
      await expect(keyHint.locator("kbd")).toHaveCount(2);
      const hintBox = (await keyHint.boundingBox())!;
      for (const control of await pageControls.all()) {
        const box = (await control.boundingBox())!;
        expect(hintBox.y + hintBox.height / 2).toBeCloseTo(box.y + box.height / 2, 0);
      }
      for (const footer of await pageControls.all()) {
        await expect(footer).not.toContainText(/604|٦٠٤/u);
        await expect
          .poll(() =>
            footer.evaluate((node) => {
              const capsule = node.getBoundingClientRect();
              const canvas = node
                .closest(".mushaf-reader-viewer")!
                .querySelector(`[data-mushaf-page="${node.getAttribute("data-page-number")}"]`)!
                .getBoundingClientRect();
              return Math.abs((capsule.left + capsule.right - canvas.left - canvas.right) / 2);
            }),
          )
          .toBeLessThanOrEqual(1);
      }
      const edgeGeometry = await reader.evaluate((node) => {
        const r = node.getBoundingClientRect();
        const header = node.querySelector(".mushaf-desktop-top")!.getBoundingClientRect();
        const footer = node.querySelector(".mushaf-desktop-bottom")!.getBoundingClientRect();
        return {
          top: header.top - r.top,
          bottom: r.bottom - footer.bottom,
          left: header.left - r.left,
          right: r.right - header.right,
        };
      });
      expect(edgeGeometry).toEqual({ top: 0, bottom: 0, left: 0, right: 0 });
      for (const control of await reader.locator(".mushaf-chrome-action").all()) {
        if (!(await control.isVisible())) continue;
        await expect(control.locator(".mushaf-furniture-pill")).toHaveCSS(
          "height",
          (await control.getAttribute("data-mushaf-control")) === "icon"
            ? await control.evaluate((node) => (node.closest(".mushaf-rail-presentation-controls") ? "28px" : "40px"))
            : (await control.evaluate((node) =>
                  Boolean(node.closest(".mushaf-rail-playback, .mushaf-rail-settings, .mushaf-rail-enlarge")),
                ))
              ? "44px"
              : "36px",
        );
      }
      await expect(page.getByTestId("mushaf-desktop-search")).toHaveCount(0);
      await expect(reader.getByTestId("mushaf-tool-rail").getByTestId("mushaf-rail-index")).toHaveCount(0);
      const position = await reader.locator(".mushaf-paper").evaluate((paper) => {
        const r = paper.getBoundingClientRect();
        const style = getComputedStyle(paper);
        const contentLeft = r.left + parseFloat(style.paddingLeft);
        const contentRight = r.right - parseFloat(style.paddingRight);
        const pages = [...paper.querySelectorAll("[data-mushaf-page]")].map((node) => node.getBoundingClientRect());
        return {
          x: Math.abs(
            (Math.min(...pages.map((p) => p.left)) +
              Math.max(...pages.map((p) => p.right)) -
              contentLeft -
              contentRight) /
              2,
          ),
          y: Math.abs((pages[0]!.top + pages[0]!.bottom - r.top - r.bottom) / 2),
        };
      });
      expect(position.x).toBeLessThanOrEqual(2);
      expect(position.y).toBeLessThanOrEqual(2);
      await expect(reader.locator("kbd")).toHaveCount(2);
      await page.getByTestId("mushaf-desktop-juz").click();
      await expect(page.getByTestId("mushaf-index-modal")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByTestId("mushaf-desktop-juz")).toBeFocused();
    }
    const focus = page.locator(
      '[data-testid="mushaf-settings-trigger"]:visible, [data-testid="mushaf-more-actions"]:visible',
    );
    await expect(focus).toBeVisible();
    const bounds = (await focus.boundingBox())!;
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(await reader.evaluate((n) => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1);
    const chromePosition = () =>
      reader.evaluate((node) => {
        const outer = node.getBoundingClientRect();
        const top = node.querySelector(".mushaf-desktop-top, .mushaf-control-band--top")!.getBoundingClientRect();
        const bottom = node
          .querySelector(".mushaf-desktop-bottom, .mushaf-control-band--bottom")!
          .getBoundingClientRect();
        return [outer.top, outer.bottom, top.top, top.bottom, bottom.top, bottom.bottom];
      });
    await page.mouse.move(0, 0);
    const before = await chromePosition();
    await page.screenshot({ path: info.outputPath("reading.png"), scale: "css" });
    const firstPage = reader.locator("[data-mushaf-page]").first();
    const currentPage = await firstPage.getAttribute("data-mushaf-page");
    // Closing the index restores its trigger; reading shortcuts belong to the page.
    await firstPage.focus();
    // Every fixture can advance; the surah reader begins at its first page.
    await page.keyboard.press("ArrowLeft");
    await expect(firstPage).not.toHaveAttribute("data-mushaf-page", currentPage!);
    await expect.poll(chromePosition).toEqual(before);
    await page.screenshot({ path: info.outputPath("after-page-turn.png"), scale: "css" });
    await focus.click();
    await page.getByTestId("mushaf-focus-enter").click();
    await expect(page.getByTestId("mushaf-focus-exit")).toBeFocused();
    await expect(page.getByTestId("mushaf-desktop-header")).toHaveCount(0);
    await page.screenshot({ path: info.outputPath("focus.png"), scale: "css" });
    await page.getByTestId("mushaf-focus-exit").click();
    await expect(focus).toBeVisible();
    expect(
      (
        await new AxeBuilder({ page })
          .include(".mushaf-reader-viewer")
          .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
  });
}
