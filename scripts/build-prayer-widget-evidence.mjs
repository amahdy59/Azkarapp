import { readdirSync, writeFileSync } from "node:fs";

const base = "docs/agent/evidence/widget-program-2026-12-14";
const files = readdirSync(`${base}/after`);
const variants = files
  .filter((file) => /^prayer-(minimal|artwork)-(ar|en)-(midnight|light|dark)-(focus|overview)-surface\.png$/.test(file))
  .sort();
const dimensions = { compact: "180x100", focus: "160x180", strip: "340x100", overview: "340x240", expanded: "340x340" };
const names = {
  compact: "Compact + live countdown",
  focus: "Focused next prayer",
  strip: "Five-prayer strip",
  overview: "Daily overview",
  expanded: "Expanded timetable",
};
const figure = (file, title) =>
  `<figure data-file="${file}"><a href="after/${file}"><img loading="lazy" src="after/${file}" alt="Actual native ${title}"></a><figcaption>${title}</figcaption></figure>`;
const featured = Object.entries(dimensions).map(([kind, size]) => {
  const file = `responsive-ar-midnight-${size}-surface.png`;
  if (!files.includes(file)) throw new Error(`Missing native capture ${file}`);
  return figure(file, `${names[kind]} · ${size.replace("x", " × ")}dp`);
});
if (variants.length !== 24) throw new Error(`Expected 24 native prayer variant captures; found ${variants.length}`);
const examples = variants.map((file) => {
  const [, style, language, theme, kind] = file.match(
    /^prayer-(minimal|artwork)-(ar|en)-(midnight|light|dark)-(focus|overview)/,
  );
  return figure(
    file,
    `${kind === "focus" ? "Focus · 260 × 220dp" : "Overview · 340 × 240dp"} · ${language === "ar" ? "Arabic" : "English"} · ${theme === "midnight" ? "Night" : theme} · ${style === "minimal" ? "Minimal" : "With SVG artwork"}`,
  );
});
const compact = files.filter((file) => /^prayer-compact-live-.*-surface\.png$/.test(file)).sort();
writeFileSync(
  `${base}/prayer-gallery.html`,
  `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wa-Zaker — prayer-card evidence</title>
<style>body{margin:0;background:#f8f5f0;color:#171717;font:16px system-ui}main{max-width:1250px;margin:auto;padding:24px}p{max-width:85ch;line-height:1.6}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}figure{margin:0;padding:16px;background:white;border:1px solid #c4bcb0;border-radius:16px}img{width:100%;height:300px;object-fit:contain}figcaption{margin-top:12px;font-size:14px;line-height:1.5}h2{margin-top:36px}a{color:#674300}select{font:inherit;min-height:44px;padding:8px;margin:8px}a:focus-visible,select:focus-visible{outline:3px solid #8a5e24;outline-offset:4px}[hidden]{display:none!important}</style>
<main><h1>Prayer cards — actual native implementation</h1>
<p>Five compact responsive layouts use real AppWidgetHostView / RemoteViews, native text and localized minute countdowns. These captures use the labelled 30 November 2026 Cairo calculation fixture, not current personal prayer times. Click an image for its original resolution.</p>
<p>Spacious Focus and Overview cards offer Minimal and With artwork. The supplied mosque-arch SVGs remain vectors in a separate trailing illustration column without background texture, so illustrations never overlap text or other graphics. Gentle native gradients, no line separators, one-row metadata, start-aligned prayer headlines (right in Arabic, left in English), a relevant prayer icon and a native approach bar refine the card. Artwork hides with insufficient space or enlarged text. The five-prayer strip and expanded chronological timetable stay minimal.</p>
<p><a href="ecosystem-gallery.html">All widget families</a> · <a href="gallery.html">Complete prayer size/theme sweep</a> · <a href="../../reports/ANDROID_PRAYER_WIDGET_VISUAL_FOLLOWUP_2026_12_14.md">Verification report</a> · <a href="references/board-3.png">Supplied prayer reference board</a></p>
<p>Action and option controls use the owner-approved 36dp compact height, below the 40px cap. Illustrations remain separate from functional text. Date and location share one row, with location at physical left. Progress fills across the scheduled previous-to-next-prayer interval; it never records attendance.</p>
<h2>All five layouts — Arabic / Night</h2><div class="grid">${featured.join("\n")}</div>
<h2>Minimal and supplied SVG artwork</h2><label>Filter variants <select id="filter"><option value="">All variants</option><option value="-ar-">Arabic</option><option value="-en-">English</option><option value="-midnight-">Night</option><option value="-light-">Light</option><option value="-dark-">Dark</option><option value="-minimal-">Minimal</option><option value="-artwork-">With SVG artwork</option></select></label><div class="grid variants">${examples.join("\n")}</div>
<h2>Compact live countdown and tomorrow</h2><p>At 180 × 100dp with normal text, the horizontal headline retains a live countdown. Smaller or enlarged cards prioritize the prayer name and time. The countdown is native localized text: Arabic-Indic digits in Arabic and Latin digits in English. A shared non-wakeup inexact minute refresh can be deferred by Android/OEM idle policies; this view does not promise second precision.</p><div class="grid">${compact.map((f) => figure(f, f.includes("-en") ? "English compact countdown / next-day recovery" : "Arabic compact countdown / next-day recovery")).join("\n")}</div>
<p>Emulator bounds, RTL/LTR and source fidelity are verified separately from physical launcher, TalkBack, battery and steady-state memory acceptance.</p></main>
<script>document.querySelector('#filter').addEventListener('change',event=>{document.querySelectorAll('.variants [data-file]').forEach(card=>{card.hidden=!card.dataset.file.includes(event.target.value)})})</script></html>\n`,
);
console.log(
  `Prayer evidence gallery: ${featured.length} primary layouts, ${variants.length} minimal/artwork captures, ${compact.length} compact boundary captures.`,
);
