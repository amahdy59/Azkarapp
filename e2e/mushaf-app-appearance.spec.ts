import { expect, test, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openMushafOptions, openMushafResource } from "./helpers/mushaf-options";
import { prepareListeningPage } from "./helpers/quran-listening";

test.use({ serviceWorkers: "block" });

test.describe("Mushaf tooltip presentation", () => {
  test.use({ hasTouch: false, isMobile: false });
  for (const profile of [
    { theme: "light", language: "ar", width: 1440, scale: 1 },
    { theme: "midnight", language: "en", width: 1440, scale: 1 },
    { theme: "light", language: "en", width: 320, scale: 2 },
  ] as const) {
    test.describe(profile.theme + "/" + profile.width, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width: profile.width, height: 1000 });
        await page.addInitScript((profile) => {
          localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
          localStorage.setItem(
            "azkarapp.state.v1",
            JSON.stringify({
              settings: {
                language: profile.language,
                themeMode: profile.theme,
                appMaterial: "solid",
                paperTexture: true,
                reduceMotion: true,
              },
              profile: { isGuest: true },
              mushafTheme: "follow-app",
              mushafLayout: "single",
            }),
          );
        }, profile);
        await page.goto("/#/quran/1");
        if (profile.scale === 2) await page.addStyleTag({ content: "html {font-size:200% !important}" });
      });
      const indexName = profile.language === "ar" ? "فهرس المصحف الشريف" : "Holy Quran Index";
      test("pointed help stays close and legible @cross-browser", async ({ page }, info) => {
        const play = page.locator(".mushaf-play-action:visible").first();
        const indexControl = page.getByRole("button", { name: indexName, exact: true });
        const desktop = profile.width >= 1440;
        const toggle = page.getByTestId("mushaf-tools-toggle");
        const dock = page.getByTestId("mushaf-tools-dock");
        if (desktop) {
          await expect(play).toBeEnabled();
          await expect(play.locator(".mushaf-play-label")).toBeVisible();
          await expect(play).toHaveAccessibleName(/.+/u);
        }
        const triggers = desktop ? [indexControl, toggle, dock, play] : [play, indexControl];
        for (const [index, trigger] of triggers.entries()) {
          if (desktop && trigger === play) {
            await toggle.click();
            await expect(toggle).toHaveAttribute("aria-expanded", "false");
            await expect(play.locator(".mushaf-play-label")).toBeHidden();
          }
          await trigger.hover();
          const tooltip = page.getByRole("tooltip");
          await expect(tooltip).toBeVisible();
          const arrow = tooltip.getByTestId("control-tooltip-arrow");
          await expect(arrow).toBeVisible();
          await expect(arrow).toHaveAttribute("aria-hidden", "true");
          expect(await textContrast(tooltip)).toBeGreaterThanOrEqual(4.5);
          const box = (await tooltip.boundingBox())!;
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(profile.width + 1);
          const arrowBox = (await arrow.boundingBox())!;
          const triggerBox = (await trigger.boundingBox())!;
          const side = await tooltip.getAttribute("data-side");
          const gap =
            side === "left"
              ? triggerBox.x - arrowBox.x - arrowBox.width
              : side === "right"
                ? arrowBox.x - triggerBox.x - triggerBox.width
                : side === "top"
                  ? triggerBox.y - arrowBox.y - arrowBox.height
                  : arrowBox.y - triggerBox.y - triggerBox.height;
          const clearance = await trigger.evaluate((node) => {
            const header = node.closest(".mushaf-study-header, .mushaf-control-band--top, .mushaf-desktop-header");
            return header
              ? Math.max(0, header.getBoundingClientRect().bottom - node.getBoundingClientRect().bottom)
              : 0;
          });
          expect(gap).toBeGreaterThanOrEqual(-1);
          expect(gap).toBeLessThanOrEqual(clearance + 6);
          await expect(trigger).toHaveAccessibleDescription((await tooltip.innerText()).trim());
          await page.screenshot({ path: info.outputPath(`tooltip-${index}.png`) });
          const viewport = page.viewportSize()!;
          await page.mouse.move(viewport.width / 2, viewport.height / 2);
          await expect(tooltip).not.toBeVisible();
          await trigger.evaluate((node) => node.focus({ preventScroll: true }));
          await expect(tooltip).toBeVisible();
          await expect(trigger).toBeFocused();
          await page.keyboard.press("Escape");
          await expect(tooltip).not.toBeVisible();
          await expect(trigger).toBeFocused();
          await trigger.evaluate((node) => node.blur());
        }
      });
      test("Jump opens at the top with the reading palette scrollbar @cross-browser", async ({ page }, info) => {
        await page.getByRole("button", { name: indexName, exact: true }).click();
        const modal = page.locator("[data-mushaf-index-theme]:visible");
        const tabs = modal.getByRole("tab");
        const jump = tabs.nth(2);
        await jump.click();
        const panel = modal.getByRole("tabpanel");
        const offset = () => panel.evaluate((el) => (el.closest("[data-index-recovery]") ?? el).scrollTop);
        const scrollbar = await panel.evaluate((el) => {
          const port = el.closest("[data-index-recovery]") ?? el;
          const probe = document.createElement("span");
          port.append(probe);
          probe.style.color = "var(--primary)";
          probe.style.backgroundColor = "var(--mushaf-paper)";
          const expected = getComputedStyle(probe).color + " " + getComputedStyle(probe).backgroundColor;
          probe.remove();
          const actual = CSS.supports("scrollbar-color", "red blue")
            ? getComputedStyle(port).scrollbarColor
            : getComputedStyle(port, "::-webkit-scrollbar-thumb").backgroundColor +
              " " +
              getComputedStyle(port, "::-webkit-scrollbar-track").backgroundColor;
          return { actual, expected };
        });
        expect(scrollbar.actual).toBe(scrollbar.expected);
        await expect.poll(offset).toBe(0);
        await panel.evaluate((el) => {
          const scrollport = el.closest("[data-index-recovery]") ?? el;
          scrollport.scrollTop = scrollport.scrollHeight;
        });
        await tabs.first().click();
        await jump.click();
        await expect.poll(offset).toBe(0);
        expect(await textContrast(jump)).toBeGreaterThanOrEqual(4.5);
        await page.mouse.move(0, 999);
        await page.screenshot({ path: info.outputPath("index-jump.png") });
      });
    });
  }
});

