import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { FEATURE_SPECS, featureBrowserArguments } from "./run-feature-browser-tests.mjs";

const SOURCE_OWNERS = [
  [/^src\/app\/components\/(?:SourcePill|ScrollEdgeViewport)\.tsx$/, ["reader", "learning", "sharing"]],
  [/^src\/app\/components\/scroll-edge\.css$/, ["reader", "learning", "sharing"]],
  [/^src\/app\/(?:achievements\/|screens\/quranProgressStats\.ts$)/, ["progress", "quran"]],
  [
    /^src\/app\/(?:notification(?:Copy|EvidenceRoute)\.ts|content\/notificationShortBenefits\.ts|i18n\/prayerNotifications\.ts)$/,
    ["reminders", "settings"],
  ],
  [
    /^src\/app\/(?:components\/Daily(?:HadithReading|LearningSection)\.tsx|components\/daily-learning-c\.css|content\/dailyLearning\/|i18n\/dailyLearningC\.ts)/,
    ["learning"],
  ],
  [/^src\/app\/components\/reader-quiet-mobile-controls\.css$/, ["quran", "reader"]],
  [/^src\/app\/learning\/quranWord(?:QuizStore|ReviewStore|ReviewSchedule)\.ts$/, ["home", "learning", "progress"]],
  [/^src\/assets\/vocabulary-pen\.webp$/, ["progress"]],
  [/^src\/app\/components\/QuranWordMilestones\.tsx$/, ["progress"]],
  [/^src\/app\/learning\/quranWordMilestones\.ts$/, ["progress", "learning"]],
  [
    /^src\/app\/(?:content\/quranWordQuiz(?:Day)?\.(?:ts|data\.json)|components\/QuranWordQuiz(?:Context|Choices)\.tsx)$/,
    ["home", "learning"],
  ],
  [/^src\/app\/components\/(?:ShareFormatSelect|CollectionShareModal)\.tsx$/, ["sharing"]],
  [/^src\/app\/components\/(?:Notification|Reminder)[^/]*\.tsx$/, ["reminders", "settings"]],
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
  [/^docs\/external-sources\//, ["learning"]],
  [/^docs\/audio\//, ["audio"]],
  [/^docs\/NOTIFICATION_/, ["reminders"]],
];

const SHARED_SPECS = [
  "e2e/accessibility.spec.ts",
  "e2e/navigation.spec.ts",
  "e2e/offline-core.spec.ts",
  "e2e/runtime-reliability.spec.ts",
];

export const CORE_SMOKE_SPECS = [
  "e2e/settings-experience.spec.ts",
  "e2e/navigation.spec.ts",
  "e2e/legal-pages.spec.ts",
  "e2e/offline-core.spec.ts",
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

/** Remove cases already executed by the local core smoke command. */
export function withoutCoreSmoke(selection) {
  const core = new Set(CORE_SMOKE_SPECS);
  return {
    ...selection,
    filters: selection.filters.filter((filter) => ![...core].some((file) => new RegExp(filter).test(file))),
  };
}

// Unknown and shared inputs keep the complete default schedule.
export function pullRequestFilters(files, specExists = existsSync) {
  if (!files.length) return [];
  for (const file of files) {
    const exact = normalSpec.test(file) && !ignoredSpec.test(file) && specExists(file);
    if (/^src\/.*\.test\.tsx?$/.test(file) && specExists(file)) continue;
    if (!exact && !SOURCE_OWNERS.some(([pattern]) => pattern.test(file))) return [];
  }
  const { filters } = affectedBrowserSelection(files, specExists);
  const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const core = manifest.scripts["test:e2e:fast"].split(" ").filter((arg) => normalSpec.test(arg));
  if (!core.length) throw new Error("Missing core smoke specs.");
  return [...new Set([...core.map(exactSpec), ...filters])].map((filter) => new RegExp(filter));
}

export function pullRequestDiff(base) {
  if (!base) return [];
  try {
    if (!/^[a-f0-9]{40}$/.test(base)) throw new Error("Invalid PR base.");
    return git(["diff", "--name-only", "--no-renames", "-z", base, "HEAD", "--"]).split("\0").filter(Boolean);
  } catch {
    console.warn("PR comparison unavailable. Using the full default schedule.");
    return [];
  }
}

export function mainPushRange(updates) {
  for (const line of updates.trim().split("\n")) {
    const [, localSha, remoteRef, remoteSha] = line.trim().split(/\s+/);
    if (remoteRef !== "refs/heads/main" || /^0+$/.test(localSha)) continue;
    return { base: /^0+$/.test(remoteSha) ? null : remoteSha, tip: localSha };
  }
  return null;
}

export function verifyMainPushCheckout(tip, head, status) {
  if (tip !== head)
    throw new Error(`Check out commit ${tip} before pushing it to main. Use an isolated worktree if needed.`);
  if (status)
    throw new Error(
      "A push to main requires a clean checkout. Commit the reviewed changes or use a clean release worktree.",
    );
}

function git(args) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 });
}

function run(args) {
  const verifyOnly = args[0] === "--verify-main-push";
  const push = args[0] === "--pre-push" || verifyOnly;
  const explicitBase = args[0] === "--base";
  if (explicitBase && (!args[1] || args[1].startsWith("-"))) throw new Error("--base requires a Git revision.");
  const extraArgs = args.slice(push ? 1 : explicitBase ? 2 : 0);
  const range = push
    ? mainPushRange(readFileSync(0, "utf8"))
    : { base: git(["rev-parse", "--verify", `${explicitBase ? args[1] : "origin/main"}^{commit}`]).trim() };
  if (!range) return 0;
  if (push) {
    const head = git(["rev-parse", "HEAD"]).trim();
    const status = git(["--no-optional-locks", "status", "--porcelain=v1", "-z", "--untracked-files=normal"]);
    verifyMainPushCheckout(range.tip, head, status);
  }
  if (verifyOnly) return 0;
  if (!range.base) {
    console.log("Initial push to main has no previous commit for affected selection. Core smoke and CI still run.");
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
  const selected = affectedBrowserSelection(new Set((changed + untracked).split("\0").filter(Boolean)));
  const selection = process.env.E2E_SKIP_CORE === "1" ? withoutCoreSmoke(selected) : selected;
  if (!selection.filters.length) {
    console.log("No affected local browser suites selected.");
    return 0;
  }
  if (selection.features.length) console.log(`Affected browser features: ${selection.features.join(", ")}.`);
  if (selection.shared.length) {
    const visible = selection.shared.slice(0, 5).join(", ");
    const rest = selection.shared.length > 5 ? ` and ${selection.shared.length - 5} more` : "";
    console.log(`Shared-input smoke selected for: ${visible}${rest}. Check affected engines explicitly.`);
  }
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
