import { openMushafOptions } from "./helpers/mushaf-options";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { chooseWirdOption } from "./helpers/wird";
import { t } from "../src/app/i18n";

test.beforeEach(async ({ page }) => {
  // The reader no longer talks to api.quran.com at all; blocking the remote
  // page fonts, including bundled daily fonts, keep this fallback suite deterministic.
  await page.route("https://verses.quran.foundation/**", (route) => route.abort());
  await page.route("**/fonts/qcf-v2/**", (route) => route.abort());
  await page.addInitScript(() => {
    window.localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    window.localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "ar", themeMode: "midnight", forceRtl: false, reduceMotion: true },
        profile: { displayName: "Guest", lastPhoneNumber: "", isGuest: true },
        completed: { morning: [], evening: [], before_sleep: [] },
        sessions: [],
        khatmahPage: 42,
        quranReadingPosition: { page: 42, surahNumber: 2, ayahNumber: 256, juzNumber: 3 },
        quranWirdPlan: { kind: "daily", dailyPages: 4 },
        wirdHistory: {},
      }),
    );
  });

  await page.goto("/#/quran-wird");
  await expect(page.getByRole("status", { name: "Loading Azkar" })).toHaveCount(0, { timeout: 5000 });
});

test("aligns the reading cards and makes plan editing visible", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const today = page.locator('section[aria-labelledby="wird-today-title"]');
  const plan = page.locator('section[aria-labelledby="wird-plan-title"]');
  const edit = page.getByTestId("wird-edit-plan");
  await expect(edit).toBeVisible();
  await expect(edit.locator("svg")).toHaveAttribute("aria-hidden", "true");
  const todayBox = await today.boundingBox();
  const planBox = await plan.boundingBox();
  expect(Math.abs(todayBox!.height - planBox!.height)).toBeLessThanOrEqual(1);
  expect((await edit.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.setViewportSize({ width: 320, height: 700 });
  await expect(edit).toBeVisible();
  await edit.click();
  await expect(page.getByRole("combobox", { name: "خطة القراءة", exact: true })).toBeVisible();
});

test("keeps progress in the Wird overview and turns one semantic page by swipe, key, or button", async ({ page }) => {
  await expect
    .poll(() =>
      page.evaluate(() =>
        performance.getEntriesByType("resource").some((entry) => entry.name.includes("/data/mushaf/42.json")),
      ),
    )
    .toBe(true);
  const progress = page.getByRole("progressbar", { name: t("ar", "mushaf.todayReadingTitle"), exact: true });
  await expect(progress).toHaveAttribute("dir", "rtl");
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
  await expect(progress).toHaveAttribute("aria-valuemax", "4");
  await expect(progress).toHaveAttribute("aria-valuetext", t("ar", "mushaf.noPagesReadToday"));
  await expect(page.getByRole("navigation", { name: /التنقل (السفلي|الرئيسي)/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "هذا الأسبوع" }).getByRole("listitem").first()).toContainText("السبت");
  const arabicAlignments = await page
    .getByTestId("quran-wird-content")
    .locator("h2, p, label")
    .evaluateAll((elements) =>
      elements
        .filter((element) => /[\u0600-\u06ff]/.test(element.textContent ?? ""))
        .map((element) => getComputedStyle(element).textAlign),
    );
  expect(new Set(arabicAlignments)).toEqual(new Set(["right"]));

  await page.setViewportSize({ width: 320, height: 700 });
  await page.getByRole("button", { name: "متابعة القراءة" }).click();
  const mushafPage = page.getByRole("article", { name: "صفحة ٤٢" });
  const pageNavigation = page.getByRole("navigation", { name: "التنقل بين صفحات المصحف" });
  await expect(mushafPage).toBeVisible();
  const backIcon = page.getByTestId("mushaf-top-left-back").locator("svg");
  // The Arabic back control sits on the right edge and uses a physical right
  // arrow, independent of the printed page's always-RTL text direction.
  await expect(backIcon).not.toHaveAttribute("data-rtl-flip", "");
  await expect(backIcon).toHaveCSS("transform", "none");
  await expect(pageNavigation).toBeAttached();
  await expect(page.getByRole("navigation", { name: /التنقل (السفلي|الرئيسي)/ })).toHaveCount(0);
  const initialBox = await mushafPage.boundingBox();
  // The Mushaf is the whole screen: no card, no gutter, no letterbox.
  expect(initialBox?.x ?? 99).toBeLessThanOrEqual(1);
  expect(initialBox?.width ?? 0).toBeGreaterThanOrEqual(319);
  expect(initialBox?.height ?? 0).toBeGreaterThanOrEqual(690);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);

  // On a phone the settings live one tap behind the overflow button rather than
  // in the bar. The menu stays contextual: theme and page bookmark only. Layout
  // is landscape-only and the retired alternate text view cannot reappear here.
  const pageBookmarkSwitch = page.getByRole("switch", { name: "إضافة إلى علامات الصفحات" });
  if (!(await pageBookmarkSwitch.isVisible())) {
    await mushafPage.click({ position: { x: 160, y: 350 } });
  }
  await expect(pageBookmarkSwitch).toBeVisible();
  const overflowButton = page.getByTestId("mushaf-more-actions");
  await overflowButton.focus();
  await overflowButton.click();
  await openMushafOptions(page, "appearance");
  await expect(page.getByTestId("mushaf-settings-sheet")).toBeVisible();
  await expect(page.getByText("تخطيط الصفحة")).toHaveCount(0);
  await expect(page.getByText("مكان شريط الأدوات")).toHaveCount(0);
  await expect(page.getByText("قراءة مريحة")).toHaveCount(0);
  await page.keyboard.press("Escape");
  const lines = mushafPage.locator("[data-mushaf-line-content]");
  await expect(mushafPage.locator("[data-mushaf-column] > div")).toHaveCount(15);
  const footerSeparation = await mushafPage.evaluate((article) => {
    const slots = [...article.querySelectorAll<HTMLElement>("[data-mushaf-column] > div")];
    const folio = article
      .closest("[data-mushaf-reader]")
      ?.querySelector<HTMLElement>("[data-testid='mushaf-furniture-page-btn']");
    const finalSlot = slots.at(-1);
    if (!folio || !finalSlot) return null;
    return {
      finalLineBottom: finalSlot.getBoundingClientRect().bottom,
      folioTop: folio.getBoundingClientRect().top,
      folioWidth: folio.getBoundingClientRect().width,
      folioHeight: folio.getBoundingClientRect().height,
    };
  });
  expect(footerSeparation).not.toBeNull();
  expect(footerSeparation!.folioTop).toBeGreaterThan(footerSeparation!.finalLineBottom);
  expect(footerSeparation!.folioWidth).toBeGreaterThanOrEqual(44);
  expect(footerSeparation!.folioHeight).toBeGreaterThanOrEqual(44);
  // No line may paint outside the slot it sits in — overlong lines are scaled
  // down to fit, never clipped at the page edge.
  const bleed = await lines.evaluateAll((elements) =>
    elements.flatMap((element) => {
      const slot = element.parentElement?.getBoundingClientRect();
      const painted = element.getBoundingClientRect();
      return slot ? [painted.width - slot.width, painted.height - slot.height] : [];
    }),
  );
  expect(bleed.filter((delta) => delta > 1)).toEqual([]);
  const lineRectsBefore = await lines.evaluateAll((elements) =>
    elements.map((element, _index, allLines) => {
      const rect = element.getBoundingClientRect();
      return [rect.width, rect.y - allLines[0]!.getBoundingClientRect().y];
    }),
  );
  const difficultWords = page.getByRole("switch", { name: "معاني الكلمات" });
  await expect(difficultWords).toHaveAttribute("aria-checked", "false");
  await difficultWords.click();
  await expect(difficultWords).toHaveAttribute("aria-checked", "true");
  // Ghareeb glosses now cover all 114 surahs, not the eight the azkar reader
  // bundles, so this page carries well more than the three it used to.
  await expect(page.getByRole("button", { name: /معنى كلمة/ }).first()).toBeVisible();
  expect(await page.getByRole("button", { name: /معنى كلمة/ }).count()).toBeGreaterThanOrEqual(3);
  const lineRectsAfter = await lines.evaluateAll((elements) =>
    elements.map((element, _index, allLines) => {
      const rect = element.getBoundingClientRect();
      return [rect.width, rect.y - allLines[0]!.getBoundingClientRect().y];
    }),
  );
  expect(lineRectsAfter).toEqual(lineRectsBefore);

  // QCF draws private-use glyphs, so ayah actions must expose the canonical
  // Unicode text rather than relying on selection-copy from the paper.
  await page.getByRole("button", { name: "فتح إجراءات الآية ٢٥٥" }).click({ button: "right" });
  const ayahSheet = page.getByTestId("ayah-interaction-sheet");
  await expect(ayahSheet).toBeVisible();
  if ((await page.viewportSize())!.width < 768) {
    await expect(ayahSheet).toHaveClass(/pb-safe/);
    const drawerColors = await ayahSheet.evaluate((element) => {
      const probe = document.createElement("div");
      probe.style.background = "var(--card)";
      element.append(probe);
      const result = [getComputedStyle(element).backgroundColor, getComputedStyle(probe).backgroundColor];
      probe.remove();
      return result;
    });
    expect(drawerColors[0]).toBe(drawerColors[1]);
  }
  await expect(ayahSheet).toContainText("ٱللَّهُ لَآ إِلَـٰهَ إِلَّا هُوَ");
  await expect(ayahSheet.getByRole("button", { name: "نسخ الآية" })).toBeEnabled();
  const saveAyah = ayahSheet.getByRole("button", { name: t("ar", "reader.saveAyahActionLabel"), exact: true });
  await expect(saveAyah).toHaveAttribute("aria-pressed", "false");
  await saveAyah.click();
  await expect(
    ayahSheet.getByRole("button", { name: t("ar", "reader.savedAyahActionLabel"), exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(ayahSheet.getByRole("status").filter({ hasText: t("ar", "reader.ayahBookmarkSaved") })).toHaveText(
    t("ar", "reader.ayahBookmarkSaved"),
  );
  await ayahSheet.getByRole("button", { name: "إغلاق" }).click();

  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await expect(page.getByText(/ختمة المصحف:/)).toHaveCount(0);

  // Controls remain visible while reading, so orientation and page actions are
  // never hidden behind a discovery tap.
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("article", { name: "صفحة ٤٣" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("article", { name: "صفحة ٤٢" })).toBeVisible();
  const backButton = page.getByRole("button", { name: "رجوع" });
  await backButton.focus();
  await expect(backButton).toBeFocused();
  await page.waitForTimeout(5200);
  await expect(pageNavigation).toBeAttached();
  await expect(page.getByRole("switch", { name: "معاني الكلمات" })).toBeVisible();

  const pageBox = await page.getByRole("article", { name: "صفحة ٤٢" }).boundingBox();
  expect(pageBox).not.toBeNull();
  if (!pageBox) return;
  await page.mouse.move(pageBox.x + pageBox.width * 0.2, pageBox.y + pageBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(pageBox.x + pageBox.width * 0.8, pageBox.y + pageBox.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByRole("article", { name: "صفحة ٤٣" })).toBeVisible();

  // Moving right goes back; the labelled controls keep the same semantics.
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("article", { name: "صفحة ٤٢" })).toBeVisible();
  await pageNavigation.getByRole("button", { name: t("ar", "common.next"), exact: true }).dispatchEvent("click");
  await expect(page.getByRole("article", { name: "صفحة ٤٣" })).toBeVisible();
});

test("offers clear RTL reading choices and free reading without progress tracking", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  // Glass must preserve the reading planner's selected/unselected control states.
  await page.getByTestId("nav-settings").click();
  await page.getByRole("button", { name: /المظهر واللغة/ }).click();
  await page
    .getByRole("radiogroup", { name: "مظهر التطبيق", exact: true })
    .getByRole("radio", { name: "زجاجي", exact: true })
    .click();
  await page.getByTestId("nav-quran").click();
  await page.getByRole("button", { name: "تعديل" }).click();

  const planSelect = page.getByRole("combobox", { name: "خطة القراءة", exact: true });
  await expect(page.getByRole("radio")).toHaveCount(0);
  await expect(page.getByRole("combobox")).toHaveCount(1);
  await expect(planSelect).toContainText("صفحات كل يوم");
  expect((await planSelect.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await planSelect.click();
  const options = page.getByRole("option");
  await expect(options).toHaveCount(4);
  const optionState = await options.evaluateAll((elements) =>
    elements.map((option) => {
      const styles = getComputedStyle(option);
      return {
        direction: styles.direction,
        textAlign:
          getComputedStyle(option.querySelector("span")!).textAlign === "start"
            ? styles.direction === "rtl"
              ? "right"
              : "left"
            : getComputedStyle(option.querySelector("span")!).textAlign,
        minHeight: option.getBoundingClientRect().height,
        backgroundColor: styles.backgroundColor,
        selected: option.getAttribute("aria-selected"),
        check: option.querySelectorAll("svg").length,
      };
    }),
  );
  expect(
    optionState.every(
      ({ direction, textAlign, minHeight }) => direction === "rtl" && textAlign === "right" && minHeight >= 44,
    ),
    JSON.stringify(optionState),
  ).toBe(true);
  expect(optionState[0]?.selected).toBe("true");
  expect(optionState[0]?.check).toBe(1);
  expect(optionState[1]?.check).toBe(0);
  expect(optionState[0]?.backgroundColor).not.toBe(optionState[1]?.backgroundColor);
  await page.keyboard.press("Escape");
  await expect(planSelect).toBeFocused();

  const accessibility = await new AxeBuilder({ page })
    .include('[data-testid="quran-wird-content"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .disableRules(["color-contrast"])
    .analyze();
  expect(accessibility.violations).toEqual([]);

  await chooseWirdOption(page, "ar", "plan", "scheduled");
  await chooseWirdOption(page, "ar", "schedule", "hijriMonth");
  await page.getByRole("button", { name: "حفظ الخطة" }).click();
  await expect(page.getByText("تقدم هذا الشهر")).toBeVisible();
  await expect(page.getByRole("progressbar", { name: /صفحة في خطة/ })).toBeVisible();
  await expect(page.getByText("موضعك في المصحف")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "هذا الأسبوع" })).toHaveCount(0);

  await page.getByRole("button", { name: "تعديل" }).click();
  await chooseWirdOption(page, "ar", "plan", "free");
  await expect(page.getByText(/سيُحفظ موضعك/)).toBeVisible();
  await page.getByRole("button", { name: "حفظ الخطة" }).click();
  await expect(page.getByText("القراءة الحرة مفعّلة")).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "هذا الأسبوع" })).toHaveCount(0);

  await page.getByRole("button", { name: "متابعة القراءة" }).click();
  await expect(page.getByRole("article", { name: "صفحة ٤٢" })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("article", { name: "صفحة ٤٣" })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () => JSON.parse(window.localStorage.getItem("azkarapp.state.v1") ?? "{}").quranReadingPosition?.page,
      ),
    )
    .toBe(43);
  const stored = await page.evaluate(() => JSON.parse(window.localStorage.getItem("azkarapp.state.v1") ?? "{}"));
  expect(stored.quranReadingPosition?.page).toBe(43);
  expect(stored.wirdHistory).toEqual({});
});

