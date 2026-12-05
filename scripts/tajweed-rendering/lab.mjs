import { readSaved, writeSaved, removeSaved } from "/storage.mjs";
/* global document, window, fetch, crypto, FontFace, ResizeObserver, AbortController, AbortSignal, navigator, matchMedia, performance, TextDecoder, TextEncoder, Option */
import { validatePage, semanticGroups, selectedText, resourceNames } from "/model.mjs";
const $ = (id) => document.getElementById(id);
const en = {
  title: "Tajweed rendering comparison",
  notice: "Local research only. Font and layout rights are unresolved; this does not enable a reading edition.",
  language: "Language",
  page: "Page",
  mode: "Candidate",
  theme: "Theme",
  word: "Inspect a word",
  save: "Save this comparison offline",
  remove: "Remove lab downloads",
  retry: "Retry",
  copy: "Copy selected word",
  controlTitle: "Current V2 · control",
  candidateTitle: "Candidate · matching V4 layout",
  transcriptTitle: "Selectable canonical text",
  sourcesTitle: "Sources and limits",
  limit:
    "Source colours are not rule explanations. Word selection and the canonical transcript provide an independent text path. Coloured palettes require separate contrast and source review.",
  loading: "Preparing comparison…",
  ready: "Ready for this visit",
  saved: "Saved resources verified",
  fail: "Comparison unavailable. Canonical text remains available when its data can be verified.",
  storage: "Could not save. Visit reading remains available.",
  removed: "Lab downloads removed",
  copied: "Canonical word copied",
  forced: "System contrast: canonical Unicode recovery",
  words: "words",
  saving: "Saving verified resources…",
  colourRecovery: "Colour font unavailable in this browser · canonical Unicode shown",
};
const ar = {
  title: "مقارنة عرض مصحف التجويد",
  notice: "تجربة محلية فقط. حقوق الخط والتخطيط لم تُحسم؛ هذه التجربة لا تفعّل نسخة للقراءة.",
  language: "اللغة",
  page: "الصفحة",
  mode: "الخيار المقارن",
  theme: "المظهر",
  word: "اختر كلمة للفحص",
  save: "حفظ المقارنة دون اتصال",
  remove: "حذف تنزيلات التجربة",
  retry: "إعادة المحاولة",
  copy: "نسخ الكلمة المحددة",
  controlTitle: "النسخة الحالية V2 · مرجع المقارنة",
  candidateTitle: "الخيار المقارن · تخطيط V4 المطابق",
  transcriptTitle: "النص القرآني القابل للتحديد",
  sourcesTitle: "المصادر وحدود التجربة",
  limit:
    "الألوان لا تُغني عن شرح الأحكام. اختيار الكلمات والنص القرآني يوفّران مسارًا نصيًا مستقلًا. لوحات الألوان تحتاج مراجعة التباين والمصدر.",
  loading: "جارٍ إعداد المقارنة…",
  ready: "جاهز لهذه الزيارة",
  saved: "تم التحقق من الموارد المحفوظة",
  fail: "المقارنة غير متاحة. يبقى النص القرآني متاحًا إذا أمكن التحقق من بياناته.",
  storage: "تعذر الحفظ. يمكنك متابعة القراءة لهذه الزيارة.",
  removed: "تم حذف تنزيلات التجربة",
  copied: "تم نسخ الكلمة القرآنية",
  forced: "تباين النظام: عرض النص القرآني",
  words: "كلمة",
  saving: "جارٍ حفظ الموارد المتحقق منها…",
  colourRecovery: "الخط الملون غير متاح في هذا المتصفح · يُعرض النص القرآني",
};
let copy = en,
  manifest,
  data,
  job = 0,
  abort = new AbortController(),
  loadedFaces = [],
  fitters = [],
  busy = false;
