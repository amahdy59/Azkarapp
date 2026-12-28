import { expect, type Locator, type Page, type TestInfo } from "@playwright/test";

export const MUSHAF_HOVER_SCENARIOS = [
  { theme: "midnight", material: "solid", width: 1440 },
  { theme: "dark", material: "solid", width: 1440 },
  { theme: "light", material: "solid", width: 1440 },
  { theme: "midnight", material: "glass", width: 1440 },
  { theme: "light", material: "glass", width: 1440 },
  { theme: "dark", material: "solid", width: 1024, scale: 2 },
  { theme: "midnight", material: "glass", width: 1440, highContrast: true },
  { theme: "light", material: "glass", width: 1440, reduceTransparency: true },
  { theme: "midnight", material: "solid", width: 1440, mushafTheme: "oled" },
  { theme: "midnight", material: "solid", width: 1440, forcedColors: true },
] as const;

export const MUSHAF_RAIL_GROUPS = [{ name: "tools", tools: ["page-bookmark", "word-meanings", "study"] }] as const;

// Resolve modern CSS colours through the browser, including color-mix().
async function contrast(surface: Locator) {
  return surface.evaluate((element) => {
    const style = getComputedStyle(element);
    const context = document.createElement("canvas").getContext("2d")!;
    const luminance = (color: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const rgba = context.getImageData(0, 0, 1, 1).data;
      if (rgba[3] !== 255) throw new Error(`Expected opaque control paint: ${color}`);
      return [...rgba].slice(0, 3).reduce((sum, channel, index) => {
        const value = channel / 255;
        return (
          sum + [0.2126, 0.7152, 0.0722][index]! * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
        );
      }, 0);
    };
    // Quiet phone controls intentionally share the opaque Mushaf paper behind
    // a transparent resting pill. Measure the actual paper/ink pair.
    const background =
      style.backgroundColor === "rgba(0, 0, 0, 0)"
        ? style.getPropertyValue("--mushaf-paper").trim()
        : style.backgroundColor;
    const a = luminance(style.color),
      b = luminance(background);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  });
}

export async function expectInteractionContrast(page: Page, button: Locator, surface = button) {
  const name = await button.getAttribute("data-testid");
  await button.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await button.evaluate((node) => node.blur());
  await expect.poll(() => contrast(surface), { message: `${name}: resting text contrast` }).toBeGreaterThanOrEqual(4.5);
  const restingBackground = await surface.evaluate((node) => getComputedStyle(node).backgroundColor);
  const forcedColors = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
  await button.hover();
  if (!forcedColors) {
    await expect
      .poll(() => surface.evaluate((node) => getComputedStyle(node).backgroundColor), {
        message: `${name}: hover differs from persistent selection/rest`,
      })
      .not.toBe(restingBackground);
  }
  await expect.poll(() => contrast(surface), { message: `${name}: hover text contrast` }).toBeGreaterThanOrEqual(4.5);
  await page.mouse.down();
  try {
    await expect
      .poll(() => contrast(surface), { message: `${name}: pressed text contrast` })
      .toBeGreaterThanOrEqual(4.5);
  } finally {
    // Release outside the control so checking :active does not invoke its action.
    await page.mouse.move(0, 0);
    await page.mouse.up();
  }
  // A native Tab between text inputs stays inside the page even when the OS
  // skips buttons. Transfer that keyboard focus to the exact control under
  // inspection; separate tests retain ordinary sequential-navigation coverage.
  await page.evaluate(() => {
    for (const edge of ["start", "end"]) {
      const input = document.createElement("input");
      input.dataset.interactionFocusProbe = edge;
      input.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0";
      document.body.append(input);
      if (edge === "start") input.focus({ preventScroll: true });
    }
  });
  try {
    await page.keyboard.press("Tab");
    await expect(page.locator('[data-interaction-focus-probe="end"]')).toBeFocused();
    await button.focus();
  } finally {
    await page.locator("[data-interaction-focus-probe]").evaluateAll((nodes) => nodes.forEach((node) => node.remove()));
  }
  await expect(button).toBeFocused();
  expect(await button.evaluate((node) => node.matches(":focus-visible"))).toBe(true);
  // Keyboard focus uses its own ring while retaining the resting/selected fill.
  await expect
    .poll(() => surface.evaluate((node) => getComputedStyle(node).backgroundColor), {
      message: `${name}: focus preserves selection and uses a separate ring`,
    })
    .toBe(restingBackground);
  await expect
    .poll(() => contrast(surface), { message: `${name}: keyboard focus text contrast` })
    .toBeGreaterThanOrEqual(4.5);
  expect(
    await button.evaluate((node) => {
      const style = getComputedStyle(node);
      return parseFloat(style.outlineWidth) > 0 || style.boxShadow !== "none";
    }),
  ).toBe(true);
  if (!forcedColors) {
    const ring = await button.evaluate((node) => {
      const css = getComputedStyle(node);
      const canvas = document.createElement("canvas").getContext("2d")!;
      const luminance = (color: string) => {
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3).reduce((sum, channel, i) => {
          const v = channel / 255;
          return sum + [0.2126, 0.7152, 0.0722][i]! * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        }, 0);
      };
      const paper = css.getPropertyValue("--mushaf-paper");
      const a = luminance(css.outlineColor),
        b = luminance(paper);
      const box = node.getBoundingClientRect();
      const extent = parseFloat(css.outlineWidth) + parseFloat(css.outlineOffset);
      let clipped =
        box.left - extent < 0 ||
        box.right + extent > innerWidth ||
        box.top - extent < 0 ||
        box.bottom + extent > innerHeight;
      for (let parent = node.parentElement; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent),
          bounds = parent.getBoundingClientRect();
        if (/(auto|scroll|hidden|clip)/.test(style.overflowX))
          clipped ||= box.left - extent < bounds.left - 1 || box.right + extent > bounds.right + 1;
        if (/(auto|scroll|hidden|clip)/.test(style.overflowY))
          clipped ||= box.top - extent < bounds.top - 1 || box.bottom + extent > bounds.bottom + 1;
      }
      return { width: parseFloat(css.outlineWidth), ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), clipped };
    });
    expect(ring.width).toBeGreaterThanOrEqual(3);
    expect(ring.ratio).toBeGreaterThanOrEqual(3);
    expect(ring.clipped, `${name}: complete focus ring stays visible`).toBe(false);
  }
  await button.hover();
  await expect(button).toBeFocused();
  if (forcedColors) {
    await expect.poll(() => contrast(surface)).toBeGreaterThanOrEqual(4.5);
    expect(await button.evaluate((node) => parseFloat(getComputedStyle(node).outlineWidth))).toBeGreaterThanOrEqual(3);
  } else {
    await expect.poll(() => surface.evaluate((node) => getComputedStyle(node).backgroundColor)).toBe(restingBackground);
  }
}

