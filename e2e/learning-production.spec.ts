import { test, expect } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

test.describe.configure({ mode: "serial" });
let server: ChildProcess;
let origin: string;
test.beforeAll(async ({ browserName }, testInfo) => {
  test.setTimeout(180_000);
  const probe = createServer();
  await new Promise<void>((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const port = (probe.address() as AddressInfo).port;
  await new Promise<void>((resolve) => probe.close(() => resolve()));
  const directory = path.join(testInfo.project.outputDir, `learning-production-${browserName}-${process.pid}`);
  server = spawn(process.execPath, ["scripts/serve-learning-production-tests.mjs", directory, String(port)], {
    cwd: process.cwd(),
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";
  await new Promise<void>((resolve, reject) => {
    const read = (chunk: Buffer) => {
      output += chunk.toString();
      if (output.includes("LEARNING_PRODUCTION_READY")) resolve();
    };
    server.stdout!.on("data", read);
    server.stderr!.on("data", (chunk) => {
      output += chunk.toString();
    });
    server.once("error", reject);
    server.once("exit", (code) => reject(new Error(`Production fixture exited ${code}: ${output.slice(-5000)}`)));
  });
  origin = `http://127.0.0.1:${port}`;
});
test.afterAll(() => server?.kill("SIGTERM"));

test("ordinary production exposes worship guides and courses and preserves local continuation", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "azkar.learning.v1",
      JSON.stringify({ "guide-wudu": { bookmarks: [], position: { unitId: "w06", offset: 0 } } }),
    ),
  );
  await page.goto(`${origin}/#/learn`);
  await expect(page.getByRole("heading", { name: "Learn through practice", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Books", exact: true }).getByRole("article")).toHaveCount(4);
  await page.goto(`${origin}/#/learn/guides/wudu/w06`);
  await expect(page.getByRole("region", { name: "Ablution" })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 900 });
  await page.locator("html").evaluate((element) => (element.style.fontSize = "200%"));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("azkar.learning.v1") || "{}")["guide-wudu"].position.unitId,
    ),
  ).toBe("w06");
  await page.goto(`${origin}/#/learn`);
  await expect(page.getByRole("heading", { name: "Learn through practice", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Ablution/ }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Prayer/ }).first()).toBeVisible();
});
test.beforeEach(async ({ page }) => {
  await page.route(/\/__browser-test-api(?:\/|\?|$)/, (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem("azkarapp.onboarding-complete.v1", "true");
    localStorage.setItem(
      "azkarapp.state.v1",
      JSON.stringify({ settings: { language: "en", themeMode: "light", darkMode: false } }),
    );
  });
});

test("ordinary production opens the full Arabic source without changing abridgement records", async ({ page }) => {
  const records = {
    "dalil-al-mutamir": { position: { unitId: "p-6", offset: 0.3 }, bookmarks: ["p-6"] },
    "dalil-al-mutamir-full": { position: { unitId: "p-103", offset: 0.4 }, bookmarks: ["p-103"] },
  };
  await page.addInitScript((records) => localStorage.setItem("azkar.learning.v1", JSON.stringify(records)), records);
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/__learning-assets__/")) requests.push(request.url());
  });
  await page.goto(origin + "/#/learn/dalil-al-mutamir-full/p-103");
  await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "ar");
  await expect(page.getByTestId("learning-content")).toContainText("الأدعية والأذكار");
  const full = JSON.parse(
    await readFile("docs/learning/source-editions/umrah-full-export-manifest.json", "utf8"),
  ).resource;
  expect(requests.some((url) => url.includes(full.pack.path))).toBe(true);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!));
  expect(saved["dalil-al-mutamir"]).toEqual(records["dalil-al-mutamir"]);
  expect(saved["dalil-al-mutamir-full"].bookmarks).toEqual(["p-103"]);
  expect(saved["dalil-al-mutamir-full"].position.unitId).toBe("p-103");
  await page.goto(origin + "/#/learn");
  await expect(page.getByRole("region", { name: "Books", exact: true }).getByRole("article")).toHaveCount(4);
  await expect(page.getByRole("heading", { name: "دليل المعتمر — الأصل الكامل", exact: true })).toBeVisible();
});

