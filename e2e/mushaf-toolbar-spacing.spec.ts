import { expect, test } from "@playwright/test";

for (const language of ["ar", "en"] as const) {
  for (const viewport of [
    { width: 960, height: 540 },
    { width: 1440, height: 900 },
  ]) {
    test(`Mushaf toolbar spacing ${language}/${viewport.width} @cross-browser`, async ({ page }, info) => {
      await page.setViewportSize(viewport);
      await page.addInitScript((language) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, themeMode: "midnight", reduceMotion: true },
            profile: { isGuest: true },
            mushafLayout: "single",
          }),
        );
      }, language);
      await page.goto("/#/quran/42", { waitUntil: "domcontentloaded" });
      const rail = page.locator('[data-mushaf-chrome="rail"]');
      await expect(rail).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const check = async () => {
        const metrics = await rail.evaluate((node) => {
          const scroll = node.querySelector<HTMLElement>(".mushaf-rail-content")!;
          const collapsed = node.getAttribute("data-rail-collapsed") === "true";
          const compact = collapsed && matchMedia("(max-height: 600px)").matches;
          const faceElements = [
            ...node.querySelectorAll<HTMLElement>(
              ".mushaf-rail-cell, .mushaf-rail-playback > button > .mushaf-furniture-pill, .mushaf-rail-settings > button > .mushaf-furniture-pill, .mushaf-rail-enlarge > button > .mushaf-furniture-pill",
            ),
          ];
          const faces = faceElements.map((face) => {
            const bounds = face.getBoundingClientRect();
            const icon = face.querySelector("svg")!.getBoundingClientRect();
            return {
              name: face.closest("button")?.getAttribute("aria-label"),
              top: bounds.top,
              bottom: bounds.bottom,
              width: bounds.width,
              height: bounds.height,
              iconCenter: (icon.left + icon.right) / 2,
              center: (bounds.left + bounds.right) / 2,
              inScroll: scroll.contains(face),
            };
          });
          const bounds = node.getBoundingClientRect();
          const utility = node
            .querySelector<HTMLElement>(".mushaf-rail-presentation-controls")!
            .getBoundingClientRect();
          return {
            faces,
            gaps: faces.slice(1).map((face, i) => {
              const prev = faces[i]!;
              // Measure at the reachable edge. scrollHeight/clientHeight are
              // integer-rounded in WebKit and can misstate fractional bounds.
              const savedScroll = scroll.scrollTop;
              if (prev.inScroll !== face.inScroll) scroll.scrollTop = prev.inScroll ? scroll.scrollHeight : 0;
              const actual =
                faceElements[i + 1]!.getBoundingClientRect().top - faceElements[i]!.getBoundingClientRect().bottom;
              scroll.scrollTop = savedScroll;
              return {
                actual,
                expected: compact ? (face.inScroll && prev.inScroll ? 4 : 2) : 8,
              };
            }),
            top: utility.top - bounds.top,
            bottom: bounds.bottom - faces.at(-1)!.bottom,
            collapsed,
            compact,
          };
        });
        expect(metrics.faces.length).toBeGreaterThanOrEqual(6);
        for (const gap of metrics.gaps) {
          expect(gap.actual, JSON.stringify(metrics)).toBeGreaterThanOrEqual(gap.expected - 0.01);
          expect(gap.actual, JSON.stringify(metrics)).toBeLessThanOrEqual(
            gap.expected + (metrics.compact ? 1.01 : 0.49),
          );
        }
        const widths = metrics.faces.map((face) => face.width);
        expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
        expect(metrics.top).toBeGreaterThanOrEqual(metrics.compact ? 8 : 16);
        expect(metrics.bottom).toBeGreaterThanOrEqual(metrics.compact ? 8 : 16);
        for (const face of metrics.faces) {
          expect(face.width).toBeGreaterThanOrEqual(44);
          expect(face.height).toBeGreaterThanOrEqual(44);
          if (metrics.collapsed)
            expect(Math.abs(face.center - face.iconCenter), JSON.stringify(metrics)).toBeLessThanOrEqual(1);
        }
      };
      if ((await rail.getAttribute("data-rail-collapsed")) === "true")
        await page.getByTestId("mushaf-tools-toggle").click();
      await check();
      await page.screenshot({ path: info.outputPath("docked.png"), scale: "css" });
      await page.getByTestId("mushaf-tools-toggle").click();
      await check();
      await page.screenshot({ path: info.outputPath("collapsed.png"), scale: "css" });
      await page.getByTestId("mushaf-tools-toggle").click();
      // The short viewport keeps the docked rail; floating adds a drag handle.
      if (viewport.height === 900) {
        await page.getByTestId("mushaf-tools-dock").click();
        await check();
        await page.screenshot({ path: info.outputPath("floating.png"), scale: "css" });
      }
      await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
      await check();
    });
  }
}
