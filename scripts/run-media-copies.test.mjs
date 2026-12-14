import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runMediaCopies } from "./run-media-copies.mjs";
const temporary = [];
afterEach(() => {
  for (const directory of temporary.splice(0)) {
    if (!directory.startsWith(path.join(os.tmpdir(), "azkar-media-"))) throw new Error("Unexpected test directory");
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
function options() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "azkar-media-"));
  temporary.push(directory);
  return {
    plan: {
      schema: 1,
      copies: [{ id: "one", sha256: "a".repeat(64), bytes: 10, sourceKey: "old.mp3", destinationKey: "audio/new.mp3" }],
    },
    endpoint: "https://test-only.workers.dev/copy",
    token: "test-only",
    journalFile: path.join(directory, "journal.ndjson"),
  };
}
const receipt = (job) =>
  new globalThis.Response(JSON.stringify({ id: job.id, status: "copied", sha256: job.sha256, bytes: job.bytes }), {
    headers: { "content-type": "application/json" },
  });
describe("resumable media copy journal", () => {
  it("resumes completed jobs without repeating a remote operation", async () => {
    const input = options(),
      fetchImpl = vi.fn().mockImplementation(async () => receipt(input.plan.copies[0]));
    expect(await runMediaCopies({ ...input, fetchImpl })).toMatchObject({ completed: 1, failures: [] });
    expect(await runMediaCopies({ ...input, fetchImpl })).toMatchObject({ completed: 1, failures: [] });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
  it("does not accept a successful HTTP response with a different checksum", async () => {
    const input = options();
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(
        new globalThis.Response(JSON.stringify({ id: "one", status: "copied", sha256: "b".repeat(64), bytes: 10 })),
      );
    const result = await runMediaCopies({ ...input, fetchImpl });
    expect(result.completed).toBe(0);
    expect(result.failures).toHaveLength(1);
    const journal = fs.readFileSync(input.journalFile, "utf8");
    expect(journal).not.toContain('"status":"copied"');
  });
  it("does not reuse a receipt from a different source snapshot", async () => {
    const input = options(),
      fetchImpl = vi.fn().mockImplementation(async () => receipt(input.plan.copies[0]));
    await runMediaCopies({ ...input, fetchImpl });
    input.plan.copies[0].sourceEtag = "new-source-version";
    await runMediaCopies({ ...input, fetchImpl });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
  it("rejects arbitrary endpoints before any request", async () => {
    const input = options(),
      fetchImpl = vi.fn();
    await expect(runMediaCopies({ ...input, endpoint: "https://example.test/copy", fetchImpl })).rejects.toThrow(
      "temporary copy endpoint",
    );
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
