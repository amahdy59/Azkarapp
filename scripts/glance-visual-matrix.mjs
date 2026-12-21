import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const [directory, baseline] = process.argv.slice(2);
if (!directory)
  throw new Error("Usage: node scripts/glance-visual-matrix.mjs <capture-directory> [baseline-directory]");
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );

// Check key values against the frozen normal fixture in both languages.
function essentialFindings(item) {
  if (item.scene !== "normal") return [];
  const visible = item.text
    .map((line) => line.value)
    .join(" ")
    .toLowerCase()
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660));
  const arabic = item.language === "ar";
  let expected;
  switch (item.family) {
    case "prayer":
    case "strip":
    case "countdown":
      expected = [arabic ? "العصر" : "asr", "47"];
      break;
    case "morning":
      expected = [arabic ? "الشروق" : "shorouk", arabic ? "الضحى" : "duha", "6:42", "7:07"];
      break;
    case "adhkar":
      expected = ["1", "4"];
      break;
    case "quran":
      expected = [arabic ? "صفحة 3" : "page 3"];
      break;
    default:
      throw new Error("Unknown widget family: " + item.family);
  }
  return expected.filter((value) => !visible.includes(value)).map((value) => "Missing essential value: " + value);
}

function loadMatrix(dir) {
  const report = JSON.parse(fs.readFileSync(path.join(dir, "matrix.json"), "utf8"));
  const cases = new Map();
  for (const item of report.cases) {
    if (!/^[a-zA-Z0-9_-]+$/.test(item.id) || cases.has(item.id))
      throw new Error("Invalid or duplicate case: " + item.id);
    const image = fs.readFileSync(path.join(dir, item.id + ".png"));
    if (
      image.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a" ||
      image.readUInt32BE(16) !== item.pixelWidth ||
      image.readUInt32BE(20) !== item.pixelHeight
    ) {
      throw new Error("Invalid PNG dimensions: " + item.id);
    }
    cases.set(item.id, {
      ...item,
      findings: [...item.findings, ...essentialFindings(item)],
      hash: createHash("sha256").update(image).digest("hex"),
    });
  }
  if (cases.size !== 412) throw new Error("Expected 412 cases, found " + cases.size);
  return { report, cases };
}

const current = loadMatrix(directory);
const flagged = [...current.cases.values()].filter((item) => item.findings.length);
const differences = [];
if (baseline) {
  const reference = loadMatrix(baseline);
  for (const key of ["sdk", "fingerprint", "densityDpi", "hostLocale", "hostDirection"]) {
    if (current.report[key] !== reference.report[key]) throw new Error("Reference environment mismatch: " + key);
  }
  for (const [id, item] of current.cases) {
    const original = reference.cases.get(id);
    if (!original) differences.push({ id, reason: "new case" });
    else {
      if (item.hash !== original.hash) differences.push({ id, reason: "pixel hash changed" });
      if (
        JSON.stringify(item.text) !== JSON.stringify(original.text) ||
        JSON.stringify(item.findings) !== JSON.stringify(original.findings) ||
        JSON.stringify(item.summaries) !== JSON.stringify(original.summaries)
      ) {
        differences.push({ id, reason: "geometry or semantic content changed" });
      }
    }
  }
  for (const id of reference.cases.keys()) if (!current.cases.has(id)) differences.push({ id, reason: "missing case" });
}