test("ordinary production exposes four Arabic editions and the distinct English adaptation", async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "azkar.learning.v1",
      JSON.stringify({
        "dalil-al-mutamir": { contentLanguage: "en", position: { unitId: "p-6", offset: 0.3 }, bookmarks: ["p-6"] },
        "dalil-al-mutamir:en": { position: { unitId: "p-9", offset: 0.5 }, bookmarks: ["p-9"] },
      }),
    ),
  );
  await page.goto(`${origin}/#/learn`);
  await expect(page.getByRole("region", { name: "Books", exact: true }).getByRole("article")).toHaveCount(4);
  let editionSummaryCount = 0;
  let pendingSummaryCount = 0;
  for (const trigger of await page.getByRole("button", { name: /^Book details:/ }).all()) {
    await trigger.click();
    const modal = page.getByRole("dialog");
    await expect(modal.getByRole("button", { name: /^Download PDF \(/ })).toBeVisible();
    await expect(modal.getByRole("radio", { name: "English", exact: true })).toHaveCount(1);
    const detailsBox = modal.locator(".learn-book-edition");
    if (await detailsBox.locator("summary").count()) {
      await detailsBox.locator("summary").click();
      editionSummaryCount += 1;
      if (await detailsBox.filter({ hasText: /Source verification is pending/ }).count()) {
        pendingSummaryCount += 1;
      }
    }
    await page.keyboard.press("Escape");
  }
  expect(editionSummaryCount).toBe(4);
  expect(pendingSummaryCount).toBe(2);
  await expect(page.getByRole("heading", { name: "The Umrah Guide", exact: true })).toBeVisible();
  const adaptation = page.getByRole("article").filter({ has: page.locator("#title-dalil-al-mutamir") });
  await adaptation.getByRole("button", { name: /^Book details:/ }).click();
  const modal = page.getByRole("dialog");
  await expect(modal.getByRole("radio", { name: "English", exact: true })).toBeChecked();
  await modal.getByRole("radio", { name: "Arabic", exact: true }).click();
  await expect(modal.locator(".learn-book-edition")).toContainText(/covers 16 source pages/);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "دليل المعتمر — المختصر", exact: true })).toBeVisible();
  await adaptation.getByRole("button", { name: "Continue reading", exact: true }).click();
  await expect(page).toHaveURL(/\/p-6$/);
  await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "ar");
  await page.goto(`${origin}/#/settings/downloads`);
  await page
    .locator("summary")
    .filter({ hasText: /^Books$/ })
    .click();
  await expect(page.getByTestId("learning-downloads").getByRole("region")).toHaveCount(8);
  await expect(page.getByRole("heading", { name: "The Umrah Guide", exact: true })).toBeVisible();
});

test("Home continues the latest book while preserving the separate English adaptation records", async ({ page }) => {
  const records = {
    "dalil-al-mutamir": {
      position: { unitId: "p-6", offset: 0.3 },
      bookmarks: ["p-6"],
      contentLanguage: "en",
      lastReadAt: 10,
    },
    "dalil-al-mutamir:en": { position: { unitId: "p-9", offset: 0.5 }, bookmarks: ["p-9"], lastReadAt: 30 },
    "al-mukhtar": { position: { unitId: "p-32", offset: 0.4 }, bookmarks: ["p-32"], lastReadAt: 40 },
  };
  await page.addInitScript((records) => {
    localStorage.setItem("azkar.learning.v1", JSON.stringify(records));
  }, records);
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/__learning-assets__/")) requests.push(request.url());
  });
  await page.goto(`${origin}/#/home`);
  const section = page.getByTestId("home-learning");
  await expect(section).toContainText("المختار");
  await expect(section).not.toContainText("The Umrah Guide");
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!))).toEqual(records);
  await section.getByRole("button", { name: "Continue reading", exact: true }).click();
  await expect(page).toHaveURL(/learn\/al-mukhtar\/p-32$/);
  await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "ar");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!));
  expect(saved["dalil-al-mutamir:en"]).toEqual(records["dalil-al-mutamir:en"]);
  expect(saved["al-mukhtar"].bookmarks).toEqual(records["al-mukhtar"].bookmarks);
  expect(saved["dalil-al-mutamir"]).toEqual(records["dalil-al-mutamir"]);
});

