"""Read-only research audit. pip --target is confined to ignored output."""
import hashlib
import json
import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "output/tajweed-rendering-3"
sys.path.insert(0, str(OUT / "python"))
from fontTools.ttLib import TTFont


def luminance(rgb):
    x = [v/255 for v in rgb]
    return sum(v*k for v, k in zip([v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in x], [.2126, .7152, .0722]))


def contrast(a, b):
    x, y = sorted([luminance(a), luminance(b)])
    return (y+.05)/(x+.05)


def audit():
    manifest = json.loads((OUT / "assets/manifest.json").read_text())
    rows = []
    for page in manifest["pages"]:
        data = json.loads((OUT / f"assets/p{page}.json").read_text())
        for variant in ["v2", "v4", "colrv1", "svgLight", "svgDark"]:
            target = OUT / f"assets/p{page}-{variant}.woff2"
            font = TTFont(target)
            cmap = font.getBestCmap()
            words = data["v2" if variant == "v2" else "v4"]
            codes = {ord(c) for w in words for c in w["code"] if c != " "}
            missing = sorted(codes - cmap.keys())
            if missing:
                raise ValueError(f"{page}/{variant} missing cmap: {missing}")
            notices = [{"id": n.nameID, "text": n.toUnicode()} for n in font["name"].names if n.nameID in [0, 5, 13, 14]]
            colours = []
            if "CPAL" in font:
                # Restrict contrast observations to palette entries used by sampled glyph layers.
                layers = getattr(font["COLR"], "ColorLayers", {})
                indices = {layer.colorID for cp in codes for layer in layers.get(cmap[cp], []) if layer.colorID != 65535}
                for name, palette, bg in [("light",0,(255,253,248)),("dark",1,(41,45,48)),("midnight",1,(16,21,29))]:
                    values = font["CPAL"].palettes[palette]
                    colours.append({"theme":name,"usedIndices": sorted(indices),"contrast":{str(i):round(contrast((values[i].red,values[i].green,values[i].blue),bg),3) for i in indices}})
            rows.append({"page":page,"variant":variant,"sha256":hashlib.sha256(target.read_bytes()).hexdigest(),"bytes":target.stat().st_size,"cmapCodesChecked":len(codes),"missing":missing,"colrVersion":font["COLR"].version if "COLR" in font else None,"svg":"SVG " in font,"paletteCount":len(font["CPAL"].palettes) if "CPAL" in font else 0,"notices":notices,"colourObservations":colours})
            font.close()
    result={"date":"2026-12-04","scope":"11 sample pages, exact unmodified font files; not a source-rights or full content certification","fonts":rows}
    (OUT / "font-audit.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(f"Verified {len(rows)} fonts; all sample cmap codes present")


if __name__ == "__main__":
    audit()