test("custom plan presets and section search remain keyboard usable with 44px targets", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.getByRole("button", { name: "تعديل" }).click();
  await chooseWirdOption(page, "ar", "plan", "scheduled");
  await chooseWirdOption(page, "ar", "schedule", "custom");
  const presets = page.getByRole("button", { name: /^[٣٦٩١][٠٨]+ أيام الإتمام$/ });
  await expect(presets).toHaveCount(4);
  for (const preset of await presets.all()) {
    const bounds = await preset.boundingBox();
    expect(bounds!.width).toBeGreaterThanOrEqual(44);
    expect(bounds!.height).toBeGreaterThanOrEqual(44);
  }
  await presets.first().focus();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("أيام الإتمام", { exact: true })).toHaveValue("30");

  await chooseWirdOption(page, "ar", "plan", "repeating");
  const choice = page.getByRole("combobox", { name: /^اختر الجزء/ });
  await choice.focus();
  await page.keyboard.press("Enter");
  const search = page.getByRole("textbox", { name: "ابحث عن جزء..." });
  await expect(search).toBeFocused();
  await search.fill("1");
  const clear = page.getByRole("button", { name: "مسح", exact: true });
  const bounds = await clear.boundingBox();
  expect(Math.round(bounds!.width)).toBeGreaterThanOrEqual(44);
  expect(Math.round(bounds!.height)).toBeGreaterThanOrEqual(44);
  await clear.focus();
  await page.keyboard.press("Enter");
  await expect(search).toHaveValue("");
  await expect(page.getByRole("listbox", { name: "اختر الجزء", exact: true }).getByRole("option")).toHaveCount(30);
  await expect(search).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(choice).toHaveAttribute("aria-expanded", "false");
  await expect(choice).toBeFocused();
});

