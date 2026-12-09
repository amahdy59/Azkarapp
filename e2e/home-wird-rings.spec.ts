import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { getAzkarForMode, getRoutineProgress } from "../src/app/content/azkarCore";

const morningIds = getAzkarForMode("morning", "complete")
  .slice(0, 8)
  .map((item) => item.id);
const sleepIds = getAzkarForMode("before_sleep", "complete").map((item) => item.id);
const morningProgress = getRoutineProgress("morning", "complete", morningIds);

test("Ring depth remains static and respects transparency preferences @cross-browser", async ({
  page,
  browserName,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const emulation = browserName === "chromium" ? await page.context().newCDPSession(page) : null;
  if (emulation)
    await emulation.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "no-preference" }],
    });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "en", homeMaterial: "solid", reduceTransparency: false, reduceMotion: false },
        profile: { isGuest: true },
      }),
    );
  });
  await page.goto("/#/home");
  const fill = page.locator(".icon-progress-ring-fill").first();
  const reduced = await page.evaluate(() => matchMedia("(prefers-reduced-transparency: reduce)").matches);
  if (!reduced) await expect(fill).toHaveCSS("filter", /drop-shadow/);
  else await expect(fill).toHaveCSS("filter", "none");
  await expect(fill).toHaveCSS("transition-property", "stroke-dashoffset");
  for (const preference of ["reduce-transparency", "high-contrast"]) {
    await page.locator("html").evaluate((root, preference) => root.classList.add(preference), preference);
    await expect(fill).toHaveCSS("filter", "none");
    await page.locator("html").evaluate((root, preference) => root.classList.remove(preference), preference);
  }
  if (emulation) {
    await emulation.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
    });
    await expect(fill).toHaveCSS("filter", "none");
    await emulation.detach();
  }
});

test("Both progress treatments honor app and OS Reduce Motion @cross-browser", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({
        settings: { language: "en", reduceMotion: false, homeMaterial: "solid" },
        profile: { isGuest: true },
        quranWirdPlan: { kind: "daily", dailyPages: 4 },
      }),
    );
  });
  for (const style of ["ring", "line"] as const) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    if (style === "line") {
      await page.goto("/#/settings/appearance");
      await page.getByTestId("wird-progress-style-line").click();
    }
    await page.goto("/#/home");
    const fill = page.locator(style === "ring" ? ".icon-progress-ring-fill" : ".home-wird-progress-line-fill").first();
    await expect(fill).toBeAttached();
    expect(await fill.evaluate((node) => parseFloat(getComputedStyle(node).transitionDuration))).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(fill).toHaveCSS("transition-duration", "0s");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.locator("html").evaluate((node) => node.classList.add("reduce-motion"));
    await expect(fill).toHaveCSS("transition-duration", "0s");
    await page.locator("html").evaluate((node) => node.classList.remove("reduce-motion"));
  }
});