const profiles = [
  { theme: "light", material: "solid", width: 1440, language: "ar", palette: "follow-app", host: "wird" },
  { theme: "dark", material: "solid", width: 1440, language: "en", palette: "follow-app", host: "wird" },
  { theme: "midnight", material: "glass", width: 1920, language: "ar", palette: "follow-app", host: "wird" },
  { theme: "light", material: "glass", width: 834, language: "en", palette: "follow-app", host: "surah" },
  { theme: "midnight", material: "solid", width: 390, language: "ar", palette: "follow-app", host: "wird" },
  { theme: "light", material: "solid", width: 320, language: "en", palette: "follow-app", host: "surah" },
  { theme: "midnight", material: "glass", width: 1440, language: "ar", palette: "light", host: "wird" },
  { theme: "light", material: "solid", width: 1440, language: "en", palette: "oled", host: "wird" },
] as const;

async function textContrast(face: Locator) {
  return face.evaluate((node) => {
    const style = getComputedStyle(node);
    const context = document.createElement("canvas").getContext("2d")!;
    const grounds: string[] = [];
    for (let parent = node.parentElement; parent; parent = parent.parentElement)
      grounds.unshift(getComputedStyle(parent).backgroundColor);
    const luminance = (color: string) => {
      context.clearRect(0, 0, 1, 1);
      for (const ground of grounds) {
        context.fillStyle = ground;
        context.fillRect(0, 0, 1, 1);
      }
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).reduce((sum, channel, index) => {
        const value = channel / 255;
        return (
          sum + (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][index]!
        );
      }, 0);
    };
    const ink = luminance(style.color);
    const paper = luminance(style.backgroundColor);
    return (Math.max(ink, paper) + 0.05) / (Math.min(ink, paper) + 0.05);
  });
}

