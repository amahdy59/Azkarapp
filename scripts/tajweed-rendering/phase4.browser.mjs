/* global document, window, ResizeObserver, getComputedStyle */
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { proposeCompletePalette, COLOUR_KEY, GROUNDS } from "./palette.mjs";
const PAGES = [1, 2, 42, 117, 223, 293, 475, 477, 585, 604];
const FILTER_PROOF = process.env.QF_PALETTE_OVERRIDE_DIAGNOSTIC !== "1";
// CSS-connected faces and all named palettes exist before first font use.
// The failing dynamic-FontFace diagnostic is retained in ignored output.
for (const number of PAGES)
  test(`synced page ${number}: stable palettes and canonical recovery`, async ({ page }, info) => {
    const source = JSON.parse(await readFile(`output/tajweed-phase4/private-pages/${number}.json`, "utf8"));
    const audit = JSON.parse(await readFile("output/tajweed-phase4/synced-font-verification.json", "utf8"));
    const metrics = audit.fontIdentities.find((r) => r.page === number);
    await page.goto(`/synced/${number}.json`);
    await page.setContent(`<html lang="en"><head><title>V4 rendering verification</title><style>
    *{box-sizing:border-box}body{margin:0;font-family:system-ui;background:#fffdf8;color:#181818}
    main{max-width:36rem;margin:auto;padding:1rem}h1{font-size:1.25rem}label,select{font:inherit;max-width:100%}
    select{min-height:44px;width:100%}:focus-visible{outline:3px solid #745008;outline-offset:3px}
    #paper{width:100%;aspect-ratio:2/3;display:grid;grid-template-rows:repeat(15,minmax(0,1fr));direction:rtl;padding:2%;overflow:clip}
    .slot{position:relative;min-width:0;min-height:0}
    .ink{position:absolute;left:50%;top:50%;display:inline-flex;white-space:nowrap;gap:.12em;line-height:1;font-synthesis:none;font-size:48px;transform:translate(-50%,-50%) scale(var(--fit,1))}
    #canonical{font-size:1.25rem;line-height:2.3;overflow-wrap:anywhere}#selected{min-height:2rem;overflow-wrap:anywhere}
    ${["light", "dark", "midnight"]
      .map(
        (theme) => `
      @font-face{font-family:"qf-${number}-${theme}-source";src:url("/synced/p${number}.woff2") format("woff2")}
      @font-face{font-family:"qf-${number}-${theme}-adjusted";src:url("/synced/p${number}.woff2") format("woff2")}
      @font-palette-values --source-${number}-${theme}{font-family:"qf-${number}-${theme}-source";base-palette:${theme === "light" ? 0 : 1}}
      @font-palette-values --adjusted-${number}-${theme}{font-family:"qf-${number}-${theme}-adjusted";base-palette:${theme === "light" ? 0 : 1}${
        FILTER_PROOF
          ? ""
          : `;override-colors:${proposeCompletePalette(theme)
              .map((r) => `${r.index} ${r.adjusted}`)
              .join(",")}`
      }}
      [data-theme="${theme}"] #paper{background:${GROUNDS[theme]};color:${theme === "light" ? "#000000" : "#FFFFFF"}}
      [data-theme="${theme}"] .ink{font-family:"qf-${number}-${theme}-source";font-palette:--source-${number}-${theme}}
      [data-theme="${theme}"][data-adjusted="true"] .ink{font-family:"qf-${number}-${theme}-adjusted";font-palette:--adjusted-${number}-${theme}}
      ${FILTER_PROOF ? `[data-theme="${theme}"][data-adjusted="true"] #paper span[data-ordinary]{filter:${theme === "light" ? "brightness(0.6)" : "contrast(0.4) brightness(1.45)"}}` : ""}
    `,
      )
      .join("\n")}
  </style></head><body><main><h1>Authenticated V4 page ${number}</h1>
    <p>Local source and rendering verification. Colour names follow the provider key.</p>
    <div id="paper" aria-hidden="true"></div>
    <label for="word">Inspect a canonical word</label><select id="word"></select><p id="selected" lang="ar" dir="rtl"></p>
    <h2>Canonical text</h2><div id="canonical" lang="ar" dir="rtl"></div>
    <h2>Provider colour key</h2><ul id="key"></ul>
  </main></body></html>`);
    await page.evaluate(
      ({ source, groups }) => {
        const paper = document.querySelector("#paper"),
          canonical = document.querySelector("#canonical");
        for (let line = 1; line <= 15; line++) {
          const slot = document.createElement("div"),
            ink = document.createElement("div");
          slot.className = "slot";
          ink.className = "ink";
          for (const word of source.words.filter((w) => w.line === line)) {
            const glyph = document.createElement("span");
            glyph.textContent = word.code;
            glyph.dataset.key = word.key;
            if (!word.end) glyph.dataset.ordinary = "";
            ink.append(glyph);
          }
          slot.append(ink);
          paper.append(slot);
        }
        const select = document.querySelector("#word");
        for (const word of source.words) {
          const option = document.createElement("option");
          option.value = word.key;
          option.textContent = word.text;
          select.append(option);
        }
        const selectWord = () => {
          document.querySelector("#selected").textContent = source.words.find((w) => w.key === select.value).text;
        };
        select.addEventListener("change", selectWord);
        selectWord();
        const groupsByVerse = new Map();
        for (const word of source.words) {
          if (!groupsByVerse.has(word.verse)) groupsByVerse.set(word.verse, []);
          groupsByVerse.get(word.verse).push(word.text);
        }
        for (const words of groupsByVerse.values()) {
          const p = document.createElement("p");
          p.textContent = words.join(" ");
          canonical.append(p);
        }
        for (const group of groups) {
          const li = document.createElement("li");
          li.textContent = group.name;
          document.querySelector("#key").append(li);
        }
      },
      { source, groups: COLOUR_KEY },
    );
    for (const theme of ["light", "dark", "midnight", "light"]) {
      await page.evaluate(
        async ({ number, theme }) => {
          document.documentElement.dataset.theme = theme;
          document.documentElement.dataset.adjusted = "false";
          await document.fonts.load(`48px "qf-${number}-${theme}-source"`);
          await document.fonts.load(`48px "qf-${number}-${theme}-adjusted"`);
        },
        { number, theme },
      );
      // Use DOM advances and authenticated glyph-outline bounds, not canvas
      // measurements or font re-registration during palette changes.
      await page.evaluate((inkHeight) => {
        const lines = [...document.querySelectorAll(".ink")];
        const max = Math.max(1, ...lines.map((n) => parseFloat(getComputedStyle(n).width)));
        const slot = document.querySelector(".slot"),
          size = Math.min(((slot.clientWidth * 0.97) / max) * 48, (slot.clientHeight * 0.9) / inkHeight);
        lines.forEach((n) => n.style.setProperty("--fit", String(size / 48)));
      }, metrics.inkHeightEm);
      const before = await page
        .locator("#paper span")
        .evaluateAll((nodes) =>
          nodes.map((n) => ({ key: n.dataset.key, code: n.textContent, box: n.getBoundingClientRect().toJSON() })),
        );
      await page.evaluate(() => (document.documentElement.dataset.adjusted = "true"));
      await expect(page.locator(".ink").first()).toHaveCSS("font-palette", `--adjusted-${number}-${theme}`);
      const after = await page
        .locator("#paper span")
        .evaluateAll((nodes) =>
          nodes.map((n) => ({ key: n.dataset.key, code: n.textContent, box: n.getBoundingClientRect().toJSON() })),
        );
      expect(after).toEqual(before);
      expect(after.map((r) => r.key)).toEqual(source.words.map((w) => w.key));
      expect(after.map((r) => r.code)).toEqual(source.words.map((w) => w.code));
      await page.locator("#paper").screenshot({ path: info.outputPath(`p${number}-${theme}-css-palette.png`) });
    }
    await page.setViewportSize({ width: 320, height: 780 });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
      document.documentElement.dir = "rtl";
    });
    await page.evaluate((inkHeight) => {
      const fit = () => {
        const lines = [...document.querySelectorAll(".ink")];
        const max = Math.max(1, ...lines.map((n) => parseFloat(getComputedStyle(n).width)));
        const slot = document.querySelector(".slot");
        const size = Math.min(((slot.clientWidth * 0.97) / max) * 48, (slot.clientHeight * 0.9) / inkHeight);
        lines.forEach((n) => n.style.setProperty("--fit", String(size / 48)));
      };
      new ResizeObserver(fit).observe(document.querySelector("#paper"));
      fit();
    }, metrics.inkHeightEm);
    await page.locator("#word").selectOption(source.words.at(-1).key);
    await expect(page.locator("#selected")).toHaveText(source.words.at(-1).text);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)).toBe(false);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