const summary = {
  cases: current.cases.size,
  flaggedCases: flagged.length,
  findingCounts: Object.fromEntries(
    [...new Set(flagged.flatMap((item) => item.findings.map((finding) => finding.split(":")[0])))].map((type) => [
      type,
      flagged.reduce(
        (count, item) => count + item.findings.filter((finding) => finding.split(":")[0] === type).length,
        0,
      ),
    ]),
  ),
  families: Object.fromEntries(
    [...new Set([...current.cases.values()].map((item) => item.family))].map((family) => [
      family,
      {
        cases: [...current.cases.values()].filter((item) => item.family === family).length,
        flagged: flagged.filter((item) => item.family === family).length,
      },
    ]),
  ),
  differences,
};
fs.writeFileSync(path.join(directory, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
const options = (values) => [...new Set(values)].map((value) => "<option>" + escape(value) + "</option>").join("");
const entries = [...current.cases.values()];
const cards = entries
  .map(
    (
      item,
    ) => `<article data-family="${escape(item.family)}" data-language="${escape(item.language)}" data-scale="${item.fontScale}" data-theme="${escape(item.theme)}" data-scene="${escape(item.scene)}" data-flagged="${item.findings.length > 0}">
<a href="${escape(item.id)}.png"><img loading="lazy" src="${escape(item.id)}.png" alt="${escape(item.id)}" width="${item.pixelWidth}" height="${item.pixelHeight}"></a>
<h2>${escape(item.family)} · ${escape(item.language.toUpperCase())}</h2><p>${item.widthDp} × ${item.heightDp} dp · ${item.fontScale}% · ${escape(item.theme)} · ${escape(item.scene)}${item.minimal ? " · minimal" : ""}${item.night ? " · night" : ""}</p>
${item.findings.length ? "<details><summary>" + item.findings.length + " geometry findings</summary><ul>" + item.findings.map((finding) => "<li>" + escape(finding) + "</li>").join("") + "</ul></details>" : '<p class="pass">No geometry findings</p>'}</article>`,
  )
  .join("\n");
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wa-Zaker Glance visual regression</title>
<style>body{margin:auto;max-width:1400px;padding:24px;background:#f5f3ee;color:#17243a;font:16px system-ui,sans-serif}h1{margin:0 0 12px}header{margin-bottom:24px}fieldset{display:flex;flex-wrap:wrap;gap:12px;border:1px solid #c7c4bd;border-radius:12px;padding:16px}label{display:grid;gap:4px}select,input{font:inherit;padding:8px;border:1px solid #8d969e;border-radius:6px}#gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,285px),1fr));gap:16px;margin-top:20px}article{background:white;border:1px solid #ddd8ce;border-radius:16px;padding:16px;overflow:hidden}article[hidden]{display:none}img{max-width:100%;height:auto;object-fit:contain;display:block;margin:auto;border-radius:10px}h2{font-size:18px}p{line-height:1.4}.pass{color:#145f49}details{color:#8b4225}summary{cursor:pointer}:focus-visible{outline:3px solid #1866a1;outline-offset:3px}</style>
<header><h1>Wa-Zaker — Glance visual regression</h1><p>${summary.cases} Android-rendered cases · ${summary.flaggedCases} with geometry findings · SDK ${current.report.sdk} · ${current.report.densityDpi} dpi</p><p>Choose filters to inspect actual widget content. Findings are automated geometry signals and require visual review.</p><a href="summary.json">Summary</a> · <a href="matrix.json">Detailed geometry</a></header>
<fieldset><legend>Filter screenshots</legend>${[
  ["family", "Widget"],
  ["language", "Language"],
  ["scale", "Font scale"],
  ["theme", "Theme"],
  ["scene", "State"],
]
  .map(
    ([key, label]) =>
      `<label>${label}<select id="${key}"><option value="">All</option>${options(entries.map((item) => (key === "scale" ? item.fontScale : item[key])))}</select></label>`,
  )
  .join(
    "",
  )}<label><span>Only cases with findings</span><input type="checkbox" id="flagged"></label></fieldset><p id="count" aria-live="polite"></p><main id="gallery">${cards}</main>
<script>const filters=['family','language','scale','theme','scene'];function update(){let count=0;for(const card of document.querySelectorAll('article')){card.hidden=filters.some(key=>document.getElementById(key).value&&document.getElementById(key).value!==card.dataset[key])||(document.getElementById('flagged').checked&&card.dataset.flagged!=='true');if(!card.hidden)count++}document.getElementById('count').textContent=count+' matching specimens'}document.querySelector('fieldset').addEventListener('change',update);update();</script></html>`;
fs.writeFileSync(path.join(directory, "index.html"), html);
console.log(JSON.stringify(summary, null, 2));
if (differences.length) process.exitCode = 1;