for (const themeMode of ["light", "midnight"] as const) {
  test(`Mushaf cue colors survive loading the shared player ${themeMode} @cross-browser`, async ({ page }, info) => {
    await prepareListeningPage(
      page,
      "en",
      { themeMode, appMaterial: "solid", mushafLayout: "single" },
      { width: 1440, height: 1000 },
    );
    await page.goto("/#/quran/42");
    const reader = page.locator(".mushaf-reader-viewer");
    await reader.locator(".mushaf-play-action").first().click();
    const owner = page.locator("[data-audio-word-emphasis]");
    await expect(owner).toHaveCount(1);
    await page.evaluate(() => (window as unknown as { __listeningAudio: HTMLAudioElement }).__listeningAudio.pause());
    await page.evaluate(() =>
      document.fonts.ready.then(
        () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
      ),
    );
    const firstWord = reader.locator('[data-ayah-selectable="true"][data-word-key]').first();
    await expect(firstWord).toBeVisible();
    const wordKey = await firstWord.getAttribute("data-word-key");
    expect(wordKey).toBeTruthy();
    const word = reader.locator(`[data-word-key="${wordKey}"][data-ayah-selectable="true"]`);
    await expect(word).toHaveCount(1);
    // The shared player mounts asynchronously. Capture a nonempty, stable box
    // for the same real word before changing cue paint, never a detached node.
    let geometry: Awaited<ReturnType<Locator["boundingBox"]>> = null;
    await expect
      .poll(async () => {
        const before = await word.boundingBox();
        if (!before || before.width <= 0 || before.height <= 0) return false;
        await page.evaluate(
          () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
        );
        const after = await word.boundingBox();
        if (!after || JSON.stringify(after) !== JSON.stringify(before)) return false;
        geometry = after;
        return true;
      })
      .toBe(true);
    const palette = await reader.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        primary: style.getPropertyValue("--primary").trim(),
        cue: style.getPropertyValue("--listening-cue-fill").trim(),
      };
    });
    expect(palette.cue).toBe(palette.primary);
    // Freeze only cue paint on a genuine word; audio is a mock and no listening
    // or timing approval is inferred from these screenshots.
    for (const emphasis of ["subtle", "high"]) {
      await owner.evaluate((node, emphasis) => node.setAttribute("data-audio-word-emphasis", emphasis), emphasis);
      await word.evaluate((node) => node.setAttribute("data-playback-word", "true"));
      await expect(word).toHaveCSS("text-decoration-line", "underline");
      expect(await textContrast(word)).toBeGreaterThanOrEqual(emphasis === "high" ? 7 : 4.5);
      expect(await word.boundingBox()).toEqual(geometry);
      await page.screenshot({ path: info.outputPath(`cue-${themeMode}-${emphasis}.png`) });
    }
  });
}

async function openAppearanceProfile(page: import("@playwright/test").Page, profile: (typeof profiles)[number]) {
  await page.route("https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p41.woff2", (route) =>
    route.fulfill({
      body: facingFont,
      contentType: "font/woff2",
      headers: { "access-control-allow-origin": "*" },
    }),
  );
  await page.setViewportSize({ width: profile.width, height: 1000 });
  await page.addInitScript((profile) => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: {
          language: profile.language,
          themeMode: profile.theme,
          appMaterial: profile.material,
          paperTexture: true,
          reduceMotion: true,
        },
        profile: { isGuest: true },
        mushafTheme: profile.palette,
        mushafLayout: "spread",
        khatmahPage: 42,
      }),
    );
  }, profile);
  await page.goto(profile.host === "wird" ? "/#/quran/42" : "/#/azkar/friday-kahf/1");
  if (profile.host === "surah") await page.getByTestId("reader-mushaf-button").click();
  const reader = page.locator(".mushaf-reader-viewer");
  // In a facing-page spread the last canvas is the requested/current page.
  const paper = reader.locator("[data-mushaf-page]").last();
  await expect(paper).toBeVisible();
  // A visit keeps its initial typeface. Warm the real page font before
  // revisiting so this paint check also covers slow WebKit font decoding.
  if (profile.host === "wird") {
    await expect
      .poll(() =>
        page.evaluate(() =>
          [...document.fonts].some((face) => face.family === "qcf-v2-page-42" && face.status === "loaded"),
        ),
      )
      .toBe(true);
    if ((await paper.getAttribute("data-mushaf-rendering")) !== "qcf-v2") {
      await page.goto("/#/home");
      await page.locator(".mushaf-reader-viewer").waitFor({ state: "detached" });
      await page.goto("/#/quran/42");
    }
    await expect(paper).toHaveAttribute("data-mushaf-rendering", "qcf-v2");
  }
  await page.evaluate(() => document.fonts.ready);
  if (profile.width === 320) await page.addStyleTag({ content: "html {font-size:200% !important}" });
  return { reader, paper };
}

let facingFont: Buffer;
test.beforeAll(async ({ request }) => {
  const response = await request.get("https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p41.woff2");
  expect(response.ok()).toBe(true);
  facingFont = await response.body();
});

