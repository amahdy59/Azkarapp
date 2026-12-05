import { expect, test, vi } from "vitest";
import { browserRunEnvironment, availableBrowserPort } from "./run-browser-tests.mjs";

test("independent local runs own separate ports and evidence without mutating their caller", async () => {
  const input = { PATH: "preserved" };
  const allocate = vi.fn().mockResolvedValueOnce(5234).mockResolvedValueOnce(5235);
  const a = await browserRunEnvironment(input, allocate);
  const b = await browserRunEnvironment(input, allocate);
  expect(a.E2E_PORT).toBe("5234");
  expect(b.E2E_PORT).toBe("5235");
  expect(a.E2E_REPORT_PATH).not.toBe(b.E2E_REPORT_PATH);
  expect(a.E2E_OUTPUT_DIR).not.toBe(b.E2E_OUTPUT_DIR);
  expect(input).toEqual({ PATH: "preserved" });
});

test("explicit previews/evidence and CI artifact contracts are preserved", async () => {
  const allocate = vi.fn();
  const explicit = { E2E_PORT: "5236", E2E_REPORT_PATH: "output/chosen.json", E2E_OUTPUT_DIR: "output/chosen" };
  expect(await browserRunEnvironment(explicit, allocate)).toMatchObject(explicit);
  const external = await browserRunEnvironment({ E2E_BASE_URL: "https://example.test/app/" }, allocate);
  expect(external.E2E_PORT).toBeUndefined();
  expect(await browserRunEnvironment({ CI: "true" }, allocate)).toEqual({ CI: "true" });
  expect(allocate).not.toHaveBeenCalled();
  await expect(browserRunEnvironment({ E2E_PORT: "not-a-port" }, allocate)).rejects.toThrow("E2E_PORT");
});

test("the automatic allocator returns a valid loopback port", async () => {
  const port = await availableBrowserPort();
  expect(port).toBeGreaterThan(0);
  expect(port).toBeLessThanOrEqual(65535);
});
