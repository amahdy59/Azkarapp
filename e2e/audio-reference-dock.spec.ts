import { listeningCases, openListeningPage } from "./helpers/quran-listening";
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { installStableLayoutAudio } from "./helpers/stable-layout-audio";
import { t } from "../src/app/i18n";
import { formatNumerals } from "../src/app/formatting";

async function openReferencePlayer(page: Page, language: "ar" | "en", route = "/#/azkar/evening/1") {
  await installStableLayoutAudio(page);
  await page.addInitScript((language) => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language, themeMode: "midnight", reduceMotion: true },
        profile: { isGuest: true },
      }),
    );
  }, language);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(route);
  await page.getByTestId("reader-audio-dock-button").click();
  await expect(page.getByRole("button", { name: t(language, "audioPlayer.pause"), exact: true })).toBeVisible();
  await page.getByTestId("reader-audio-expand").click();
  const dock = page.getByTestId("audio-reference-dock");
  await expect(dock).toBeVisible();
  return dock;
}

test("dock and menu actions share interaction cues and honor reduced motion", async ({ page }) => {
  await openReferencePlayer(page, "en");
  const readCue = async (button: ReturnType<typeof page.getByRole>) => {
    await button.focus();
    return button.evaluate((node) => {
      const style = getComputedStyle(node);
      const icon = getComputedStyle(node.querySelector("svg")!);
      return [
        Number(style.getPropertyValue("--control-press-transform").match(/scale\(([^)]+)\)/)?.[1]),
        Number(style.getPropertyValue("--control-cue-scale").trim()),
        Number(icon.scale),
      ];
    });
  };
  const dockCue = await readCue(page.getByTestId("audio-lock-controls"));
  expect(dockCue).toEqual([0.99, 1.035, 1]);
  await page.getByRole("button", { name: "Audio options", exact: true }).click();
  const panel = page.getByRole("dialog", { name: "Audio options", exact: true });
  expect(await readCue(panel.getByTestId("audio-lock-controls"))).toEqual(dockCue);
  expect(await readCue(panel.getByTestId("audio-focus-toggle"))).toEqual(dockCue);
});

