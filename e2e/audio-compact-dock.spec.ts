import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { t } from "../src/app/i18n";
import { expectCenteredAudioHeader } from "./helpers/audio-header-geometry";

const scenarios = [
  { name: "phone-ar-light", language: "ar", width: 390, height: 844, theme: "light", material: "solid", scale: 1 },
  {
    name: "phone-ar-midnight",
    language: "ar",
    width: 390,
    height: 844,
    theme: "midnight",
    material: "glass",
    scale: 1,
  },
  { name: "phone-en-light", language: "en", width: 390, height: 844, theme: "light", material: "solid", scale: 1 },
  { name: "tablet-ar-dark", language: "ar", width: 834, height: 1112, theme: "dark", material: "glass", scale: 1 },
  { name: "desktop-en-light", language: "en", width: 1440, height: 1000, theme: "light", material: "solid", scale: 1 },
  {
    name: "desktop-ar-midnight",
    language: "ar",
    width: 1440,
    height: 1000,
    theme: "midnight",
    material: "glass",
    scale: 1,
  },
  { name: "narrow-ar-200", language: "ar", width: 320, height: 700, theme: "light", material: "solid", scale: 2 },
  { name: "narrow-en-200", language: "en", width: 320, height: 700, theme: "midnight", material: "glass", scale: 2 },
] as const;

type DockScenario = (typeof scenarios)[number];

async function openCompactDock(page: Page, scenario: DockScenario) {
  return test.step("Load recitation and open the compact dock on Home", async () => {
    const { language } = scenario;
    await page.setViewportSize(scenario);
    await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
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
        }),
      );
      class CompactAudio extends EventTarget {
        src = "";
        currentTime = 0;
        duration = 522;
        volume = 1;
        muted = false;
        playbackRate = 1;
        paused = true;
        ended = false;
        constructor() {
          super();
          Object.assign(window, { __compactAudio: this });
        }
        load() {
          this.dispatchEvent(new Event("loadedmetadata"));
          this.dispatchEvent(new Event("canplay"));
        }
        play() {
          this.paused = false;
          this.dispatchEvent(new Event("playing"));
          return Promise.resolve();
        }
        pause() {
          this.paused = true;
          this.dispatchEvent(new Event("pause"));
        }
        removeAttribute() {
          this.src = "";
        }
      }
      Object.defineProperty(window, "Audio", { value: CompactAudio });
    }, scenario);
    await page.goto("/#/quran/562");
    await expect(page.locator("[data-mushaf-line-content]").first()).toBeVisible();
    const listen = page.getByTestId("mushaf-rail-listen");
    if (await listen.isVisible()) await listen.click();
    else {
      await page.getByTestId("mushaf-more-actions").click();
      await page.getByTestId("mushaf-quick-audio").click();
    }
    const player = page.getByRole("region", { name: t(language, "audioPlayer.region"), exact: true });
    await expect(player).toHaveAttribute("data-variant", "compact");
    await expect(player.getByRole("button", { name: t(language, "audioPlayer.stop"), exact: true })).toHaveAttribute(
      "title",
      t(language, "audioPlayer.stop"),
    );
    await expect(player.getByRole("button", { name: t(language, "audioPlayer.pause"), exact: true })).toHaveAttribute(
      "title",
      t(language, "audioPlayer.pause"),
    );
    await expect(player.getByTestId("reader-audio-expand")).toHaveAttribute("title", t(language, "audioPlayer.expand"));
    await expect(player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true })).toHaveAttribute(
      "title",
      t(language, "audioPlayer.options"),
    );
    await page.evaluate(() => {
      location.hash = "#/";
    });
    await expect(player).not.toHaveAttribute("data-reading-overlay", "true");
    if (scenario.scale > 1)
      await page.locator("html").evaluate((node) => {
        node.style.fontSize = "32px";
      });
    await page.evaluate(() => {
      const audio = (window as unknown as { __compactAudio: HTMLAudioElement }).__compactAudio;
      audio.currentTime = 138;
      audio.dispatchEvent(new Event("timeupdate"));
    });

    const systemVolume = await page.evaluate(
      () =>
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    );
    const desktop = scenario.width >= 1440 && !systemVolume;
    return { player, desktop, systemVolume };
  });
}