test("all Arabic direct links load their publication and preserve bookmarks", async ({ page }) => {
  const records = {
    "al-mukhtar": { position: { unitId: "p-32", offset: 0.45 }, bookmarks: ["p-32"] },
    "al-wird-an-nabawi": { position: { unitId: "p-18", offset: 0.6 }, bookmarks: ["p-18"] },
  };
  await page.addInitScript((value) => localStorage.setItem("azkar.learning.v1", JSON.stringify(value)), records);
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/__learning-assets__/")) requests.push(request.url());
  });
  for (const id of ["al-mukhtar", "al-wird-an-nabawi"]) {
    await page.goto(`${origin}/#/learn/${id}/p-32`);
    await expect(page.getByTestId("learning-content")).toBeVisible();
    await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "ar");
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!));
    expect(saved[id].bookmarks).toEqual(records[id as keyof typeof records].bookmarks);
  }
  expect(requests.length).toBeGreaterThanOrEqual(2);
});

test("full English Umrah direct links and reloads retain their edition in ordinary production", async ({ page }) => {
  await page.goto(`${origin}/#/learn/dalil-al-mutamir-full/p-35?lang=en`);
  await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "en");
  await expect(page).toHaveURL(/\/dalil-al-mutamir-full\/p-35\?lang=en$/);
  await page.reload();
  await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "en");
  await expect(page).toHaveURL(/\/dalil-al-mutamir-full\/p-35\?lang=en$/);
});

test("ordinary production opens source-English editions and recovers unsupported language parameters", async ({
  page,
}) => {
  const records = {
    "al-mukhtar": { position: { unitId: "p-6", offset: 0.3 }, bookmarks: ["p-6"] },
    "dalil-al-mutamir:en": { position: { unitId: "p-9", offset: 0.5 }, bookmarks: ["p-9"] },
  };
  await page.addInitScript((records) => localStorage.setItem("azkar.learning.v1", JSON.stringify(records)), records);
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/__learning-assets__/")) requests.push(request.url());
  });
  await page.goto(origin + "/#/learn/al-mukhtar/p-9?lang=fr");
  await expect(page.getByRole("heading", { name: "Azkar", exact: true })).toBeVisible();
  await expect(page.getByTestId("learning-content")).toHaveCount(0);
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!))).toEqual(records);

  await page.goto(origin + "/#/learn/al-mukhtar/p-8?lang=en");
  await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "en");
  await page.goto(origin + "/#/learn/al-wird-an-nabawi/p-8?lang=en");
  await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "en");
});

