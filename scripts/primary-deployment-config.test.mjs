import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const workflow = readFileSync(".github/workflows/deploy-cloudflare-pages.yml", "utf8");

test("primary publication requires trusted successful Quality and rechecks the exact current commit", () => {
  expect(workflow).toContain('workflows: ["Quality"]');
  expect(workflow).toContain("github.event.workflow_run.conclusion == 'success'");
  expect(workflow).toContain("github.event.workflow_run.head_repository.full_name == github.repository");
  expect(workflow.match(/run: node scripts\/verify-pages-candidate\.mjs/g)).toHaveLength(2);
  const publish = workflow.indexOf("- name: Publish verified primary site");
  expect(workflow.indexOf("- name: Recheck current main and Quality before publishing")).toBeLessThan(publish);
  expect(workflow.indexOf("- name: Verify primary artifact in a real browser")).toBeLessThan(publish);
  expect(workflow).toContain('--commit-hash="$VERIFIED_SHA" --commit-dirty=false');
});

test("both the root artifact and live primary site are checked with the verified identity", () => {
  expect(workflow).toContain('pnpm smoke:production dist "$VERIFIED_SHA" /');
  expect(workflow).toContain('pnpm smoke:production https://wa-zaker.com/ "$VERIFIED_SHA"');
  expect(workflow).toContain("sha: process.env.VERIFIED_SHA");
  expect(workflow).toContain("pnpm install --frozen-lockfile");
  expect(workflow).toContain("pnpm build && pnpm budget && node scripts/check-css-utilities.mjs");
  expect(workflow).toContain("VITE_TAJWEED_PAGES_ENABLED: ${{ vars.VITE_TAJWEED_PAGES_ENABLED }}");
});
