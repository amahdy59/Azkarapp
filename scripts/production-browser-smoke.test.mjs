import { expect, test } from "vitest";
import {
  verifyHomeStartup,
  hasActivatedWorker,
  validateSmokeTarget,
  verifyDeploymentIdentity,
} from "./production-browser-smoke.mjs";

test("waits for the current document's worker to finish activation before reloading", async () => {
  for (const state of [undefined, "installing", "activating", "activated", "redundant"]) {
    const getRegistration = async () => (state ? { active: { state } } : undefined);
    expect(await hasActivatedWorker({ getRegistration })).toBe(state === "activated");
  }
});

const sha = "a".repeat(40);
test("production smoke requires a protected origin and an exact release identity", () => {
  expect(validateSmokeTarget("https://example.test/app", sha).href).toBe("https://example.test/app/");
  expect(validateSmokeTarget("http://127.0.0.1:5432/", sha).hostname).toBe("127.0.0.1");
  for (const url of [
    "http://example.test/",
    "https://user:pass@example.test/",
    "https://example.test/#/",
    "https://example.test/?preview=1",
  ])
    expect(() => validateSmokeTarget(url, sha)).toThrow();
  expect(() => validateSmokeTarget("https://example.test/", "main")).toThrow("exact expected commit SHA");
  expect(() => verifyDeploymentIdentity({ sha: "b".repeat(40) }, sha)).toThrow("not the verified release");
  expect(() => verifyDeploymentIdentity({ sha }, sha)).not.toThrow();
  expect(() => verifyDeploymentIdentity({ sha, localReview: true }, sha)).toThrow("local review artifact");
  expect(() => verifyDeploymentIdentity({ sha, localReview: true }, sha, { allowLocalReview: true })).not.toThrow();
});

test("serves root and repository-path artifacts without accepting remote or ambiguous bases", async () => {
  const { validateArtifactBase } = await import("./production-browser-smoke.mjs");
  expect(validateArtifactBase()).toBe("/Azkarapp/");
  expect(validateArtifactBase("/")).toBe("/");
  expect(validateArtifactBase("/Azkarapp/")).toBe("/Azkarapp/");
  for (const value of ["https://wa-zaker.com/", "//example.com/", "/../", "/path?value/", "relative/"])
    expect(() => validateArtifactBase(value)).toThrow(/artifact base/);
});

test("never uses async predicates inside page.waitForFunction", async () => {
  const { readFileSync } = await import("node:fs");
  const source = readFileSync("scripts/production-browser-smoke.mjs", "utf8");
  expect(source).not.toMatch(/waitForFunction\s*\(\s*async\b/);
});

test("checks the candidate startup ceiling and rejects missing observations", () => {
  expect(() => verifyHomeStartup(5000)).not.toThrow();
  for (const value of [0, -1, NaN, Infinity, 5001]) expect(() => verifyHomeStartup(value)).toThrow();
});
