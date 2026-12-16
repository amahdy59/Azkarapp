import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";

const outDir = "android/app/src/main/res/drawable-nodpi";
mkdirSync(outDir, { recursive: true });

const content = JSON.parse(readFileSync("android/app/src/main/assets/widget-content.json", "utf8"));
const ayah = content.ayah[0].ar;
const dhikr = content.dhikr[0].ar;
const hadith = content.hadith.find((entry) => entry.id === "N02").ar;

const svg = (paths, size = 16, color = "#d4a020") =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

const ICON = {
  pin: svg(
    '<path d="M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M12 22c4-4 8-7.582 8-12a8 8 0 1 0-16 0c0 4.418 4 8 8 12Z"/>',
    14,
  ),
  cal: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', 14),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 14),
  sunrise: (c = "#d4a020", s = 18) =>
    svg(
      '<path d="M4 18H2m4.314-5.686L4.9 10.9m12.786 1.414L19.1 10.9M22 18h-2M7 18a5 5 0 0 1 10 0m5 4H2M16 6l-4-4m0 0L8 6m4-4v7"/>',
      s,
      c,
    ),
  sun: (c = "#d4a020", s = 18) =>
    svg(
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
      s,
      c,
    ),
  cloudSun: (c = "#d4a020", s = 18) =>
    svg(
      '<path d="M12 2v2m-7.07.93 1.41 1.41M20 12h2m-3.93-7.07-1.41 1.41M15.95 11A4 4 0 0 0 9 9.5M7 18a4 4 0 1 1 .8-7.92 5.5 5.5 0 0 1 10.45 2.15A3.5 3.5 0 0 1 17.5 18Z"/>',
      s,
      c,
    ),
  sunset: (c = "#d4a020", s = 18) =>
    svg(
      '<path d="M4 18H2m4.314-5.686L4.9 10.9m12.786 1.414L19.1 10.9M22 18h-2M7 18a5 5 0 0 1 10 0m5 4H2M16 5l-4 4m0 0L8 5m4 4V2"/>',
      s,
      c,
    ),
  moon: (c = "#d4a020", s = 18) =>
    svg('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4m2-2h-4"/>', s, c),
  book: (c = "#d4a020", s = 18) =>
    svg('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2Zm20 0h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7Z"/>', s, c),
  repeat: (c = "#d4a020", s = 18) =>
    svg(
      '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
      s,
      c,
    ),
};