for (const language of ["ar", "en"] as const) {
  test(`@cross-browser player utility labels stay on one line in ${language}`, async ({ page }) => {
    const dock = await openReferencePlayer(page, language);
    const timer = dock.getByRole("combobox", { name: t(language, "listening.sleep"), exact: true });
    await expect(timer).toHaveText(t(language, "listening.timerShort"));
    await timer.click();
    await page
      .getByRole("option", {
        name: t(language, "listening.minutes", { minutes: formatNumerals(15, language) }),
        exact: true,
      })
      .click();
    for (const scale of [1, 2]) {
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
      }, scale);
      for (const width of [1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 1000 });
        const settings = dock.locator(".audio-reference-settings");
        if (!(await settings.isVisible())) continue;
        for (const button of await settings.locator("button").all()) {
          await expect(button).toHaveCSS("white-space", "nowrap");
          const geometry = await button.evaluate((node) => {
            const box = node.getBoundingClientRect();
            const text = document.createRange();
            const value = node.querySelector('[data-slot="select-value"], span');
            const tops = new Set<number>();
            if (value) {
              // Inline bidi wrappers have their own box in addition to their
              // text box. Measure text nodes so one baseline counts once.
              const walker = document.createTreeWalker(value, NodeFilter.SHOW_TEXT);
              while (walker.nextNode()) {
                text.selectNodeContents(walker.currentNode);
                for (const rect of text.getClientRects()) if (rect.width) tops.add(Math.round(rect.top));
              }
            }
            return {
              lines: tops.size,
              width: box.width,
              height: box.height,
              overflow: node.scrollWidth - node.clientWidth,
            };
          });
          expect(geometry.lines).toBeLessThanOrEqual(1);
          expect(geometry.width).toBeGreaterThanOrEqual(44);
          expect(geometry.height).toBeGreaterThanOrEqual(44);
          expect(geometry.overflow).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  test(`@cross-browser reference playback dock reflows with five controls in ${language}`, async ({ page }, info) => {
    const dock = await openReferencePlayer(page, language);
    await expect(dock).toBeVisible();
    await expect(dock.locator(".audio-expanded-transport button")).toHaveCount(5);
    await expect(dock.locator(".audio-reference-lower")).toHaveCSS("border-top-width", "0px");
    for (const [width, scale] of [
      [1440, 1],
      [834, 1],
      [390, 1],
      [320, 2],
    ] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
      }, scale);
      await expect(dock).toBeVisible();
      const lock = page.locator(".audio-reading-header").getByTestId("audio-lock-controls");
      await expect(lock).toBeVisible();
      await expect
        .poll(() =>
          lock.evaluate((button) => {
            const lock = button.getBoundingClientRect();
            const close = button
              .closest(".audio-reading-header")!
              .querySelector(".audio-header-stop")!
              .getBoundingClientRect();
            return { width: lock.width, height: lock.height, sameRow: Math.abs(lock.y - close.y) <= 1 };
          }),
        )
        .toEqual({ width: 44, height: 44, sameRow: true });
      const geometry = await dock.evaluate((node) => {
        const r = node.getBoundingClientRect();
        return {
          height: r.height,
          left: r.left,
          right: r.right,
          overflow: node.scrollWidth - node.clientWidth,
          buttons: [...node.querySelectorAll(".audio-expanded-transport button")].map((button) => {
            const b = button.getBoundingClientRect();
            return { width: b.width, height: b.height, left: b.left, right: b.right };
          }),
        };
      });
      expect(geometry.height).toBeLessThanOrEqual(76);
      await expect(page.getByRole("slider", { name: t(language, "audioPlayer.seek"), exact: true })).toHaveCount(1);
      expect(geometry.left).toBeGreaterThanOrEqual(0);
      expect(geometry.right).toBeLessThanOrEqual(width + 1);
      expect(geometry.overflow).toBeLessThanOrEqual(1);
      for (const button of geometry.buttons) {
        expect(button.width).toBeGreaterThanOrEqual(44);
        expect(button.height).toBeGreaterThanOrEqual(44);
        expect(button.left).toBeGreaterThanOrEqual(geometry.left);
        expect(button.right).toBeLessThanOrEqual(geometry.right + 1);
      }
      await page.screenshot({ path: info.outputPath(`reference-${language}-${width}.png`) });
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.locator("html").evaluate((node) => {
      node.style.fontSize = "100%";
    });
    const focus = page.getByTestId("audio-focus-toggle");
    await focus.click();
    await page.keyboard.press("Escape");
    await expect(focus).toBeFocused();
    await expect(page.getByTestId("audio-lock-controls")).toBeVisible();
    await expect(dock.getByRole("combobox", { name: new RegExp(t(language, "audioPlayer.speedShort")) })).toHaveCount(
      0,
    );
    const optionsButton = page.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true });
    await optionsButton.click();
    const optionsPanel = page.getByRole("dialog", { name: t(language, "audioPlayer.options"), exact: true });
    const speed = optionsPanel.getByRole("combobox", { name: new RegExp(t(language, "audioPlayer.speedShort")) });
    await speed.click();
    await page.getByRole("option", { name: `${formatNumerals(1.5, language)}×`, exact: true }).click();
    await expect(speed).toContainText(formatNumerals(1.5, language));
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("audio-active-settings")).toContainText(`${formatNumerals(1.5, language)}×`);
    const queue = dock.getByRole("button", { name: t(language, "listening.queueShort"), exact: true });
    await queue.click();
    await expect(page.getByRole("dialog", { name: t(language, "audioPlayer.options"), exact: true })).toBeVisible();
    const panel = page.getByRole("dialog", { name: t(language, "audioPlayer.options"), exact: true });
    const queueBounds = await panel.boundingBox();
    await panel.getByRole("tab", { name: t(language, "audioPlayer.playbackTab"), exact: true }).click();
    await expect.poll(() => panel.boundingBox()).toEqual(queueBounds);
    await page.screenshot({ path: info.outputPath(`options-${language}.png`) });
    await page.keyboard.press("Escape");
    await expect(queue).toBeFocused();
    const seek = page.getByRole("slider", { name: t(language, "audioPlayer.seek"), exact: true });
    await seek.focus();
    await page.keyboard.press("End");
    await expect(seek).toHaveValue("120");
    await page.getByRole("button", { name: t(language, "audioPlayer.collapse"), exact: true }).click();
    const expand = page.getByTestId("reader-audio-expand");
    await expect(expand).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(dock).toBeVisible();
    await expect(seek).toHaveValue("120");
  });
  test(`@cross-browser reference playback dock accessibility in ${language}`, async ({ page }) => {
    await openReferencePlayer(page, language);
    const scan = await new AxeBuilder({ page }).include('[data-testid="audio-reference-dock"]').analyze();
    expect(scan.violations).toEqual([]);
  });

  test(`@cross-browser repeat and utility controls never overlap transport across widths in ${language}`, async ({
    page,
  }, info) => {
    const dock = await openReferencePlayer(page, language, "/#/azkar/evening/6");
    const timer = dock.getByRole("combobox", { name: t(language, "listening.sleep"), exact: true });
    await timer.click();
    await page
      .getByRole("option", {
        name: t(language, "listening.minutes", { minutes: formatNumerals(15, language) }),
        exact: true,
      })
      .click();
    const repeat = dock.getByRole("switch");
    await expect(repeat).toHaveCount(1);
    await expect(repeat).toHaveAttribute("aria-checked", "true");

    for (const [width, scale] of [
      [320, 2],
      [390, 1],
      [768, 1],
      [960, 1],
      [1024, 1],
      [1152, 1],
      [1200, 1],
      [1280, 1],
      [1440, 1],
      [1920, 1],
    ] as const) {
      await page.setViewportSize({ width, height: 1000 });
      await page.locator("html").evaluate((node, scale) => {
        node.style.fontSize = `${scale * 100}%`;
      }, scale);
      await expect(dock).toBeVisible();
      await expect
        .poll(() =>
          dock.evaluate((node) => {
            const controls = Array.from(
              node.querySelectorAll<HTMLElement>(
                ".audio-wide-seek input, .audio-expanded-transport button, .audio-reference-settings button",
              ),
            ).filter((el) => el.getClientRects().length > 0);
            const boxes = controls.map((el) => {
              const r = el.getBoundingClientRect();
              const cx = r.left + r.width / 2;
              const cy = r.top + r.height / 2;
              const hit = document.elementFromPoint(cx, cy);
              return {
                left: r.left,
                right: r.right,
                top: r.top,
                bottom: r.bottom,
                width: r.width,
                height: r.height,
                hitOk: el === hit || el.contains(hit),
              };
            });
            let overlaps = 0;
            for (let i = 0; i < boxes.length; i++) {
              for (let j = i + 1; j < boxes.length; j++) {
                const a = boxes[i]!;
                const b = boxes[j]!;
                if (
                  a.left < b.right - 0.5 &&
                  a.right > b.left + 0.5 &&
                  a.top < b.bottom - 0.5 &&
                  a.bottom > b.top + 0.5
                ) {
                  overlaps++;
                }
              }
            }
            const dockBox = node.getBoundingClientRect();
            const play = node.querySelector<HTMLElement>(".audio-primary-play")!.getBoundingClientRect();
            return {
              overlaps,
              count: boxes.length,
              minSizeOk: boxes.every((b) => b.width >= 44 && b.height >= 44),
              hitOk: boxes.every((b) => b.hitOk),
              withinDock: boxes.every((b) => b.left >= dockBox.left - 1 && b.right <= dockBox.right + 1),
              playOffset: Math.abs(play.left + play.width / 2 - (dockBox.left + dockBox.width / 2)),
              overflow: node.scrollWidth - node.clientWidth,
            };
          }),
        )
        .toMatchObject({
          overlaps: 0,
          minSizeOk: true,
          hitOk: true,
          withinDock: true,
        });
      if ([1152, 1200, 1280, 1440].includes(width)) {
        await page.screenshot({ path: info.outputPath(`dock-consistency-${language}-${width}.png`) });
      }
    }
  });
}

