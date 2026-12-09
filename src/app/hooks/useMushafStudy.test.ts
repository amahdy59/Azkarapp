import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useMushafStudy } from "./useMushafStudy";

describe("connected Mushaf study intent", () => {
  it("toggles a manual ayah off without closing study, following playback or navigating", () => {
    const onNavigate = vi.fn();
    const { result, rerender } = renderHook((props) => useMushafStudy(props), {
      initialProps: { page: 1, verses: [{ k: "1:1" }, { k: "1:2" }], following: true, playbackKey: "1:2", onNavigate },
    });
    act(() => result.current.open("tafsir"));
    act(() => result.current.toggleSelection("1:1", 1));
    expect(result.current.manualSelection).toEqual({ key: "1:1", page: 1 });
    act(() => result.current.toggleSelection("1:1", 1));
    expect(result.current.manualSelection).toBeNull();
    expect(result.current.activeKey).toBeNull();
    expect(result.current.mode).toBe("tafsir");
    act(() => result.current.open("translation"));
    expect(result.current.activeKey).toBeNull();
    expect(onNavigate).not.toHaveBeenCalled();
    act(() => result.current.toggleSelection("1:2", 1));
    expect(result.current.activeKey).toBe("1:2");
    act(() => result.current.toggleSelection("1:2", 1));
    rerender({ page: 2, verses: [{ k: "2:1" }], following: false, playbackKey: "", onNavigate });
    expect(result.current.activeKey).toBe("2:1");
  });
  it("exposes deliberate selection without a panel and never promotes playback or scroll into sharing selection", () => {
    const { result } = renderHook(() =>
      useMushafStudy({ page: 10, verses: [{ k: "2:69" }], playbackKey: "2:69", following: true, onNavigate: vi.fn() }),
    );
    expect(result.current.manualSelection).toBeNull();
    act(() => result.current.pauseFollowing());
    expect(result.current.manualSelection).toBeNull();
    act(() => result.current.select("2:69", 10));
    expect(result.current.mode).toBeNull();
    expect(result.current.manualSelection).toEqual({ key: "2:69", page: 10 });
    act(() => result.current.open("translation"));
    act(() => result.current.close());
    expect(result.current.manualSelection).toEqual({ key: "2:69", page: 10 });
  });

  it("opens study on a deliberately selected facing page", () => {
    const navigate = vi.fn();
    const { result } = renderHook(() =>
      useMushafStudy({ page: 10, verses: [{ k: "2:69" }], following: false, onNavigate: navigate }),
    );
    act(() => result.current.select("2:70", 11));
    act(() => result.current.open("tafsir"));
    expect(navigate).toHaveBeenCalledExactlyOnceWith(11);
    expect(result.current.manualSelection).toEqual({ key: "2:70", page: 11 });
  });
  it("freezes the visible playback ayah when prose browsing pauses following", () => {
    const { result, rerender } = renderHook((props) => useMushafStudy(props), {
      initialProps: {
        page: 10,
        verses: [{ k: "2:68" }, { k: "2:69" }],
        playbackKey: "2:69",
        following: true,
        onNavigate: vi.fn(),
      },
    });
    expect(result.current.activeKey).toBe("2:69");
    act(() => result.current.pauseFollowing());
    expect(result.current.activeKey).toBe("2:69");
    rerender({
      page: 10,
      verses: [{ k: "2:68" }, { k: "2:69" }],
      playbackKey: "2:68",
      following: false,
      onNavigate: vi.fn(),
    });
    expect(result.current.activeKey).toBe("2:69");
  });
  it("keeps automatic following paused when linking is toggled during browsing", () => {
    const { result } = renderHook(() =>
      useMushafStudy({ page: 1, verses: [{ k: "1:1" }], following: true, onNavigate: vi.fn() }),
    );
    act(() => result.current.setLinked(false));
    act(() => result.current.setLinked(true));
    expect(result.current.linked).toBe(true);
    expect(result.current.following).toBe(false);
  });
  it("starts with the existing translation preference", () => {
    const { result } = renderHook(() =>
      useMushafStudy({
        page: 1,
        verses: [{ k: "1:1" }],
        following: false,
        onNavigate: vi.fn(),
        initialTranslationSize: "large",
      }),
    );
    expect(result.current.sizes.translation).toBe("large");
    expect(result.current.sizes.tafsir).toBe("medium");
  });
  const initial = {
    page: 10,
    verses: [{ k: "2:68" }, { k: "2:69" }, { k: "2:70" }],
    playbackKey: "2:68",
    following: true,
    onNavigate: vi.fn(),
  };

  it("retains canonical selection and page across translation, tafsir, close and reopen", () => {
    const onNavigate = vi.fn();
    const { result } = renderHook(() => useMushafStudy({ ...initial, onNavigate }));
    act(() => result.current.open("translation", "2:69"));
    expect(result.current.activeKey).toBe("2:69");
    act(() => result.current.open("tafsir"));
    act(() => result.current.setSize("translation", "large"));
    act(() => result.current.setSize("tafsir", "small"));
    expect(result.current.activeKey).toBe("2:69");
    act(() => result.current.close());
    act(() => result.current.open("translation"));
    expect(result.current.activeKey).toBe("2:69");
    expect(onNavigate).not.toHaveBeenCalled();
    expect(result.current.sizes).toEqual({ translation: "large", tafsir: "small" });
  });

  it("follows valid playback until manual study; linkage opt-out prevents playback selection", () => {
    const { result, rerender } = renderHook((props) => useMushafStudy(props), { initialProps: initial });
    act(() => result.current.open("translation"));
    rerender({ ...initial, playbackKey: "2:70" });
    expect(result.current.activeKey).toBe("2:70");
    act(() => result.current.select("2:69", 10));
    rerender({ ...initial, playbackKey: "2:68" });
    expect(result.current.activeKey).toBe("2:69");
    act(() => result.current.resumeFollowing());
    expect(result.current.activeKey).toBe("2:68");
    act(() => result.current.setLinked(false));
    expect(result.current.activeKey).toBe("2:68");
    rerender({ ...initial, playbackKey: "2:70" });
    expect(result.current.activeKey).toBe("2:68");
    act(() => result.current.setLinked(true));
    expect(result.current.activeKey).toBe("2:68");
    expect(result.current.following).toBe(false);
  });

  it("uses the visible source page at boundaries and ignores invalid playback keys", () => {
    const onNavigate = vi.fn();
    const { result, rerender } = renderHook((props) => useMushafStudy(props), {
      initialProps: { ...initial, onNavigate },
    });
    act(() => result.current.navigate("2:71", 11));
    expect(onNavigate).toHaveBeenCalledExactlyOnceWith(11);
    rerender({ ...initial, onNavigate, page: 11, verses: [{ k: "2:71" }, { k: "2:72" }] });
    expect(result.current.activeKey).toBe("2:71");
    rerender({ ...initial, onNavigate, page: 12, verses: [{ k: "2:77" }] });
    expect(result.current.activeKey).toBe("2:77");
    expect(result.current.manualSelection).toBeNull();
    act(() => result.current.open("translation"));
    expect(onNavigate).toHaveBeenCalledTimes(1);
    expect(() => act(() => result.current.select("115:1", 12))).toThrow("Invalid ayah key");
  });
});
