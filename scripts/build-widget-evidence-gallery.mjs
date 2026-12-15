import { readdirSync, writeFileSync } from "node:fs";

const base = "docs/agent/evidence/widget-program-2026-12-14";
const names = { 2: "Quran continuation", 7: "Dhikr", 8: "Ayah", 9: "Daily companion", 10: "After-prayer" };
const escape = (value) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const files = readdirSync(`${base}/ecosystem`).filter((file) => file.endsWith(".png"));
const cards = files.filter((file) => file.endsWith("-surface.png")).sort();
const label = (file) => {
  const match = file.match(/^ecosystem-(artwork-|minimal-)?(ar|en)-(midnight|light|dark)-(\d+)-surface/);
  if (!match) return file.replace("-surface.png", "").replaceAll("-", " ");
  return `${names[match[4]]} · ${match[2] === "ar" ? "Arabic" : "English"} · ${match[3] === "midnight" ? "Night" : match[3]} · ${match[1] === "artwork-" ? "With SVG artwork" : match[1] === "minimal-" ? "Minimal" : "Default"}`;
};
const figure = (file) =>
  `<figure data-name="${escape(file)}"><a href="ecosystem/${file}"><img loading="lazy" src="ecosystem/${file}" alt="${escape(label(file))}"></a><figcaption>${escape(label(file))}</figcaption></figure>`;
const pairs = cards.filter((file) => /ecosystem-(artwork|minimal)-/.test(file));
const other = cards.filter(
  (file) =>
    /^ecosystem-(ar|en)-(midnight|light|dark)-(7|8)-surface/.test(file) ||
    /^(ar|en)-(four-wirds|quran|tasbih|hadith)-(midnight|light|dark)-solid-surface/.test(file),
);
const settings = files
  .filter((file) => /ecosystem-settings-|ecosystem-gallery-|ecosystem-native-gallery/.test(file))
  .sort();
const recovery = files
  .filter((file) => /ecosystem-(tasbih-|quran-compact-|.*-200-)/.test(file) && !file.includes("surface"))
  .sort();
writeFileSync(
  `${base}/ecosystem-gallery.html`,
  `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Wa-Zaker — native widget comparison</title>
<style>body{margin:0;background:#f8f5f0;color:#171717;font:16px system-ui}main{max-width:1280px;margin:auto;padding:24px}p{max-width:85ch;line-height:1.6}a{color:#674300}h2{margin-top:40px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}figure{margin:0;padding:16px;border:1px solid #c4bcb0;border-radius:16px;background:white}img{width:100%;height:280px;object-fit:contain}figcaption{margin-top:12px;font-size:14px;line-height:1.5}label{display:block;margin:12px 0}select{min-height:44px;font:inherit;padding:8px;max-width:100%}a:focus-visible,select:focus-visible{outline:3px solid #8a5e24;outline-offset:4px}[hidden]{display:none!important}.screens img{height:420px}.references img{height:180px}</style>
<main><h1>Wa-Zaker — actual Android widget comparison</h1>
<p>These are captures of real AppWidgetHostView / RemoteViews on the isolated Android emulator, using a labelled Cairo fixture from 30 November 2026. They are implementation evidence, not mockup drawings or production prayer times. Click an image for its original resolution.</p>
<p>The compact 36dp controls, tighter spacing and semantic gradient surfaces share one native style across families. Prayer headlines are start-aligned (right in Arabic, left in English) and geometric texture behind artwork is removed so illustrations never overlap graphics or text. The revised reading cards pair native content with original owner SVGs imported as gradient VectorDrawables. Minimal and With artwork are available in the native gallery and per-widget settings. Decoration hides at constrained sizes or enlarged text. Dynamic text, progress and actions remain native.</p>
<p><a href="gallery.html">Prayer sizes and reference boards</a> · <a href="../../reports/ANDROID_WIDGET_ECOSYSTEM_2026_12_14_REPORT.md">Verification and limitations</a></p>
<label>Filter captures <select id="filter"><option value="">All</option><option value="-ar-">Arabic</option><option value="-en-">English</option><option value="-midnight-">Night</option><option value="-light-">Light</option><option value="-dark-">Dark</option><option value="ecosystem-artwork-">With artwork</option><option value="ecosystem-minimal-">Minimal</option></select></label>
<p><a href="prayer-gallery.html">Latest prayer-card SVG/minimal variations and all five responsive layouts</a></p>
<h2>Companion before and after</h2><div class="grid"><figure><a href="references/owner-rejected-companion.png"><img src="references/owner-rejected-companion.png" alt="Earlier implementation rejected by the owner"></a><figcaption>Earlier implementation — rejected by the owner</figcaption></figure>${figure("ecosystem-minimal-ar-midnight-9-surface.png")}${figure("ecosystem-artwork-ar-midnight-9-surface.png")}</div>
<h2>Minimal and SVG artwork variants</h2><div class="grid">${pairs.map(figure).join("\n")}</div>
<details><summary>Other native widget families</summary><div class="grid">${other.map(figure).join("\n")}</div></details>
<h2>Native options and gallery</h2><div class="grid screens">${settings.map(figure).join("\n")}</div>
<h2>Compact and enlarged text recovery</h2><div class="grid screens">${recovery.map(figure).join("\n")}</div>
<details><summary>Supplied reference boards</summary><div class="grid references">${[1, 2, 3, 4, 5, 6].map((i) => `<figure><a href="references/board-${i}.png"><img loading="lazy" src="references/board-${i}.png" alt="Owner reference board ${i}"></a><figcaption>Owner reference ${i}</figcaption></figure>`).join("\n")}</div></details>
<p>Physical launcher/OEM placement, TalkBack and total-process battery/memory acceptance remain separate from emulator geometry. The full report records remaining workflow differences.</p></main>
<script>document.querySelector('#filter').addEventListener('change',event=>{document.querySelectorAll('[data-name]').forEach(card=>{card.hidden=!card.dataset.name.includes(event.target.value)})})</script></html>\n`,
);
console.log(
  `Built native evidence gallery: ${pairs.length} paired variants, ${other.length} other cards, ${settings.length} options, ${recovery.length} recovery captures.`,
);
