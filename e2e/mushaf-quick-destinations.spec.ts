import { expect, test, type Page, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { t } from "../src/app/i18n";

// Complement Chromium/Firefox pointer journeys with real native keyboard
// activation in WebKit. Keep hit-testing, geometry, axe, outcomes and deadlines.
async function activate(control: Locator) {
  if (control.page().context().browser()?.browserType().name() === "webkit") {
    await control.focus();
    await control.press("Enter");
  } else await control.click();
}
async function chooseCheckbox(control: Locator, checked: boolean) {
  if (control.page().context().browser()?.browserType().name() === "webkit") {
    if ((await control.isChecked()) !== checked) {
      await control.focus();
      await control.press("Space");
    }
  } else await control.setChecked(checked);
  await expect(control).toBeChecked({ checked });
}

const scenarios = [
  { width: 844, height: 390, language: "en", theme: "dark", material: "solid" },
  { width: 1440, height: 900, language: "ar", theme: "midnight", material: "glass" },
  { width: 1280, height: 720, language: "en", theme: "light", material: "solid" },
  { width: 1024, height: 768, language: "ar", theme: "dark", material: "glass" },
  { width: 390, height: 844, language: "ar", theme: "midnight", material: "glass" },
  { width: 390, height: 844, language: "en", theme: "light", material: "solid", surah: true },
  { width: 320, height: 800, language: "ar", theme: "light", material: "solid", enlarged: true },
] as const;

async function openIndex(page: Page, width: number) {
  const reader = page.locator(".mushaf-reader-viewer");
  await expect(reader.locator("[data-mushaf-line]").first()).toBeVisible();
  const opener = reader
    .getByTestId(width >= 1024 ? "mushaf-rail-index" : "mushaf-top-center-index")
    .or(reader.getByTestId("mushaf-furniture-surah-btn"));
  await activate(opener.filter({ visible: true }).first());
  const index = page.getByTestId("mushaf-index-modal").or(page.getByTestId("mushaf-index-inline"));
  await expect(index).toBeVisible();
  return index;
}

for (const scenario of scenarios) {
  test(`grouped destinations ${scenario.width}-${scenario.language}-${scenario.theme}${"surah" in scenario ? "-surah" : ""} @cross-browser`, async ({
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
            appMaterial: scenario.material,
            reduceMotion: true,
          },
          profile: { isGuest: true },
          khatmahPage: 385,
          mushafBookmarks: [7],
        }),
      );
    }, scenario);
    const route = "surah" in scenario ? "/#/azkar/friday-kahf/1" : "/#/quran/385";
    await page.goto(route);
    if ("surah" in scenario) await activate(page.getByTestId("reader-mushaf-button"));
    if ("enlarged" in scenario)
      await page.locator("html").evaluate((node) => {
        node.style.fontSize = "200%";
      });
    const index = await openIndex(page, scenario.width);
    const frame = (await index.boundingBox())!;
    const geometry: unknown[] = [];
    for (const tab of ["tabSurahs", "tabJuzs", "tabJump", "tabBookmarks"] as const) {
      await activate(index.getByRole("tab", { name: t(scenario.language, `mushaf.${tab}`), exact: true }));
      const box = (await index.boundingBox())!;
      expect(Math.abs(box.height - frame.height)).toBeLessThanOrEqual(1);
      expect(Math.abs(box.y - frame.y)).toBeLessThanOrEqual(1);
      const chrome = await index.evaluate((node) => {
        const frame = node.getBoundingClientRect();
        return [".mushaf-index-header", ".mushaf-index-controls", ".mushaf-index-footer"].map((selector) => {
          const element = node.querySelector<HTMLElement>(selector)!;
          const box = element.getBoundingClientRect();
          return {
            selector,
            displayed: Boolean(element.getClientRects().length),
            overflow: element.scrollHeight - element.clientHeight,
            bottom: box.bottom,
            frameBottom: frame.bottom,
          };
        });
      });
      for (const item of chrome.filter((item) => item.displayed)) {
        expect(item.overflow, item.selector).toBeLessThanOrEqual(1);
        if (await index.getAttribute("data-index-recovery")) {
          const element = index.locator(item.selector);
          await element.scrollIntoViewIfNeeded();
          await expect(element).toBeInViewport();
        } else expect(item.bottom).toBeLessThanOrEqual(item.frameBottom + 1);
      }
      expect(await index.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
      geometry.push({ tab, box, chrome });
      if (tab === "tabJuzs" && scenario.width >= 1024) {
        const visible = await index.locator(".mushaf-juz-choice").evaluateAll((buttons) => {
          const panel = buttons[0]!.closest(".mushaf-index-panel")!.getBoundingClientRect();
          return (
            buttons.length === 30 &&
            buttons.every((button) => {
              const rect = button.getBoundingClientRect();
              return rect.top >= panel.top && rect.bottom <= panel.bottom;
            })
          );
        });
        expect(visible).toBe(true);
        const directory = path.join("docs/agent/evidence/mushaf-quick-destinations-2026-12-07", info.project.name);
        await mkdir(directory, { recursive: true });
        await page.screenshot({
          path: path.join(directory, `${scenario.width}-${scenario.language}-${scenario.theme}-juz.png`),
          scale: "css",
        });
      }
    }
    await activate(index.getByRole("tab", { name: t(scenario.language, "mushaf.tabJump"), exact: true }));
    const panel = index.getByRole("tabpanel");
    await panel.evaluate((node) => {
      node.scrollTop = 0;
    });
    await expect(index.locator("[data-quick-destination]")).toHaveCount(17);
    const middle = index.locator('[data-quick-destination="position:4"]');
    await activate(middle);
    await expect(middle).toHaveAttribute("aria-pressed", "true");
    expect(page.url()).toContain(route.slice(1));
    const footer = index.locator(".mushaf-index-footer");
    await expect(footer).toContainText(t(scenario.language, "mushafDestinations.position4"));
    await expect(
      footer.getByRole("button", { name: t(scenario.language, "mushafDestinations.go"), exact: true }),
    ).toBeEnabled();
    const targets = await index.locator("button:visible").evaluateAll((buttons) =>
      buttons.map((button) => {
        const box = button.getBoundingClientRect();
        const panel = button.closest(".mushaf-index-panel")?.getBoundingClientRect();
        const visible = !panel || (box.top >= panel.top && box.bottom <= panel.bottom);
        return {
          width: box.width,
          height: box.height,
          hit: !visible || button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)),
        };
      }),
    );
    for (const target of targets) {
      expect(target.width).toBeGreaterThanOrEqual(43.99);
      expect(target.height).toBeGreaterThanOrEqual(43.99);
      expect(target.hit).toBe(true);
    }
    const directory = path.join("docs/agent/evidence/mushaf-quick-destinations-2026-12-07", info.project.name);
    await mkdir(directory, { recursive: true });
    const name = `${scenario.width}-${scenario.language}-${scenario.theme}${"surah" in scenario ? "-surah" : ""}`;
    await page.screenshot({ path: path.join(directory, `${name}-quick.png`), scale: "css" });
    await writeFile(
      path.join(directory, `${name}-geometry.json`),
      JSON.stringify({ geometry, targets }, null, 2) + "\n",
    );
    await activate(
      index.getByRole("button", { name: t(scenario.language, "mushafDestinations.customize"), exact: true }),
    );
    await expect(index.getByRole("searchbox")).toBeFocused();
    const editorFooter = await footer.evaluate((node) => ({
      bottom: node.getBoundingClientRect().bottom,
      frame: node.closest("[data-mushaf-index-theme]")!.getBoundingClientRect().bottom,
      overflow: node.scrollHeight - node.clientHeight,
    }));
    expect(editorFooter.bottom).toBeLessThanOrEqual(editorFooter.frame + 1);
    expect(editorFooter.overflow).toBeLessThanOrEqual(1);
    await page.screenshot({ path: path.join(directory, `${name}-editor.png`), scale: "css" });
    expect(
      (await new AxeBuilder({ page }).include("[data-mushaf-index-theme][data-overlay-surface]").analyze()).violations,
    ).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(
      index.getByRole("button", { name: t(scenario.language, "mushafDestinations.customize"), exact: true }),
    ).toBeFocused();
    expect(
      (await new AxeBuilder({ page }).include("[data-mushaf-index-theme][data-overlay-surface]").analyze()).violations,
    ).toEqual([]);
    await activate(footer.getByRole("button", { name: t(scenario.language, "mushafDestinations.go"), exact: true }));
    await expect(index).toHaveCount(0);
    if (!("surah" in scenario)) await expect(page).toHaveURL(/#\/quran\/303$/);
  });
}

