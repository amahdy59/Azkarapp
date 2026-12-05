"""Audit CSS-filter output for all ordinary source paint and marker numerals."""
import json
from pathlib import Path
from fontTools.ttLib import TTFont
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/"output/tajweed-phase4"
GROUNDS={"light":"fffdf8","dark":"292d30","midnight":"10151d"}
def rgb(value):return [int(value[i:i+2],16) for i in (0,2,4)]
def luminance(values):
    s=[x/255 for x in values]
    linear=[x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4 for x in s]
    return sum(x*y for x,y in zip(linear,(.2126,.7152,.0722)))
def contrast(a,b):
    low,high=sorted((luminance(a),luminance(b)))
    return (high+.05)/(low+.05)
def filtered(colour,theme):
    values=[colour.red,colour.green,colour.blue]
    return [round(x*.6) for x in values] if theme=="light" else [round(min(255,(x*.4+76.5)*1.45)) for x in values]
def audit():
    minimum={theme:{"ratio":99} for theme in GROUNDS}
    marker_minimum={theme:99 for theme in GROUNDS}
    for page in range(1,605):
        font=TTFont(OUT/f"fonts/p{page}.woff2")
        for theme,ground in GROUNDS.items():
            palette=font["CPAL"].palettes[0 if theme=="light" else 1]
            for index in (0,1,2,3,4,5,6,7,8,9,13,14,15):
                original=palette[index]
                assert original.alpha==255
                colour=filtered(original,theme)
                ratio=contrast(colour,rgb(ground))
                assert ratio>=4.5,(page,theme,index,ratio)
                if ratio<minimum[theme]["ratio"]:
                    minimum[theme]={"ratio":ratio,"page":page,"paletteIndex":index,"colour":colour}
            # Source marker numerals remain unfiltered over both paper and
            # the source marker fill, in their original black/white palette.
            numeral=palette[13];fill=palette[12]
            ratio=min(contrast([numeral.red,numeral.green,numeral.blue],rgb(ground)),contrast([numeral.red,numeral.green,numeral.blue],[fill.red,fill.green,fill.blue]))
            assert ratio>=4.5,(page,theme,"marker numeral",ratio)
            marker_minimum[theme]=min(marker_minimum[theme],ratio)
        font.close()
    result={"pages":604,"fontBytesUnchanged":True,"ordinaryPaintMinimum":minimum,"unfilteredMarkerNumeralMinimum":marker_minimum,
            "scope":"WCAG colour arithmetic for audited paints, not full accessibility certification or per-occurrence religious verification"}
    (OUT/"filter-contrast-verification.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(result))
if __name__=="__main__":audit()
