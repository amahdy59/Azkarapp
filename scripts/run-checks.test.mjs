import { EventEmitter } from "node:events";
import { afterEach, expect, it, vi } from "vitest";

const { commands, failedPrefixes } = vi.hoisted(() => ({ commands: [], failedPrefixes: [] }));
vi.mock("node:child_process", () => ({
  spawn: vi.fn((command) => {
    commands.push(command);
    const child = new EventEmitter();
    child.stdout = new EventEmitter();
    child.stderr = new EventEmitter();
    globalThis.queueMicrotask(() =>
      child.emit("close", failedPrefixes.some((prefix) => command.startsWith(prefix)) ? 1 : 0),
    );
    return child;
  }),
}));
vi.mock("./quality-receipt.mjs", () => ({
  qualityFingerprint: vi.fn(async () => "tested-inputs"),
  recordQualityPass: vi.fn(async () => true),
  invalidateQualityPass: vi.fn(async () => undefined),
}));

const originalArguments = process.argv;
afterEach(() => {
  process.argv = originalArguments;
  failedPrefixes.length = 0;
  vi.restoreAllMocks();
});

it("serializes test files while preserving coverage and every quality stage", async () => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  const runs = [];
  for (const serial of [false, true]) {
    vi.resetModules();
    commands.length = 0;
    process.argv = [originalArguments[0], "scripts/run-checks.mjs", ...(serial ? ["--serial"] : [])];
    await import("./run-checks.mjs");
    runs.push([...commands]);
  }
  const [parallel, serial] = runs;
  const unitCommand = serial.find((command) => command.startsWith("vitest run"));
  expect(unitCommand).toContain("--coverage ");
  expect(unitCommand).toContain("--maxWorkers=1 --no-file-parallelism");
  expect(serial.filter((command) => !command.startsWith("vitest run")).sort()).toEqual(
    parallel.filter((command) => !command.startsWith("vitest run")).sort(),
  );
  expect(unitCommand.replace("--maxWorkers=1 --no-file-parallelism ", "")).toBe(
    parallel.find((command) => command.startsWith("vitest run")),
  );
});

it("reports build budgets before proceeding to the remaining quality tasks", async () => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.resetModules();
  commands.length = 0;
  process.argv = [originalArguments[0], "scripts/run-checks.mjs"];
  await import("./run-checks.mjs");
  const build = commands.findIndex((command) => command.startsWith("vite build"));
  const budget = commands.findIndex((command) => command.startsWith("node scripts/check-bundle-budget.mjs"));
  const css = commands.findIndex((command) => command.startsWith("node scripts/check-css-utilities.mjs"));
  const format = commands.findIndex((command) => command === "prettier --check .");
  expect(build).toBeGreaterThanOrEqual(0);
  expect(budget).toBeGreaterThan(build);
  expect(css).toBeGreaterThan(budget);
  expect(format).toBeGreaterThan(css);
  expect(commands.filter((command) => command.startsWith("node scripts/check-bundle-budget.mjs"))).toHaveLength(1);
});

it.each(["vite build", "node scripts/check-bundle-budget.mjs"])(
  "retains failures and all independent checks when %s fails",
  async (prefix) => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    vi.spyOn(process, "exit").mockImplementation(() => {
      throw new Error("quality gate failed");
    });
    vi.resetModules();
    commands.length = 0;
    failedPrefixes.push(prefix);
    process.argv = [originalArguments[0], "scripts/run-checks.mjs"];
    const { recordQualityPass } = await import("./quality-receipt.mjs");
    vi.mocked(recordQualityPass).mockClear();
    await expect(import("./run-checks.mjs")).rejects.toThrow("quality gate failed");
    expect(commands).toContain("prettier --check .");
    expect(commands).toContain("eslint . --max-warnings 0");
    expect(commands).toContain("node scripts/check-motion-rules.mjs");
    expect(recordQualityPass).not.toHaveBeenCalled();
    expect(commands.some((command) => command.startsWith("node scripts/check-css-utilities.mjs"))).toBe(
      prefix !== "vite build",
    );
  },
);