test("shortcut save, cancel, reorder and reload @cross-browser", async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (!localStorage.getItem("azkarapp.state.v1"))
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "en", reduceMotion: true },
          profile: { isGuest: true },
          khatmahPage: 385,
        }),
      );
  });
  await page.goto("/#/quran/385");
  let index = await openIndex(page, 1280);
  await activate(index.getByRole("tab", { name: "Go to", exact: true }));
  const frame = await index.boundingBox();
  await activate(index.getByRole("button", { name: "Customize", exact: true }));
  await expect(index.getByRole("searchbox")).toBeFocused();
  expect(await index.boundingBox()).toEqual(frame);
  await chooseCheckbox(index.getByRole("checkbox", { name: "Al-Fatihah", exact: true }), false);
  await page.keyboard.press("Escape");
  await expect(index.getByRole("button", { name: "Customize", exact: true })).toBeFocused();
  await expect(index.locator('[data-quick-destination="surah:1"]')).toHaveCount(1);
  await activate(index.getByRole("button", { name: "Customize", exact: true }));
  await chooseCheckbox(index.getByRole("checkbox", { name: "Al-Fatihah", exact: true }), false);
  await index.getByRole("searchbox").fill("114");
  await chooseCheckbox(index.getByRole("checkbox", { name: "An-Nas", exact: true }), true);
  await activate(index.locator(".mushaf-shortcut-order-disclosure summary"));
  await activate(index.getByRole("button", { name: "Move An-Nas earlier", exact: true }));
  const directory = path.join("docs/agent/evidence/mushaf-quick-destinations-2026-12-07", info.project.name);
  await mkdir(directory, { recursive: true });
  await page.screenshot({ path: path.join(directory, "customize.png"), scale: "css" });
  await activate(index.getByRole("button", { name: "Save shortcuts", exact: true }));
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).mushafQuickShortcuts))
    .toEqual(["surah:2", "surah:18", "surah:36", "surah:67", "surah:114", "juz:30"]);
  await page.reload();
  index = await openIndex(page, 1280);
  await activate(index.getByRole("tab", { name: "Go to", exact: true }));
  await expect(index.locator('[data-quick-destination="surah:1"]')).toHaveCount(0);
  await expect(index.locator('[data-quick-destination="surah:114"]')).toHaveCount(1);
  await activate(index.locator('[data-quick-destination="surah:114"]'));
  await activate(index.locator(".mushaf-index-footer").getByRole("button", { name: "Go", exact: true }));
  await expect(page).toHaveURL(/#\/quran\/604$/);
});

