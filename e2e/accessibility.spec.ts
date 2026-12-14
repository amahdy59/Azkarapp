import { openProgress } from "./helpers/open-progress";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { chooseProgressOption } from "./helpers/progress";
import { t } from "../src/app/i18n";

async function enterEnglishGuestMode(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.getByTestId("language-option-en").click();
  await page.getByTestId("confirm-language").click();
  await page.getByTestId("onboarding-get-started").click();
  await page.getByTestId("first-use-setup").getByTestId("modal-close-button").click();
  // Tier-agnostic: the shell mounts BottomNav, NavRail or NavSidebar by width.
  await expect(page.getByRole("navigation")).toBeVisible();
}

async function expectNoWcagViolations(page: import("@playwright/test").Page) {
  await page.evaluate(() => document.fonts.ready);
  // axe-core v4 cannot resolve CSS custom-property chains through Tailwind v4's
  // @theme inline indirection, so its color-contrast rule produces false positives
  // (it reports ~1:1 contrast for elements whose actual getComputedStyle-computed
  // contrast is well above 4.5:1). We disable the axe rule and run a separate
  // getComputedStyle-based contrast check that uses the browser's real cascade.
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .disableRules(["color-contrast"])
    .analyze();
  expect(results.violations).toEqual([]);

  // Verify actual contrast ratios using the browser's computed color values.
  const contrastViolations = await page.evaluate(() => {
    const MIN_NORMAL = 4.5;
    const MIN_LARGE = 3.0;
    const _canvas = document.createElement("canvas");
    _canvas.width = 1;
    _canvas.height = 1;
    const _ctx = _canvas.getContext("2d", { willReadFrequently: true });

    function parseRgba(s: string): [number, number, number, number] {
      if (!_ctx) return [0, 0, 0, 1];
      _ctx.clearRect(0, 0, 1, 1);
      _ctx.fillStyle = s;
      _ctx.fillRect(0, 0, 1, 1);
      const data = _ctx.getImageData(0, 0, 1, 1).data;
      return [data[0]!, data[1]!, data[2]!, data[3]! / 255];
    }
    function blend(fg: [number, number, number, number], bg: [number, number, number]): [number, number, number] {
      const a = fg[3];
      return [
        Math.round(fg[0] * a + bg[0] * (1 - a)),
        Math.round(fg[1] * a + bg[1] * (1 - a)),
        Math.round(fg[2] * a + bg[2] * (1 - a)),
      ];
    }
    function lum(r: number, g: number, b: number) {
      return [r, g, b]
        .map((c) => {
          const s = c / 255;
          return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        })
        .reduce((a, v, i) => a + [0.2126, 0.7152, 0.0722][i]! * v, 0);
    }
    function cr(fg: [number, number, number], bg: [number, number, number]) {
      const [l1, l2] = [lum(...fg), lum(...bg)];
      return ((l1 > l2 ? l1 : l2) + 0.05) / ((l1 > l2 ? l2 : l1) + 0.05);
    }
    function opaqueBg(el: Element): [number, number, number] {
      let n: Element | null = el;
      let currentBg: [number, number, number] = [255, 255, 255];
      while (n) {
        const [r, g, b, a] = parseRgba(getComputedStyle(n).backgroundColor);
        if (a > 0) {
          currentBg = blend([r, g, b, a], currentBg);
          if (a >= 0.99) return currentBg;
        }
        n = n.parentElement;
      }
      return currentBg;
    }
    const fails: string[] = [];
    for (const el of Array.from(
      document.querySelectorAll<HTMLElement>("p:not(:empty), h1, h2, h3, h4, button, a[href]"),
    )) {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const cs = getComputedStyle(el);
      const fgRaw = parseRgba(cs.color);
      const opacity = +cs.opacity;
      const fg = blend([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * opacity], opaqueBg(el.parentElement ?? el));
      const bg = opaqueBg(el);
      const ratio = cr(fg, bg);
      if (fg[0] === bg[0] && fg[1] === bg[1] && fg[2] === bg[2]) continue;
      const fs = parseFloat(cs.fontSize);
      const fw = parseInt(cs.fontWeight, 10);
      const isLarge = fs >= 18.67 || (fs >= 14 && fw >= 700);
      if (ratio < (isLarge ? MIN_LARGE : MIN_NORMAL)) {
        const label = el.getAttribute("aria-label") || el.textContent?.trim().substring(0, 40) || el.tagName;
        fails.push(`"${label}" ratio=${ratio.toFixed(2)} fg=rgb(${fg}) bg=rgb(${bg})`);
      }
    }
    return fails;
  });
  expect(contrastViolations, `Color contrast violations:\n${contrastViolations.join("\n")}`).toEqual([]);
}