const CARDS = [
  {
    name: "prayers",
    width: 640,
    height: 360,
    html: `
      <div class="card">
        <div class="meta">
          <span class="meta-item"><span class="badge">${ICON.pin}</span><span>القاهرة</span></span>
          <span class="meta-item"><span>١٥ ديسمبر</span><span class="badge">${ICON.cal}</span></span>
        </div>
        <div class="summary-center">
          <div class="hero-row">${ICON.sun("#d4a020", 22)}<span class="hero-name">الظهر</span><span class="hero-time">١١:٤٦ <small>ص</small></span></div>
          <div class="pill">${ICON.clock}<span>باقٍ ٢ س ٤٦ د</span></div>
        </div>
        <div class="strip">
          <div class="cell"><span>الفجر</span><b>٥:٠١</b></div>
          <div class="cell active"><span>الظهر</span><b>١١:٤٦</b></div>
          <div class="cell"><span>العصر</span><b>٢:٣٦</b></div>
          <div class="cell"><span>المغرب</span><b>٤:٥٥</b></div>
          <div class="cell"><span>العشاء</span><b>٦:١٧</b></div>
        </div>
        <div class="track"><div class="track-fill" style="width:58%"></div></div>
      </div>`,
  },
  {
    name: "prayer_countdown",
    width: 360,
    height: 360,
    html: `
      <div class="card center-col">
        <div class="hero-row">${ICON.sun("#d4a020", 22)}<span class="label">الظهر</span></div>
        <div class="big-time">١١:٤٦ <small>ص</small></div>
        <div class="pill" style="margin-top:10px">${ICON.clock}<span>باقٍ ٢ س ٤٦ د</span></div>
        <div class="track" style="margin-top:auto"><div class="track-fill" style="width:58%"></div></div>
      </div>`,
  },
  {
    name: "prayer_rail",
    width: 640,
    height: 196,
    html: `
      <div class="card rail">
        <div class="strip">
          <div class="cell">${ICON.sunrise("#cbd5e1", 16)}<span>الفجر</span><b>٥:٠١</b></div>
          <div class="cell active">${ICON.sun("#d4a020", 16)}<span>الظهر</span><b>١١:٤٦</b></div>
          <div class="cell">${ICON.cloudSun("#cbd5e1", 16)}<span>العصر</span><b>٢:٣٦</b></div>
          <div class="cell">${ICON.sunset("#cbd5e1", 16)}<span>المغرب</span><b>٤:٥٥</b></div>
          <div class="cell">${ICON.moon("#cbd5e1", 16)}<span>العشاء</span><b>٦:١٧</b></div>
        </div>
        <div class="morning-sub">
          <span>${ICON.sunrise("#d4a020", 14)} الشروق ٦:٣٥ ص</span>
          <span>${ICON.sun("#d4a020", 14)} الضحى ≈ ٦:٥٥ ص</span>
        </div>
      </div>`,
  },
  {
    name: "azkar",
    width: 640,
    height: 360,
    html: `
      <div class="card">
        <div class="head">${ICON.sunrise("#d4a020", 18)}<span>أورادي اليوم</span></div>
        <div class="grid2">
          <div class="tile done">
            <div class="tile-top"><span class="badge">${ICON.sunrise("#d4a020", 16)}</span><span class="frac gold">✓</span></div>
            <div>الصباح</div><small class="gold">✓ مكتمل</small>
            <div class="track"><div class="track-fill" style="width:100%"></div></div>
          </div>
          <div class="tile">
            <div class="tile-top"><span class="badge">${ICON.sunset("#d4a020", 16)}</span><span class="frac gold">١٢/٢٤</span></div>
            <div>المساء</div><small class="gold">متابعة القراءة</small>
            <div class="track"><div class="track-fill" style="width:50%"></div></div>
          </div>
          <div class="tile">
            <div class="tile-top"><span class="badge">${ICON.moon("#d4a020", 16)}</span><span class="frac">٠/١٥</span></div>
            <div>النوم</div><small>ابدأ القراءة</small>
            <div class="track"><div class="track-fill" style="width:0%"></div></div>
          </div>
          <div class="tile">
            <div class="tile-top"><span class="badge">${ICON.book("#d4a020", 16)}</span><span class="frac gold">٢/٤</span></div>
            <div>القرآن</div><small>البقرة · ص ٤٢</small>
            <div class="track"><div class="track-fill" style="width:50%"></div></div>
          </div>
        </div>
      </div>`,
  },
  {
    name: "hadith",
    width: 640,
    height: 460,
    html: `
      <div class="card">
        <div class="head">${ICON.book("#d4a020", 18)}<span>حديث يذكّرك</span></div>
        <div class="quote">${hadith.text}</div>
        <div class="footer">
          <span class="muted">${hadith.reference}</span>
          <span class="cta">اقرأ الحديث كاملًا</span>
        </div>
      </div>`,
  },
  {
    name: "quran",
    width: 360,
    height: 360,
    html: `
      <div class="card spread">
        <div class="head">${ICON.book("#d4a020", 18)}<span>تابع قراءة القرآن</span></div>
        <div>
          <div class="hero">البقرة</div>
          <div class="muted" style="margin-top:6px">الصفحة ٤٢ · الجزء الثالث</div>
        </div>
        <div>
          <div class="cta full">متابعة القراءة</div>
          <div class="track" style="margin-top:8px"><div class="track-fill" style="width:50%"></div></div>
        </div>
      </div>`,
  },
  {
    name: "tasbih",
    width: 360,
    height: 360,
    html: `
      <div class="card spread" style="align-items:center;text-align:center">
        <div class="head" style="align-self:stretch">${ICON.repeat("#d4a020", 18)}<span>المسبحة</span></div>
        <div class="ring">
          <div class="big-time">١٢</div>
          <div class="muted">من ٣٣</div>
        </div>
        <div class="cta full">تسبيح +١</div>
      </div>`,
  },
  {
    name: "dhikr",
    width: 360,
    height: 360,
    html: `
      <div class="card spread">
        <div class="head">${ICON.repeat("#d4a020", 18)}<span>ذكر الآن</span></div>
        <div>
          <div class="excerpt">${dhikr.text}</div>
          <div class="muted" style="margin-top:6px">${dhikr.reference}</div>
        </div>
        <div class="cta full">قراءة أخرى</div>
      </div>`,
  },
  {
    name: "ayah",
    width: 360,
    height: 360,
    html: `
      <div class="card spread">
        <div class="head">${ICON.book("#d4a020", 18)}<span>آية</span></div>
        <div>
          <div class="excerpt">${ayah.text}</div>
          <div class="muted" style="margin-top:6px">${ayah.reference}</div>
        </div>
        <div class="cta full">قراءة أخرى</div>
      </div>`,
  },
  {
    name: "dailycompanion",
    width: 360,
    height: 360,
    html: `
      <div class="card spread">
        <div class="head">${ICON.sunrise("#d4a020", 18)}<span>رفيق يومي</span></div>
        <div>
          <div class="hero">أذكار الصباح</div>
          <div class="muted" style="margin-top:6px">تابع الأذكار</div>
        </div>
        <div>
          <div class="cta full">متابعة القراءة</div>
          <div class="track" style="margin-top:8px"><div class="track-fill" style="width:65%"></div></div>
        </div>
      </div>`,
  },
  {
    name: "afterprayer",
    width: 360,
    height: 360,
    html: `
      <div class="card spread">
        <div class="head">${ICON.sunrise("#d4a020", 18)}<span>أذكار بعد الصلاة</span></div>
        <div>
          <div class="hero">أذكار بعد الصلاة</div>
          <div class="muted" style="margin-top:6px">الظهر ١١:٤٦ ص</div>
        </div>
        <div class="cta full">ابدأ الأذكار</div>
      </div>`,
  },
];

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%; height: 100%;
    background: transparent;
    font-family: "Noto Sans Arabic", "Segoe UI", Tahoma, sans-serif;
    direction: rtl;
  }
  .card {
    width: 100%; height: 100%;
    border-radius: 36px;
    background: linear-gradient(135deg, #141f3a 0%, #111b35 55%, #121c37 100%);
    border: 2.5px solid #334a75;
    padding: 20px 24px;
    color: #f5f0e8;
    display: flex; flex-direction: column; justify-content: space-between; gap: 10px;
  }
  .card.rail { justify-content: center; padding: 14px 18px; gap: 8px; }
  .center-col { justify-content: center; align-items: flex-start; gap: 4px; }
  .spread { justify-content: space-between; }
  .head { display: flex; align-items: center; gap: 8px; font-size: 19px; font-weight: 700; color: #d4a020; }
  .meta { display: flex; justify-content: space-between; font-size: 15px; color: #cbd5e1; }
  .meta-item { display: flex; align-items: center; gap: 6px; }
  .badge {
    width: 28px; height: 28px; border-radius: 9px;
    background: rgba(232,180,32,0.14); border: 1px solid rgba(51,74,117,0.7);
    display: inline-flex; align-items: center; justify-content: center;
  }
  .summary-center { display: flex; flex-direction: column; align-items: center; gap: 8px; }
  .hero-row { display: flex; align-items: center; gap: 8px; }
  .hero-name { font-size: 22px; font-weight: 700; color: #d4a020; }
  .hero-time { font-size: 32px; font-weight: 800; color: #f5f0e8; }
  .hero-time small, .big-time small { font-size: 0.65em; color: #cbd5e1; font-weight: 600; }
  .label { font-size: 22px; font-weight: 700; color: #d4a020; }
  .hero { font-size: 28px; font-weight: 800; color: #f5f0e8; line-height: 1.2; }
  .big-time { font-size: 38px; font-weight: 800; color: #f5f0e8; line-height: 1.1; }
  .pill {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 5px 14px; border-radius: 999px;
    background: rgba(232,180,32,0.16); border: 1.5px solid rgba(212,160,32,0.55);
    color: #d4a020; font-size: 16px; font-weight: 700; white-space: nowrap;
  }
  .strip { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; background: rgba(10,18,40,0.45); padding: 8px; border-radius: 20px; }
  .rail .strip { background: transparent; padding: 0; }
  .cell {
    border-radius: 16px; padding: 8px 6px;
    display: flex; flex-direction: column; align-items: center; gap: 3px;
    font-size: 15px; color: #cbd5e1;
  }
  .cell b { font-size: 17px; color: #f5f0e8; }
  .cell.active { background: rgba(212,160,32,0.18); border: 1.5px solid #d4a020; color: #d4a020; }
  .cell.active b { color: #f5f0e8; }
  .morning-sub {
    display: flex; justify-content: space-around; align-items: center;
    padding: 6px 14px; border-radius: 14px;
    background: rgba(10,18,40,0.48); border: 1px solid rgba(51,74,117,0.55);
    font-size: 14px; color: #f5f0e8;
  }
  .morning-sub span { display: inline-flex; align-items: center; gap: 6px; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; flex: 1; }
  .tile {
    border-radius: 18px; background: #1d2c4b; padding: 11px 14px;
    display: flex; flex-direction: column; justify-content: space-between; gap: 3px;
    font-size: 18px; font-weight: 700; color: #f5f0e8;
  }
  .tile-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 2px; }
  .frac { font-size: 14px; color: #cbd5e1; font-weight: 700; }
  .frac.gold, .gold { color: #d4a020; }
  .tile small { font-size: 14px; color: #cbd5e1; font-weight: 500; }
  .tile.done { border: 1.5px solid #d4a020; }
  .tile.done small { color: #d4a020; }
  .track { width: 100%; height: 4px; border-radius: 4px; background: rgba(51,74,117,0.55); overflow: hidden; margin-top: 3px; }
  .track-fill { height: 100%; border-radius: 4px; background: linear-gradient(90deg, #d4a020, #e8b420); }
  .quote {
    font-size: 20px; line-height: 1.55; color: #f5f0e8;
    display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden;
  }
  .excerpt {
    font-size: 18px; line-height: 1.45; color: #f5f0e8;
    display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;
  }
  .muted { font-size: 15px; color: #cbd5e1; }
  .footer { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .cta {
    padding: 9px 18px; border-radius: 14px; background: linear-gradient(180deg, #e0ad26, #d4a020); color: #0a1228;
    font-size: 17px; font-weight: 700; text-align: center; white-space: nowrap;
  }
  .cta.full { width: 100%; }
  .ring {
    width: 146px; height: 146px; border-radius: 999px;
    border: 11px solid #334a75; border-top-color: #d4a020; border-right-color: #d4a020;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
  }
`;

const browser = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: "msedge" }))
  .catch(() =>
    chromium.launch({ executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe" }),
  );
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const card of CARDS) {
    await page.setViewportSize({ width: card.width, height: card.height });
    await page.setContent(
      `<!doctype html><html lang="ar" dir="rtl"><head><style>${css}</style></head><body>${card.html}</body></html>`,
    );
    await page.screenshot({ path: `${outDir}/widget_picker_preview_${card.name}.png`, omitBackground: true });
  }
  console.log(`Generated ${CARDS.length} Android widget picker PNG previews in ${outDir}.`);
} finally {
  await browser.close();
}