for (const language of ["ar", "en"] as const) {
  for (const progressStyle of ["ring", "line"] as const) {
    for (const appearance of ["midnight-solid", "light-solid", "dark-glass", "midnight-photo", "contrast", "opaque"]) {
      test(`Home ${progressStyle} and quiet meaning keep their clearance in ${language} ${appearance} @cross-browser`, async ({
        page,
      }, info) => {
        // Full layout/assertion coverage is identical across engines. WebKit
        // captures each appearance on a phone plus representative disclosures;
        // encoding the same enlarged/tablet/desktop frames in every engine
        // otherwise consumes most of this bounded interaction test.
        const fullEvidence = info.project.name !== "mobile-webkit-smoke";
        await page.clock.setFixedTime(new Date("2026-12-05T12:00:00+02:00"));
        await page.addInitScript(
          ({ language, appearance, progressStyle, morningIds, sleepIds }) => {
            localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
            localStorage.setItem(
              "azkarapp.state.v1",
              JSON.stringify({
                settings: {
                  language,
                  wirdProgressStyle: progressStyle,
                  themeMode:
                    appearance === "light-solid" ? "light" : appearance.startsWith("dark") ? "dark" : "midnight",
                  homeMaterial: appearance.includes("solid") ? "solid" : "glass",
                  homeWirdImages: appearance.includes("photo"),
                  highContrast: appearance === "contrast",
                  reduceTransparency: appearance === "opaque",
                  reduceMotion: true,
                },
                profile: { isGuest: true },
                completed: { morning: morningIds, before_sleep: sleepIds },
                dailyCompletions: [
                  {
                    dayKey: "2026-12-05",
                    category: "before_sleep",
                    timeZone: "Africa/Cairo",
                    completionLevel: "complete",
                  },
                ],
                quranWirdPlan: { kind: "daily", dailyPages: 4 },
                wirdHistory: { "2026-12-05": [1, 2] },
              }),
            );
          },
          { language, appearance, progressStyle, morningIds, sleepIds },
        );
        await page.goto("/#/home");
        const cards = page.getByTestId("wird-category-card");
        await expect(cards).toHaveCount(4);
        const indicator = progressStyle === "ring" ? ".icon-progress-ring" : ".home-wird-progress-line";
        await expect(cards.nth(0).locator(indicator)).toHaveAttribute(
          "data-progress",
          String(morningProgress.done / morningProgress.total),
        );
        await expect(cards.nth(1).locator(indicator)).toHaveAttribute("data-progress", "0");
        await expect(cards.nth(2).locator(indicator)).toHaveAttribute("data-progress", "1");
        await expect(cards.nth(3).locator(indicator)).toHaveAttribute("data-progress", "0.5");
        for (const { width, scale } of [
          { width: 390, scale: 100 },
          { width: 834, scale: 100 },
          { width: 1440, scale: 100 },
          { width: 320, scale: 100 },
          { width: 320, scale: 200 },
        ]) {
          await page.setViewportSize({ width, height: 1000 });
          await page.locator("html").evaluate((node, scale) => {
            node.style.fontSize = `${scale}%`;
          }, scale);
          const geometry = await cards.evaluateAll((nodes) =>
            nodes.map((node) => {
              const box = node.getBoundingClientRect();
              const ring = node.querySelector(".icon-progress-ring, .home-wird-plain-icon")!.getBoundingClientRect();
              const radial = node.querySelector(".icon-progress-ring");
              const circle = radial?.querySelector(".icon-progress-ring-fill");
              const icon = radial?.lastElementChild?.getBoundingClientRect();
              const scale = ring.width / 48;
              const stroke = circle ? parseFloat(getComputedStyle(circle).strokeWidth) * scale : null;
              const baseTrack = radial?.querySelector(".icon-progress-ring-track");
              const underlay = radial?.querySelector(".icon-progress-ring-underlay");
              const separatorStroke = underlay ? parseFloat(getComputedStyle(underlay).strokeWidth) * scale : 0;
              const paint = document.createElement("canvas").getContext("2d")!;
              const contrastOnSurface = (surface: string, first: string, second: string) => {
                const luminance = (color: string) => {
                  paint.fillStyle = surface;
                  paint.fillRect(0, 0, 1, 1);
                  paint.fillStyle = color;
                  paint.fillRect(0, 0, 1, 1);
                  const pixels = paint.getImageData(0, 0, 1, 1).data;
                  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
                    const channel = pixels[i]! / 255;
                    return sum + weight * (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
                  }, 0);
                };
                const values = [luminance(first), luminance(second)].sort((a, b) => a - b);
                return (values[1]! + 0.05) / (values[0]! + 0.05);
              };
              const arcContrast =
                circle && baseTrack && radial
                  ? contrastOnSurface(
                      getComputedStyle(radial).getPropertyValue("--icon-ring-surface"),
                      getComputedStyle(circle).stroke,
                      getComputedStyle(baseTrack).stroke,
                    )
                  : null;
              const iconRadius = icon
                ? Math.hypot(
                    icon.width / 2 + Math.abs(icon.x + icon.width / 2 - ring.x - ring.width / 2),
                    icon.height / 2 + Math.abs(icon.y + icon.height / 2 - ring.y - ring.height / 2),
                  )
                : 0;
              const innerClearance =
                circle && stroke !== null
                  ? Number(circle.getAttribute("r")) * scale - Math.max(stroke, separatorStroke) / 2 - iconRadius
                  : null;
              const text = node.querySelector(".home-wird-caption > span")!.getBoundingClientRect();
              const cueBox = node.querySelector(".home-wird-next-cue")?.getBoundingClientRect();
              const spans = [
                ...node.querySelectorAll(".home-wird-caption span.font-bold, .home-wird-caption span.text-sm"),
              ];
              const rtl = getComputedStyle(node).direction === "rtl";
              const glyphBoxes = spans.map((span) => {
                const range = document.createRange();
                range.selectNodeContents(span);
                return {
                  text: span.textContent,
                  box: range.getBoundingClientRect(),
                  lines: range.getClientRects().length,
                };
              });
              const cueClearance = cueBox
                ? Math.min(
                    ...glyphBoxes.map(({ box: g }) => {
                      const overlapsVertically = Math.min(g.bottom, cueBox.bottom) > Math.max(g.top, cueBox.top);
                      if (!overlapsVertically) return 999;
                      return rtl ? g.left - cueBox.right : cueBox.left - g.right;
                    }),
                  )
                : null;
              const titleLines = glyphBoxes[0]?.lines ?? 1;
              const titleText = glyphBoxes[0]?.text ?? "";
              const track = node.querySelector<HTMLElement>(".home-wird-progress-line");
              const trackBox = track?.getBoundingClientRect();
              const fillBox = track?.firstElementChild?.getBoundingClientRect();
              const lineContrast =
                track && track.firstElementChild
                  ? contrastOnSurface(
                      getComputedStyle(node).getPropertyValue("--wird-surface"),
                      getComputedStyle(track.firstElementChild).backgroundColor,
                      getComputedStyle(track).backgroundColor,
                    )
                  : null;
              const ratio = Number(track?.dataset.progress);
              return {
                gap: text.top - ring.bottom,
                ringFits: ring.left >= box.left && ring.right <= box.right && ring.top >= box.top,
                overflow: node.scrollWidth > node.clientWidth + 1,
                height: box.height,
                ringSize: radial ? ring.width : null,
                ringStroke: stroke,
                innerClearance,
                arcContrast,
                arcShadow: circle ? getComputedStyle(circle).filter : null,
                systemReducedTransparency: matchMedia("(prefers-reduced-transparency: reduce)").matches,
                arcTransition: circle ? getComputedStyle(circle).transitionProperty : null,
                separatorWidth: underlay ? parseFloat(getComputedStyle(underlay).strokeWidth) * scale : null,
                separatorOffset: underlay ? underlay.getAttribute("stroke-dashoffset") : null,
                fillOffset: circle?.getAttribute("stroke-dashoffset"),
                lineGap: trackBox ? trackBox.top - text.bottom : null,
                lineClip: track ? getComputedStyle(track).overflow : null,
                lineContrast,
                lineAnchorError:
                  trackBox && fillBox
                    ? Math.abs(
                        rtl
                          ? fillBox.left - (trackBox.right - ratio * trackBox.width)
                          : fillBox.right - (trackBox.left + ratio * trackBox.width),
                      )
                    : null,
                cueClearance,
                titleLines,
                titleText,
              };
            }),
          );
          for (const card of geometry) {
            expect(card.gap).toBeGreaterThanOrEqual(4);
            expect(card.ringFits).toBe(true);
            expect(card.overflow).toBe(false);
            expect(card.height).toBeGreaterThanOrEqual(44);
            if (card.cueClearance !== null)
              expect(card.cueClearance, `${card.titleText}@${width}:${scale}`).toBeGreaterThanOrEqual(4);
            if (language === "en" && width === 390 && scale === 100)
              expect(card.titleLines, `${card.titleText}@${width}`).toBe(1);
            if (progressStyle === "ring") {
              expect(card.ringSize).toBeGreaterThanOrEqual(48);
              expect(card.ringStroke).toBeGreaterThanOrEqual(3.5);
              expect(card.innerClearance).toBeGreaterThanOrEqual(4);
              expect(card.arcContrast).toBeGreaterThanOrEqual(3);
              expect(card.separatorWidth).toBeGreaterThan(card.ringStroke!);
              expect(card.separatorOffset).toBe(card.fillOffset);
              expect(card.arcTransition).not.toContain("filter");
              if (appearance === "contrast" || appearance === "opaque" || card.systemReducedTransparency)
                expect(card.arcShadow).toBe("none");
              else expect(card.arcShadow).toContain("drop-shadow");
            }
            if (progressStyle === "line") {
              expect(card.lineGap).toBeGreaterThanOrEqual(4);
              expect(card.lineClip).toBe("hidden");
              expect(card.lineContrast).toBeGreaterThanOrEqual(3);
              expect(card.lineAnchorError).toBeLessThanOrEqual(1);
            }
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
          if (width === 320 && scale === 200 && fullEvidence) {
            await cards.first().scrollIntoViewIfNeeded();
            await cards.first().screenshot({
              scale: "css",
              path: info.outputPath(`${progressStyle}-${language}-${appearance}-320-200-card1.png`),
            });
            await cards.nth(2).scrollIntoViewIfNeeded();
            await cards.nth(2).screenshot({
              scale: "css",
              path: info.outputPath(`${progressStyle}-${language}-${appearance}-320-200-card3.png`),
            });
          } else if (fullEvidence || width === 390) {
            await page.getByTestId("home-wird-row").scrollIntoViewIfNeeded();
            await page.getByTestId("home-wird-row").screenshot({
              scale: "css",
              path: info.outputPath(`${progressStyle}-${language}-${appearance}-${width}-${scale}.png`),
            });
          }
        }
        await cards.first().focus();
        await expect(cards.first()).toBeFocused();
        if (appearance === "contrast") {
          await page.emulateMedia({ forcedColors: "active" });
          await expect(cards.first().locator(indicator)).toBeVisible();
          await expect(cards.first()).toBeFocused();
          if (progressStyle === "ring" && (await page.evaluate(() => matchMedia("(forced-colors: active)").matches))) {
            const systemInk = await page.evaluate(() => {
              const probe = document.createElement("span");
              probe.style.color = "CanvasText";
              document.body.append(probe);
              const ink = getComputedStyle(probe).color;
              probe.remove();
              return ink;
            });
            await expect(cards.first().locator(".icon-progress-ring-track")).toHaveCSS("stroke", systemInk);
            await expect(cards.first().locator(".icon-progress-ring-track")).not.toHaveCSS("stroke-dasharray", "none");
            await expect(cards.first().locator(".icon-progress-ring-fill")).toHaveCSS("stroke", systemInk);
          }
          await page
            .getByTestId("home-wird-row")
            .screenshot({ scale: "css", path: info.outputPath(`${progressStyle}-${language}-forced-colors.png`) });
          await page.emulateMedia({ forcedColors: "none" });
        }
        await page.locator("html").evaluate((node) => {
          node.style.fontSize = "100%";
        });
        await page.setViewportSize({ width: 390, height: 1000 });
        if (appearance === "midnight-solid" || appearance === "light-solid") {
          expect(
            (await new AxeBuilder({ page }).include('[data-testid="today-garden-card"]').analyze()).violations,
          ).toEqual([]);
        }
        const evidenceCard = page.getByTestId("home-daily-evidence");
        const meaning = page.getByTestId("daily-evidence-meaning");
        await expect(meaning).toBeVisible();
        await expect(meaning).not.toHaveAttribute("open");
        await evidenceCard.scrollIntoViewIfNeeded();
        if (fullEvidence || appearance === "midnight-solid")
          await evidenceCard.screenshot({
            scale: "css",
            path: info.outputPath(`evidence-collapsed-${language}-${appearance}.png`),
          });
        await meaning.locator("summary").focus();
        await page.keyboard.press("Enter");
        await expect(meaning).toHaveAttribute("open");
        await expect(meaning.locator("p").first()).not.toBeEmpty();
        const ink = await meaning.locator("summary").evaluate((node) => getComputedStyle(node).color);
        expect(ink).toBe(
          await meaning
            .locator("p")
            .first()
            .evaluate((node) => getComputedStyle(node).color),
        );
        if (fullEvidence || appearance === "midnight-solid")
          await evidenceCard.screenshot({
            scale: "css",
            path: info.outputPath(`meaning-${language}-${appearance}.png`),
          });
      });
    }
  }
}

