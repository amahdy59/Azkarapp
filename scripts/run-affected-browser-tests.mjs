import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { FEATURE_SPECS, featureBrowserArguments } from "./run-feature-browser-tests.mjs";

const SOURCE_OWNERS = [
  [/^src\/app\/(?:learning\/|screens\/(?:Learn|Worship|Wird))/, ["learning"]],
  [/^src\/app\/(?:audio\/|components\/(?:Audio|FloatingAudio))/, ["audio"]],
  [/^src\/app\/(?:components\/|screens\/)(?:Mushaf|Quran|Khatmah)/, ["quran"]],
  [/^src\/app\/screens\/(?:Reader|Category|CustomCounter|AzkarLibrary)/, ["reader"]],
  [/^src\/app\/(?:components\/|screens\/)(?:Home|Prayer|Qibla)/, ["home"]],
  [/^src\/app\/screens\/settings\//, ["settings"]],
  [/^src\/app\/screens\/Progress/, ["progress"]],
  [/^src\/app\/share\//, ["sharing"]],
  [/^src\/app\/downloads\//, ["offline"]],
  [/^e2e\/fixtures\/reminderCatalogue\.ts$/, ["home"]],
];

const SHARED_SPECS = [
  "e2e/accessibility.spec.ts",
  "e2e/navigation.spec.ts",
  "e2e/offline-core.spec.ts",
  "e2e/runtime-reliability.spec.ts",
];

const exactSpec = (file) => `${RegExp.escape(file)}$`;
const normalSpec = /^e2e\/(?!\.)(?:[^/]+\/)*[^/]+\.spec\.ts$/;
const ignoredSpec =
  /(?:^|\/)(?:\.[^/]+|[^/]*-temp\.spec\.ts|evidence-capture\.spec\.ts|baseline-capture\.spec\.ts)(?:\/|$)/;
const sharedInput =
  /^(?:src\/|public\/|e2e\/(?:helpers|fixtures)\/|playwright\.config\.ts$|vite\.config\.ts$|package\.json$|pnpm-lock\.yaml$)/;

export function affectedBrowserSelection(files, specExists = existsSync) {
  const features = new Set();
  const specs = new Set();
  const shared = new Set();
  for (const file of files) {
    if (normalSpec.test(file) && !ignoredSpec.test(file)) {
      if (specExists(file)) specs.add(file);
      else {
        // A removed or renamed spec has no runnable path. Replay its feature's surviving specs.
        for (const feature of Object.keys(FEATURE_SPECS)) {
          const patterns = featureBrowserArguments(feature).slice(1);
          if (patterns.some((pattern) => new RegExp(`${pattern}$`).test(file))) features.add(feature);
        }
      }
      continue;
    }
    if (file.startsWith("src/") && /(?:\.test\.[^/]+$|(?:^|\/)test\/)/.test(file)) continue;
    const owners = SOURCE_OWNERS.find(([pattern]) => pattern.test(file))?.[1];
    if (owners) {
      for (const feature of owners) features.add(feature);
    } else if (sharedInput.test(file)) {
      shared.add(file);
    }
  }
  if (shared.size) {
    for (const file of SHARED_SPECS) {
      if (specExists(file)) specs.add(file);
    }
  }
  const filters = new Set([...specs].sort().map(exactSpec));
  for (const feature of [...features].sort()) {
    for (const pattern of featureBrowserArguments(feature).slice(1)) filters.add(pattern);
  }
  return { filters: [...filters], features: [...features].sort(), shared: [...shared].sort() };
}

export function mainPushRange(updates, head) {
  for (const line of updates.trim().split("\n")) {
    const [, localSha, remoteRef, remoteSha] = line.trim().split(/\s+/);
    if (remoteRef !== "refs/heads/main" || /^0+$/.test(localSha)) continue;
    if (localSha === head && /^[a-f0-9]{40}$/.test(remoteSha) && !/^0+$/.test(remoteSha))
      return { base: remoteSha, tip: localSha };
    return null;
  }
  return null;
}

function git(args) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
}

function run(args) {
  const push = args[0] === "--pre-push";
  const explicitBase = args[0] === "--base";
  if (explicitBase && (!args[1] || args[1].startsWith("-"))) throw new Error("--base requires a Git revision.");
  const extraArgs = args.slice(push ? 1 : explicitBase ? 2 : 0);
  const range = push
    ? mainPushRange(readFileSync(0, "utf8"), git(["rev-parse", "HEAD"]).trim())
    : { base: git(["rev-parse", "--verify", `${explicitBase ? args[1] : "origin/main"}^{commit}`]).trim() };
  if (!range) {
    console.log("No comparable checked-out main update. Core smoke and CI use their existing gates.");
    return 0;
  }
  const changed = git([
    "diff",
    "--name-only",
    "--no-renames",
    "-z",
    range.base,
    ...(range.tip ? [range.tip] : []),
    "--",
  ]);
  const untracked = push ? "" : git(["ls-files", "--others", "--exclude-standard", "-z"]);
  const selection = affectedBrowserSelection(new Set((changed + untracked).split("\0").filter(Boolean)));
  if (!selection.filters.length) {
    console.log("No affected local browser suites selected.");
    return 0;
  }
  if (selection.features.length) console.log(`Affected browser features: ${selection.features.join(", ")}.`);
  if (selection.shared.length)
    console.log(`Shared-input smoke selected for: ${selection.shared.join(", ")}. Check affected engines explicitly.`);
  const cli = fileURLToPath(new URL("./run-browser-tests.mjs", import.meta.url));
  const project = extraArgs.some((arg) => arg === "--project" || arg.startsWith("--project="))
    ? []
    : ["--project=desktop-chromium"];
  const result = spawnSync(process.execPath, [cli, "test", ...selection.filters, ...project, ...extraArgs], {
    stdio: ["ignore", "inherit", "inherit"],
  });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = run(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
