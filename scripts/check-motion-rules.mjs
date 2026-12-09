/**
 * Motion Rules Validator
 * ---------------------
 * Static analysis script that checks CSS and TSX files for prohibited
 * animation patterns. Run via: node scripts/check-motion-rules.mjs
 *
 * Flags:
 * - `infinite` animations in application UI CSS
 * - Animation durations above the approved 600ms threshold
 * - Animation of prohibited layout properties (width, height, margin, padding)
 * - Missing reduced-motion alternatives for named animations
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SRC_DIR = process.argv[2] ?? join(__dirname, "..", "src");
const MAX_DURATION_MS = 600;

// Known exceptions documented in MOTION_SYSTEM.md
const INFINITE_EXCEPTIONS = new Set([]);

const DURATION_EXCEPTIONS = new Set([
  "celebration-glow", // 900ms — completion emphasis, one-shot
  "counter-ready-glow", // 720ms — counter readiness, one-shot
  "pulse-horizontal-ltr", // 1.2s — directional hint, finite (3 iterations)
  "pulse-horizontal-rtl", // 1.2s — directional hint, finite (3 iterations)
  "palm-glow-pulse", // 2.2s — garden completion glow, finite (2 iterations)
]);

/** Collect all files recursively. */
function walk(dir, exts, results = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    try {
      const stat = statSync(full);
      if (stat.isDirectory()) {
        if (entry === "node_modules" || entry === "dist" || entry === ".git") continue;
        walk(full, exts, results);
      } else if (exts.includes(extname(entry))) {
        results.push(full);
      }
    } catch {
      // skip inaccessible
    }
  }
  return results;
}

/** Parse a CSS duration string to milliseconds. */
function parseDuration(value) {
  const num = parseFloat(value);
  if (value.endsWith("ms")) return num;
  if (value.endsWith("s")) return num * 1000;
  return num;
}

/** Strip CSS comments while keeping line breaks so line numbers remain exact. */
function stripCssComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, " "));
}

/** Check whether a CSS transition declaration targets layout geometry or `all`. */
function findTransitionLayoutTokens(value) {
  const withoutVars = value.replace(/var\([^)]*\)/g, " ");
  const forbidden = [];
  for (const segment of withoutVars.split(",")) {
    const trimmed = segment.trim().toLowerCase();
    if (!trimmed) continue;
    const match = /^([\w-]+)/.exec(trimmed);
    const prop = match?.[1];
    if (!prop) continue;
    if (prop === "all" || layoutProps.includes(prop)) {
      forbidden.push(prop);
    }
  }
  return forbidden;
}

const issues = [];

// ── 1. Check for infinite animations ───────────────────────────────
const cssFiles = walk(SRC_DIR, [".css"]);
for (const file of cssFiles) {
  const content = readFileSync(file, "utf-8");
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/\binfinite\b/.test(line) && /animation/i.test(line)) {
      // Check if this is an exception
      const isException = [...INFINITE_EXCEPTIONS].some((name) => line.includes(name));
      // An earlier reduced-motion rule does not make a later ambient loop safe.
      if (!isException) {
        issues.push({
          severity: "error",
          file: file.replace(SRC_DIR, "src"),
          line: i + 1,
          rule: "no-infinite-animation",
          message: `Infinite animation detected: ${line.trim()}`,
        });
      }
    }
  }
}

// ── 2. Check for excessive durations ───────────────────────────────
for (const file of cssFiles) {
  const content = readFileSync(file, "utf-8");
  // Match animation shorthand and transition durations
  const durationPattern = /(?:animation|transition)[^;]*?(\d+(?:\.\d+)?(?:ms|s))/gi;
  let match;
  while ((match = durationPattern.exec(content)) !== null) {
    const ms = parseDuration(match[1]);
    if (ms > MAX_DURATION_MS) {
      const lineNum = content.slice(0, match.index).split("\n").length;
      const lineContent = content.split("\n")[lineNum - 1]?.trim() ?? "";
      const isException = [...DURATION_EXCEPTIONS].some((name) => lineContent.includes(name));
      if (!isException) {
        issues.push({
          severity: "warning",
          file: file.replace(SRC_DIR, "src"),
          line: lineNum,
          rule: "max-duration",
          message: `Duration ${match[1]} (${ms}ms) exceeds ${MAX_DURATION_MS}ms threshold: ${lineContent}`,
        });
      }
    }
  }
}