for (const scenario of scenarios) {
  test(`compact dock geometry ${scenario.name} @cross-browser`, async ({ page }, info) => {
    const { language } = scenario;
    const { player, desktop, systemVolume } = await openCompactDock(page, scenario);
    await test.step("Check dock controls and geometry", async () => {
      const previous = player.getByRole("button", { name: t(language, "audioPlayer.previousSurah"), exact: true });
      const next = player.getByRole("button", { name: t(language, "audioPlayer.nextSurah"), exact: true });
      await expect(previous).toBeEnabled();
      await expect(next).toBeEnabled();
      const desktopVolume = player.getByTestId("audio-desktop-volume");
      if (desktop) {
        await expect(desktopVolume).toBeVisible();
        const volume = desktopVolume.getByRole("button", { name: t(language, "audioPlayer.volume"), exact: true });
        await expect(volume).toHaveAttribute("title", t(language, "audioPlayer.volume"));
        await volume.click();
        const volumePopover = page.getByTestId("audio-volume-popover");
        await expect(volumePopover.getByRole("slider")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(volumePopover).toBeHidden();
        await expect(volume).toHaveAttribute("aria-expanded", "false");
        await expect(volume).toBeFocused();
      } else {
        await expect(desktopVolume).toBeHidden();
        if (systemVolume) await expect(desktopVolume.getByRole("button")).toHaveCount(0);
        await expect(player.getByRole("button")).toHaveCount(6);
      }
      await expect(player.getByRole("slider")).toHaveCount(1);
      await expect(player.locator(".audio-compact-meta")).not.toContainText(/\d/);
      expect(await player.getByTestId("audio-compact-title").evaluate((node) => node.closest("button") === null)).toBe(
        true,
      );
      await player.getByTestId("audio-compact-title").click();
      await expect(player).toHaveAttribute("data-variant", "compact");
      await expect(player.getByTestId("reader-audio-expand")).toHaveText(t(language, "audioPlayer.openShort"));
      await expect(player.getByTestId("compact-audio-options")).toHaveText(t(language, "audioPlayer.optionsShort"));

      const geometry = await player.evaluate((node) => {
        const row = node.querySelector(".audio-compact-row")!;
        const identity = row.querySelector(".audio-compact-context")!.getBoundingClientRect();
        const transport = row.querySelector(".audio-compact-transport")!.getBoundingClientRect();
        const progress = node.querySelector(".audio-compact-progress")!.getBoundingClientRect();
        const bounds = node.getBoundingClientRect();
        const targets = Array.from(node.querySelectorAll("button, input"))
          .filter((target) => target.getClientRects().length)
          .map((target) => {
            const box = target.getBoundingClientRect();
            const center = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
            return {
              width: box.width,
              height: box.height,
              inside: box.left >= bounds.left - 1 && box.right <= bounds.right + 1,
              hit: target === center || target.contains(center),
            };
          });
        return {
          targets,
          identityY: identity.y + identity.height / 2,
          transportY: transport.y + transport.height / 2,
          progressY: progress.y + progress.height / 2,
          height: bounds.height,
          stacked: bounds.width <= 22.5 * parseFloat(getComputedStyle(document.documentElement).fontSize) + 0.5,
          horizontalRow: bounds.width >= 48 * parseFloat(getComputedStyle(document.documentElement).fontSize) - 0.5,
          identityBottom: identity.bottom,
          transportTop: transport.top,
          transportBottom: transport.bottom,
          progressTop: progress.top,
          overflow: Math.max(node.scrollWidth - node.clientWidth, row.scrollWidth - row.clientWidth),
          timestampClearance: Array.from(node.querySelectorAll(".audio-compact-progress > span")).every((span) => {
            const box = span.getBoundingClientRect();
            const input = node.querySelector(".audio-compact-progress > input")!.getBoundingClientRect();
            const thumbBottom = input.top + input.height / 2 + 7;
            return box.top >= thumbBottom - 1 || box.right <= input.left + 1 || box.left >= input.right - 1;
          }),
        };
      });
      for (const target of geometry.targets) {
        expect(target.width).toBeGreaterThanOrEqual(44);
        expect(target.height).toBeGreaterThanOrEqual(44);
        expect(target.inside).toBe(true);
        expect(target.hit).toBe(true);
      }
      expect(geometry.overflow).toBeLessThanOrEqual(1);
      expect(geometry.timestampClearance).toBe(true);
      if (geometry.horizontalRow) {
        expect(Math.abs(geometry.identityY - geometry.transportY)).toBeLessThanOrEqual(8);
        expect(Math.abs(geometry.transportY - geometry.progressY)).toBeLessThanOrEqual(8);
        if (scenario.scale === 1) expect(geometry.height).toBeLessThanOrEqual(92);
      } else {
        expect(geometry.transportTop).toBeGreaterThanOrEqual(geometry.identityBottom);
        if (geometry.stacked) {
          expect(geometry.progressTop).toBeGreaterThanOrEqual(geometry.transportBottom);
        } else {
          expect(Math.abs(geometry.transportY - geometry.progressY)).toBeLessThanOrEqual(8);
          if (scenario.scale === 1) expect(geometry.height).toBeLessThanOrEqual(136);
        }
      }
      expect(Math.sign((await previous.boundingBox())!.x - (await next.boundingBox())!.x)).toBe(
        language === "ar" ? 1 : -1,
      );
      const docOverflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(docOverflow).toBeLessThanOrEqual(1);
    });
    await test.step("Scan dock accessibility and capture evidence", async () => {
      const results = await new AxeBuilder({ page })
        .include(".floating-audio-player")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations).toEqual([]);
      await page.screenshot({ path: info.outputPath(`${scenario.name}.png`), scale: "css" });
      await player.screenshot({ path: info.outputPath(`${scenario.name}-dock.png`), scale: "css" });
    });
  });
  test(`compact dock options ${scenario.name} @cross-browser`, async ({ page }, info) => {
    const { language } = scenario;
    const { player, desktop } = await openCompactDock(page, scenario);
    const options = player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true });
    const compactOptions = page.getByRole("dialog", { name: t(language, "audioPlayer.options"), exact: true });
    await test.step("Open options by keyboard and check modal accessibility", async () => {
      await options.focus();
      await page.keyboard.press("Enter");
      await expect(compactOptions).toHaveAttribute("aria-modal", "true");
      await expect(compactOptions).toHaveAttribute("data-dropdown-surface", "");
      if (desktop || scenario.scale > 1) {
        const scan = await new AxeBuilder({ page })
          .include('[data-testid="compact-audio-options-modal"]')
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(scan.violations).toEqual([]);
      }
      for (const tab of await compactOptions.getByRole("tab").all()) {
        const lines = await tab.locator("span").evaluate((label) => {
          const range = document.createRange();
          range.selectNodeContents(label);
          return range.getClientRects().length;
        });
        expect(lines).toBe(1);
      }
      const close = compactOptions.getByRole("button", { name: t(language, "common.close"), exact: true });
      await expect(close).toHaveAttribute("title", t(language, "common.close"));
      await expect(close).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(compactOptions.locator(":focus")).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(compactOptions.locator(":focus")).toBeVisible();
    });
    await test.step("Check nested picker, viewport bounds and focus recovery", async () => {
      const reciter = compactOptions.getByTestId("audio-reciter-select");
      await reciter.click();
      await expect(page.getByRole("listbox")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(reciter).toBeFocused();
      await expect(compactOptions).toBeVisible();

      const compactOptionsBounds = (await compactOptions.boundingBox())!;
      expect(compactOptionsBounds.x).toBeGreaterThanOrEqual(0);
      expect(compactOptionsBounds.y).toBeGreaterThanOrEqual(0);
      expect(compactOptionsBounds.x + compactOptionsBounds.width).toBeLessThanOrEqual(scenario.width);
      expect(compactOptionsBounds.y + compactOptionsBounds.height).toBeLessThanOrEqual(scenario.height);
      await page.screenshot({ path: info.outputPath(`${scenario.name}-options.png`), scale: "css" });

      await page.keyboard.press("Escape");
      await expect(options).toBeFocused();
      await expect(compactOptions).toHaveCount(0);
      await expect(player).toHaveAttribute("data-variant", "compact");
      await expect(player.getByRole("slider")).toHaveValue("138");
    });
  });
  test(`compact dock transport ${scenario.name} @cross-browser`, async ({ page }, info) => {
    const { language } = scenario;
    const { player, desktop } = await openCompactDock(page, scenario);
    const previous = player.getByRole("button", { name: t(language, "audioPlayer.previousSurah"), exact: true });
    const next = player.getByRole("button", { name: t(language, "audioPlayer.nextSurah"), exact: true });
    const expand = player.getByTestId("reader-audio-expand");
    await test.step("Change recording, seek and expand by keyboard", async () => {
      await player.getByRole("button", { name: t(language, "audioPlayer.pause"), exact: true }).click();
      await next.click();
      await expect(player.getByTestId("audio-compact-title")).not.toContainText(
        language === "ar" ? "الملك" : "Al-Mulk",
      );
      const play = player.getByRole("button", { name: t(language, "audioPlayer.play"), exact: true });
      await expect(play).toBeVisible();
      await expect(play).toHaveAttribute("title", t(language, "audioPlayer.play"));
      await previous.click();
      await expect(player.getByTestId("audio-compact-title")).toContainText(language === "ar" ? "الملك" : "Al-Mulk");
      const seek = player.getByRole("slider");
      await seek.focus();
      await page.keyboard.press("Home");
      await expect(seek).toHaveValue("0");
      await page.keyboard.press(language === "ar" ? "ArrowLeft" : "ArrowRight");
      await expect(seek).toHaveValue("5");
      const clock = await page.evaluateHandle(
        () => (window as unknown as { __compactAudio: HTMLAudioElement }).__compactAudio,
      );
      const spoken = await seek.getAttribute("aria-valuetext");
      const fill = await seek.evaluate((node) => node.style.getPropertyValue("--audio-range-fill"));
      await expand.focus();
      await page.keyboard.press("Enter");
      const expandedSeek = player.getByRole("slider", { name: t(language, "audioPlayer.seek") });
      await expect(expandedSeek).toHaveValue("5");
      expect(await expandedSeek.getAttribute("aria-valuetext")).toBe(spoken);
      expect(await expandedSeek.evaluate((node) => node.style.getPropertyValue("--audio-range-fill"))).toBe(fill);
      expect(
        await clock.evaluate(
          (audio) => audio === (window as unknown as { __compactAudio: HTMLAudioElement }).__compactAudio,
        ),
      ).toBe(true);
      await clock.dispose();
      await expect(player).toHaveAttribute("data-variant", "expanded");
      await expect(player.getByRole("button", { name: t(language, "audioPlayer.collapse"), exact: true })).toHaveText(
        t(language, "audioPlayer.minimizeShort"),
      );
      await expect(player.getByRole("button", { name: t(language, "audioPlayer.options"), exact: true })).toHaveText(
        t(language, "audioPlayer.optionsShort"),
      );
    });
    await test.step("Check expanded header geometry and return focus on close", async () => {
      await info.attach("expanded-header-geometry", {
        body: JSON.stringify(await expectCenteredAudioHeader(player), null, 2),
        contentType: "application/json",
      });
      if (scenario.width >= 768 && scenario.scale === 1) {
        // Changing the unequal edge groups must never move the names off-center.
        const endActions = player.locator(".audio-expanded-end-actions");
        await endActions.evaluate((node) => {
          node.style.gap = "24px";
        });
        await expectCenteredAudioHeader(player);
        await endActions.evaluate((node) => {
          node.style.removeProperty("gap");
        });
      }
      await page.screenshot({ path: info.outputPath(`${scenario.name}-expanded.png`), scale: "css" });
      if (desktop) {
        const footer = player.locator(".audio-expanded-controls");
        await expect(footer.getByRole("combobox")).toHaveCount(1);
        const row = player.locator(".audio-reference-transport");
        const play = row.getByRole("button", { name: t(language, "audioPlayer.play"), exact: true });
        await expect(play).toHaveAttribute("title", t(language, "audioPlayer.play"));
        const rowBounds = (await row.boundingBox())!;
        const playBounds = (await play.boundingBox())!;
        expect(Math.abs(rowBounds.x + rowBounds.width / 2 - playBounds.x - playBounds.width / 2)).toBeLessThanOrEqual(
          1,
        );
        await expect(
          player
            .locator(".audio-reading-header")
            .getByRole("button", { name: t(language, "audioPlayer.volume"), exact: true }),
        ).toBeVisible();
        await page.screenshot({ path: info.outputPath(`${scenario.name}-expanded.png`), scale: "css" });
      }
      await page.keyboard.press("Escape");
      await expect(expand).toBeFocused();
      await expect(player.getByRole("slider", { name: t(language, "audioPlayer.seek") })).toHaveValue("5");
      await player.getByRole("button", { name: t(language, "audioPlayer.stop"), exact: true }).click();
      await expect(player).toHaveCount(0);
    });
  });
}