test("fits a two-page desktop spread with a focused rail and returns to one page in portrait @cross-browser", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole("button", { name: "متابعة القراءة" }).click();

  const article = page.locator("article[data-mushaf-chrome-mode='rail']");
  await expect(article).toBeVisible();
  await expect(page.getByTestId("mushaf-tool-rail")).toBeVisible();
  await expect(page.getByTestId("mushaf-tool-rail")).toHaveAttribute("data-rail-side", "right");
  await expect(article.locator("[data-mushaf-page]")).toHaveCount(2);
  await expect
    .poll(async () =>
      page.locator("[data-mushaf-page]").evaluateAll((pages) => {
        const frames = pages.map((page) =>
          page.querySelector<HTMLElement>(".mushaf-page-frame")?.getBoundingClientRect(),
        );
        const renderModes = pages.map((page) => page.getAttribute("data-mushaf-rendering"));
        return {
          sameMode: renderModes[0] === renderModes[1],
          visible: frames.every((frame) => Boolean(frame && frame.width > 0 && frame.height > 0)),
        };
      }),
    )
    .toEqual({ sameMode: true, visible: true });
  const spreadGeometry = await page.locator("[data-mushaf-page]").evaluateAll((pages) => {
    // Facing paper canvases are equal; each inner ink frame follows its own
    // fitted measure, which differs between pages in the Unicode fallback.
    const frames = pages.map((page) => page.getBoundingClientRect());
    return {
      widthDelta: Math.abs((frames[0]?.width ?? 0) - (frames[1]?.width ?? 0)),
      heightDelta: Math.abs((frames[0]?.height ?? 0) - (frames[1]?.height ?? 0)),
      pages: pages.map((page) => ({
        mode: page.getAttribute("data-mushaf-rendering"),
        frame: page.querySelector(".mushaf-page-frame")!.getBoundingClientRect().toJSON(),
        measure: (page as HTMLElement).style.getPropertyValue("--mushaf-measure"),
      })),
      inkContained: pages.every((page) => {
        const paper = page.getBoundingClientRect();
        const ink = page.querySelector(".mushaf-page-frame")!.getBoundingClientRect();
        return ink.left >= paper.left && ink.right <= paper.right && ink.top >= paper.top && ink.bottom <= paper.bottom;
      }),
    };
  });
  await page.screenshot({ path: testInfo.outputPath("spread-geometry.png") });
  expect(spreadGeometry.widthDelta, JSON.stringify(spreadGeometry)).toBeLessThanOrEqual(1);
  expect(spreadGeometry.heightDelta).toBeLessThanOrEqual(1);
  expect(spreadGeometry.inkContained).toBe(true);
  const widestWordGap = await article.locator("[data-mushaf-line-content]").evaluateAll((lines) =>
    Math.max(
      0,
      ...lines.flatMap((line) => {
        const words = Array.from(line.children)
          .map((word) => word.getBoundingClientRect())
          .sort((a, b) => a.x - b.x);
        return words.slice(1).map((word, index) => word.left - words[index]!.right);
      }),
    ),
  );
  expect(widestWordGap).toBeLessThanOrEqual(8);
  for (const viewport of [
    { width: 1600, height: 834 },
    { width: 1920, height: 1080 },
  ]) {
    await page.setViewportSize(viewport);
    await expect
      .poll(async () =>
        page.locator(".mushaf-page-frame").evaluateAll(
          (frames) =>
            frames.length === 2 &&
            frames.every((frame) => {
              const bounds = frame.getBoundingClientRect();
              return bounds.width <= bounds.height * 0.73 && bounds.width > 300;
            }),
        ),
      )
      .toBe(true);
    await page.screenshot({ path: `output/playwright/mushaf-${testInfo.project.name}-${viewport.width}.png` });
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(page.getByTestId("mushaf-top-left-back")).toHaveCount(0);
  await expect(page.getByTestId("mushaf-more-actions")).toHaveCount(0);
  await expect(page.getByTestId("mushaf-rail-page-bookmark")).toBeVisible();
  await expect(page.getByTestId("mushaf-difficult-words-switch")).toBeVisible();
  await expect(page.getByTestId("mushaf-settings-trigger")).toBeVisible();
  await expect(page.getByTestId("mushaf-study-trigger")).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
  const desktopGeometry = await page.evaluate(() => {
    const paper = document.querySelector<HTMLElement>(".mushaf-paper")!;
    return {
      viewportHeight: window.innerHeight,
      documentHeight: document.documentElement.scrollHeight,
      bodyHeight: document.body.scrollHeight,
      paperClientHeight: paper.clientHeight,
      paperScrollHeight: paper.scrollHeight,
    };
  });
  expect(desktopGeometry.documentHeight).toBeLessThanOrEqual(desktopGeometry.viewportHeight);
  expect(desktopGeometry.bodyHeight).toBeLessThanOrEqual(desktopGeometry.viewportHeight);
  expect(desktopGeometry.paperScrollHeight).toBeLessThanOrEqual(desktopGeometry.paperClientHeight);

  await page.getByTestId("mushaf-rail-index").click();
  await page.getByRole("tab", { name: "صفحة" }).click();
  await page.getByLabel("أدخل رقم الصفحة (١-٦٠٤)").fill("21");
  await page.getByRole("button", { name: "انتقال" }).click();
  await expect(page.getByRole("article", { name: /٢١/ })).toBeVisible();

  const meanings = page.getByRole("switch", { name: "معاني الكلمات" });
  await meanings.click();
  await expect(meanings).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("button", { name: /معنى كلمة/ }).first()).toBeVisible();

  // Wait for both facing pages before turning: a ready spread advances by two.
  await expect(page.locator('article [data-mushaf-page="22"]')).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("article", { name: /٢٣/ })).toBeVisible();
  await expect(page.locator('[data-page-transition="forward"]')).toBeVisible();

  // Portrait: clean full-screen reading canvas with integrated corner controls
  await page.setViewportSize({ width: 320, height: 700 });
  await expect(page.getByTestId("mushaf-tool-rail")).toHaveCount(0);
  await expect(page.locator("article [data-mushaf-page]")).toHaveCount(1);
  await expect(page.getByTestId("mushaf-corner-top-left")).toBeVisible();
  const cornerControls = page.locator(
    '[data-testid^="mushaf-corner-"] button, [data-testid^="mushaf-control-"] button',
  );
  const cornerHeights = await cornerControls.evaluateAll((elements) =>
    elements.filter((element) => element.checkVisibility()).map((element) => element.getBoundingClientRect().height),
  );
  expect(cornerHeights.every((height) => height >= 44)).toBe(true);
  // One overflow button carries everything the clean view cannot; there is no second
  // control pointing at the same settings sheet.
  await expect(page.getByTestId("mushaf-more-actions")).toBeVisible();
  await expect(page.getByTestId("mushaf-settings-trigger")).toHaveCount(0);
  await page.getByTestId("mushaf-more-actions").click();
  await openMushafOptions(page, "appearance");
  await expect(page.getByTestId("mushaf-settings-sheet")).toBeVisible();
  await page.keyboard.press("Escape");
});

