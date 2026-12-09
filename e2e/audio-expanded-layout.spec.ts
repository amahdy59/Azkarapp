import { playEnglishTranslation } from "./reader-options";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { revealAudioReadingOptions } from "./helpers/audio-reading-options";
import { installStableLayoutAudio } from "./helpers/stable-layout-audio";
import { expectCenteredAudioHeader } from "./helpers/audio-header-geometry";

const listeningScenarios = [
  { name: "narrow", width: 320, height: 568, language: "en", theme: "midnight" },
  { name: "phone", width: 390, height: 844, language: "ar", theme: "light" },
  { name: "tablet", width: 768, height: 1024, language: "ar", theme: "dark" },
  { name: "rail", width: 1024, height: 768, language: "en", theme: "light" },
  { name: "desktop", width: 1440, height: 900, language: "ar", theme: "midnight" },
  { name: "enlarged", width: 390, height: 844, language: "en", theme: "light", textScale: true },
  { name: "landscape", width: 844, height: 390, language: "ar", theme: "light" },
  { name: "compact-boundary", width: 599, height: 800, language: "en", theme: "dark" },
  { name: "rail-boundary", width: 900, height: 768, language: "ar", theme: "midnight" },
  { name: "sidebar-boundary", width: 1200, height: 800, language: "en", theme: "light" },
] as const;

async function openListeningScenario(page: Page, scenario: (typeof listeningScenarios)[number]) {
  await page.setViewportSize({ width: scenario.width, height: scenario.height });
  await installStableLayoutAudio(page);
  await page.addInitScript(({ language, theme }) => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language, themeMode: theme, appMaterial: "glass", reduceMotion: true },
        profile: { displayName: "Guest", isGuest: true },
      }),
    );
  }, scenario);
  await page.goto("/#/azkar/evening/1");
  if ("textScale" in scenario) {
    await page.locator("html").evaluate((el) => {
      el.style.fontSize = "32px";
    });
  }
  const arabic = scenario.language === "ar";
  if (arabic) {
    await page.getByTestId("reader-audio-dock-button").click();
  } else {
    await page.getByRole("button", { name: "Reader options", exact: true }).click();
    await playEnglishTranslation(page);
  }
  const player = page.getByRole("region", { name: arabic ? "مشغل الصوت" : "Audio player", exact: true });
  const canvas = page.getByTestId("reader-card");
  return { arabic, player, canvas };
}

