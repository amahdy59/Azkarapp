import { DecompressionStream } from "node:stream/web";
import { afterEach, describe, expect, it, vi } from "vitest";
import { packWorshipRuntimeData } from "../../../scripts/pack-worship-runtime";
import {
  getWorshipRuntimeData,
  loadWorshipRuntimeData,
  loadWorshipRuntimeFromUrl,
  resetWorshipRuntimeForTests,
} from "./worshipRuntimeData";

describe("worship runtime loader", () => {
  const initial = getWorshipRuntimeData();

  afterEach(() => {
    resetWorshipRuntimeForTests(initial);
    vi.unstubAllGlobals();
  });

  it("loads precached binary bytes once, shares concurrent requests and retries after transient failure", async () => {
    resetWorshipRuntimeForTests(undefined);
    expect(() => getWorshipRuntimeData()).toThrow("before loading");
    await expect(loadWorshipRuntimeData()).rejects.toThrow("unavailable");

    vi.stubGlobal("DecompressionStream", DecompressionStream);
    const bytes = packWorshipRuntimeData([initial.curriculum, initial.content, initial.presentation]);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockImplementation(async () => new Response(new Uint8Array(bytes)));
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadWorshipRuntimeFromUrl("/assets/worshipData.runtime.bin")).rejects.toThrow("unavailable");
    const first = loadWorshipRuntimeFromUrl("/assets/worshipData.runtime.bin");
    expect(loadWorshipRuntimeFromUrl("/assets/worshipData.runtime.bin")).toBe(first);
    expect(await first).toEqual(initial);
    expect(getWorshipRuntimeData()).toEqual(initial);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