test("scrolls the paper on a short viewport instead of shrinking it to nine pixels", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.getByRole("button", { name: "متابعة القراءة" }).click();
  await expect(page.getByRole("article", { name: /٤٢/ })).toBeVisible();

  // The page takes its floor rather than the viewport's height — that is the
  // mechanism, and unlike a pixel size it does not vary with the engine's font
  // metrics (desktop settles at 18px here, the tablet project at 13px).
  await expect
    .poll(async () =>
      page
        .locator("[data-mushaf-page]")
        .first()
        .evaluate((element) => element.clientHeight),
    )
    .toBeGreaterThanOrEqual(512);

  // The initial fallback fit precedes the page font and its scheduled refit.
  await expect
    .poll(() =>
      page
        .locator("[data-mushaf-line-content]")
        .first()
        .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
    )
    .toBeGreaterThan(12);

  const geometry = await page.evaluate(() => {
    const canvas = document.querySelector<HTMLElement>("[data-mushaf-page]")!;
    const paper = document.querySelector<HTMLElement>(".mushaf-paper")!;
    const line = document.querySelector<HTMLElement>("[data-mushaf-line-content]")!;
    return {
      canvasHeight: canvas.clientHeight,
      paperHeight: paper.clientHeight,
      scrollHeight: paper.scrollHeight,
      fontPx: Number.parseFloat(getComputedStyle(line).fontSize),
      slots: document.querySelectorAll("[data-mushaf-column] > div").length,
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    };
  });

  // Fifteen lines is page data. In 278px of paper the fitter could only honour
  // it at 9px type, which is not reading — so the page keeps a legible floor
  // and the viewport scrolls over it instead.
  expect(geometry.slots).toBe(15);
  // Comfortably clear of the 9.3px this rendered at before the floor existed.
  expect(geometry.fontPx).toBeGreaterThan(12);
  expect(geometry.canvasHeight).toBeGreaterThan(geometry.paperHeight);
  expect(geometry.scrollHeight).toBeGreaterThan(geometry.paperHeight);
  expect(geometry.overflowX).toBe(0);
});