const media = matchMedia("(forced-colors: active)");
const digest = async (bytes) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
const url = (name) => `/assets/${name}`;
async function checked(response, expected, signal) {
  if (!response?.ok) throw Error("Missing resource");
  const bytes = await response.arrayBuffer();
  signal.throwIfAborted();
  if (bytes.byteLength > 500000 || bytes.byteLength !== expected.bytes || (await digest(bytes)) !== expected.sha256)
    throw Error("Resource identity mismatch");
  return bytes;
}
async function bytes(name, signal, cacheOnly = false) {
  const expected = manifest.assets[name];
  if (!expected) throw Error("Unknown resource");
  try {
    const cached = await readSaved(url(name));
    if (cached) return await checked(cached, expected, signal);
  } catch (e) {
    if (signal.aborted) throw e;
  }
  if (cacheOnly) throw Error("Not saved");
  return checked(
    await fetch(url(name), { signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]) }),
    expected,
    signal,
  );
}
async function getManifest(signal) {
  const expected = document.querySelector('meta[name="lab-manifest-sha"]').content;
  let response;
  try {
    response = await readSaved(url("manifest.json"));
  } catch {
    /* Visit remains available without storage. */
  }
  if (response) {
    const b = await response.arrayBuffer();
    if ((await digest(b)) === expected) return JSON.parse(new TextDecoder().decode(b));
  }
  response = await fetch(url("manifest.json"), { signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]) });
  if (!response.ok) throw Error("No manifest");
  const b = await response.arrayBuffer();
  if (b.byteLength > 64000 || (await digest(b)) !== expected) throw Error("Manifest identity mismatch");
  return JSON.parse(new TextDecoder().decode(b));
}
function localize() {
  copy = $("language").value === "ar" ? ar : en;
  document.documentElement.lang = $("language").value;
  document.documentElement.dir = $("language").value === "ar" ? "rtl" : "ltr";
  for (const [id, key] of Object.entries({
    title: "title",
    notice: "notice",
    save: "save",
    remove: "remove",
    retry: "retry",
    copy: "copy",
    "control-title": "controlTitle",
    "candidate-title": "candidateTitle",
    "transcript-title": "transcriptTitle",
    "sources-title": "sourcesTitle",
    limit: "limit",
  }))
    $(id).textContent = copy[key];
  for (const node of document.querySelectorAll("[data-copy]")) node.textContent = copy[node.dataset.copy];
}
function semantic(target, words) {
  target.replaceChildren();
  for (const group of semanticGroups(words)) {
    const p = document.createElement("p");
    p.textContent = group.words.join(" ");
    target.append(p);
  }
  target.lang = "ar";
  target.dir = "rtl";
}
function inspect() {
  if (!data) return;
  const key = $("word").value;
  $("selection").textContent = selectedText(data.v4, key);
  for (const node of document.querySelectorAll("[data-word-key]"))
    node.toggleAttribute("data-selected", node.dataset.wordKey === key);
}
async function face(variant, page, signal) {
  const file = `p${page}-${variant}.woff2`;
  const family = `lab-${page}-${variant}`;
  const b = await bytes(file, signal);
  const f = new FontFace(family, b);
  await f.load();
  signal.throwIfAborted();
  document.fonts.add(f);
  loadedFaces.push(f);
  return family;
}
function reflow(pane, words) {
  pane.dataset.paint = "unicode";
  pane.className = "paper reflow";
  semantic(pane, words);
}
function render(pane, words, family, palette) {
  pane.dataset.paint = "glyph";
  pane.className = "paper";
  pane.replaceChildren();
  for (let line = 1; line <= 15; line++) {
    const slot = document.createElement("div");
    slot.className = "slot";
    slot.dataset.line = String(line);
    const ink = document.createElement("div");
    ink.className = "ink";
    ink.style.fontFamily = `"${family}"`;
    ink.style.fontPalette = palette;
    for (const word of words.filter((w) => w.line === line)) {
      const span = document.createElement("span");
      span.className = "glyph";
      span.dataset.wordKey = word.key;
      span.textContent = word.code;
      ink.append(span);
    }
    slot.append(ink);
    pane.append(slot);
  }
  const fit = () => {
    const lines = [...pane.querySelectorAll(".ink")];
    for (const line of lines) line.style.fontSize = "48px";
    const maxWidth = Math.max(1, ...lines.map((n) => n.getBoundingClientRect().width));
    const slot = pane.firstElementChild;
    const c = document.createElement("canvas").getContext("2d");
    c.font = `48px "${family}"`;
    const maxInk = Math.max(
      1,
      ...words.map((w) => {
        const m = c.measureText(w.code);
        return m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      }),
    );
    const scale = Math.min((slot.clientWidth * 0.97) / maxWidth, (slot.clientHeight * 0.88) / maxInk);
    for (const line of lines) line.style.fontSize = `${48 * scale}px`;
  };
  fit();
  const observer = new ResizeObserver(fit);
  observer.observe(pane);
  fitters.push(observer);
}
function hasColour(family, words) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 100;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.font = `48px "${family}"`;
  for (const w of words) {
    ctx.clearRect(0, 0, 512, 100);
    ctx.fillText(w.code, 10, 65);
    const pixels = ctx.getImageData(0, 0, 512, 100).data;
    for (let i = 0; i < pixels.length; i += 4)
      if (
        pixels[i + 3] > 200 &&
        Math.max(pixels[i], pixels[i + 1], pixels[i + 2]) - Math.min(pixels[i], pixels[i + 1], pixels[i + 2]) > 60
      )
        return true;
  }
  return false;
}
function palette(family) {
  const id = `--${family}`;
  const style = document.createElement("style");
  style.dataset.palette = "";
  style.textContent = `@font-palette-values ${id}{font-family:"${family}";base-palette:${$("theme").value === "light" ? 0 : 1}}`;
  document.head.append(style);
  return id;
}
function cleanup() {
  fitters.forEach((o) => o.disconnect());
  fitters = [];
  loadedFaces.forEach((f) => document.fonts.delete(f));
  loadedFaces = [];
  document.querySelectorAll("[data-palette]").forEach((n) => n.remove());
}
async function load() {
  const own = ++job;
  abort.abort();
  abort = new AbortController();
  const signal = abort.signal;
  cleanup();
  busy = false;
  $("save").disabled = true;
  $("copy").disabled = true;
  $("error").textContent = "";
  $("status").textContent = copy.loading;
  document.documentElement.dataset.theme = $("theme").value;
  document.documentElement.dataset.ready = "false";
  $("control").replaceChildren();
  $("candidate").replaceChildren();
  $("semantic").replaceChildren();
  $("word").replaceChildren();
  $("selection").textContent = "";
  data = undefined;
  try {
    manifest = await getManifest(signal);
    if (!manifest.pages.includes(Number($("page").value))) {
      $("page").replaceChildren(...manifest.pages.map((n) => new Option(String(n), String(n))));
    }
    const page = Number($("page").value);
    const parsed = validatePage(JSON.parse(new TextDecoder().decode(await bytes(`p${page}.json`, signal))), page);
    if (own !== job) return;
    data = parsed;
    semantic($("semantic"), data.v4);
    $("word").replaceChildren(...data.v4.map((w) => new Option(`${w.text} · ${w.key}`, w.key)));
    $("control-info").textContent = `${data.v2.length} ${copy.words} · 15`;
    $("candidate-info").textContent = `${data.v4.length} ${copy.words} · 15`;
    $("copy").disabled = false;
    if (media.matches) {
      reflow($("control"), data.v2);
      reflow($("candidate"), data.v4);
      $("status").textContent = copy.forced;
    } else {
      try {
        const control = await face("v2", page, signal);
        render($("control"), data.v2, control, "normal");
        const mode = $("mode").value;
        if (mode === "unicode") reflow($("candidate"), data.v4);
        else {
          const variant = mode === "svg" ? ($("theme").value === "light" ? "svgLight" : "svgDark") : mode;
          const candidate = await face(variant, page, signal);
          if (hasColour(candidate, data.v4)) {
            render($("candidate"), data.v4, candidate, palette(candidate));
            $("candidate").dataset.paint = "colour";
          } else {
            reflow($("candidate"), data.v4);
            $("candidate").dataset.paint = "unicode-recovery";
            $("candidate-info").textContent += ` · ${copy.colourRecovery}`;
          }
        }
        signal.throwIfAborted();
        $("status").textContent = copy.ready;
      } catch (e) {
        if (signal.aborted) throw e;
        cleanup();
        reflow($("control"), data.v2);
        reflow($("candidate"), data.v4);
        $("error").textContent = copy.fail;
        $("status").textContent = "";
      }
    }
    signal.throwIfAborted();
    inspect();
    $("save").disabled = media.matches;
    document.documentElement.dataset.ready = "true";
    const saved = await Promise.all(
      resourceNames(page, $("mode").value, $("theme").value).map((n) =>
        bytes(n, signal, true).then(
          () => true,
          () => false,
        ),
      ),
    );
    if (own === job && saved.every(Boolean)) $("status").textContent = copy.saved;
  } catch (e) {
    window.labLastFailure = e.message;
    if (own === job && !signal.aborted) {
      $("error").textContent = copy.fail;
      $("status").textContent = "";
      document.documentElement.dataset.ready = "error";
    }
  }
}
$("controls").addEventListener("submit", (e) => e.preventDefault());
for (const id of ["language", "page", "mode", "theme"])
  $(id).addEventListener("change", () => {
    localize();
    load();
  });
