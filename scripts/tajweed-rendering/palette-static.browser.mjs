/* global document, getComputedStyle, fetch */
import { test, expect } from "@playwright/test";
import { proposePalette } from "./palette.mjs";
test("static CSS font faces survive source palette and theme changes", async ({ page }) => {
  await page.goto("/assets/p42.json");
  const words = await page.evaluate(async () => (await (await fetch("/assets/p42.json")).json()).v4);
  await page.setContent(
    `<style>${["light", "dark", "midnight"]
      .map(
        (theme) => `
    @font-face{font-family:"static-${theme}";src:url("/assets/p42-colrv1.woff2") format("woff2")}
    @font-palette-values --static-${theme}{font-family:"static-${theme}";base-palette:${theme === "light" ? 0 : 1};override-colors:${proposePalette(
      theme,
    )
      .map((r) => `${r.index} ${r.adjusted}`)
      .join(",")}}
    .${theme}{font-family:"static-${theme}";font-palette:--static-${theme}}
  `,
      )
      .join("\n")}p{font-size:48px}</style><p class="light">ﱁﱂﱃﱄ</p>`,
  );
  await page.locator("p").evaluate((n, words) => {
    n.textContent = words.map((w) => w.code).join("");
  }, words);
  for (const theme of ["light", "dark", "midnight", "light"]) {
    await page.locator("p").evaluate((n, theme) => {
      n.className = theme;
    }, theme);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("p")).toHaveCSS("font-palette", `--static-${theme}`);
    expect(await page.locator("p").evaluate((n) => getComputedStyle(n).fontFamily)).toContain(`static-${theme}`);
    await page.locator("p").screenshot();
  }
});