test("late fonts and repeated landscape resizing keep fallback readable @cross-browser", async ({ page }) => {
  await page.route("**/amiri-quran-*.woff2", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.getByRole("button", { name: "متابعة القراءة" }).click();
  const canvas = page.locator('[data-mushaf-page="42"]');
  await expect(canvas).toHaveAttribute("data-mushaf-rendering", "unicode-fallback");
  await page.evaluate(async () => document.fonts.ready);
  for (const width of [820, 844, 820, 844]) {
    await page.setViewportSize({ width, height: 390 });
    await expect
      .poll(() =>
        canvas
          .locator("[data-mushaf-line-content]")
          .first()
          .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
      )
      .toBeGreaterThan(12);
  }
  await expect(canvas.locator("[data-mushaf-column] > div")).toHaveCount(15);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);
});

test("turns pages by swipe without hiding the permanent controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "متابعة القراءة" }).click();
  await expect(page.getByRole("article", { name: "صفحة ٤٢" })).toBeVisible();

  // A fitting page owns directional swipes while preserving pinch zoom.
  const paperTouchAction = await page
    .locator(".mushaf-paper")
    .evaluate((element) => getComputedStyle(element).touchAction);
  expect(paperTouchAction).toBe("pinch-zoom");

  const paper = await page.locator(".mushaf-paper").boundingBox();
  const midY = paper!.y + paper!.height / 2;
  await page.mouse.move(paper!.x + 80, midY);
  await page.mouse.down();
  await page.mouse.move(paper!.x + 150, midY + 2, { steps: 6 });
  await page.mouse.move(paper!.x + 260, midY + 3, { steps: 6 });
  await page.mouse.up();

  await expect(page.getByRole("article", { name: "صفحة ٤٣" })).toBeVisible();
  await expect(page.getByTestId("mushaf-more-actions")).toBeVisible();
  await expect(page.getByTestId("mushaf-page-bookmark")).toBeVisible();
});

