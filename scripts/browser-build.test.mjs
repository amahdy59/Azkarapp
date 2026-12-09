import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, expect, test } from "vitest";
import { sealBrowserBuild, verifyBrowserBuild } from "./browser-build.mjs";

const directories = [];
const env = { GITHUB_SHA: "a".repeat(40), VITE_AUDIO_BASE_URL: "https://audio.example" };
async function artifact() {
  const directory = await mkdtemp(path.join(os.tmpdir(), "azkar-browser-build-"));
  directories.push(directory);
  await writeFile(path.join(directory, "index.html"), '<div id="root"></div>');
  await writeFile(path.join(directory, "sw.js"), "// offline shell");
  await writeFile(path.join(directory, "app.js"), "// app");
  return directory;
}
afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

test("accepts exact bytes and configuration without exposing build configuration", async () => {
  const directory = await artifact();
  const receipt = await sealBrowserBuild(directory, 4173, { ...env, NODE_ENV: "production" });
  expect(await verifyBrowserBuild(directory, 4173, env)).toEqual(receipt);
  expect(JSON.stringify(receipt)).not.toContain(env.VITE_AUDIO_BASE_URL);
  expect(receipt.files.map((file) => file.name)).toEqual(["app.js", "index.html", "sw.js"]);
});

test("rejects another commit, port, feature configuration or Node runtime", async () => {
  const directory = await artifact();
  const receipt = await sealBrowserBuild(directory, 4173, env);
  for (const changed of [
    { ...env, GITHUB_SHA: "b".repeat(40) },
    { ...env, VITE_TAJWEED_PAGES_ENABLED: "true" },
    { ...env, VITE_AUDIO_BASE_URL: "https://changed.example" },
  ])
    await expect(verifyBrowserBuild(directory, 4173, changed)).rejects.toThrow("mismatch");
  await expect(verifyBrowserBuild(directory, 4197, env)).rejects.toThrow("mismatch");
  await writeFile(path.join(directory, "browser-build.json"), JSON.stringify({ ...receipt, node: "v0.0.0" }));
  await expect(verifyBrowserBuild(directory, 4173, env)).rejects.toThrow("node mismatch");
  await expect(sealBrowserBuild(directory, 4173, {})).rejects.toThrow("exact CI commit SHA");
});

test("rejects modified, missing or unexpected artifact files and missing offline shell", async () => {
  const directory = await artifact();
  await sealBrowserBuild(directory, 4173, env);
  await writeFile(path.join(directory, "app.js"), "// changed");
  await expect(verifyBrowserBuild(directory, 4173, env)).rejects.toThrow("hashes mismatch");
  await sealBrowserBuild(directory, 4173, env);
  await writeFile(path.join(directory, "unexpected.js"), "// stale");
  await expect(verifyBrowserBuild(directory, 4173, env)).rejects.toThrow("hashes mismatch");
  await rm(path.join(directory, "unexpected.js"));
  await rm(path.join(directory, "sw.js"));
  await expect(verifyBrowserBuild(directory, 4173, env)).rejects.toThrow("hashes mismatch");
  await expect(sealBrowserBuild(directory, 4173, env)).rejects.toThrow("missing sw.js");
});
