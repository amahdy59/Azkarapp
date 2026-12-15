import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";

const outDir = "android/app/src/main/res/drawable-nodpi";
mkdirSync(outDir, { recursive: true });

const content = JSON.parse(readFileSync("android/app/src/main/assets/widget-content.json", "utf8"));
const ayah = content.ayah[0].ar;
const dhikr = content.dhikr[0].ar;
const hadith = content.hadith.find((entry) => entry.id === "N02").ar;

const CARDS = [
  {
    name: "prayers",
    width: 640,
    height: 360,
    html: `
      <div class="card">
        <div class="meta"><span>📍 القاهرة</span><span>١٥ ديسمبر</span></div>
        <div class="summary">
          <div>
            <div class="label">الصلاة القادمة</div>
            <div class="hero">العصر ٢:٣٦ م</div>
          </div>
          <div class="pill">باقٍ ٤٥ د</div>
        </div>
        <div class="strip">
          <div class="cell"><span>الفجر</span><b>٥:٠١</b></div>
          <div class="cell active"><span>الظهر</span><b>١١:٤٦</b></div>
          <div class="cell"><span>العصر</span><b>٢:٣٦</b></div>
          <div class="cell"><span>المغرب</span><b>٤:٥٥</b></div>
          <div class="cell"><span>العشاء</span><b>٦:١٧</b></div>
        </div>
      </div>`,
  },
  {
    name: "prayer_countdown",
    width: 360,
    height: 360,
    html: `
      <div class="card center-col">
        <div class="label">الصلاة القادمة</div>
        <div class="hero" style="margin-top:6px">العصر</div>
        <div class="big-time">٢:٣٦ م</div>
        <div class="pill" style="margin-top:14px">باقٍ ٤٥ دقيقة</div>
      </div>`,
  },
  {
    name: "prayer_rail",
    width: 640,
    height: 170,
    html: `
      <div class="card rail">
        <div class="strip">
          <div class="cell"><span class="ico">☀</span><span>الفجر</span><b>٥:٠١</b></div>
          <div class="cell active"><span class="ico">☉</span><span>الظهر</span><b>١١:٤٦</b></div>
          <div class="cell"><span class="ico">⛅</span><span>العصر</span><b>٢:٣٦</b></div>
          <div class="cell"><span class="ico">🌇</span><span>المغرب</span><b>٤:٥٥</b></div>
          <div class="cell"><span class="ico">🌙</span><span>العشاء</span><b>٦:١٧</b></div>
        </div>
      </div>`,
  },
  {
    name: "azkar",
    width: 640,
    height: 340,
    html: `
      <div class="card">
        <div class="head">أورادي اليوم</div>
        <div class="grid2">
          <div class="tile done"><span>أذكار الصباح</span><small>✓ مكتمل</small></div>
          <div class="tile"><span>أذكار المساء</span><small>ابدأ القراءة</small></div>
          <div class="tile"><span>أذكار النوم</span><small>ابدأ القراءة</small></div>
          <div class="tile"><span>القرآن</span><small>متابعة القراءة</small></div>
        </div>
      </div>`,
  },
  {
    name: "hadith",
    width: 640,
    height: 460,
    html: `
      <div class="card">
        <div class="head">حديث يذكّرك</div>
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
        <div class="head">تابع قراءة القرآن</div>
        <div>
          <div class="hero">البقرة</div>
          <div class="muted" style="margin-top:6px">الصفحة ٤٢ · الجزء الثالث</div>
        </div>
        <div class="cta full">متابعة القراءة</div>
      </div>`,
  },
  {
    name: "tasbih",
    width: 360,
    height: 360,
    html: `
      <div class="card spread" style="align-items:center;text-align:center">
        <div class="head" style="align-self:stretch">المسبحة</div>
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
        <div class="head">ذكر الآن</div>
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
        <div class="head">آية</div>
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
        <div class="head">رفيق يومي</div>
        <div>
          <div class="hero">أذكار الصباح</div>
          <div class="muted" style="margin-top:6px">تابع الأذكار</div>
        </div>
        <div class="cta full">متابعة القراءة</div>
      </div>`,
  },
  {
    name: "afterprayer",
    width: 360,
    height: 360,
    html: `
      <div class="card spread">
        <div class="head">أذكار بعد الصلاة</div>
        <div>
          <div class="hero">أذكار بعد الصلاة</div>
          <div class="muted" style="margin-top:6px">العصر ٢:٣٦ م</div>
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
    background: linear-gradient(135deg, #fbf7ee 0%, #fffdf8 55%, #f8f4ea 100%);
    border: 3px solid #d5cebf;
    padding: 24px 26px;
    color: #171717;
    display: flex; flex-direction: column; justify-content: space-between; gap: 14px;
  }
  .card.rail { justify-content: center; padding: 14px 18px; }
  .center-col { justify-content: center; align-items: flex-start; gap: 4px; }
  .spread { justify-content: space-between; }
  .head { font-size: 20px; font-weight: 700; color: #6d4800; }
  .meta { display: flex; justify-content: space-between; font-size: 16px; color: #524d73; }
  .summary { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .label { font-size: 18px; font-weight: 700; color: #6d4800; }
  .hero { font-size: 30px; font-weight: 800; color: #171717; line-height: 1.2; }
  .big-time { font-size: 38px; font-weight: 800; color: #171717; line-height: 1.1; }
  .pill {
    padding: 8px 16px; border-radius: 999px;
    background: #f3ead6; border: 2px solid #8c6a2b;
    color: #6d4800; font-size: 17px; font-weight: 700; white-space: nowrap;
  }
  .strip { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
  .cell {
    border-radius: 18px; padding: 10px 6px;
    background: #f5efe2;
    display: flex; flex-direction: column; align-items: center; gap: 3px;
    font-size: 16px; color: #3f3a62;
  }
  .cell b { font-size: 18px; color: #171717; }
  .cell.active { background: #6d4800; color: #fffdf8; }
  .cell.active b { color: #fffdf8; }
  .ico { font-size: 16px; line-height: 1; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; flex: 1; }
  .tile {
    border-radius: 18px; background: #efe7d6; padding: 14px 16px;
    display: flex; flex-direction: column; justify-content: center; gap: 4px;
    font-size: 19px; font-weight: 700; color: #171717;
  }
  .tile small { font-size: 15px; color: #524d73; font-weight: 600; }
  .tile.done { border: 2px solid #6d4800; }
  .tile.done small { color: #6d4800; }
  .quote {
    font-size: 21px; line-height: 1.55; color: #171717;
    display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden;
  }
  .excerpt {
    font-size: 19px; line-height: 1.45; color: #171717;
    display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;
  }
  .muted { font-size: 16px; color: #3f3a62; }
  .footer { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
  .cta {
    padding: 10px 18px; border-radius: 16px; background: #6d4800; color: #fffdf8;
    font-size: 18px; font-weight: 700; text-align: center; white-space: nowrap;
  }
  .cta.full { width: 100%; }
  .ring {
    width: 154px; height: 154px; border-radius: 999px;
    border: 12px solid #d5cebf; border-top-color: #6d4800; border-right-color: #6d4800;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
  }
`;

const browser = await chromium.launch();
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