test("touch swipes reverse themes and taps toggle focus mode while short pages retain native scrolling", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "متابعة القراءة" }).click();
  const paper = page.locator(".mushaf-paper");
  await expect(page.getByRole("article", { name: "صفحة ٤٢" })).toBeVisible();
  const initialTheme = await page.getByRole("article").getAttribute("data-theme");
  await expect.poll(() => paper.evaluate((element) => getComputedStyle(element).touchAction)).toBe("pinch-zoom");
  const client = await page.context().newCDPSession(page);
  await client.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  const swipe = async (delta: number) => {
    const box = (await paper.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let step = 1; step <= 6; step++) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: y + (delta * step) / 6 }],
      });
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  await swipe(-140);
  await expect(page.getByTestId("mushaf-theme-hud")).toBeVisible();
  await expect(page.getByRole("article")).not.toHaveAttribute("data-theme", initialTheme!);
  await swipe(140);
  await expect(page.getByRole("article")).toHaveAttribute("data-theme", initialTheme!);
  await expect(page.getByTestId("mushaf-focus-exit")).toBeHidden();
  const box = (await paper.boundingBox())!;
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
  });
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(page.getByTestId("mushaf-focus-exit")).toHaveCount(0);
  await page.getByTestId("mushaf-more-actions").click();
  await page.getByTestId("mushaf-focus-enter").click();
  await expect(page.getByTestId("mushaf-focus-exit")).toBeVisible();
  await page.getByTestId("mushaf-focus-exit").click();
  await page.setViewportSize({ width: 643, height: 275 });
  await expect.poll(() => paper.evaluate((element) => getComputedStyle(element).touchAction)).toBe("pan-y pinch-zoom");
  await expect(page.getByRole("article", { name: "صفحة ٤٢" })).toBeVisible();
  await client.detach();
});

