import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { t } from "../src/app/i18n";
import { listeningCases, openListeningPage } from "./helpers/quran-listening";
import { expectCenteredAudioHeader } from "./helpers/audio-header-geometry";
import { getAudioVoiceName } from "../src/app/audio/audioVoices";

test.use({ serviceWorkers: "block" });

test("compact tablet options preserve initial and nested focus @cross-browser", async ({ page }) => {
  const player = await openListeningPage(
    page,
    listeningCases[0],
    "ar",
    { themeMode: "midnight", appMaterial: "glass" },
    { width: 834, height: 1112 },
  );
  await player.getByRole("button", { name: t("ar", "audioPlayer.collapse"), exact: true }).click();
  const opener = page.getByTestId("compact-audio-options");
  await opener.click();
  const dialog = page.getByRole("dialog", { name: t("ar", "audioPlayer.options"), exact: true });
  await expect(dialog.getByRole("button", { name: t("ar", "common.close"), exact: true })).toBeFocused();
  const reciter = dialog.getByTestId("audio-reciter-select");
  await reciter.click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(reciter).toBeFocused();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

const scenarios = [
  {
    name: "phone-light-ar",
    width: 390,
    height: 844,
    language: "ar",
    themeMode: "light",
    material: "solid",
    inline: true,
  },
  {
    name: "phone-glass-ar",
    width: 390,
    height: 844,
    language: "ar",
    themeMode: "midnight",
    material: "glass",
    inline: true,
  },
  { name: "phone-light-en", width: 390, height: 844, language: "en", themeMode: "light", material: "solid" },
  {
    name: "narrow-en",
    width: 320,
    height: 700,
    language: "en",
    themeMode: "midnight",
    material: "solid",
    inline: false,
  },
  {
    name: "enlarged-ar",
    width: 320,
    height: 700,
    language: "ar",
    themeMode: "light",
    material: "solid",
    scale: 2,
    inline: false,
  },
  { name: "tablet-en", width: 834, height: 1112, language: "en", themeMode: "light", material: "solid", inline: true },
  {
    name: "desktop-ar",
    width: 1440,
    height: 1000,
    language: "ar",
    themeMode: "midnight",
    material: "glass",
    inline: true,
  },
  {
    name: "landscape-ar",
    width: 844,
    height: 390,
    language: "ar",
    themeMode: "light",
    material: "solid",
    inline: true,
  },
] as const;

for (const scenario of scenarios) {
  test(`top-centered audio identity ${scenario.name} @cross-browser`, async ({ page }, info) => {
    const player = await openListeningPage(
      page,
      listeningCases[0],
      scenario.language,
      { themeMode: scenario.themeMode, appMaterial: scenario.material },
      scenario,
    );
    if ("scale" in scenario)
      await page.locator("html").evaluate((node) => {
        node.style.fontSize = "32px";
      });
    await page.evaluate(() => document.fonts.ready);
    const header = player.locator(".audio-expanded-header");
    if ("inline" in scenario) await expect(header).toHaveAttribute("data-audio-header-inline", String(scenario.inline));
    await expectCenteredAudioHeader(player);
    const geometry = await header.evaluate((node) => {
      const identity = node.querySelector(".audio-expanded-identity")!.getBoundingClientRect();
      const stop = node.querySelector(".audio-header-stop")!.getBoundingClientRect();
      const actions = node.querySelector(".audio-expanded-end-actions")!.getBoundingClientRect();
      const canvas = node.closest(".audio-player-surface")!.getBoundingClientRect();
      return {
        inline: node.getAttribute("data-audio-header-inline") === "true",
        center: Math.abs(identity.x + identity.width / 2 - canvas.x - canvas.width / 2),
        row: Math.max(
          Math.abs(identity.y + identity.height / 2 - stop.y - stop.height / 2),
          Math.abs(identity.y + identity.height / 2 - actions.y - actions.height / 2),
        ),
        below: identity.top >= Math.max(stop.bottom, actions.bottom),
        clipped: Array.from(node.querySelectorAll(".audio-track-title, .audio-header-reciter")).some(
          (name) => name.scrollWidth > name.clientWidth + 1,
        ),
      };
    });
    expect(geometry.center).toBeLessThanOrEqual(1);
    if (geometry.inline) {
      expect(geometry.row).toBeLessThanOrEqual(1);
      expect(geometry.clipped).toBe(false);
    } else expect(geometry.below).toBe(true);
    await page.screenshot({
      path: `output/playwright/audio-header-top-2026-12-06/${info.project.name}/${scenario.name}.png`,
      scale: "css",
    });
    await info.attach("header-geometry", { body: JSON.stringify(geometry, null, 2), contentType: "application/json" });
    const options = player.getByRole("button", { name: t(scenario.language, "audioPlayer.options"), exact: true });
    await options.click();
    await expect(
      page.getByRole("dialog", { name: t(scenario.language, "audioPlayer.options"), exact: true }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(options).toBeFocused();
    expect((await new AxeBuilder({ page }).include(".audio-player-surface").analyze()).violations).toEqual([]);
    if (scenario.name === "phone-light-ar") {
      // Reflow after a live text-size change preserves focus and player identity.
      const close = player.locator(".audio-header-stop");
      await close.focus();
      await page.locator("html").evaluate((node) => {
        node.style.fontSize = "32px";
      });
      await expect(header).toHaveAttribute("data-audio-header-inline", "false");
      await expectCenteredAudioHeader(player);
      await expect(close).toBeFocused();
      const originalNames = await header.evaluate((node) => ({
        title: node.querySelector(".audio-track-title")!.textContent,
        reciter: node.querySelector(".audio-header-reciter")!.textContent,
      }));
      for (const language of ["ar", "en"] as const) {
        for (const id of ["mp3quran-al-minshawi", "mp3quran-al-hussary", "mp3quran-abdullah-al-juhani"]) {
          const reciter = getAudioVoiceName(id, language)!;
          await header.evaluate(
            (node, labels) => {
              node.querySelector(".audio-track-title")!.textContent = labels.title;
              node.querySelector(".audio-header-reciter")!.textContent = labels.reciter;
            },
            { title: language === "ar" ? "سورة آل عمران" : "Surah Ali 'Imran", reciter },
          );
          await expectCenteredAudioHeader(player);
          await expect(header.locator(".audio-header-reciter")).toHaveText(reciter);
          await page.screenshot({
            path: `output/playwright/audio-header-top-2026-12-06/${info.project.name}/long-name-${language}-${id}.png`,
            scale: "css",
          });
        }
      }
      await header.evaluate((node, labels) => {
        node.querySelector(".audio-track-title")!.textContent = labels.title;
        node.querySelector(".audio-header-reciter")!.textContent = labels.reciter;
      }, originalNames);
      await page.locator("html").evaluate((node) => {
        node.style.fontSize = "16px";
      });
      await expect(header).toHaveAttribute("data-audio-header-inline", "true");
      // An unusually long reciter must recover below controls, still centered.
      await header.locator(".audio-header-reciter").evaluate((node) => {
        node.textContent = "اسم قارئ طويل لاختبار تعافي المساحة دون تداخل";
      });
      await expect(header).toHaveAttribute("data-audio-header-inline", "false");
      await expectCenteredAudioHeader(player);
      await expect(close).toBeFocused();
    }
  });
}
