import { EventEmitter } from "node:events";
import { afterEach, expect, it, vi } from "vitest";

const { commands } = vi.hoisted(() => ({ commands: [] }));
vi.mock("node:child_process", () => ({
  spawn: vi.fn((command) => {
    commands.push(command);
    const child = new EventEmitter();
    child.stdout = new EventEmitter();
    child.stderr = new EventEmitter();
    globalThis.queueMicrotask(() => child.emit("close", 0));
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