test("keeps the full-screen desktop rail accessible", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole("button", { name: "متابعة القراءة" }).click();
  await expect(page.locator("article[data-mushaf-chrome-mode='rail']")).toBeVisible();

  const accessibility = await new AxeBuilder({ page })
    .include('article[data-mushaf-chrome-mode="rail"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(accessibility.violations).toEqual([]);
});

test("keeps reading settings in a consistent wide-screen side panel", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole("button", { name: "متابعة القراءة" }).click();
  await page.getByTestId("mushaf-settings-trigger").click();
  await openMushafOptions(page, "appearance");
  const panel = page.getByTestId("mushaf-settings-sheet");
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute("data-side", "left");
  await openMushafOptions(page, "view");
  await expect(panel.getByTestId("mushaf-advanced-display")).toHaveCount(0);
  await expect(page.getByText("تخطيط الصفحة")).toBeVisible();
  await expect(page.getByText("مكان شريط الأدوات")).toBeVisible();

  // Choosing a theme is visible immediately, and the settings stay open so the
  // next choice can be compared against it. Queried by selector, not by role:
  // the modal marks everything behind it aria-hidden.
  await openMushafOptions(page, "appearance");
  await page.getByTestId("mushaf-theme-option-light").click();
  await expect(page.locator("article[data-theme]")).toHaveAttribute("data-theme", "light");
  await expect(panel).toBeVisible();
  await page.getByTestId("mushaf-theme-option-midnight").click();
  await expect(page.locator("article[data-theme]")).toHaveAttribute("data-theme", "midnight");

  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  // Escape closed the panel, not the reader.
  await expect(page.getByRole("article", { name: /٤٢/ })).toBeVisible();
});

