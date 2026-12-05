import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);
const from = (name) => createRequire(require.resolve(name));
const dialog = from("@radix-ui/react-dialog");
const popover = from("@radix-ui/react-popover");
const select = from("@radix-ui/react-select");
const dropdown = from("@radix-ui/react-dropdown-menu");
const menu = createRequire(dropdown.resolve("@radix-ui/react-menu"));

describe("nested overlay dependency coordination", () => {
  for (const dependency of ["@radix-ui/react-dismissable-layer", "@radix-ui/react-focus-scope"])
    it(`shares one ${dependency} registry across portalled overlays`, () => {
      // Different module instances maintain independent registries even when
      // their public APIs match, breaking nested focus and outside detection.
      expect(new Set([dialog, popover, select, menu].map((owner) => owner.resolve(dependency))).size).toBe(1);
    });

  it("uses the same dialog implementation for sheets and confirmations", () => {
    for (const owner of [from("vaul"), from("@radix-ui/react-alert-dialog")])
      expect(owner.resolve("@radix-ui/react-dialog")).toBe(require.resolve("@radix-ui/react-dialog"));
  });
});