for (const profile of profiles) {
  test.describe(`${profile.theme}/${profile.material}/${profile.width}/${profile.palette}/${profile.host}`, () => {
    test("Mushaf paper and control palette @cross-browser", async ({ page }, info) => {
      const { reader } = await openAppearanceProfile(page, profile);
      const resolved = profile.palette === "follow-app" ? profile.theme : profile.palette;
      await expect(reader).toHaveClass(new RegExp(`theme-${resolved}`));
      if (profile.palette === "follow-app") {
        expect(await reader.evaluate((node) => getComputedStyle(node).backgroundColor)).toBe(
          await page
            .locator("html")
            .evaluate((node) => getComputedStyle(node).getPropertyValue("--theme-canvas").trim())
            .then((color) =>
              page.evaluate((color) => {
                const el = document.createElement("span");
                el.style.color = color;
                document.body.append(el);
                const value = getComputedStyle(el).color;
                el.remove();
                return value;
              }, color),
            ),
        );
      } else {
        await expect(reader).toHaveCSS("background-color", resolved === "oled" ? "rgb(0, 0, 0)" : "rgb(242, 240, 235)");
      }
      await expect(reader).toHaveCSS(
        "background-image",
        new RegExp(`paper-grain-${resolved === "light" ? "light" : "dark"}`),
      );
      const accentColor = await reader.evaluate((node) => {
        const probe = document.createElement("span");
        probe.style.color = "var(--primary)";
        node.append(probe);
        const value = getComputedStyle(probe).color;
        probe.remove();
        return value;
      });
      for (const icon of await reader
        .locator(".mushaf-furniture-pill > svg:visible, .mushaf-state-icon > svg:visible")
        .all()) {
        // Quiet phone toolbar icons follow the reading ink contract.
        const quietInk = await icon.evaluate((node) => {
          const viewer = node.closest(
            '.reader-quiet-mobile-controls .mushaf-reader-viewer[data-phone-controls="true"]',
          );
          if (!viewer || !node.closest(".mushaf-control-band")) return null;
          const probe = document.createElement("span");
          probe.style.color = "var(--mushaf-ink)";
          viewer.append(probe);
          const ink = getComputedStyle(probe).color;
          probe.remove();
          return ink;
        });
        await expect(icon).toHaveCSS("color", quietInk ?? accentColor);
        expect(await textContrast(icon)).toBeGreaterThanOrEqual(3);
      }
      await page.screenshot({ path: info.outputPath("reading-palette.png") });
    });
    test("Mushaf selection and playback ink retain geometry @cross-browser", async ({ page }, info) => {
      const { reader, paper } = await openAppearanceProfile(page, profile);
      const sampleWord = paper.locator('[data-ayah-selectable="true"]').first();
      const wordGeometry = await sampleWord.boundingBox();
      const paletteBefore = await reader.evaluate((node) =>
        getComputedStyle(node).getPropertyValue("--primary").trim(),
      );
      // Exercise the actual selection owner, rather than injecting a selected DOM attribute.
      await paper.locator("button[data-ayah-key]").last().click();
      await expect(paper.locator('[data-study-selected="true"]').first()).toBeVisible();
      // Deliberate selection may reveal an ayah by scrolling; it must not resize words.
      const selectedWordGeometry = await sampleWord.boundingBox();
      expect([selectedWordGeometry!.width, selectedWordGeometry!.height]).toEqual([
        wordGeometry!.width,
        wordGeometry!.height,
      ]);
      await page.mouse.move(0, 999);
      await page.screenshot({ path: info.outputPath("selected-reading.png") });

      // A paint-only probe on a real word covers the standard-page cue. Actual
      // media timing and saved emphasis modes use the existing playback suites.
      expect(
        await reader.evaluate((node) => getComputedStyle(node).getPropertyValue("--listening-cue-fill").trim()),
      ).toBe(paletteBefore);
      await sampleWord.evaluate((node) => node.setAttribute("data-playback-word", "true"));
      expect(await textContrast(sampleWord)).toBeGreaterThanOrEqual(4.5);
      expect(await sampleWord.boundingBox()).toEqual(selectedWordGeometry);
      await sampleWord.evaluate((node) => node.removeAttribute("data-playback-word"));
    });
    test("Mushaf study surfaces and focus recovery @cross-browser", async ({ page }, info) => {
      const { reader, paper } = await openAppearanceProfile(page, profile);
      const selectedPaperGeometry = await paper.boundingBox();
      const study = await openMushafResource(page, "translation");
      await expect(reader).toHaveCSS("background-image", /paper-grain/);
      const rail = reader.locator('[data-mushaf-chrome="rail"]');
      if (await rail.isVisible()) {
        await expect(rail).toHaveCSS("background-image", /paper-grain/);
        const selected = rail.getByTestId("mushaf-study-trigger");
        await expect(selected).toHaveAttribute("aria-expanded", "true");
        expect(await textContrast(selected)).toBeGreaterThanOrEqual(4.5);
      }
      const resource = page.getByTestId("mushaf-study-resource");
      await resource.click();
      const menu = page.getByRole("menu");
      await expect(menu).toHaveAttribute("data-dropdown-surface", "");
      await expect(menu).toBeVisible();
      expect(await menu.evaluate((node) => getComputedStyle(node).opacity)).toBe("1");
      expect(
        await menu.evaluate((node) => {
          const r = node.getBoundingClientRect();
          return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        }),
      ).toBe(true);
      await page.keyboard.press("Escape");
      await expect(menu).toBeHidden();
      await expect(resource).toBeFocused();
      await page.screenshot({ path: info.outputPath("study-reading.png") });

      // Close the compact sheet via its public Close button; split study toggles in the rail.
      if (await page.locator('[role="dialog"]').filter({ has: study }).isVisible()) {
        await page.keyboard.press("Escape");
      } else {
        await page.locator(".mushaf-study-close:visible").click();
      }
      await expect(study).not.toBeVisible();
      await expect.poll(() => paper.boundingBox()).toEqual(selectedPaperGeometry);
    });
    test("Mushaf study accessibility @cross-browser", async ({ page }) => {
      await openAppearanceProfile(page, profile);
      await openMushafResource(page, "translation");
      expect((await new AxeBuilder({ page }).include('[data-testid="mushaf-study"]').analyze()).violations).toEqual([]);
    });
    test("Mushaf texture fallbacks and saved appearance @cross-browser", async ({ page }, info) => {
      const { reader, paper } = await openAppearanceProfile(page, profile);
      const selectedPaperGeometry = await paper.boundingBox();
      const paletteBefore = await reader.evaluate((node) =>
        getComputedStyle(node).getPropertyValue("--primary").trim(),
      );
      for (const fallback of ["off", "high-contrast", "reduce-transparency"]) {
        await page.locator("html").evaluate((node, fallback) => {
          if (fallback === "off") node.dataset.paperTexture = "off";
          else node.classList.add(fallback);
        }, fallback);
        await expect(reader).toHaveCSS("background-image", "none");
        expect(await paper.boundingBox()).toEqual(selectedPaperGeometry);
        await page.locator("html").evaluate((node, fallback) => {
          node.dataset.paperTexture = "on";
          node.classList.remove(fallback);
        }, fallback);
      }
      await expect(reader).toHaveCSS("background-image", /paper-grain/);
      expect(await reader.evaluate((node) => getComputedStyle(node).getPropertyValue("--primary").trim())).toBe(
        paletteBefore,
      );
      const options = await openMushafOptions(page, "appearance");
      await expect(options).toBeVisible();
      expect(await options.evaluate((node) => getComputedStyle(node).backgroundColor)).toBe(
        await reader.evaluate((node) => getComputedStyle(node).backgroundColor),
      );
      await page.screenshot({ path: info.outputPath("appearance-options.png") });
      await page.keyboard.press("Escape");
      await page.goto("/#/settings");
      if (!(await page.getByTestId("theme-option-dark").isVisible()))
        await page.getByTestId("settings-sub-appearance").click();
      await page.getByTestId("theme-option-dark").click();
      await expect(page.locator("html")).toHaveClass(/theme-dark/);
      await page.goto(profile.host === "wird" ? "/#/quran/42" : "/#/azkar/friday-kahf/1");
      if (profile.host === "surah") await page.getByTestId("reader-mushaf-button").click();
      await expect(reader).toHaveClass(
        new RegExp(`theme-${profile.palette === "follow-app" ? "dark" : profile.palette}`),
      );
      await expect(reader).toHaveCSS(
        "background-color",
        profile.palette === "light"
          ? "rgb(242, 240, 235)"
          : profile.palette === "oled"
            ? "rgb(0, 0, 0)"
            : "rgb(13, 13, 13)",
      );
    });
  });
}