test("keeps the curved Surah header and Bismillah consistent without changing the page grid", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.getByRole("button", { name: "متابعة القراءة" }).click();

  const openSurah = async (name: RegExp, pageName: string) => {
    await page.getByRole("button", { name: "فهرس المصحف الشريف" }).click();
    await page.getByRole("button", { name }).click();
    await expect(page.getByRole("article", { name: pageName })).toBeVisible();
  };

  await openSurah(/آل عمران/, "صفحة ٥٠");
  const _ordinaryBismillahSize = await page
    .getByTestId("mushaf-bismillah")
    .evaluate((element) => getComputedStyle(element).fontSize);
  const ornament = page.getByTestId("mushaf-surah-ornament");
  await expect(page.getByRole("heading", { level: 2, name: "سورة آل عمران" })).toBeVisible();
  await expect(ornament).toHaveAttribute("aria-hidden", "true");
  await expect(ornament).toHaveAttribute("focusable", "false");

  await expect(page.getByRole("article", { name: "صفحة ٥٠" }).locator("[data-mushaf-column] > div")).toHaveCount(15);

  const geometry = await page.evaluate(() => {
    const title = document.querySelector<HTMLElement>('[data-testid="mushaf-surah-title"]');
    const bismillah = document.querySelector<HTMLElement>('[data-testid="mushaf-bismillah"]');
    const firstVerse = document.querySelector<HTMLElement>("[data-mushaf-line]");
    if (!title || !bismillah || !firstVerse) return null;
    return {
      titleBottom: title.getBoundingClientRect().bottom,
      titleClips: title.scrollWidth > title.clientWidth,
      bismillahTop: bismillah.getBoundingClientRect().top,
      bismillahBottom: bismillah.getBoundingClientRect().bottom,
      firstVerseTop: firstVerse.getBoundingClientRect().top,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  expect(geometry).not.toBeNull();
  expect(geometry?.titleClips).toBe(false);
  expect(geometry?.titleBottom ?? 1).toBeLessThanOrEqual(geometry?.bismillahTop ?? 0);
  expect(geometry?.bismillahBottom ?? 1).toBeLessThanOrEqual((geometry?.firstVerseTop ?? 0) + 1);
  expect(geometry?.overflow).toBe(0);

  await openSurah(/التوبة/, "صفحة ١٨٧");
  await expect(page.getByRole("heading", { level: 2, name: "سورة التوبة" })).toBeVisible();
  await expect(page.getByTestId("mushaf-bismillah")).toHaveCount(0);
});