for (const language of ["ar", "en"] as const) {
  test(`Settings progress choice persists and preserves records in ${language} @cross-browser`, async ({
    page,
  }, info) => {
    await page.clock.setFixedTime(new Date("2026-12-05T12:00:00+02:00"));
    await page.addInitScript(
      ({ language, morningIds }) => {
        localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
        if (localStorage.getItem("azkarapp.state.v1")) return;
        localStorage.setItem(
          "azkarapp.state.v1",
          JSON.stringify({
            settings: { language, reduceMotion: true, themeMode: "midnight", homeMaterial: "solid" },
            profile: { isGuest: true },
            completed: { morning: morningIds },
            quranWirdPlan: { kind: "daily", dailyPages: 4 },
            wirdHistory: { "2026-12-05": [1, 2] },
          }),
        );
      },
      { language, morningIds },
    );
    await page.setViewportSize({ width: 390, height: 1000 });
    await page.goto("/#/settings/appearance");
    const ring = page.getByTestId("wird-progress-style-ring");
    const line = page.getByTestId("wird-progress-style-line");
    await expect(ring).toBeChecked();
    await ring.focus();
    await page.keyboard.press(language === "ar" ? "ArrowLeft" : "ArrowRight");
    await expect(line).toBeChecked();
    await expect(line).toBeFocused();
    const readRecords = () =>
      page.evaluate(() => {
        const state = JSON.parse(localStorage.getItem("azkarapp.state.v1")!);
        return {
          completed: state.completed,
          history: state.wirdHistory,
          plan: state.quranWirdPlan,
          sessions: state.sessions,
        };
      });
    await expect
      .poll(() =>
        page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.wirdProgressStyle),
      )
      .toBe("line");
    const records = await readRecords();
    await page.reload();
    await expect(line).toBeChecked();
    for (const width of [390, 834, 1440, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.locator("html").evaluate((node, width) => {
        node.style.fontSize = width === 320 ? "200%" : "100%";
      }, width);
      // Responsive Settings replaces its panel between navigation tiers. Native
      // focus retries against the current radio and reveals it without holding
      // a soon-to-be-detached element during WebKit's resize handoff.
      await line.focus();
      await expect(line).toBeFocused();
      // Read both radios in one frame and retry the existing 15s assertion
      // window if responsive composition replaces the panel during measurement.
      await expect
        .poll(() =>
          line.locator("..").evaluate((group, width) => {
            const choices = [...group.querySelectorAll<HTMLElement>('[role="radio"]')];
            const boxes = choices.map((node) => node.getBoundingClientRect());
            const wholeWords = choices.every((node) => {
              const label = node.lastElementChild!;
              const style = getComputedStyle(label);
              const paint = document.createElement("canvas").getContext("2d")!;
              paint.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
              return label
                .textContent!.trim()
                .split(/\s+/)
                .every((word) => paint.measureText(word).width <= label.getBoundingClientRect().width + 1);
            });
            return {
              connected: group.isConnected,
              count: choices.length,
              targets: boxes.every((box) => box.height >= 44 && box.width >= 44),
              noOverflow: choices.every((node) => node.scrollWidth <= node.clientWidth + 1),
              wholeWords,
              stacked:
                width !== 320 ||
                (boxes.length === 2 &&
                  boxes[1]!.y >= boxes[0]!.bottom &&
                  Math.abs(boxes[1]!.width - boxes[0]!.width) <= 1),
            };
          }, width),
        )
        .toEqual({ connected: true, count: 2, targets: true, noOverflow: true, wholeWords: true, stacked: true });
      // Page capture owns a stable surface while responsive Settings may
      // replace the old panel after fonts/viewport work. Geometry above still
      // asserts both current radios, their focus, complete labels and bounds.
      await page.screenshot({ scale: "css", path: info.outputPath(`settings-${language}-${width}.png`) });
    }
    await page.locator("html").evaluate((node) => {
      node.style.fontSize = "100%";
    });
    await page.setViewportSize({ width: 390, height: 1000 });
    expect(
      (
        await new AxeBuilder({ page })
          .include('[role="radiogroup"]:has([data-testid="wird-progress-style-ring"])')
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.goto("/#/home");
    const cards = page.getByTestId("wird-category-card");
    await expect(cards.locator(".home-wird-progress-line")).toHaveCount(4);
    await expect(cards.locator(".icon-progress-ring")).toHaveCount(0);
    const names = await cards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label")));
    await page.goto("/#/settings/appearance");
    await ring.click();
    await expect
      .poll(() =>
        page.evaluate(() => JSON.parse(localStorage.getItem("azkarapp.state.v1")!).settings.wirdProgressStyle),
      )
      .toBe("ring");
    await page.reload();
    await expect(ring).toBeChecked();
    await page.goto("/#/home");
    await expect(cards.locator(".icon-progress-ring")).toHaveCount(4);
    expect(await cards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label")))).toEqual(names);
    expect(await readRecords()).toEqual(records);
  });
}
