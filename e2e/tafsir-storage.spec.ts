import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import ts from "typescript";
import type { createTafsirStore } from "../src/app/content/tafsirStore";

declare global {
  interface Window {
    __tafsirStoreFactory: typeof createTafsirStore;
  }
}
const source = await readFile("src/app/content/tafsirStore.ts", "utf8");
const code = ts
  .transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } })
  .outputText.replace(/^export /gmu, "");
async function open(page: Page) {
  await page.goto("/");
  // Execute the exact adapter in a real browser; no fake IndexedDB dependency.
  await page.evaluate(`(() => { ${code}; window.__tafsirStoreFactory = createTafsirStore; })()`);
}

test("resource transactions survive reload and refuse stale writes across tabs @cross-browser", async ({
  page,
  context,
}) => {
  await open(page);
  const other = await context.newPage();
  await open(other);
  const name = "azkar-tafsir-test-tabs";
  await page.evaluate(async (name) => {
    const store = window.__tafsirStoreFactory(name);
    await store.write(
      { generation: 0, active: null },
      "approved-old",
      1,
      new Uint8Array([7]),
      new Uint8Array([1, 2]),
      false,
    );
  }, name);
  await page.reload();
  await open(page);
  expect(
    await page.evaluate(async (name) => (await window.__tafsirStoreFactory(name).snapshot()).control.active, name),
  ).toBe("approved-old");
  const token = await page.evaluate(async (name) => (await window.__tafsirStoreFactory(name).snapshot()).control, name);
  await other.evaluate(async (name) => window.__tafsirStoreFactory(name).invalidate(), name);
  const refused = await page.evaluate(
    async ({ name, token }) => {
      const store = window.__tafsirStoreFactory(name);
      try {
        await store.write(token, "approved-old", 2, new Uint8Array([7]), new Uint8Array([3]), false);
        return false;
      } catch {
        return true;
      }
    },
    { name, token },
  );
  expect(refused).toBe(true);
  await other.evaluate(async (name) => window.__tafsirStoreFactory(name).remove(), name);
  const after = await page.evaluate(async (name) => window.__tafsirStoreFactory(name).snapshot(), name);
  expect(after.control.active).toBeNull();
  expect(after.rows).toHaveLength(0);
  expect(after.control.generation).toBe(2);
});

test("a staged update activates all saved chapters atomically and keeps the old edition on failure @cross-browser", async ({
  page,
}) => {
  await open(page);
  const result = await page.evaluate(async () => {
    const store = window.__tafsirStoreFactory("azkar-tafsir-test-update");
    const initial = { generation: 0, active: null };
    const data = new Uint8Array([1]);
    for (const surah of [1, 2]) await store.write(initial, "approved-old", surah, data, data, false);
    const token = (await store.snapshot()).control;
    await store.write(token, "approved-new", 1, data, data, true);
    let incompleteRefused = false;
    try {
      await store.activate(token, "approved-new", [1, 2]);
    } catch {
      incompleteRefused = true;
    }
    const during = await store.snapshot();
    await store.write(token, "approved-new", 2, data, data, true);
    await store.activate(token, "approved-new", [1, 2]);
    const after = await store.snapshot();
    let oldWriteRefused = false;
    try {
      await store.write(token, "approved-old", 3, data, data, false);
    } catch {
      oldWriteRefused = true;
    }
    return {
      incompleteRefused,
      during: during.control,
      after: after.control,
      keys: after.rows.map((row) => row.id),
      oldWriteRefused,
    };
  });
  expect(result.incompleteRefused).toBe(true);
  expect(result.during.active).toBe("approved-old");
  expect(result.after).toEqual({ generation: 1, active: "approved-new" });
  expect(result.keys.sort()).toEqual(["chapter:approved-new:1", "chapter:approved-new:2", "manifest:approved-new"]);
  expect(result.oldWriteRefused).toBe(true);
});

test("concurrent additions, removal and cancellation cannot be lost by an older update @cross-browser", async ({
  page,
}) => {
  await open(page);
  const result = await page.evaluate(async () => {
    const store = window.__tafsirStoreFactory("azkar-tafsir-test-race");
    const other = window.__tafsirStoreFactory("azkar-tafsir-test-race");
    const data = new Uint8Array([1]);
    await store.write({ generation: 0, active: null }, "old", 1, data, data, false);
    const token = (await store.snapshot()).control;
    await store.write(token, "new", 1, data, data, true);
    await other.write(token, "old", 2, data, data, false);
    let additionRefused = false;
    try {
      await store.activate(token, "new", [1]);
    } catch {
      additionRefused = true;
    }
    const preserved = (await store.snapshot()).rows.filter((row) => row.id.startsWith("chapter:old:")).length;
    await other.invalidate();
    const cancelledStageRemoved = !(await store.snapshot()).rows.some((row) => row.id.startsWith("chapter:new:"));
    await other.remove();
    let staleActivationRefused = false;
    try {
      await store.activate(token, "new", [1, 2]);
    } catch {
      staleActivationRefused = true;
    }
    const controller = new AbortController();
    controller.abort();
    let abortRefused = false;
    try {
      await store.write((await store.snapshot()).control, "new", 3, data, data, false, controller.signal);
    } catch {
      abortRefused = true;
    }
    return {
      additionRefused,
      cancelledStageRemoved,
      preserved,
      staleActivationRefused,
      abortRefused,
      after: await store.snapshot(),
    };
  });
  expect(result.additionRefused && result.staleActivationRefused && result.abortRefused).toBe(true);
  expect(result.preserved).toBe(2);
  expect(result.cancelledStageRemoved).toBe(true);
  expect(result.after.rows).toHaveLength(0);
  expect(result.after.control.active).toBeNull();
});