media.addEventListener("change", load);
$("word").addEventListener("change", inspect);
$("retry").addEventListener("click", load);
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(selectedText(data.v4, $("word").value));
    $("status").textContent = copy.copied;
  } catch {
    $("error").textContent = copy.fail;
  }
});
$("save").addEventListener("click", async () => {
  if (busy || !data) return;
  busy = true;
  const own = job,
    signal = abort.signal;
  $("save").disabled = true;
  $("error").textContent = "";
  $("status").textContent = copy.saving;
  try {
    const names = resourceNames(data.page, $("mode").value, $("theme").value);
    const buffers = await Promise.all(names.map((n) => bytes(n, signal)));
    signal.throwIfAborted();
    await writeSaved(
      [
        ...names.map((name, i) => [url(name), buffers[i]]),
        [url("manifest.json"), new TextEncoder().encode(JSON.stringify(manifest)).buffer],
      ],
      signal,
    );
    for (const name of names) await bytes(name, signal, true);
    if (own === job) $("status").textContent = copy.saved;
  } catch {
    if (own === job && !signal.aborted) {
      $("error").textContent = copy.storage;
      $("status").textContent = copy.ready;
    }
  } finally {
    if (own === job) {
      busy = false;
      $("save").disabled = false;
    }
  }
});
$("remove").addEventListener("click", async () => {
  ++job;
  abort.abort();
  busy = false;
  try {
    await removeSaved();
    await load();
    $("status").textContent = copy.removed;
  } catch {
    $("error").textContent = copy.storage;
  }
});
window.addEventListener("pagehide", () => {
  abort.abort();
  cleanup();
});
localize();
load();
window.labMetrics = () => ({
  page: Number($("page").value),
  mode: $("mode").value,
  theme: $("theme").value,
  ready: document.documentElement.dataset.ready,
  status: $("status").textContent,
  error: $("error").textContent,
  resources: performance
    .getEntriesByType("resource")
    .filter((r) => r.name.includes("/assets/"))
    .map((r) => ({ url: r.name.split("/").at(-1), duration: r.duration, transfer: r.transferSize })),
  panes: ["control", "candidate"].map((id) => ({
    id,
    paint: $(id).dataset.paint,
    slots: $(id).querySelectorAll(".slot").length,
    words: $(id).querySelectorAll(".glyph").length,
    bounds: $(id).getBoundingClientRect().toJSON(),
    overflow: [...$(id).querySelectorAll(".ink")].some(
      (n) => n.getBoundingClientRect().width > n.parentElement.getBoundingClientRect().width + 1,
    ),
  })),
});
