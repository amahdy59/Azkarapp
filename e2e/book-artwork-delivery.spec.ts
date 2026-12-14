import { expect, test } from "@playwright/test";
import worship from "../src/app/learning/worshipArtwork.json" with { type: "json" };
import reader from "../src/app/learning/readerArtwork.json" with { type: "json" };

test("legacy worship stills and verified reader images keep their delivery owners @cross-browser", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem("azkarapp.state.v1", JSON.stringify({ settings: { language: "en", reduceMotion: true } }));
  });
  const requested: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/__learning-assets__/")) requested.push(request.url());
  });
  for (const [stage, id] of [
    ["p01", "owner-raised-hands"],
    ["p02", "owner-standing"],
  ] as const) {
    await page.goto(`/#/learn/guides/prayer/${stage}`);
    const image = page.getByTestId("worship-artwork");
    await expect(image).toHaveAttribute("src", new RegExp(`/__learning-assets__/${worship.images[id].path}$`));
    await expect
      .poll(() => image.evaluate((node) => (node as HTMLImageElement).naturalWidth))
      .toBe(worship.images[id].width);
    await expect(image).toHaveAttribute("alt", worship.images[id].alt.en);
    await image.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath(`${id}.png`) });
  }
  await page.goto("/#/learn/guides/wudu/w02");
  const verified = page.getByTestId("worship-artwork");
  await expect(verified).toHaveAttribute("src", /^blob:/);
  await expect
    .poll(() => verified.evaluate((node) => (node as HTMLImageElement).naturalWidth))
    .toBe(reader.images.hands.width);
  expect(requested.some((url) => url.endsWith(reader.images.hands.path))).toBe(true);
});
