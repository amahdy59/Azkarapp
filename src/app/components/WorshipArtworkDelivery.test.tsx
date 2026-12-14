import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { WorshipLessonScene } from "./WorshipLessonScene";
import { worshipArtworks } from "../learning/worshipArtwork";

afterEach(() => vi.unstubAllGlobals());

it.each(["owner-standing", "owner-raised-hands"])(
  "uses the original production delivery owner for %s without requesting the R2 verifier",
  (id) => {
    const base = "https://raw.githubusercontent.com/amahdy59/Azkarapp/main/docs/learning/assets/";
    vi.stubGlobal("__LEARNING_ASSET_BASE__", base);
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    render(<WorshipLessonScene guide="prayer" stage="p01" imageIds={[id]} language="en" reduceMotion />);
    expect(screen.getByRole("img")).toHaveAttribute("src", `${base}${worshipArtworks[id]!.path}`);
    expect(fetch).not.toHaveBeenCalled();
  },
);
