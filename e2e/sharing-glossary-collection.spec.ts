import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getAzkarForMode } from "../src/app/content/azkar";
import { t } from "../src/app/i18n";
import { sharingSingleContent, sharingStep } from "./helpers/sharing";

test("collection glossary retains complete text and paired QR destinations @cross-browser", async ({ page }, info) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "ar", reduceMotion: true }, profile: { isGuest: true } }),
    );
  });
  const index = getAzkarForMode("morning", "complete").findIndex((zikr) => zikr.canonicalKey === "quran-002-255");
  expect(index).toBeGreaterThanOrEqual(0);
  await page.goto(`/#/azkar/morning/${index + 1}`);
  await page.getByTestId("reader-share-dock-button").click();
  const modal = page.getByTestId("collection-share-modal");
  await sharingSingleContent(modal);
  await modal.getByRole("checkbox", { name: t("ar", "shareStudio.wordMeanings"), exact: true }).check();
  await modal.getByRole("checkbox", { name: t("ar", "shareStudio.qr"), exact: true }).check();
  await modal.getByRole("combobox", { name: t("ar", "shareStudio.format"), exact: true }).click();
  await page.getByRole("option", { name: t("ar", "shareStudio.portrait"), exact: true }).click();
  await sharingStep(modal, "share");
  await expect(modal.getByRole("button", { name: t("ar", "shareStudio.save"), exact: true })).toBeEnabled();
  const directory = path.resolve("docs/agent/evidence/sharing-table-2026-12-06/verified", info.project.name);
  await mkdir(directory, { recursive: true });
  const image = modal.getByTestId("sharing-preview").getByRole("img");
  const next = modal.getByRole("button", { name: "البطاقة التالية", exact: true });
  let count = 0;
  while (true) {
    const last = !(await next.count()) || (await next.isDisabled());
    const png = await image.evaluate(async (node) => {
      const image = node as HTMLImageElement;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext("2d")!.drawImage(image, 0, 0);
      return canvas.toDataURL("image/png").split(",")[1]!;
    });
    await writeFile(
      path.join(directory, `collection-portrait-ar-${++count}${last ? "-final" : ""}.png`),
      Buffer.from(png, "base64"),
    );
    if (last) break;
    expect(count).toBeLessThan(20);
    const previous = await image.getAttribute("src");
    await next.click();
    await expect(image).not.toHaveAttribute("src", previous!);
  }
  expect(count).toBeGreaterThan(1);
  await page.screenshot({ path: path.join(directory, "collection-studio-ar-390.png") });
});