/**
 * A screen that is still mounting reports every control at 0x0, which by size
 * alone is indistinguishable from a real violation — one run of this suite
 * failed with 116 controls at 0x0 on a screen that was simply not laid out yet.
 * Polling separates the two: a genuinely undersized control keeps failing until
 * the timeout, so nothing real is masked, while the mount race resolves on the
 * next attempt. Same approach as the Phase 14 bounding-box fix in
 * reader-microinteractions.spec.ts.
 */
async function expectVisibleInteractiveTargetsAtLeast44px(page: import("@playwright/test").Page, screenName: string) {
  await expect(async () => {
    const undersized = await page
      .locator(
        'button:visible, a[href]:visible, input:visible, select:visible, [role="button"]:visible, [role="tab"]:visible, [role="radio"]:visible, [role="switch"]:visible',
      )
      .evaluateAll((nodes) => {
        const uniqueNodes = [...new Set(nodes)] as HTMLElement[];
        return uniqueNodes.flatMap((node) => {
          const ownBounds = node.getBoundingClientRect();
          const associatedLabel =
            node instanceof HTMLInputElement || node instanceof HTMLSelectElement
              ? node.labels?.item(0)?.getBoundingClientRect()
              : null;
          const targetBounds =
            associatedLabel && associatedLabel.width >= ownBounds.width && associatedLabel.height >= ownBounds.height
              ? associatedLabel
              : ownBounds;

          if (targetBounds.width >= 44 && targetBounds.height >= 44) return [];

          return [
            {
              label:
                node.getAttribute("aria-label") ||
                node.getAttribute("title") ||
                node.textContent?.replace(/\s+/g, " ").trim() ||
                node.tagName,
              tag: node.tagName,
              width: Math.round(targetBounds.width),
              height: Math.round(targetBounds.height),
            },
          ];
        });
      });

    expect(undersized, `${screenName} has interactive targets below the 44px product standard`).toEqual([]);
  }).toPass({ timeout: 15_000 });
}

test("initial flow has no automatically detectable WCAG A/AA violations", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#main-content")).toBeVisible();
  // Wait for the splash screen to finish by looking for the Language screen content
  await expect(page.getByRole("heading", { name: t("ar", "onboarding.chooseLanguage") })).toBeVisible();
  await expectNoWcagViolations(page);
});

test("skip link moves keyboard focus to the main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});

test("reduced motion reveals the skip link immediately when focused", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: t("ar", "onboarding.chooseLanguage") })).toBeVisible();
  await page.locator("html").evaluate((element) => element.classList.add("reduce-motion"));

  const skipLink = page.locator(".skip-link");
  const hiddenBounds = await skipLink.boundingBox();
  expect((hiddenBounds?.y ?? 1) + (hiddenBounds?.height ?? 0)).toBeLessThanOrEqual(0);
  await skipLink.focus();
  await expect(skipLink).toBeFocused();
  await expect.poll(async () => (await skipLink.boundingBox())?.y ?? -1).toBeGreaterThanOrEqual(0);
});

for (const language of ["ar", "en"] as const) {
  test(`marketing landing page follows ${language} settings and passes the accessibility scan`, async ({ page }) => {
    await page.addInitScript(
      (language) => localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language } })),
      language,
    );
    await page.goto("/?view=landing");
    await expect(
      page.getByRole("heading", {
        name: language === "ar" ? "داوم على أذكارك اليومية." : "Build a lasting azkar habit.",
      }),
    ).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator("html")).toHaveAttribute("dir", language === "ar" ? "rtl" : "ltr");
    await expectNoWcagViolations(page);
  });
}

test("search results expose concise accessible names", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await page.getByTestId("nav-azkar").click();
  const searchInput = page.getByRole("textbox", { name: "Search azkar and duas" });
  if (page.viewportSize()!.width < 600)
    await page.getByTestId("library-filter-disclosure").locator(".responsive-filter-trigger").click();
  await searchInput.fill("sleep");
  await searchInput.press("Enter");

  const results = page.getByTestId("search-result");
  await expect(results.first()).toBeVisible();
  const names = await results.evaluateAll((buttons) =>
    buttons.map((button) => button.getAttribute("aria-label") ?? ""),
  );
  expect(names.every((name) => name.length > 0 && name.length < 120)).toBe(true);
});

