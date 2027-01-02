import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { t } from "../src/app/i18n";
import { formatNumerals } from "../src/app/formatting";
import { installStableLayoutAudio } from "./helpers/stable-layout-audio";

// Exercise real desktop scrollbar geometry instead of headless Chrome's hidden bars.
test.use({ launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] } });

async function open(
  page: Page,
  language: "ar" | "en",
  appearance = "beads",
  themeMode = "midnight",
  count = 30,
  target = 100,
) {
  await page.addInitScript(
    ({ language, appearance, themeMode, count, target }) => {
      if (sessionStorage.getItem("scroll-polish")) return;
      sessionStorage.setItem("scroll-polish", "true");
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: { language, themeMode, masbahaAppearance: appearance, reduceMotion: true },
          profile: { isGuest: true },
          masbahaState: { count, target, laps: 0, selectedZikrId: "auth_subhanallah_wabihamdihi" },
        }),
      );
    },
    { language, appearance, themeMode, count, target },
  );
  await page.goto("/#/counter");
  await expect(page.locator(".counter-number")).toHaveText(formatNumerals(count, language));
  await page.evaluate(() => document.fonts.ready);
}

for (const [count, target, filled] of [
  [33, 100, 8],
  [100, 1000, 2],
  [1000, 1000, 20],
] as const) {
  test(`@cross-browser bead goal evidence ${count} of ${target}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "ar", "beads", "midnight", count, target);
    await expect(page.locator(".masbaha-bead")).toHaveCount(target <= 33 ? target : target <= 100 ? 25 : 20);
    await expect(page.locator('.masbaha-bead[data-state="filled"]')).toHaveCount(filled);
    await expect(page.locator(".masbaha-ring-progress")).toBeHidden();
    await page.screenshot({ path: info.outputPath(`beads-${count}-of-${target}.png`) });
  });
}

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser fractional bead polish ${language}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, language, "beads", "midnight", 1, 1000);
    const first = page.locator(".masbaha-bead").first();
    await expect
      .poll(() => first.evaluate((node) => parseFloat((node as HTMLElement).style.getPropertyValue("--bead-fill"))))
      .toBeCloseTo(2);
    await page.getByTestId("custom-counter-surface").click();
    await expect
      .poll(() => first.evaluate((node) => parseFloat((node as HTMLElement).style.getPropertyValue("--bead-fill"))))
      .toBeCloseTo(4);
    await expect(page.locator(".masbaha-bead-glint")).toHaveCount(0);
    await page.screenshot({ path: info.outputPath(`${language}-fractional-midnight.png`), scale: "css" });
    await page.getByTestId("masbaha-settings-trigger").click();
    const help = page
      .locator(".masbaha-sheet details")
      .filter({ hasText: language === "ar" ? "كيف يظهر التقدّم بالخرز؟" : "How bead progress works" });
    await expect(help).not.toHaveAttribute("open", "");
    await help.locator("summary").click();
    await expect(help.locator("p")).toBeVisible();
    await page.screenshot({ path: info.outputPath(`${language}-bead-help.png`), scale: "css" });
  });
  test(`@cross-browser ${language} Masbaha fits above the actual compact audio dock`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1680, height: 988 });
    await installStableLayoutAudio(page);
    await open(page, language);
    await page.goto("/#/azkar/morning/1");
    await page.getByTestId("reader-audio-dock-button").click();
    const player = page.getByRole("region", { name: t(language, "audioPlayer.region"), exact: true });
    await expect(player).toBeVisible();
    // Follow app navigation so the same player session survives.
    await page.getByRole("button", { name: t(language, "counter.tasbeehTitle"), exact: true }).click();
    await expect(page.locator(".masbaha-beads")).toBeVisible();
    await expect(player).toBeVisible();
    const reading = page.locator(".masbaha-reading");
    await expect.poll(() => reading.evaluate((node) => node.scrollHeight - node.clientHeight)).toBeLessThanOrEqual(1);
    const actions = (await page.locator(".masbaha-actions").boundingBox())!;
    const dock = (await player.boundingBox())!;
    expect(actions.y + actions.height).toBeLessThan(dock.y);
    for (const button of await page.locator(".masbaha-actions button").all()) {
      expect(
        await button.evaluate((node) => {
          const b = node.getBoundingClientRect();
          return node.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2));
        }),
      ).toBe(true);
    }
    await page.screenshot({ path: info.outputPath(`${language}-beads-desktop-actual-audio-dock.png`) });
  });

  for (const appearance of ["beads", "minimal", "landscape"]) {
    test(`@cross-browser ${language} ${appearance} fits ordinary viewports and audio clearance`, async ({
      page,
    }, info) => {
      await open(page, language, appearance);
      for (const [width, height, clearance] of [
        [1680, 988, 0],
        [1440, 900, 120],
        [1280, 720, 0],
        [834, 1112, 0],
        [390, 844, 0],
      ]) {
        await page.setViewportSize({ width: width!, height: height! });
        await page
          .locator("#main-content")
          .evaluate(
            (node, clearance) =>
              (node as HTMLElement).style.setProperty("--floating-audio-clearance", `${clearance}px`),
            clearance,
          );
        const reading = page.locator(".masbaha-reading");
        if (width === 390) {
          const selector = await page.getByTestId("counter-zikr-filter").boundingBox();
          const area = await reading.boundingBox();
          expect(selector!.y - area!.y).toBeLessThanOrEqual(48);
          expect(selector!.height).toBeLessThanOrEqual(60);
        }
        await expect
          .poll(
            () => reading.evaluate((node) => node.scrollHeight - node.clientHeight),
            `${language}/${appearance}/${width}/${height}/${clearance}`,
          )
          .toBeLessThanOrEqual(1);
        const geometry = await page.locator(".masbaha-ring").evaluate((node) => {
          const rect = node.getBoundingClientRect();
          const beads = [...node.querySelectorAll(".masbaha-bead")].map((bead) => {
            const b = bead.getBoundingClientRect();
            return {
              sizeDelta: Math.abs(b.width - b.height),
              radius: Math.hypot(
                b.x + b.width / 2 - rect.x - rect.width / 2,
                b.y + b.height / 2 - rect.y - rect.height / 2,
              ),
            };
          });
          return {
            square: Math.abs(rect.width - rect.height),
            radii: beads.map((b) => b.radius),
            sizes: beads.map((b) => b.sizeDelta),
          };
        });
        expect(geometry.square).toBeLessThan(1);
        if (appearance === "beads") {
          expect(Math.max(...geometry.radii) - Math.min(...geometry.radii)).toBeLessThan(1);
          expect(Math.max(...geometry.sizes)).toBeLessThan(1);
          await expect(page.locator(".masbaha-ring-progress")).toBeHidden();
          await expect(page.locator('.masbaha-bead[data-state="filled"]')).toHaveCount(7);
        }
        const actions = page.locator(".masbaha-actions");
        const rect = (await actions.boundingBox())!;
        const limit = (await reading.boundingBox())!;
        expect(rect.y + rect.height).toBeLessThanOrEqual(limit.y + limit.height - clearance! + 1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
        await page.screenshot({
          path: info.outputPath(`${language}-${appearance}-${width}-clearance-${clearance}.png`),
        });
      }
      expect((await new AxeBuilder({ page }).include(".masbaha-screen").analyze()).violations).toEqual([]);
    });
  }

  test(`@cross-browser ${language} bead progress, keyboard, enlarged text and fallback`, async ({ page }, info) => {
    await open(page, language);
    const counter = page.getByTestId("custom-counter-surface");
    await counter.focus();
    await counter.press("Space");
    await expect(page.locator(".counter-number")).toHaveText(language === "ar" ? "٣١" : "31");
    await expect(page.locator('.masbaha-bead[data-state="filled"]')).toHaveCount(7);
    await page.getByRole("button", { name: language === "ar" ? "التراجع عن عدّة واحدة" : "Undo one count" }).click();
    await expect(page.locator('.masbaha-bead[data-state="filled"]')).toHaveCount(7);
    await page.getByTestId("reader-tools-toggle").click();
    await expect(page.locator(".masbaha-beads")).toBeVisible();
    await expect(page.locator(".masbaha-ring-progress")).toBeHidden();
    await page.getByTestId("reader-tools-toggle").click();
    await page.setViewportSize({ width: 320, height: 568 });
    await page.evaluate(() => document.documentElement.style.setProperty("--font-size", "32px"));
    const reading = page.locator(".masbaha-reading");
    await reading.focus();
    await reading.press("End");
    await expect
      .poll(() => reading.evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop))
      .toBeLessThanOrEqual(2);
    for (const button of await page.locator(".masbaha-actions button").all()) {
      await button.focus();
      await expect(button).toBeInViewport({ ratio: 1 });
    }
    const lastAction = (await page.locator(".masbaha-actions button").last().boundingBox())!;
    const viewport = (await reading.boundingBox())!;
    expect(lastAction.y + lastAction.height).toBeLessThanOrEqual(viewport.y + viewport.height - 8);
    await page.screenshot({ path: info.outputPath(`${language}-beads-320-enlarged.png`) });
    await page.evaluate(() => document.documentElement.classList.add("high-contrast"));
    await expect(page.locator(".masbaha-beads")).toBeHidden();
    await expect(page.locator(".masbaha-ring-progress")).toBeVisible();
    await page.emulateMedia({ forcedColors: "active" });
    await expect(page.locator(".masbaha-ring-progress")).toBeVisible();
  });

  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    for (const [family, routes] of Object.entries({
      practice: [
        "home",
        "azkar",
        "azkar/saved",
        "azkar/morning",
        "azkar/morning/1",
        "friday/salawat",
        "progress",
        "qibla",
        "counter",
      ],
      preferences: [
        "settings",
        "settings/appearance",
        "settings/reading",
        "settings/audio",
        "settings/accessibility",
        "settings/downloads",
      ],
      reading: ["learn", "learn/al-wird-an-nabawi/p-8", "quran-wird", "quran/42"],
    })) {
      test(`@cross-browser ${language} ${family} global scrollbar audit at ${viewport.width}px`, async ({
        page,
      }, info) => {
        await page.setViewportSize(viewport);
        await open(page, language);
        const audit = [];
        for (const route of routes) {
          // A new document prevents sampling the previous route's still-mounted heading.
          await page.goto(`/?scroll-audit=${encodeURIComponent(route)}#/${route}`, { waitUntil: "domcontentloaded" });
          if (route.startsWith("quran/")) {
            await expect(page.locator("[data-mushaf-line-content]").first()).toBeVisible();
          } else {
            await expect(page.locator("#main-content h1").first()).toBeVisible();
          }
          await page.evaluate(() => document.fonts.ready);
          const result = await page.evaluate(() => ({
            horizontal: document.documentElement.scrollWidth - innerWidth,
            documentVertical: document.documentElement.scrollHeight - innerHeight,
            scrollers: [...document.querySelectorAll("#main-content *")]
              .filter((node) => {
                const css = getComputedStyle(node);
                return (
                  node.clientHeight > 0 &&
                  node.getBoundingClientRect().width > 0 &&
                  /auto|scroll/.test(css.overflowY) &&
                  (node.scrollHeight > node.clientHeight + 1 || css.overflowY === "scroll")
                );
              })
              .map((node) => ({
                class: node.className,
                excess: node.scrollHeight - node.clientHeight,
                height: node.clientHeight,
                forced: getComputedStyle(node).overflowY === "scroll",
              })),
          }));
          expect(result.horizontal, route).toBeLessThanOrEqual(1);
          expect(result.documentVertical, route).toBeLessThanOrEqual(1);
          expect(
            result.scrollers.some((row) => row.forced && row.excess <= 1),
            route,
          ).toBe(false);
          audit.push({ route, viewport, ...result });
        }
        await info.attach("global-scroll-audit", {
          body: JSON.stringify(audit, null, 2),
          contentType: "application/json",
        });
      });
    }
  }
}

test("short wide Masbaha keeps its ring diameter and moves the controls beside it @cross-browser", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 900 });
  await open(page, "ar");
  const ring = page.locator(".masbaha-ring");
  const controls = page.getByTestId("masbaha-support-actions");
  const tall = (await ring.boundingBox())!;
  await page.setViewportSize({ width: 1000, height: 495 });
  await expect.poll(async () => Math.abs((await ring.boundingBox())!.width - tall.width)).toBeLessThanOrEqual(1);
  const short = (await ring.boundingBox())!;
  const tools = (await controls.boundingBox())!;
  expect(tools.x + tools.width <= short.x || short.x + short.width <= tools.x).toBe(true);
  await expect
    .poll(() => page.locator(".masbaha-reading").evaluate((node) => node.scrollHeight - node.clientHeight))
    .toBeLessThanOrEqual(1);
  await page.getByTestId("custom-counter-surface").click();
  await expect(page.locator(".counter-number")).toHaveText(formatNumerals(31, "ar"));
});