export async function captureControl(page: Page, control: Locator, path: string) {
  const bounds = (await control.boundingBox())!;
  // Include the external keyboard ring, which an element-only crop would cut.
  await page.screenshot({
    path,
    clip: { x: bounds.x - 6, y: bounds.y - 6, width: bounds.width + 12, height: bounds.height + 12 },
  });
}

export async function runRailContrastSpec({
  language,
  scenario,
  group,
  page,
  info,
}: {
  language: "ar" | "en";
  scenario: (typeof MUSHAF_HOVER_SCENARIOS)[number];
  group: (typeof MUSHAF_RAIL_GROUPS)[number];
  page: Page;
  info: TestInfo;
}) {
  await page.setViewportSize({ width: scenario.width, height: 1000 });
  if ("forcedColors" in scenario) await page.emulateMedia({ forcedColors: "active" });
  await page.addInitScript(
    ({ language, scenario }) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language,
            themeMode: scenario.theme,
            appMaterial: scenario.material,
            reduceMotion: true,
            highContrast: "highContrast" in scenario,
            reduceTransparency: "reduceTransparency" in scenario,
          },
          profile: { isGuest: true },
          mushafTheme: "mushafTheme" in scenario ? scenario.mushafTheme : "follow-app",
          mushafLayout: "single",
        }),
      );
    },
    { language, scenario },
  );
  await page.goto("/#/quran/42");
  const rail = page.getByTestId("mushaf-tool-rail");
  await expect(rail).toBeVisible();
  if ("scale" in scenario)
    await page.locator("html").evaluate((node) => {
      node.style.fontSize = "200%";
    });
  for (const tool of group.tools) {
    const button = rail.locator(`[data-tool="${tool}"]`);
    await expect(button).toBeEnabled();
    await expectInteractionContrast(page, button);
    if ((await button.getAttribute("aria-checked")) !== null) {
      await button.click();
      await expect(button).toHaveAttribute("aria-checked", "true");
      await expectInteractionContrast(page, button);
      await button.click();
      await expect(button).toHaveAttribute("aria-checked", "false");
    }
  }
  for (const id of ["mushaf-rail-listen", "mushaf-settings-trigger"]) {
    const outer = page.getByTestId(id);
    await expect(outer).toBeEnabled();
    await expectInteractionContrast(page, outer, outer.locator(".mushaf-furniture-pill"));
  }
  await page.getByTestId("mushaf-rail-listen").hover();
  await page.getByTestId("mushaf-rail-listen").evaluate((node) => node.blur());
  await page.screenshot({ path: info.outputPath("rail-primary-hover.png") });
}