test("library filtering announces the collection result count", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await page.getByTestId("nav-azkar").click();
  if (page.viewportSize()!.width < 600)
    await page.getByTestId("library-filter-disclosure").locator(".responsive-filter-trigger").click();
  await page.getByRole("textbox", { name: "Search azkar and duas" }).fill("sleep");

  await expect(page.getByTestId("library-filter-status")).toHaveText("1 collection matches “sleep”");
  await expect(page.getByTestId("library-filter-status")).toHaveAttribute("aria-live", "polite");
});

test("Progress tabs expose a logical level-two heading in every view", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await openProgress(page);

  const period = page.getByRole("combobox", { name: "Date range", exact: true, includeHidden: true });
  for (const value of ["day", "week", "month", "year"] as const) {
    await chooseProgressOption(period, value);
    await expect(page.getByTestId("progress-primary-heading").and(page.getByRole("heading", { level: 2 }))).toHaveRole(
      "heading",
    );
  }
});

test("home and settings flows have no automatically detectable WCAG A/AA violations", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await expectNoWcagViolations(page);

  if (await page.getByTestId("nav-more").isVisible()) {
    await page.getByTestId("nav-more").click();
    await page.getByRole("button", { name: /^Settings/ }).click();
  } else {
    await page.getByTestId("nav-settings").click();
  }
  await expect(page.getByRole("heading", { name: "Settings", exact: true })).toBeVisible();
  await expect(page.getByTestId("settings-sub-appearance")).toBeVisible();
  await expectNoWcagViolations(page);

  await page.getByRole("button", { name: "Accessibility", exact: true }).click();
  await expect(page.getByRole("heading", { name: /^Accessibility(?: settings)?$/ })).toBeVisible();
  await expectNoWcagViolations(page);
});

test("visible settings controls meet the 44px minimum touch target", async ({ page }) => {
  await enterEnglishGuestMode(page);
  if (await page.getByTestId("nav-more").isVisible()) {
    await page.getByTestId("nav-more").click();
    await page.getByRole("button", { name: /^Settings/ }).click();
  } else {
    await page.getByTestId("nav-settings").click();
  }
  await page.getByRole("button", { name: "Accessibility", exact: true }).click();
  await expect(page.getByRole("heading", { name: /^Accessibility(?: settings)?$/ })).toBeVisible();

  const undersized = await page
    .locator("button:visible, a:visible, input:visible, select:visible")
    .evaluateAll((nodes) =>
      nodes.flatMap((node) => {
        // The settings route retains outgoing chrome during its finite
        // transition. Measure only the controls still rendered at this frame.
        if (!node.checkVisibility() || node.closest('[aria-hidden="true"], [inert]')) return [];
        const rect = node.getBoundingClientRect();
        if (Math.round(rect.width) >= 44 && Math.round(rect.height) >= 44) {
          return [];
        }
        return [
          {
            label: node.getAttribute("aria-label") || node.textContent?.trim() || node.tagName,
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          },
        ];
      }),
    );

  expect(undersized).toEqual([]);
});

test("visible core-flow controls meet the 44px product touch-target standard", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await expectVisibleInteractiveTargetsAtLeast44px(page, "Home");

  await page.getByTestId("nav-azkar").click();
  await expect(page.getByRole("heading", { name: "Azkar Library", exact: true })).toBeVisible();
  await expectVisibleInteractiveTargetsAtLeast44px(page, "Azkar Library");

  await page.getByTestId("category-card-morning").click();
  await expect(page.getByTestId("reader-screen")).toBeVisible();
  await page.goto("./#/azkar/morning");
  await expect(page.getByTestId("category-overview")).toBeVisible();
  await expectVisibleInteractiveTargetsAtLeast44px(page, "Category");
  await page.getByRole("button", { name: "Start Session", exact: true }).click();
  await expect(page.getByTestId("reader-screen")).toBeVisible();
  await expectVisibleInteractiveTargetsAtLeast44px(page, "Reader");

  await page.getByTestId("reader-benefit-dock-button").click();
  const benefitSheet = page.getByTestId("reference-sheet");
  await expect(benefitSheet).toBeVisible();
  await expect(benefitSheet.getByRole("heading", { name: "Hadith text", exact: true })).toHaveCount(1);
  await expectVisibleInteractiveTargetsAtLeast44px(page, "Benefit sheet");
});

test("dialogs have no automatically detectable WCAG A/AA violations", async ({ page }) => {
  await enterEnglishGuestMode(page);

  // Settings dialog
  if (await page.getByTestId("nav-more").isVisible()) {
    await page.getByTestId("nav-more").click();
    await page.getByRole("button", { name: /^Settings/ }).click();
  } else {
    await page.getByTestId("nav-settings").click();
  }
  await page.getByRole("button", { name: "Privacy & terms" }).click();
  await expect(page.getByRole("heading", { name: "Privacy & terms" })).toBeVisible();

  // Privacy sheet opens a dialog conceptually in some viewports, but here we test the panel
  await expectNoWcagViolations(page);
});

