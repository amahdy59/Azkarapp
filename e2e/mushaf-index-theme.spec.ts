import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { t } from "../src/app/i18n";
import AxeBuilder from "@axe-core/playwright";

const scenarios = [
  { width: 390, height: 844, language: "ar", app: "dark", reading: "light", material: "glass" },
  { width: 1440, height: 900, language: "ar", app: "dark", reading: "light", material: "glass" },
  { width: 1280, height: 900, language: "en", app: "light", reading: "dark", material: "glass" },
  { width: 1440, height: 900, language: "ar", app: "light", reading: "dark", material: "glass", surah: true },
  { width: 768, height: 1024, language: "ar", app: "light", reading: "midnight", material: "solid" },
  { width: 1440, height: 900, language: "en", app: "midnight", reading: "midnight", material: "glass" },
  { width: 1920, height: 1080, language: "ar", app: "midnight", reading: "midnight", material: "glass" },
  { width: 1280, height: 720, language: "ar", app: "midnight", reading: "midnight", material: "glass" },
  { width: 1024, height: 768, language: "en", app: "light", reading: "dark", material: "solid" },
  { width: 1440, height: 900, language: "ar", app: "dark", reading: "light", material: "glass", enlarged: true },
  { width: 390, height: 844, language: "en", app: "light", reading: "oled", material: "glass" },
  { width: 320, height: 800, language: "ar", app: "dark", reading: "light", material: "glass", enlarged: true },
  { width: 1280, height: 900, language: "ar", app: "dark", reading: "light", material: "glass", accessible: true },
  {
    width: 1280,
    height: 900,
    language: "en",
    app: "midnight",
    reading: "light",
    material: "solid",
    colorVision: "protanopia",
  },
] as const;