test("@cross-browser Mushaf keeps its reading viewport above a single playback row", async ({ page }, info) => {
  const player = await openListeningPage(page, listeningCases[0], "ar", { themeMode: "midnight" });
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    const dock = player.getByTestId("audio-reference-dock");
    const reading = player.locator(".audio-expanded-text");
    await expect(dock).toBeVisible();
    await expect
      .poll(() => reading.evaluate((node) => node.getBoundingClientRect().height))
      .toBeGreaterThan(height * 0.45);
    await expect
      .poll(() =>
        dock.evaluate((node) => {
          const bounds = node.getBoundingClientRect();
          const play = node.querySelector(".audio-primary-play")!.getBoundingClientRect();
          return { height: bounds.height, offset: Math.abs(play.x + play.width / 2 - bounds.x - bounds.width / 2) };
        }),
      )
      .toMatchObject({ height: expect.any(Number), offset: expect.any(Number) });
    await expect
      .poll(() =>
        dock.evaluate((node) => {
          const bounds = node.getBoundingClientRect();
          const play = node.querySelector(".audio-primary-play")!.getBoundingClientRect();
          return Math.abs(play.x + play.width / 2 - bounds.x - bounds.width / 2);
        }),
      )
      .toBeLessThan(1);
    expect(await dock.evaluate((node) => node.getBoundingClientRect().height)).toBeLessThanOrEqual(76);
    await expect(player).not.toContainText("common.surah");
    await page.screenshot({ path: info.outputPath("mushaf-" + width + ".png") });
  }
});