for (const scenario of listeningScenarios) {
  const engineSmoke = ["phone", "desktop", "enlarged"].includes(scenario.name);
  test(`expanded listening fills the reader canvas: ${scenario.name}${engineSmoke ? " @cross-browser" : ""}`, async ({
    page,
  }, testInfo) => {
    const { arabic, player, canvas } = await openListeningScenario(page, scenario);
    // Verify the initial dock, before scrolling or expanding can conceal containment failures.
    await expect(player).toHaveAttribute("data-variant", "compact");
    const checkCompactContainment = async () => {
      const bounds = (await canvas.boundingBox())!;
      if (scenario.name === "narrow" || "textScale" in scenario) {
        await player.scrollIntoViewIfNeeded();
        await expect(player.getByRole("slider")).toBeInViewport({ ratio: 1 });
      }
      // The reader measures its dock after menu dismissal and resized text reflow.
      await expect
        .poll(async () => {
          const mainBounds = (await page.locator(".app-main").boundingBox())!;
          const dockBounds = (await player.locator(".audio-compact-card").boundingBox())!;
          return Math.abs(dockBounds.y + dockBounds.height - (mainBounds.y + mainBounds.height));
        })
        .toBeLessThanOrEqual(1);
      // Batch geometry reads to avoid dozens of protocol round trips in WebKit.
      const buttons = await player.getByRole("button").evaluateAll((elements) =>
        elements
          .filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== "hidden")
          .map((el) => {
            const { x, width, height } = el.getBoundingClientRect();
            return { x, width, height };
          }),
      );
      for (const box of buttons) {
        expect(box.x).toBeGreaterThanOrEqual(bounds.x - 1);
        expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1);
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
      }
      const compact = await player.locator(".audio-compact-row").evaluate((row) => {
        const controls = Array.from(row.querySelectorAll("button:not(.audio-compact-context)"))
          .filter((button) => button.getClientRects().length)
          .map((button) => button.getBoundingClientRect());
        const context = row.querySelector(".audio-compact-context")!.getBoundingClientRect();
        const header = row.querySelector(".audio-compact-header")!.getBoundingClientRect();
        const card = row.closest(".audio-compact-card")!;
        const cardRect = card.getBoundingClientRect();
        const containerBox = header.width > 0 ? header : cardRect;
        const transportBox = row.querySelector(".audio-compact-transport")!.getBoundingClientRect();
        const title = row.querySelector('[data-testid="audio-compact-title"]')!.getBoundingClientRect();
        const metadata = row.querySelector(".audio-compact-meta")!.getBoundingClientRect();
        const transportControls = [...row.querySelectorAll(".audio-compact-transport > button")].map((button) =>
          button.getBoundingClientRect(),
        );
        return {
          count: row.querySelectorAll(".audio-compact-stop, .audio-compact-transport > button").length,
          alignment: Math.max(
            ...transportControls.map((box) =>
              Math.abs(box.y + box.height / 2 - (transportControls[0]!.y + transportControls[0]!.height / 2)),
            ),
          ),
          textInside: [title, metadata].every((box) => box.x >= context.x - 1 && box.right <= context.right + 1),
          collision: controls.some(
            (box) =>
              box.x < context.right - 1 &&
              box.right > context.x + 1 &&
              box.y < context.bottom - 1 &&
              box.bottom > context.y + 1,
          ),
          direction: getComputedStyle(row).direction,
          closeAtStart: controls[0]!.x + controls[0]!.width / 2 < containerBox.x + containerBox.width / 2,
          horizontalRow: cardRect.width >= 48 * parseFloat(getComputedStyle(document.documentElement).fontSize) - 0.5,
          transportCenterOffset: Math.abs(transportBox.y + transportBox.height / 2 - (context.y + context.height / 2)),
          transportAtEnd: transportBox.x > context.x,
          transportBelow: transportBox.top >= context.bottom,
          overflow: Math.max(row.scrollWidth - row.clientWidth, card.scrollWidth - card.clientWidth),
        };
      });
      expect(compact.count).toBe(4); // Stop and grouped Previous/Play/Next.
      expect(compact.alignment).toBeLessThanOrEqual(1);
      expect(compact.textInside).toBe(true);
      expect(compact.collision).toBe(false);
      expect(compact.direction).toBe(arabic ? "rtl" : "ltr");
      expect(compact.closeAtStart).toBe(!arabic);
      if (compact.horizontalRow) {
        expect(compact.transportBelow).toBe(false);
        expect(compact.transportCenterOffset).toBeLessThanOrEqual(8);
      } else {
        expect(compact.transportBelow).toBe(true);
      }
      expect(compact.overflow).toBeLessThanOrEqual(1);
      const seek = player.getByRole("slider", { name: arabic ? "تقديم أو تأخير الصوت" : "Seek audio" });
      await expect(seek).toBeVisible();
      await expect(player.getByRole("slider")).toHaveCount(1);
      expect((await seek.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    };
    if (scenario.width >= 1200) await page.getByTestId("reader-sidebar-toggle").click();
    await checkCompactContainment();
    if (scenario.width >= 1200) {
      await page.getByTestId("reader-sidebar-close").click();
      await checkCompactContainment();
    }
    await page.screenshot({ path: testInfo.outputPath(`compact-${scenario.name}.png`) });
    if (scenario.name === "narrow" || "textScale" in scenario) {
      const scan = await new AxeBuilder({ page })
        .include(".floating-audio-player--compact")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(scan.violations).toEqual([]);
    }
    const expand = player.getByTestId("reader-audio-expand");
    await expand.focus();
    await page.keyboard.press("Enter");
    await expect(player).toHaveAttribute("data-variant", "expanded");
    await expect(player.locator(".audio-expanded-header")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(page.locator("[data-audio-covered]").first()).toHaveCSS("opacity", "0");
    await expect(page.locator(".audio-player-surface")).toHaveCSS("background-color", "rgb(2, 6, 23)");
    await expect(page.locator(".audio-player-surface")).toHaveCSS("backdrop-filter", "none");
    await expect(page.locator(".audio-player-surface")).toHaveCSS("background-image", "none");
    await expect(player.getByTestId("audio-queue-position")).toHaveCount(0);
    await expect(player.getByTestId("audio-expanded-identity")).not.toContainText(arabic ? "المقطع" : "Track");
    const waveformContrast = await player.getByTestId("audio-seek-waveform").evaluate((element) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d")!;
      const surface = element.closest(".audio-player-surface")!;
      context.fillStyle = getComputedStyle(surface).backgroundColor;
      context.fillRect(0, 0, 1, 1);
      const background = Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
      context.fillStyle = getComputedStyle(element.querySelector(":scope > span")!).backgroundColor;
      context.fillRect(0, 0, 1, 1);
      const track = Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
      const luminance = (rgb: number[]) =>
        rgb.reduce((sum, channel, index) => {
          const value = channel / 255;
          return (
            sum +
            (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4) * [0.2126, 0.7152, 0.0722][index]!
          );
        }, 0);
      const a = luminance(background);
      const b = luminance(track);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    });
    expect(waveformContrast).toBeGreaterThanOrEqual(3);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByTestId("audio-attribution-trigger")).toHaveCount(0);
    await expect
      .poll(async () => {
        const a = await player.boundingBox();
        const b = await page.locator("#main-content").boundingBox();
        return a && b
          ? Math.max(
              Math.abs(a.x - b.x),
              Math.abs(a.y - b.y),
              Math.abs(a.width - b.width),
              Math.abs(a.height - b.height),
            )
          : 100;
      })
      .toBeLessThanOrEqual(1);
    expect(await player.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    if (!("textScale" in scenario)) {
      const bounds = (await player.boundingBox())!;
      const play = (await player
        .getByRole("button", { name: arabic ? /^(تشغيل الصوت|إيقاف الصوت مؤقتًا)$/ : /^(Play audio|Pause audio)$/ })
        .boundingBox())!;
      expect(play.y).toBeGreaterThanOrEqual(bounds.y);
      expect(play.y + play.height).toBeLessThanOrEqual(Math.min(bounds.y + bounds.height, scenario.height) + 1);
    }
    const symmetry = await player.locator(".audio-expanded-transport").evaluate((element) => {
      const controls = Array.from(element.querySelectorAll("button"));
      const centers = controls.map((button) => {
        const bounds = button.getBoundingClientRect();
        const icon = button.querySelector("svg")!.getBoundingClientRect();
        return { x: bounds.x + bounds.width / 2, y: icon.y + icon.height / 2 };
      });
      const middle = centers[Math.floor(centers.length / 2)]!;
      return {
        direction: getComputedStyle(element).direction,
        mirrorError: Math.max(
          ...centers.map((center, index) =>
            Math.abs((center.x + centers[centers.length - 1 - index]!.x) / 2 - middle.x),
          ),
        ),
        alignmentError: Math.max(...centers.map((center) => Math.abs(center.y - middle.y))),
      };
    });
    expect(symmetry.direction).toBe(arabic ? "rtl" : "ltr");
    expect(symmetry.mirrorError).toBeLessThanOrEqual(1);
    expect(symmetry.alignmentError).toBeLessThanOrEqual(1);
    await expect(player.getByTestId("audio-seek-waveform")).toBeVisible();
    // Secondary preferences now share the header's protected panel.
    await expect(player.locator(".audio-expanded-controls [role=switch]")).toHaveCount(0);
    await expect(player.locator(".audio-expanded-controls [data-testid=audio-lock-controls]")).toHaveCount(0);
    await expect(player.locator(".audio-header-names")).toBeVisible();
    await expect(player.locator(".audio-header-reciter")).toBeVisible();
    const optionsTrigger = player.getByRole("button", { name: arabic ? "خيارات الصوت" : "Audio options", exact: true });
    await optionsTrigger.focus();
    await page.keyboard.press("Enter");
    const docked = await player.getByTestId("audio-options-sidebar").isVisible();
    const audioOptions = page
      .getByRole("dialog", { name: arabic ? "خيارات الصوت" : "Audio options", exact: true })
      .or(player.getByTestId("audio-options-sidebar"));
    const autoPlay = audioOptions.getByRole("switch", {
      name: arabic ? "تشغيل التالي تلقائيًا" : "Auto-play next",
      exact: true,
    });
    await expect(autoPlay).toHaveAttribute("aria-checked", "true");
    await expect(audioOptions.getByRole("switch")).toHaveCount(1);
    const autoLabel = autoPlay.locator(".font-semibold");
    await expect(autoLabel).toBeVisible();
    expect(await autoLabel.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
    const optionGeometry = await autoPlay.evaluate((node) => {
      const bounds = node.getBoundingClientRect(),
        check = node.querySelector(".settings-toggle-track")!.getBoundingClientRect();
      return {
        width: bounds.width,
        height: bounds.height,
        checkInside: check.left >= bounds.left && check.right <= bounds.right,
      };
    });
    expect(optionGeometry.width).toBeGreaterThanOrEqual(44);
    expect(optionGeometry.height).toBeGreaterThanOrEqual(44);
    expect(optionGeometry.checkInside).toBe(true);
    expect((await new AxeBuilder({ page }).include(".audio-options-menu").analyze()).violations).toEqual([]);
    await expect(audioOptions.getByTestId("audio-reciter-select")).toBeVisible();
    await expect(
      audioOptions.getByText(arabic ? "عرض النص والمتابعة" : "Text and following", { exact: true }),
    ).toHaveCount(0);
    if (!docked) await expect(audioOptions).toHaveAttribute("data-dropdown-surface", "");
    else await expect(audioOptions).toHaveRole("complementary");
    await expect(audioOptions.locator(".audio-options-scroll")).toHaveCSS("overflow-y", "auto");
    await expect(player.locator(".audio-expanded-controls")).toHaveCSS("border-top-width", "0px");
    const menuGeometry = await audioOptions.evaluate((node) => {
      const scroll = node.querySelector<HTMLElement>(".audio-options-scroll")!;
      const bounds = scroll.getBoundingClientRect();
      const panel = node.getBoundingClientRect();
      const fields = [...node.querySelectorAll<HTMLElement>(".audio-option-field")];
      const gaps = fields.map((field) => {
        const label = field.querySelector("label")!.getBoundingClientRect();
        const input = field.querySelector('[role="combobox"]')!.getBoundingClientRect();
        return Math.max(input.top - label.bottom, input.left - label.right, label.left - input.right);
      });
      const groups = [
        ...node.querySelectorAll<HTMLElement>(".audio-options-list, .audio-sleep-setting, .audio-quran-preferences"),
      ];
      return {
        edgeInset: Math.max(Math.abs(bounds.left - panel.left), Math.abs(panel.right - bounds.right)),
        flat: groups.every((group) => {
          const style = getComputedStyle(group);
          return (
            style.backgroundColor === "rgba(0, 0, 0, 0)" &&
            style.borderLeftWidth === "0px" &&
            style.borderRightWidth === "0px"
          );
        }),
        gaps,
      };
    });
    expect(menuGeometry.edgeInset).toBeLessThanOrEqual(2);
    expect(menuGeometry.flat).toBe(true);
    expect(menuGeometry.gaps.length).toBeGreaterThanOrEqual(1);
    expect(menuGeometry.gaps.every((gap) => gap >= 11)).toBe(true);
    const pair = audioOptions.locator(".audio-options-pair");
    expect(await pair.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
    for (const button of await pair.getByRole("combobox").or(pair.getByRole("button")).all()) {
      const box = (await button.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    const scrollBounds = await audioOptions.locator(".audio-options-scroll").boundingBox();
    const panelBounds = await audioOptions.boundingBox();
    expect(scrollBounds!.height).toBeGreaterThan(44);
    expect(scrollBounds!.y + scrollBounds!.height).toBeLessThanOrEqual(panelBounds!.y + panelBounds!.height + 1);

    if (!docked)
      await expect(audioOptions.getByRole("button", { name: arabic ? "إغلاق" : "Close", exact: true })).toBeVisible();
    if (scenario.name === "phone") {
      const volume = pair.getByRole("button", { name: arabic ? "مستوى الصوت" : "Volume", exact: true });
      if (await volume.count()) {
        await volume.click();
        const popup = page.getByTestId("audio-volume-popover");
        await expect(popup).toHaveAttribute("data-dropdown-surface", "");
        await expect(popup).toHaveCSS("background-color", "rgb(15, 23, 42)");
        await page.keyboard.press("Escape");
        await expect(popup).toHaveCount(0);
        await expect(volume).toBeFocused();
        await expect(audioOptions).toBeVisible();
        await volume.click();
        await audioOptions.locator(".audio-options-heading").dispatchEvent("pointerdown", { pointerType: "touch" });
        await expect(popup).toHaveCount(0);
        await expect(audioOptions).toBeVisible();
      } else {
        await expect(pair.getByText(arabic ? "مستوى الصوت" : "Volume", { exact: true })).toHaveCount(0);
      }
    }

    const reciter = audioOptions.getByTestId("audio-reciter-select");
    const borderBefore = await reciter.evaluate((node) => getComputedStyle(node).borderColor);
    await reciter.hover();
    await expect(reciter).toHaveCSS("border-color", borderBefore);
    if (!docked) {
      await expect(audioOptions).toHaveCSS("background-color", "rgb(15, 23, 42)");
      await expect(audioOptions).toHaveCSS("backdrop-filter", "blur(28px) saturate(1.35)");
    }
    await page.screenshot({ path: testInfo.outputPath(`frosted-options-${scenario.name}.png`) });
    const help = audioOptions.locator(".audio-options-help");
    await expect(help).not.toHaveAttribute("open");
    await help.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(help).toHaveAttribute("open", "");
    await help.locator(".audio-sleep-note").scrollIntoViewIfNeeded();
    await expect(help.locator(".audio-sleep-note")).toBeVisible();
    const speedAlignment = await audioOptions.locator(".audio-speed-select").evaluate((element) => {
      const value = element.querySelector('[data-slot="select-value"]')!.getBoundingClientRect();
      const icon = element.querySelector("svg")!.getBoundingClientRect();
      return Math.abs(value.y + value.height / 2 - (icon.y + icon.height / 2));
    });
    expect(speedAlignment).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    await expect(audioOptions).toHaveCount(0);
    await expect(optionsTrigger).toBeFocused();
    if (scenario.name === "phone") {
      await optionsTrigger.click();
      await expect(audioOptions).toBeVisible();
      await audioOptions.getByTestId("audio-reciter-select").click();
      await expect(page.getByRole("listbox")).toBeVisible();
      await player.locator(".audio-seek-row").dispatchEvent("pointerdown", { pointerType: "touch" });
      await expect(page.getByRole("listbox")).toHaveCount(0);
      await expect(audioOptions).toHaveCount(0);
    }
    await expect(player).toHaveAttribute("data-variant", "expanded");
  });

  // Keep the complete assertions and captures while giving the independent
  // reading/keyboard journey its own unchanged 90-second test boundary.
  test(`expanded listening reading and keyboard recovery: ${scenario.name}${engineSmoke ? " @cross-browser" : ""}`, async ({
    page,
  }, testInfo) => {
    const { arabic, player, canvas } = await openListeningScenario(page, scenario);
    await player.getByTestId("reader-audio-expand").click();
    await expect(player).toHaveAttribute("data-variant", "expanded");
    const reading = player.getByRole("region", { name: arabic ? "جارٍ التشغيل" : "Now playing" });
    const optionsTrigger = player.getByRole("button", { name: arabic ? "خيارات الصوت" : "Audio options", exact: true });
    const docked = await player.getByTestId("audio-options-sidebar").isVisible();
    const audioOptions = page
      .getByRole("dialog", { name: arabic ? "خيارات الصوت" : "Audio options", exact: true })
      .or(player.getByTestId("audio-options-sidebar"));
    const header = player.locator(".audio-expanded-header");
    await expectCenteredAudioHeader(player);
    if (!docked) await expect(header.locator(".audio-header-names")).toBeVisible();
    const headerBounds = (await header.boundingBox())!;
    const optionsBounds = (await player.getByTestId("audio-expanded-identity").boundingBox())!;
    const transport = (await player.locator(".audio-expanded-transport").boundingBox())!;
    const controlsBounds = (await player.locator(".audio-expanded-controls").boundingBox())!;
    if (!docked) {
      expect(
        Math.abs(optionsBounds.x + optionsBounds.width / 2 - (headerBounds.x + headerBounds.width / 2)),
      ).toBeLessThanOrEqual(1);
      expect(optionsBounds.y + optionsBounds.height).toBeLessThanOrEqual((await reading.boundingBox())!.y + 1);
    } else {
      const text = (await reading.boundingBox())!;
      expect(optionsBounds.y).toBeGreaterThanOrEqual(headerBounds.y + headerBounds.height - 1);
      expect(arabic ? optionsBounds.x + optionsBounds.width <= text.x : optionsBounds.x >= text.x + text.width).toBe(
        true,
      );
    }
    expect(
      Math.abs(transport.x + transport.width / 2 - (controlsBounds.x + controlsBounds.width / 2)),
    ).toBeLessThanOrEqual(1);
    expect(optionsBounds.x).toBeGreaterThanOrEqual(headerBounds.x - 1);
    expect(optionsBounds.x + optionsBounds.width).toBeLessThanOrEqual(headerBounds.x + headerBounds.width + 1);
    await expect(player.locator(".audio-expanded-controls .audio-options-trigger")).toHaveCount(0);
    await expect(reading).toBeVisible();
    if (!arabic) {
      await expect(player.getByTestId("audio-player-zikr-text")).toHaveAttribute("lang", "en");
      await expect(player.getByTestId("audio-player-arabic-text")).toBeHidden();
      if (!docked) await optionsTrigger.click();
      await revealAudioReadingOptions(page);
      const toggle = audioOptions.getByRole("button", { name: /^(Show|Hide) Arabic$/ });
      await toggle.focus();
      await page.keyboard.press("Enter");
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(player.getByTestId("audio-player-arabic-text")).toBeVisible();
      await page.keyboard.press("Space");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(toggle).toBeFocused();
      await expect(player.getByTestId("audio-player-arabic-text")).toBeHidden();
      if (!docked) {
        await page.keyboard.press("Escape");
        await expect(audioOptions).toHaveCount(0);
        await expect(optionsTrigger).toBeFocused();
      }
      await reading.evaluate((el) => {
        el.scrollTop = 0;
      });
    }
    expect((await reading.boundingBox())!.height).toBeGreaterThanOrEqual(90);
    // Fitting passages center in the reading viewport. Overflow starts at the
    // top, with both ends reachable by independent native scrolling.
    const alignment = await reading.evaluate((el) => {
      const region = el.getBoundingClientRect();
      const content = el.querySelector('[data-testid="reading-text-transition"]')!.getBoundingClientRect();
      const style = getComputedStyle(el);
      const paddingTop = parseFloat(style.paddingTop);
      const paddingBottom = parseFloat(style.paddingBottom);
      const fits = content.height <= el.clientHeight - paddingTop - paddingBottom;
      const verticalError = fits
        ? Math.abs(content.y + content.height / 2 - (region.y + el.clientHeight / 2))
        : Math.abs(content.top - region.top - paddingTop);
      const horizontalError = Math.abs(content.x + content.width / 2 - (region.x + region.width / 2));
      el.scrollTop = el.scrollHeight;
      const end = el.querySelector('[data-testid="reading-text-transition"]')!.getBoundingClientRect();
      const endReachable = end.bottom <= region.top + el.clientHeight - paddingBottom + 1;
      el.scrollTop = 0;
      return { verticalError, horizontalError, endReachable };
    });
    expect(alignment.verticalError).toBeLessThanOrEqual(1);
    expect(alignment.horizontalError).toBeLessThanOrEqual(1);
    expect(alignment.endReachable).toBe(true);
    const initialZikr = await page.getByTestId("reader-screen").getAttribute("data-zikr-id");
    await reading.focus();
    await expect(reading).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByTestId("reader-screen")).toHaveAttribute("data-zikr-id", initialZikr!);
    // Native reading scroll and controls retain keyboard access without trapping the surrounding shell.
    const beforeEnd = await reading.evaluate((el) => ({
      top: el.scrollTop,
      height: el.clientHeight,
      total: el.scrollHeight,
    }));
    await page.keyboard.press("End");
    await testInfo.attach("reading-end-state", {
      body: JSON.stringify({
        beforeEnd,
        afterEnd: await reading.evaluate((el) => ({
          top: el.scrollTop,
          height: el.clientHeight,
          total: el.scrollHeight,
          focused: document.activeElement === el,
        })),
      }),
      contentType: "application/json",
    });
    await expect.poll(() => reading.evaluate((el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 2)).toBe(true);
    const targets = await player.getByRole("button").evaluateAll((buttons) =>
      buttons.map((button) => {
        button.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
        const { width, height, top, bottom } = button.getBoundingClientRect();
        const surface = button.closest(".audio-player-surface")!.getBoundingClientRect();
        const visibleHeight = Math.min(bottom, surface.bottom, innerHeight) - Math.max(top, surface.top, 0);
        return { width, height, visibleHeight };
      }),
    );
    for (const box of targets) {
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.visibleHeight).toBeGreaterThanOrEqual(box.height - 1);
    }
    const collapse = player.getByRole("button", { name: arabic ? "تصغير المشغل" : "Minimize player", exact: true });
    await collapse.focus();
    // Firefox includes overflowing native containers in its tab order. Bound
    // traversal by the actual controls/scrollers, including recovery controls.
    const backwardsStops = await player.evaluate(
      (el) =>
        [...el.querySelectorAll<HTMLElement>("*")].filter(
          (node) =>
            node.tabIndex >= 0 ||
            (node.scrollHeight > node.clientHeight && ["auto", "scroll"].includes(getComputedStyle(node).overflowY)),
        ).length + 1,
    );
    for (
      let step = 0;
      step < backwardsStops && (await player.evaluate((el) => el.contains(document.activeElement)));
      step++
    ) {
      await page.keyboard.press("Shift+Tab");
    }
    expect(await player.evaluate((el) => el.contains(document.activeElement))).toBe(false);
    expect(await page.evaluate(() => document.activeElement?.closest("[inert]"))).toBeNull();
    const scan = await new AxeBuilder({ page })
      .include(".audio-player-surface")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(scan.violations).toEqual([]);
    await reading.evaluate((el) => {
      el.scrollTop = 0;
    });
    await reading.evaluate((el) => (el as HTMLElement).blur());
    await player.locator(".audio-expanded-layout").evaluate((el) => {
      el.scrollTop = 0;
    });
    await page.mouse.move(0, 0);
    if (!docked) await optionsTrigger.focus();
    await page.screenshot({ path: testInfo.outputPath(`expanded-${scenario.name}.png`) });
    if (!docked) await page.keyboard.press("Enter");
    const voice = page.getByTestId("audio-reciter-select");
    await voice.click();
    await expect(page.getByRole("listbox")).toBeVisible();
    await expect(page.getByTestId("audio-recording-source")).toHaveCount(0);
    await expect(voice).not.toHaveText("");
    const menuScan = await new AxeBuilder({ page })
      .include('[role="listbox"]')
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(menuScan.violations).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(player).toHaveAttribute("data-variant", "expanded");
    await expect(voice).toBeFocused();
    const speed = audioOptions.getByRole("combobox", { name: arabic ? /السرعة/ : /Speed/ });
    await speed.click();
    await expect(page.getByRole("option")).toHaveCount(6);
    await page.getByRole("option", { name: arabic ? "١.٥×" : "1.5×", exact: true }).click();
    await expect(speed).toHaveAccessibleName(arabic ? "السرعة: ١.٥×" : "Speed: 1.5×");
    await speed.click();
    await page.keyboard.press("Escape");
    await expect(speed).toBeFocused();
    await expect(player).toHaveAttribute("data-variant", "expanded");
    if (!docked) {
      await page.keyboard.press("Escape");
      await expect(audioOptions).toHaveCount(0);
      await expect(optionsTrigger).toBeFocused();
    }
    await page.keyboard.press("Escape");
    await expect(player).toHaveAttribute("data-variant", "compact");
    await expect(player.getByTestId("reader-audio-expand")).toBeFocused();
    await expect(canvas.locator("[inert]")).toHaveCount(0);
    await expect(page.locator("[data-audio-covered]")).toHaveCount(0);
  });
}

for (const appearance of [
  { theme: "light", material: "solid", fallback: false },
  { theme: "dark", material: "solid", fallback: false },
  { theme: "midnight", material: "glass", fallback: false },
  { theme: "light", material: "glass", fallback: true },
]) {
  test(`listening toolbar shares its canvas ${appearance.theme}-${appearance.material}-${appearance.fallback} @cross-browser`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript((appearance) => {
      localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
      localStorage.setItem(
        "azkarapp.state.v1",
        JSON.stringify({
          settings: {
            language: "ar",
            themeMode: appearance.theme,
            appMaterial: appearance.material,
            reduceTransparency: appearance.fallback,
            reduceMotion: true,
          },
          profile: { isGuest: true },
        }),
      );
      HTMLMediaElement.prototype.play = function () {
        Object.defineProperty(this, "duration", { configurable: true, value: 120 });
        this.dispatchEvent(new Event("loadedmetadata"));
        this.dispatchEvent(new Event("playing"));
        return Promise.resolve();
      };
    }, appearance);
    await page.goto("/#/azkar/evening/1");
    await page.getByTestId("reader-audio-dock-button").click();
    await page.getByTestId("reader-audio-expand").click();
    await expect(page.locator("html")).toHaveClass(new RegExp(`theme-${appearance.theme}`));
    const header = page.locator(".audio-expanded-header");
    await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    const overlap = await header.evaluate((el) => {
      const reading = document.querySelector(".audio-expanded-reading, .audio-follow-text, .audio-expanded-text");
      return reading ? el.getBoundingClientRect().bottom > reading.getBoundingClientRect().top + 1 : false;
    });
    expect(overlap).toBe(false);
    await page.screenshot({ path: testInfo.outputPath("seamless-header.png") });
    await page.keyboard.press("Escape");
    await expect(page.locator(".audio-expanded-header")).toHaveCount(0);
  });
}
