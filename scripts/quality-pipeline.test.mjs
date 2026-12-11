import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { BROWSER_PARTITIONS } from "./browser-partitions.mjs";

const quality = readFileSync(".github/workflows/quality.yml", "utf8");
const pages = readFileSync(".github/workflows/deploy-pages.yml", "utf8");
const action = readFileSync(".github/actions/setup-and-test/action.yml", "utf8");

test("every main push triggers Quality including changes to source fixtures under docs", () => {
  const trigger = quality.slice(0, quality.indexOf("permissions:"));
  expect(trigger).toMatch(/push:\s+branches:\s+- "main"/);
  expect(trigger).not.toMatch(/\bpaths(?:-ignore)?:/);
});

test("browser execution starts independently but the release requires every gate and exact inventory", () => {
  expect(quality).toContain("needs: prepare-browser");
  expect(quality).toContain("prepare-browser:\n");
  expect(quality).toContain("browser:\n");
  expect(quality.match(/runs-on: ubuntu-24\.04/g)).toHaveLength(2);
  expect(quality).not.toMatch(/(?:prepare-browser|browser):[\s\S]{0,160}runs-on: ubuntu-latest/);
  expect(quality).toContain("needs: [checks, prepare-browser, browser, android, services]");
  expect(quality).toContain('test "$SERVICES_RESULT" = success');
  expect(quality).toContain('test "$PREPARE_RESULT" = success');
  expect(quality).toContain('test "$CHECKS_RESULT" = success');
  expect(quality).toContain('test "$BROWSER_RESULT" = success');
  expect(quality).toContain('test "$ANDROID_RESULT" = success');
  expect(quality).toContain("fail-fast: false");
  expect(quality).toMatch(/Require the merged results to cover every test exactly once\s+if:.*!cancelled\(\)/);
  expect(quality).toContain(
    "node scripts/verify-browser-shards.mjs browser-inventory/browser-inventory/0.json output/e2e-results.json",
  );
  expect(new Set(BROWSER_PARTITIONS.map((partition) => partition.name)).size).toBe(BROWSER_PARTITIONS.length);
  expect(new Set(BROWSER_PARTITIONS.flatMap((partition) => partition.projects.split(",")))).toEqual(
    new Set(["desktop-chromium", "mobile-chromium", "tablet-chromium", "desktop-firefox-smoke", "mobile-webkit-smoke"]),
  );
});

test("shards use a verified shared build and preserve original failure traces without passing captures", () => {
  expect(quality).toContain("run: node scripts/prepare-browser-build.mjs");
  expect(quality).toContain("run: node scripts/verify-browser-upload.mjs output/browser-upload-check");
  expect(quality).toMatch(/name: browser-build\s+path: output\/browser-build\/\s+include-hidden-files: true/);
  expect(quality).toContain("browser_build_id: ${{ steps.upload-browser-build.outputs.artifact-id }}");
  expect(quality).toContain("artifact-ids: ${{ steps.upload-browser-build.outputs.artifact-id }}");
  expect(quality).toContain("artifact-ids: ${{ needs.prepare-browser.outputs.browser_build_id }}");
  expect(quality).toContain('gh api "repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID/artifacts?per_page=100"');
  expect(quality).toContain("BROWSER_BUILD_DIGEST: ${{ steps.upload-browser-build.outputs.artifact-digest }}");
  expect(quality).toContain('.id == $id and .name == "browser-build" and .digest == $digest and .expired == false');
  expect(quality.match(/digest-mismatch: error/g)).toHaveLength(2);
  expect(quality).toContain("E2E_PREBUILT_DIR: output/browser-build");
  expect(quality).toContain("test-results/**/error-context.md");
  expect(quality).toContain("test-results/**/test-failed-*.png");
  expect(quality).not.toContain("path: test-results/\n");
  expect(quality).toContain("path: blob-report/");
  const config = readFileSync("playwright.config.ts", "utf8");
  expect(config).toContain('trace: "retain-on-failure"');
  expect(config).toContain('screenshot: "only-on-failure"');
  // Composite metadata does not accept workflow-step timeouts.
  expect(action).not.toContain("timeout-minutes:");
  expect(action).toContain(
    'timeout --signal=TERM --kill-after=30s 30m pnpm exec playwright install-deps "${engines[@]}"',
  );
  expect(action).toContain('timeout --signal=TERM --kill-after=30s 10m pnpm exec playwright install "${engines[@]}"');
});

test("Pages keeps the exact-SHA gate and both browser smoke checks around publication", () => {
  expect(pages).toMatch(/^ {2}build:\n(?: {4,}.*\n)*? {4}runs-on: ubuntu-24\.04$/m);
  expect(pages).toMatch(/^ {2}verify-production:\n(?: {4,}.*\n)*? {4}runs-on: ubuntu-24\.04$/m);
  expect(pages).toContain("node scripts/verify-pages-candidate.mjs");
  expect(pages).toContain('node scripts/verify-production-http.mjs "$PRODUCTION_URL" "$VERIFIED_SHA"');
  expect(pages).toContain('pnpm smoke:production dist "$VERIFIED_SHA"');
  expect(pages).toContain('pnpm smoke:production "$PRODUCTION_URL" "$VERIFIED_SHA"');
  expect(pages).not.toContain("function fetchUrl");
});

test("disposable browser runners use signed Ubuntu package sources including security updates", () => {
  const sources = action.slice(
    action.indexOf("- name: Select Ubuntu package sources"),
    action.indexOf("- name: Install Playwright system dependencies"),
  );
  expect(sources).toContain("runner.environment == 'github-hosted'");
  expect(sources).toContain("https://archive.ubuntu.com/ubuntu");
  expect(sources).toContain("https://security.ubuntu.com/ubuntu");
  expect(sources).toContain("Suites: noble-security");
  expect(sources.match(/Signed-By: \/usr\/share\/keyrings\/ubuntu-archive-keyring\.gpg/g)).toHaveLength(2);
  expect(sources).toContain('Dir::Etc::sourceparts "-";');
});

test("hosted browser jobs install the pinned runtime for the current image", () => {
  const primary = readFileSync(".github/workflows/deploy-cloudflare-pages.yml", "utf8");
  for (const workflow of [action, pages, primary]) {
    expect(workflow).not.toContain("path: ~/.cache/ms-playwright");
    expect(workflow).toContain("pnpm exec playwright install");
  }
  for (const workflow of [pages, primary]) expect(workflow).toContain("playwright install --with-deps chromium");
});