test("a previously saved Arabic edition remains offline-capable and removable without losing records", async ({
  page,
}) => {
  const catalogue = JSON.parse(await readFile("src/app/learning/catalogue.json", "utf8"));
  const resource = catalogue.find(
    (item: { id: string; language: string }) => item.id === "al-mukhtar" && item.language === "ar",
  );
  const assets = await Promise.all(
    [resource.pack, ...resource.images].map(async (asset: { path: string; mime: string }) => ({
      asset,
      bytes: [...(await readFile(path.join("docs/learning/assets", asset.path)))],
    })),
  );
  const records = { "al-mukhtar": { position: { unitId: "p-32", offset: 0.45 }, bookmarks: ["p-32"] } };
  await page.goto(`${origin}/#/settings/downloads`);
  await page.evaluate(
    async ({ assets, records }) => {
      localStorage.setItem("azkar.learning.v1", JSON.stringify(records));
      const cache = await caches.open("azkar-learning-v1");
      for (const { asset, bytes } of assets)
        await cache.put(
          `${location.origin}/__learning-assets__/${asset.path}`,
          new Response(new Uint8Array(bytes), {
            headers: { "Content-Type": asset.mime, "X-Learning-Resource": "al-mukhtar" },
          }),
        );
    },
    { assets, records },
  );
  await page.reload();
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes(resource.pack.path)) requests.push(request.url());
  });
  await page
    .locator("summary")
    .filter({ hasText: /^Books$/ })
    .click();
  const saved = page
    .getByTestId("learning-downloads")
    .getByRole("region", { name: "المختار من صحيح الأدعية والأذكار", exact: true });
  await expect(saved.getByText("Available offline", { exact: true })).toBeVisible();
  await saved.getByRole("button", { name: "Remove saved book", exact: true }).click();
  await expect(saved.getByText("Available offline", { exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!))).toEqual(records);
  expect(requests).toEqual([]);
});

test("the production English adaptation retains complete source readings and separate Arabic progress", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "azkar.learning.v1",
      JSON.stringify({
        "dalil-al-mutamir": { contentLanguage: "en", position: { unitId: "p-6", offset: 0.3 }, bookmarks: ["p-6"] },
        "dalil-al-mutamir:en": { position: { unitId: "p-9", offset: 0.5 }, bookmarks: ["p-9"] },
      }),
    ),
  );
  for (const [unit, phrase] of [
    [15, "I seek refuge in You from the Fire"],
    [5, "ill return in property and family"],
    [9, "defeated the confederates alone"],
  ] as const) {
    await page.goto(`${origin}/#/learn/dalil-al-mutamir/p-${unit}?lang=en`);
    await expect(page.getByTestId("learning-content")).toHaveAttribute("lang", "en");
    await expect(page.getByTestId("learning-content")).toContainText(phrase);
  }
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("azkar.learning.v1")!));
  expect(saved["dalil-al-mutamir"].position).toEqual({ unitId: "p-6", offset: 0.3 });
  expect(saved["dalil-al-mutamir"].bookmarks).toEqual(["p-6"]);
  expect(saved["dalil-al-mutamir:en"].position.unitId).toBe("p-9");
  expect(saved["dalil-al-mutamir:en"].bookmarks).toEqual(["p-9"]);
});

test("all four Arabic cards download their exact PDF bytes and reflow at enlarged phone size", async ({ page }) => {
  const catalogue = JSON.parse(await readFile("src/app/learning/catalogue.json", "utf8"));
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(`${origin}/#/learn`);
  await page.locator("html").evaluate((node) => {
    node.style.fontSize = "200%";
  });
  const full = JSON.parse(
    await readFile("docs/learning/source-editions/umrah-full-export-manifest.json", "utf8"),
  ).resource;
  for (const resource of [catalogue[0], full, ...catalogue.slice(1)].filter(
    (item: { language: string }) => item.language === "ar",
  )) {
    const card = page.getByRole("article").filter({ has: page.locator(`#title-${resource.id}`) });
    await card.getByRole("button", { name: /^Book details:/ }).click();
    const modal = page.getByRole("dialog");
    const event = page.waitForEvent("download");
    await modal.getByRole("button", { name: /^Download PDF \(/ }).click();
    const download = await event;
    expect(download.suggestedFilename()).toBe(`${resource.id}-light.pdf`);
    const bytes = await readFile((await download.path())!);
    const current = JSON.parse(await readFile("docs/learning/source-editions/umrah-current-pdfs.json", "utf8"));
    const expected =
      resource.id === full.id ? { sha256: current.ar.light[0], bytes: current.ar.light[1] } : resource.pdfs.light;
    expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    expect(bytes.length).toBe(expected.bytes);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(expected.sha256);
    await expect(modal.getByRole("status").filter({ hasText: "PDF sent" })).toBeVisible();
    await page.keyboard.press("Escape");
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});
