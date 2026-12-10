import { expect, test } from "@playwright/test";

for (const language of ["ar", "en"] as const) {
  for (const width of [1112, 1440]) {
    test(`Mushaf buttons share alignment and single-line labels ${language}/${width} @cross-browser`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, reduceMotion: true, themeMode: "midnight" },
            profile: { isGuest: true },
            mushafLayout: "single",
          }),
        );
      }, language);
      await page.goto("/#/quran/42", { waitUntil: "domcontentloaded" });
      const reader = page.locator(".mushaf-reader-viewer");
      const rail = reader.locator('[data-mushaf-chrome="rail"]');
      await expect(rail).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      // Tablet visits now start with the existing icon rail. Compare the
      // explicitly expanded labels in both floating and docked presentations.
      if ((await rail.getAttribute("data-rail-collapsed")) === "true")
        await reader.getByTestId("mushaf-tools-toggle").click();
      if ((await rail.getAttribute("data-rail-docked")) === "true")
        await reader.getByTestId("mushaf-tools-dock").click();
      const measurements = () =>
        rail.evaluate((node) => {
          const buttons = [
            ...node.querySelectorAll<HTMLButtonElement>(
              ".mushaf-rail-cell, .mushaf-rail-playback > button, .mushaf-rail-settings > button, .mushaf-rail-enlarge > button",
            ),
          ];
          return buttons.map((button) => {
            const face = button.matches(".mushaf-rail-cell")
              ? button
              : button.querySelector<HTMLElement>(".mushaf-furniture-pill")!;
            const icon = face.querySelector<SVGElement>("svg:not(.mushaf-selected-cue)")!;
            const label = face.querySelector<HTMLElement>(
              ".mushaf-rail-label, .quran-zoom-label, :scope > span:not(.mushaf-state-icon, .mushaf-selected-cue)",
            )!;
            const range = document.createRange();
            range.selectNodeContents(label);
            const f = face.getBoundingClientRect(),
              i = icon.getBoundingClientRect(),
              l = label.getBoundingClientRect();
            const style = getComputedStyle(face);
            const rtl = style.direction === "rtl";
            return {
              width: f.width,
              height: f.height,
              icon: [i.width, i.height],
              iconInset: rtl ? f.right - i.right : i.left - f.left,
              iconCenterOffset: Math.abs((f.left + f.right - i.left - i.right) / 2),
              labelInset: rtl ? f.right - l.right : l.left - f.left,
              padding: [style.paddingTop, style.paddingBottom, style.paddingLeft, style.paddingRight],
              font: [style.fontSize, getComputedStyle(label).fontSize, style.lineHeight],
              lines: range.getClientRects().length,
              visibleLabel: getComputedStyle(label).display !== "none",
              fits: label.scrollWidth <= label.clientWidth + 1,
              background: style.backgroundColor,
              ink: style.color,
            };
          });
        });
      for (const docked of [false, true]) {
        if (docked) await reader.getByTestId("mushaf-tools-dock").click();
        await page.mouse.move(0, 0);
        const metrics = await measurements();
        expect(metrics.length).toBeGreaterThanOrEqual(6);
        for (const metric of metrics) {
          expect(metric.background).toBe(metrics[0]!.background);
          expect(metric.ink).toBe(metrics[0]!.ink);
          expect(metric.height).toBe(44);
          expect(metric.icon).toEqual([20, 20]);
          expect(metric.padding).toEqual(
            language === "ar" ? ["6px", "6px", "8px", "12px"] : ["6px", "6px", "12px", "8px"],
          );
          expect(metric.lines).toBe(1);
          expect(metric.visibleLabel).toBe(true);
          expect(metric.fits).toBe(true);
          expect(metric.font[0]).toBe(metric.font[1]);
        }
        for (const property of ["width", "iconInset", "labelInset"] as const)
          expect(
            Math.max(...metrics.map((m) => m[property])) - Math.min(...metrics.map((m) => m[property])),
          ).toBeLessThanOrEqual(1);
        const utilities = await rail.evaluate((node) => {
          const group = node.querySelector<HTMLElement>(".mushaf-rail-presentation-controls")!;
          const play = node.querySelector<HTMLElement>(".mushaf-rail-playback")!;
          return {
            gap: play.getBoundingClientRect().top - group.getBoundingClientRect().bottom,
            faces: [...group.querySelectorAll<HTMLElement>(".mushaf-furniture-pill")].map((face) => {
              const f = face.getBoundingClientRect();
              const icon = face.querySelector("svg")!.getBoundingClientRect();
              return {
                size: [f.width, f.height],
                icon: [icon.width, icon.height],
                fill: getComputedStyle(face).backgroundColor,
              };
            }),
          };
        });
        expect(utilities.gap).toBeCloseTo(32, 0);
        for (const face of utilities.faces) {
          expect(face.size).toEqual([28, 28]);
          expect(face.icon).toEqual([16, 16]);
          expect(face.fill).toBe("rgba(0, 0, 0, 0)");
        }
      }
      if (info.project.name === "desktop-chromium" && width === 1440)
        await page.screenshot({ path: info.outputPath("aligned-buttons.png"), scale: "css" });
      await expect(reader.locator(".mushaf-key-hint")).toBeVisible();
      const study = reader.getByTestId("mushaf-study-trigger");
      await expect(study.locator(".mushaf-rail-label")).toHaveText(language === "ar" ? "تفسير" : "Tafsir");
      const neutralFill = await study.evaluate((node) => getComputedStyle(node).backgroundColor);
      await reader.getByTestId("mushaf-rail-page-bookmark").click();
      await expect(reader.getByTestId("mushaf-rail-page-bookmark")).toHaveAttribute("aria-checked", "true");
      await study.click();
      await expect(study).toHaveAttribute("aria-expanded", "true");
      await page.mouse.move(0, 0);
      for (const selected of [study, reader.getByTestId("mushaf-rail-page-bookmark")]) {
        await expect
          .poll(() => selected.evaluate((node) => getComputedStyle(node).backgroundColor))
          .not.toBe(neutralFill);
        await expect(selected.locator(".mushaf-selected-dot")).toBeVisible();
        const dot = await selected.locator(".mushaf-selected-dot").evaluate((node) => {
          const d = node.getBoundingClientRect(),
            b = node.closest("button")!.getBoundingClientRect();
          return {
            size: [d.width, d.height],
            bottom: b.bottom - d.bottom,
            start: getComputedStyle(node).direction === "rtl" ? b.right - d.right : d.left - b.left,
          };
        });
        expect(dot.size).toEqual([6, 6]);
        expect(dot.bottom).toBeCloseTo(6, 0);
        expect(dot.start).toBeCloseTo(6, 0);
      }
      if (info.project.name === "desktop-chromium" && width === 1440)
        await page.screenshot({ path: info.outputPath("neutral-selected-tools.png"), scale: "css" });
      const studyDialog = page.getByRole("dialog");
      if (await studyDialog.isVisible())
        await studyDialog.getByRole("button", { name: language === "ar" ? "إغلاق" : "Close", exact: true }).click();
      else await study.click();
      await expect(study).toHaveAttribute("aria-expanded", "false");
      await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
      await expect.poll(async () => (await measurements()).every((m) => !m.visibleLabel)).toBe(true);
      for (const metric of await measurements()) expect(metric.iconCenterOffset).toBeLessThanOrEqual(1);
      for (const button of await rail
        .locator(
          ".mushaf-rail-cell, .mushaf-rail-playback > button, .mushaf-rail-settings > button, .mushaf-rail-enlarge > button",
        )
        .all()) {
        await expect(button).toHaveAccessibleName(/\S/);
        const box = (await button.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.width).toBeGreaterThanOrEqual(44);
      }
      if (info.project.name === "desktop-chromium" && width === 1440)
        await page.screenshot({ path: info.outputPath("enlarged-interface-buttons.png"), scale: "css" });
    });
  }
}
