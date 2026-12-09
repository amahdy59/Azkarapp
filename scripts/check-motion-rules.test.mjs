import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT_PATH = path.resolve(SCRIPT_DIR, "check-motion-rules.mjs");

function runAgainstTempTree(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "azkar-motion-rules-"));
  try {
    for (const [rel, content] of Object.entries(files)) {
      const full = path.join(dir, rel);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, content, "utf8");
    }
    try {
      const stdout = execFileSync(process.execPath, [SCRIPT_PATH, dir], { encoding: "utf8" });
      return { status: 0, stdout };
    } catch (error) {
      return {
        status: typeof error.status === "number" ? error.status : 1,
        stdout: String(error.stdout ?? "") + String(error.stderr ?? ""),
      };
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe("check-motion-rules.mjs", () => {
  it("flags layout property CSS transitions, transition: all, missing reduced motion, and direct smooth scroll", () => {
    const result = runAgainstTempTree({
      "bad.css": `
        .bar { transition: inline-size 180ms ease; }
        .card { transition: all 150ms ease; }
        .pop { animation: custom-pop 160ms ease; }
      `,
      "bad.tsx": `
        export function Widget() {
          return (
            <button
              className="transition-all"
              onClick={(e) => e.currentTarget.scrollIntoView({ behavior: "smooth" })}
            />
          );
        }
      `,
    });

    expect(result.status).toBe(1);
    expect(result.stdout).toContain("[no-layout-transition]");
    expect(result.stdout).toContain("inline-size");
    expect(result.stdout).toContain("all");
    expect(result.stdout).toContain("[no-unreduced-animation]");
    expect(result.stdout).toContain("[no-layout-animation]");
    expect(result.stdout).toContain("[no-direct-smooth-scroll]");
  });

  it("allows GPU-composited transforms, opacity transitions, reduced-motion parity, and scrollBehavior()", () => {
    const result = runAgainstTempTree({
      "good.css": `
        /* Comments mentioning width or transition-all are ignored. */
        .progress-fill-transform {
          transition: transform var(--motion-duration-standard) var(--motion-ease-standard);
        }
        .fade-chip {
          animation: fade-chip-in var(--motion-duration-fast) var(--motion-ease-enter) both;
        }
        .reduce-motion .fade-chip,
        .reduce-motion .progress-fill-transform {
          animation: none;
          transition: none;
        }
      `,
      "good.tsx": `
        export function GoodWidget({ scrollMode }: { scrollMode: ScrollBehavior }) {
          return (
            <button
              className="transition-colors duration-fast"
              onClick={(e) => e.currentTarget.scrollIntoView({ behavior: scrollMode })}
            />
          );
        }
      `,
    });

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("passed");
  });
});
