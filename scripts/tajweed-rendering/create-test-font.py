"""Own geometric test shapes, not Quran glyphs or copied provider font data."""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.colorLib.builder import buildCOLR, buildCPAL

ROOT = Path(__file__).resolve().parents[2]
names = [".notdef", "wordA", "wordB", "marker", "box", "dot", "frame"]
builder = FontBuilder(1000, isTTF=True)
builder.setupGlyphOrder(names)
builder.setupCharacterMap({0xFC41: "wordA", 0xFC42: "wordB", 0xFC43: "marker"})
glyphs = {}
for name in names:
    pen = TTGlyphPen(None)
    if name in ("box", "dot", "frame"):
        x1, y1, x2, y2 = (100, 100, 850, 700) if name == "box" else (350, 250, 600, 500) if name == "dot" else (50, 50, 900, 750)
        pen.moveTo((x1,y1));pen.lineTo((x2,y1));pen.lineTo((x2,y2));pen.lineTo((x1,y2));pen.closePath()
    glyphs[name] = pen.glyph()
builder.setupGlyf(glyphs)
builder.setupHorizontalMetrics({name:(1000,0) for name in names})
builder.setupHorizontalHeader(ascent=800, descent=-200)
builder.setupNameTable({"familyName":"Azkar Synthetic Test Shapes", "styleName":"Regular", "uniqueFontIdentifier":"AzkarSyntheticTestShapes1", "fullName":"Azkar Synthetic Test Shapes", "psName":"AzkarSyntheticTestShapes", "version":"Version 1.0", "copyright":"Original geometric test fixture. Not Quran content."})
builder.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200)
builder.setupPost()
builder.setupMaxp()
colours = ["000000","A5A5A5","A3A5A5","B50000","FF7B00","CE9E00","09B000","3F48E6","2FADFF","F40000","2CA4AB","FF0080","D8E9D8","000000","000000","9FA5A5"]
dark = ["FFFFFF","9D9999","999999","E30000","FF8E3B","FFC1E0","26B55D","3C84D5","00DEFF","FF5E8E","009B68","AA8A1C","2E544F","FFFFFF","FFFFFF","919999"]
palettes = [[tuple(int(colour[i:i+2],16)/255 for i in (0,2,4))+(1.0,) for colour in palette] for palette in (colours,dark)]
builder.font["COLR"] = buildCOLR({"wordA":[("box",6),("dot",0)],"wordB":[("box",3),("dot",0)],"marker":[("frame",12),("dot",13)]},version=0,glyphMap=builder.font.getReverseGlyphMap())
builder.font["CPAL"] = buildCPAL(palettes)
builder.font["head"].created = builder.font["head"].modified = 2082844800
builder.font.flavor = "woff2"
target = ROOT / "e2e/fixtures/tajweed-page-test-font.woff2"
target.parent.mkdir(exist_ok=True)
builder.font.save(target)
print(f"Wrote own synthetic test font ({target.stat().st_size} bytes); no provider glyphs copied.")