test("theme emulation (forced colors/high contrast) has no automatically detectable WCAG A/AA violations", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark", forcedColors: "active" });
  await enterEnglishGuestMode(page);
  await expectNoWcagViolations(page);
});

test("custom counter has no automatically detectable WCAG A/AA violations", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await page.getByTestId("nav-settings").click();
  await page.getByTestId("settings-sub-appearance").click();
  await page.getByTestId("theme-option-light").click();
  await page.goto("/#/counter");
  await expect(page.getByRole("heading", { name: "Masbaha" })).toBeVisible();
  await expectNoWcagViolations(page);
});

test("Light Home keeps Qibla and Masbaha copy on the on-media palette", async ({ page }) => {
  await page.setViewportSize({ width: 834, height: 1112 });
  await enterEnglishGuestMode(page);
  await page.getByTestId("nav-settings").click();
  await page.getByTestId("settings-sub-appearance").click();
  await page.getByTestId("theme-option-light").click();
  await page
    .getByRole("radiogroup", { name: "App appearance", exact: true })
    .getByRole("radio", { name: "Glass", exact: true })
    .click();
  await page.goto("/#/home");

  for (const testId of ["home-qibla-control", "home-tool-masbaha"]) {
    const tool = page.getByTestId(testId);
    await expect(tool).toBeVisible();
    const surface = testId === "home-qibla-control" ? page.getByTestId("home-prayer-interval") : tool;
    await expect(surface).toHaveClass(/home-glass-surface/);

    const colors = await tool.evaluate((element) => {
      const title = element.querySelector<HTMLElement>(".text-foreground");
      const detail = element.querySelector<HTMLElement>(".text-muted-foreground");
      return {
        title: title ? getComputedStyle(title).color : "",
        detail: detail ? getComputedStyle(detail).color : "",
      };
    });
    expect(colors.title).toBe("rgb(255, 255, 255)");
    expect(colors.detail).toBe("rgba(255, 255, 255, 0.9)");
  }
});

test("audio voice choices use the rounded themed menu in Light mode", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await page.getByTestId("nav-settings").click();
  await page.getByTestId("settings-sub-appearance").click();
  await page.getByTestId("theme-option-light").click();
  await page.goto("/#/settings/audio");

  const trigger = page.getByRole("combobox", { name: "Azkar and dua voice" });
  await expect(trigger).toBeVisible();
  await expect(page.locator("select")).toHaveCount(0);
  await trigger.click();

  const menu = page.locator('[data-slot="select-content"]');
  const option = page.getByRole("option", { name: "Muhammad Moataz" });
  await expect(menu).toBeVisible();
  await expect(option).toBeVisible();
  expect(parseFloat(await menu.evaluate((element) => getComputedStyle(element).borderRadius))).toBeGreaterThanOrEqual(
    16,
  );
  expect(parseFloat(await option.evaluate((element) => getComputedStyle(element).borderRadius))).toBeGreaterThanOrEqual(
    12,
  );
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expectNoWcagViolations(page);
});

test("More and Qibla have no automatically detectable WCAG A/AA violations", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await page.getByTestId("nav-settings").click();
  await page.getByTestId("settings-sub-appearance").click();
  await page.getByTestId("theme-option-light").click();
  await page.goto("/#/home");
  if (await page.getByTestId("nav-more").isVisible()) {
    await page.getByTestId("nav-more").click();
    await expect(page.getByRole("heading", { name: "More", exact: true })).toBeVisible();
    await expectNoWcagViolations(page);
    await page.getByRole("button", { name: /^Qibla/ }).click();
  } else {
    await page.goto("/#/qibla");
  }
  await expect(page.getByRole("heading", { name: "Qibla", exact: true })).toBeVisible();
  await expectNoWcagViolations(page);
});

test("Friday mode has no automatically detectable WCAG A/AA violations", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await page.goto("/#/friday");
  await expect(page.getByRole("heading", { name: /Friday Companion/i })).toBeVisible();
  await expectNoWcagViolations(page);
});

test("Saved zikr has no automatically detectable WCAG A/AA violations", async ({ page }) => {
  await enterEnglishGuestMode(page);
  await page.getByTestId("nav-azkar").click();
  await page.getByTestId("library-section-saved").click();
  await expect(page.getByRole("heading", { name: "Nothing saved yet" })).toBeVisible();
  await expectNoWcagViolations(page);
});