test("exact ayah lookup previews the canonical page before navigation @cross-browser", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "en", reduceMotion: true },
        profile: { isGuest: true },
        khatmahPage: 385,
      }),
    );
  });
  await page.goto("/#/quran/385");
  const index = await openIndex(page, 1280);
  await activate(index.getByRole("tab", { name: "Go to", exact: true }));
  await activate(index.locator(".mushaf-ayah-lookup summary"));
  await index.getByLabel("Surah", { exact: true }).selectOption("2");
  await index.getByRole("textbox", { name: "Ayah number", exact: true }).fill("۲۵۵");
  await activate(index.getByRole("button", { name: "Find ayah", exact: true }));
  await expect(index.locator(".mushaf-index-footer")).toContainText("page 42");
  await expect(page).toHaveURL(/#\/quran\/385$/);
  await activate(index.locator(".mushaf-index-footer").getByRole("button", { name: "Go", exact: true }));
  await expect(page).toHaveURL(/#\/quran\/42$/);
});

test("saved shortcuts remain editable after an installed offline reload", async ({ page, context }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    if (!localStorage.getItem("azkarapp.state.v1"))
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language: "en", reduceMotion: true },
          profile: { isGuest: true },
          khatmahPage: 385,
          mushafQuickShortcuts: ["surah:2"],
        }),
      );
  });
  await page.goto("/#/quran/385");
  await expect(page.locator("[data-mushaf-line]").first()).toBeVisible();
  await page.evaluate(async () => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  try {
    let index = await openIndex(page, 1280);
    await activate(index.getByRole("tab", { name: "Go to", exact: true }));
    await activate(index.getByRole("button", { name: "Customize", exact: true }));
    await chooseCheckbox(index.getByRole("checkbox", { name: "Al-Baqarah", exact: true }), false);
    await activate(index.getByRole("button", { name: "Save shortcuts", exact: true }));
    await expect
      .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).mushafQuickShortcuts))
      .toEqual([]);
    await page.reload();
    index = await openIndex(page, 1280);
    await activate(index.getByRole("tab", { name: "Go to", exact: true }));
    await expect(index.locator(".mushaf-destination-shortcut-grid button")).toHaveCount(0);
    await expect(index.locator('[data-quick-destination^="position:"]')).toHaveCount(9);
    await activate(index.getByRole("button", { name: "Customize", exact: true }));
    await expect(index.getByRole("checkbox", { name: "Al-Baqarah", exact: true })).not.toBeChecked();
  } finally {
    await context.setOffline(false);
  }
});