// ── 3. Check for layout-triggering animations ──────────────────────
const layoutProps = [
  "width",
  "inline-size",
  "height",
  "block-size",
  "min-height",
  "min-block-size",
  "max-height",
  "max-block-size",
  "margin",
  "padding",
  "top",
  "left",
  "right",
  "bottom",
];
for (const file of cssFiles) {
  const content = readFileSync(file, "utf-8");
  const cleanCss = stripCssComments(content);
  // Find @keyframes blocks and check for layout properties
  const keyframePattern = /@keyframes\s+([\w-]+)\s*\{([^}]*(?:\{[^}]*\}[^}]*)*)\}/g;
  let kfMatch;
  while ((kfMatch = keyframePattern.exec(cleanCss)) !== null) {
    const name = kfMatch[1];
    const body = kfMatch[2];
    for (const prop of layoutProps) {
      const propRegex = new RegExp(`(?:^|[;{\\s])${prop}\\s*:`, "i");
      if (propRegex.test(body)) {
        const lineNum = cleanCss.slice(0, kfMatch.index).split("\n").length;
        issues.push({
          severity: "error",
          file: file.replace(SRC_DIR, "src"),
          line: lineNum,
          rule: "no-layout-animation",
          message: `@keyframes "${name}" animates layout property "${prop}"`,
        });
      }
    }
  }

  // Flag CSS transitions that target layout properties or `all`
  const transitionPattern = /(?:^|[;{\s])(transition(?:-property)?)\s*:\s*([^;{}]+)/gi;
  let trMatch;
  while ((trMatch = transitionPattern.exec(cleanCss)) !== null) {
    const forbidden = findTransitionLayoutTokens(trMatch[2]);
    if (forbidden.length > 0) {
      const lineNum = cleanCss.slice(0, trMatch.index).split("\n").length;
      issues.push({
        severity: "error",
        file: file.replace(SRC_DIR, "src"),
        line: lineNum,
        rule: "no-layout-transition",
        message: `CSS ${trMatch[1]} targets layout/all property (${forbidden.join(", ")})`,
      });
    }
  }

  // Component/screen animation stylesheets must define local reduced-motion parity
  const relPath = file.replace(SRC_DIR, "src").replace(/\\/g, "/");
  const definesCssAnimation = /@keyframes\s+[\w-]+|\banimation(?:-name)?\s*:(?!\s*none\b)/.test(cleanCss);
  if (
    definesCssAnimation &&
    !relPath.startsWith("src/styles/theme/") &&
    !cleanCss.includes(".reduce-motion") &&
    !/prefers-reduced-motion\s*:\s*reduce/.test(cleanCss)
  ) {
    issues.push({
      severity: "error",
      file: relPath,
      line: 1,
      rule: "no-unreduced-animation",
      message: "Stylesheet defines CSS animations without a .reduce-motion or prefers-reduced-motion override",
    });
  }
}

// ── 4. Check for overscroll-behavior: none on root ─────────────────
for (const file of cssFiles) {
  const content = readFileSync(file, "utf-8");
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    if (/overscroll-behavior(?:-[xy])?:\s*none/.test(lines[i])) {
      issues.push({
        severity: "warning",
        file: file.replace(SRC_DIR, "src"),
        line: i + 1,
        rule: "no-overscroll-none",
        message: `overscroll-behavior: none blocks native overscroll: ${lines[i].trim()}`,
      });
    }
  }
}

// Explicit layout transitions and Motion animate targets in JSX are not CSS
// keyframes, but have the same reflow cost. Inspect actual JSX attributes so
// comments and unrelated static geometry cannot produce false positives.
const ts = (await import("typescript")).default;
for (const file of walk(SRC_DIR, [".tsx"])) {
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  function visit(node) {
    if (ts.isJsxAttribute(node) && node.initializer) {
      const name = node.name.getText(source);
      const value = node.initializer.getText(source);
      const explicitTransition =
        name === "className" &&
        (/(?:^|[\s"'`])transition-all(?:$|[\s"'`])/.test(value) ||
          /transition-\[(?:width|inline-size|height|block-size|min-height|max-height|margin|padding)(?:\]|,)/.test(
            value,
          ));
      const layoutTarget =
        name === "animate" &&
        ts.isJsxExpression(node.initializer) &&
        node.initializer.expression &&
        ts.isObjectLiteralExpression(node.initializer.expression) &&
        node.initializer.expression.properties.some(
          (property) => property.name && layoutProps.includes(property.name.getText(source).replace(/["']/g, "")),
        );
      if (explicitTransition || layoutTarget) {
        issues.push({
          severity: "error",
          file: file.replace(SRC_DIR, "src"),
          line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
          rule: "no-layout-animation",
          message: `JSX ${name} animates a layout property: ${value}`,
        });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

// ── 6. Check for unconditional smooth scrolling in TypeScript/TSX ───
for (const file of walk(SRC_DIR, [".ts", ".tsx"])) {
  const normalized = file.replace(/\\/g, "/");
  if (normalized.endsWith("motionPreferences.ts") || normalized.includes(".test.")) continue;
  const content = readFileSync(file, "utf8");
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/scrollIntoView\s*\(/.test(line) && /behavior\s*:\s*["']smooth["']/.test(line)) {
      issues.push({
        severity: "error",
        file: file.replace(SRC_DIR, "src"),
        line: i + 1,
        rule: "no-direct-smooth-scroll",
        message: `Direct smooth scrollIntoView bypasses reduced-motion preference: ${line.trim()}`,
      });
    }
  }
}

// ── Report ─────────────────────────────────────────────────────────
const errors = issues.filter((i) => i.severity === "error");
const warnings = issues.filter((i) => i.severity === "warning");

if (issues.length === 0) {
  console.log("✓ Motion rules check passed — no issues found.");
  process.exit(0);
} else {
  console.log(`Motion rules check: ${errors.length} error(s), ${warnings.length} warning(s)\n`);
  for (const issue of issues) {
    const icon = issue.severity === "error" ? "✗" : "⚠";
    console.log(`${icon} [${issue.rule}] ${issue.file}:${issue.line}`);
    console.log(`  ${issue.message}\n`);
  }
  if (errors.length > 0) {
    process.exit(1);
  }
}