for (const scenario of scenarios) {
  test(`index palette ${scenario.width}x${scenario.height}-${scenario.language}-${scenario.reading}-${scenario.material}${"enlarged" in scenario ? "-enlarged" : ""} @cross-browser`, async ({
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
            themeMode: scenario.app,
            appMaterial: scenario.material,
            reduceMotion: true,
            highContrast: "accessible" in scenario,
            reduceTransparency: "accessible" in scenario,
            colorBlindSupport: "colorVision" in scenario ? scenario.colorVision : "none",
          },
          profile: { isGuest: true },
          khatmahPage: 385,
          mushafTheme: scenario.reading,
        }),
      );
    }, scenario);
    const route = "surah" in scenario ? "/#/azkar/friday-kahf/1" : "/#/quran/385";
    const location = new RegExp("surah" in scenario ? "#/azkar/friday-kahf/1$" : "#/quran/385$");
    await page.goto(route);
    if ("surah" in scenario) await page.getByTestId("reader-mushaf-button").click();
    const reader = page.locator(".mushaf-reader-viewer");
    await expect(reader.locator("[data-mushaf-line]").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    if ("enlarged" in scenario)
      await page.locator("html").evaluate((node) => {
        node.style.fontSize = "200%";
      });
    await reader.getByTestId(scenario.width >= 1024 ? "mushaf-rail-index" : "mushaf-top-center-index").click();
    const index = page.getByTestId("mushaf-index-modal").or(page.getByTestId("mushaf-index-inline"));
    await expect(index).toBeVisible();
    const directory = process.env.INDEX_THEME_EVIDENCE_STAGE
      ? path.join(
          "docs/agent/evidence/mushaf-index-theme-2026-12-07",
          process.env.INDEX_THEME_EVIDENCE_STAGE,
          info.project.name,
        )
      : info.outputPath("index-theme");
    await mkdir(directory, { recursive: true });
    const prefix = `${scenario.width}-${scenario.language}-${scenario.reading}-${scenario.material}${"accessible" in scenario ? "-contrast" : "colorVision" in scenario ? "-vision" : "enlarged" in scenario && scenario.width >= 1024 ? "-enlarged" : ""}`;
    const checkGeometry = async () => {
      const geometry = await index.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
        return {
          width: rect.width,
          height: rect.height,
          rem,
          targets: [...node.querySelectorAll("button")]
            .filter((button) => button.getClientRects().length)
            .map((button) => {
              const box = button.getBoundingClientRect();
              const parent = button.closest(".mushaf-index-panel, .mushaf-index-footer")?.getBoundingClientRect();
              const visible =
                box.top >= rect.top &&
                box.bottom <= rect.bottom &&
                (!parent || (box.top >= parent.top && box.bottom <= parent.bottom));
              return {
                width: box.width,
                height: box.height,
                hit:
                  !visible || button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)),
              };
            }),
        };
      });
      for (const target of geometry.targets) {
        expect(target.width).toBeGreaterThanOrEqual(43.99);
        expect(target.height).toBeGreaterThanOrEqual(43.99);
        expect(target.hit).toBe(true);
      }
      if (scenario.width >= 1024) {
        expect(geometry.width).toBeLessThanOrEqual(62 * geometry.rem + 1);
        expect(geometry.height).toBeLessThanOrEqual(Math.min(40 * geometry.rem, scenario.height * 0.8) + 1);
      }
      return geometry;
    };
    const checkPalette = async (state: string) => {
      const result = await index.evaluate((node, reading) => {
        const reference = document.createElement("div");
        reference.className = `theme-${reading}`;
        reference.setAttribute("data-mushaf-index-theme", reading);
        reference.style.display = "none";
        document.body.append(reference);
        const referenceStyle = getComputedStyle(reference);
        const actual = getComputedStyle(node);
        const keys = [
          "--mushaf-paper",
          "--foreground",
          "--card",
          "--primary",
          "--primary-foreground",
          "--muted-foreground",
          "--border-control",
        ];
        const matching = keys.every(
          (key) => actual.getPropertyValue(key).trim() === referenceStyle.getPropertyValue(key).trim(),
        );
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext("2d")!;
        const rgba = (value: string) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = value;
          ctx.fillRect(0, 0, 1, 1);
          return [...ctx.getImageData(0, 0, 1, 1).data];
        };
        const paper = rgba(referenceStyle.getPropertyValue("--mushaf-paper"));
        const background = rgba(actual.backgroundColor);
        reference.remove();
        const luminance = (rgb: number[]) =>
          rgb
            .slice(0, 3)
            .map((value) => {
              const v = value / 255;
              return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
            })
            .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i]!, 0);
        const ratio = (a: number[], b: number[]) =>
          (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05);
        const composite = (top: number[], base: number[]) =>
          top
            .slice(0, 3)
            .map((value, i) => (value * top[3]!) / 255 + base[i]! * (1 - top[3]! / 255))
            .concat(255);
        const ground = (element: Element): number[] => {
          const layers: number[][] = [];
          let current: Element | null = element;
          while (current && node.contains(current)) {
            layers.push(rgba(getComputedStyle(current).backgroundColor));
            if (current === node) break;
            current = current.parentElement;
          }
          return layers.reverse().reduce((base, layer) => composite(layer, base), paper);
        };
        const nodes = [
          ...node.querySelectorAll("button, input, .text-muted-foreground, .mushaf-quarter-phrase"),
        ].filter((element) => {
          const rect = element.getBoundingClientRect();
          return rect.width && rect.height && !element.closest('.sr-only, [aria-hidden="true"]');
        });
        const textContrast = nodes.map((element) => ({
          label: element.textContent?.trim().slice(0, 40) || element.getAttribute("aria-label"),
          ratio: ratio(rgba(getComputedStyle(element).color), ground(element)),
        }));
        const boundaries = [...node.querySelectorAll(".mushaf-juz-choice, input")].map((element) =>
          ratio(rgba(getComputedStyle(element).borderTopColor), ground(element)),
        );
        const selectedTab = node.querySelector('[role="tab"][aria-selected="true"]')!;
        const preview = node.querySelector(".mushaf-juz-choice[data-preview]");
        const primary = node.querySelector(".mushaf-index-primary");
        return {
          matching,
          paper,
          background,
          textContrast,
          boundaries,
          overflow: node.scrollWidth - node.clientWidth,
          backdrop: actual.backdropFilter,
          image: actual.backgroundImage,
          selectedText: getComputedStyle(selectedTab).color,
          ink: actual.color,
          previewFill: preview ? getComputedStyle(preview).backgroundColor : null,
          primaryFill: primary ? getComputedStyle(primary).backgroundColor : null,
        };
      }, scenario.reading);
      expect(result.matching).toBe(true);
      expect(result.background).toEqual(result.paper);
      expect(result.background[3]).toBe(255);
      expect(result.backdrop).toBe("none");
      expect(result.image).not.toContain("gradient");
      expect(result.overflow).toBeLessThanOrEqual(1);
      expect(result.selectedText).toBe(result.ink);
      for (const item of result.textContrast)
        expect(item.ratio, `${prefix}: ${item.label}`).toBeGreaterThanOrEqual(4.5);
      for (const contrast of result.boundaries) expect(contrast).toBeGreaterThanOrEqual(3);
      if (result.previewFill) expect(result.previewFill).not.toBe(result.primaryFill);
      await info.attach(`${prefix}-palette`, {
        body: JSON.stringify(result, null, 2),
        contentType: "application/json",
      });
      await writeFile(path.join(directory, `${prefix}-${state}-palette.json`), `${JSON.stringify(result, null, 2)}\n`);
      return result;
    };
    if (process.env.INDEX_THEME_EVIDENCE_STAGE !== "before") {
      await expect(index).toHaveAttribute("data-mushaf-index-theme", scenario.reading);
      await checkPalette("surahs");
      await checkGeometry();
    }
    await page.screenshot({ path: path.join(directory, `${prefix}-surahs.png`), scale: "css" });
    await index.getByRole("tab", { name: t(scenario.language, "mushaf.tabJuzs"), exact: true }).click();
    await index.locator(".mushaf-juz-choice").nth(20).click();
    await expect(page).toHaveURL(location);
    if (process.env.INDEX_THEME_EVIDENCE_STAGE !== "before") {
      await checkPalette("juz");
      const geometry = await checkGeometry();
      if (geometry.width >= 56 * geometry.rem) {
        const cell = await index.locator(".mushaf-juz-choice").first().boundingBox();
        expect(cell!.height).toBeLessThanOrEqual(4 * geometry.rem);
        const visibility = await index.locator(".mushaf-juz-choice").evaluateAll((buttons) => {
          const panel = buttons[0]!.closest(".mushaf-index-panel")!.getBoundingClientRect();
          return buttons.map((button) => {
            const box = button.getBoundingClientRect();
            return (
              box.top >= panel.top &&
              box.bottom <= panel.bottom &&
              button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
            );
          });
        });
        expect(visibility).toHaveLength(30);
        expect(visibility.every(Boolean)).toBe(true);
        const legendFits = await index.locator(".mushaf-juz-legend").evaluate((legend) => {
          const box = legend.getBoundingClientRect();
          const panel = legend.closest(".mushaf-index-panel")!.getBoundingClientRect();
          return box.top >= panel.top && box.bottom <= panel.bottom;
        });
        expect(legendFits).toBe(true);
      }
      await writeFile(path.join(directory, `${prefix}-geometry.json`), `${JSON.stringify(geometry, null, 2)}\n`);
    }
    await page.screenshot({ path: path.join(directory, `${prefix}-juz.png`), scale: "css" });
    if (process.env.INDEX_THEME_EVIDENCE_STAGE !== "before") {
      await expect(index.locator('.mushaf-juz-choice[aria-current="true"]')).toHaveAttribute("aria-pressed", "false");
      await index
        .getByRole("button", {
          name: t(scenario.language, "mushaf.goToJuz", { number: scenario.language === "ar" ? "٢١" : "21" }),
          exact: true,
        })
        .focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      const mainAction = index.locator(".mushaf-index-primary");
      await expect(mainAction).toBeFocused();
      await expect(mainAction).toHaveCSS("outline-style", "solid");
      await page.screenshot({ path: path.join(directory, `${prefix}-focus.png`), scale: "css" });
      expect(
        (await new AxeBuilder({ page }).include("[data-mushaf-index-theme][data-overlay-surface]").analyze())
          .violations,
      ).toEqual([]);
    }
    await page.keyboard.press("Escape");
    await expect(index).toHaveCount(0);
  });
}
