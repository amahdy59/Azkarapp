import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import ts from "typescript";
import * as store from "../src/app/content/tajweedPageStore";
declare global {
  interface Window {
    __tajweedPageStore: typeof store;
  }
}
const source = await readFile("src/app/content/tajweedPageStore.ts", "utf8");
const code = ts
  .transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } })
  .outputText.replace(/^export /gmu, "");
async function open(page: Page) {
  await page.goto("/");
  await page.evaluate(
    `(()=>{${code};window.__tajweedPageStore={readTajweedResource,saveTajweedResources,removeTajweedPages,tajweedStorageRevision};})()`,
  );
}
test("real IndexedDB atomically saves and reloads exact bytes; removal defeats other-tab stale writes @cross-browser", async ({
  page,
  context,
}) => {
  await open(page);
  await page.evaluate(async () => {
    const s = window.__tajweedPageStore;
    await s.saveTajweedResources(
      [
        {
          key: "manifest",
          value: { generation: "old", checkedAt: "2026-12-04T12:00:00Z", pages: [{ page: 1, sha256: "one" }] },
        },
        { key: "page:1:one", value: new Uint8Array([1, 2, 3]) },
      ],
      await s.tajweedStorageRevision(),
    );
  });
  await page.reload();
  await open(page);
  expect(
    await page.evaluate(async () =>
      Array.from((await window.__tajweedPageStore.readTajweedResource("page:1:one")) as Uint8Array),
    ),
  ).toEqual([1, 2, 3]);
  const old = await page.evaluate(() => window.__tajweedPageStore.tajweedStorageRevision());
  const other = await context.newPage();
  await open(other);
  await other.evaluate(() => window.__tajweedPageStore.removeTajweedPages());
  expect(
    await page.evaluate(async (old) => {
      try {
        await window.__tajweedPageStore.saveTajweedResources(
          [{ key: "page:1:stale", value: new Uint8Array([9]) }],
          old,
        );
        return false;
      } catch {
        return true;
      }
    }, old),
  ).toBe(true);
  expect(await page.evaluate(() => window.__tajweedPageStore.readTajweedResource("page:1:one"))).toBeUndefined();
});
test("signed edition replacement removes changed page bytes while preserving unchanged saved pages @cross-browser", async ({
  page,
}) => {
  await open(page);
  await page.evaluate(async () => {
    const s = window.__tajweedPageStore,
      revision = await s.tajweedStorageRevision();
    await s.saveTajweedResources(
      [
        {
          key: "manifest",
          value: {
            generation: "old",
            checkedAt: "2026-12-04T12:00:00Z",
            pages: [
              { page: 1, sha256: "old" },
              { page: 2, sha256: "same" },
            ],
          },
        },
        { key: "page:1:old", value: new Uint8Array([1]) },
        { key: "page:2:same", value: new Uint8Array([2]) },
      ],
      revision,
    );
    await s.saveTajweedResources(
      [
        {
          key: "manifest",
          value: {
            generation: "new",
            checkedAt: "2026-12-04T13:00:00Z",
            pages: [
              { page: 1, sha256: "new" },
              { page: 2, sha256: "same" },
            ],
          },
        },
        { key: "page:1:new", value: new Uint8Array([3]) },
      ],
      revision,
    );
  });
  expect(await page.evaluate(() => window.__tajweedPageStore.readTajweedResource("page:1:old"))).toBeUndefined();
  expect(
    await page.evaluate(async () =>
      Array.from((await window.__tajweedPageStore.readTajweedResource("page:2:same")) as Uint8Array),
    ),
  ).toEqual([2]);
  expect(
    await page.evaluate(async () =>
      Array.from((await window.__tajweedPageStore.readTajweedResource("page:1:new")) as Uint8Array),
    ),
  ).toEqual([3]);
});
test("older freshness and pre-aborted saves cannot overwrite an accepted edition @cross-browser", async ({ page }) => {
  await open(page);
  const result = await page.evaluate(async () => {
    const s = window.__tajweedPageStore,
      revision = await s.tajweedStorageRevision();
    await s.saveTajweedResources(
      [{ key: "manifest", value: { generation: "new", checkedAt: "2026-12-04T13:00:00Z" } }],
      revision,
    );
    let stale = false,
      cancel = false;
    try {
      await s.saveTajweedResources(
        [{ key: "manifest", value: { generation: "old", checkedAt: "2026-12-04T12:00:00Z" } }],
        revision,
      );
    } catch {
      stale = true;
    }
    const abort = new AbortController();
    abort.abort();
    try {
      await s.saveTajweedResources([{ key: "page:1:cancelled", value: [1] }], revision, abort.signal);
    } catch {
      cancel = true;
    }
    return {
      stale,
      cancel,
      current: await s.readTajweedResource("manifest"),
      cancelled: await s.readTajweedResource("page:1:cancelled"),
    };
  });
  expect(result).toMatchObject({ stale: true, cancel: true, current: { generation: "new" }, cancelled: undefined });
});
