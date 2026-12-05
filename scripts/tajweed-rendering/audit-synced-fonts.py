"""Private source projection/font verification; emits identities and metrics, never Quran rows."""
import hashlib
import json
from pathlib import Path
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "output/tajweed-phase4"

def audit():
    rows = []
    uses = {}
    for page in range(1, 605):
        data = json.loads((OUT / f"private-pages/{page}.json").read_text(encoding="utf-8"))
        blob = (OUT / f"fonts/p{page}.woff2").read_bytes()
        assert hashlib.sha256(blob).hexdigest() == data["font"]["sha256"]
        assert len(blob) == data["font"]["bytes"]
        font = TTFont(OUT / f"fonts/p{page}.woff2")
        cmap = font.getBestCmap()
        assert font["COLR"].version == 0
        assert all(len(palette) == 16 for palette in font["CPAL"].palettes)
        top, bottom = 0, 0
        for word in data["words"]:
            for point in word["code"].replace(" ", ""):
                assert ord(point) in cmap, (page, word["key"], ord(point))
                name = cmap[ord(point)]
                layers = font["COLR"].ColorLayers.get(name, [])
                for layer in layers:
                    use = uses.setdefault(str(layer.colorID), {"ordinary": 0, "markers": 0})
                    use["markers" if word["end"] else "ordinary"] += 1
                    # These three palette indices have no ordinary-letter use.
                    if layer.colorID in (10, 11, 12):
                        assert word["end"], (page, word["key"], layer.colorID)
                for glyph_name in [layer.name for layer in layers] or [name]:
                    glyph = font["glyf"][glyph_name]
                    top = max(top, getattr(glyph, "yMax", 0))
                    bottom = min(bottom, getattr(glyph, "yMin", 0))
        em = font["head"].unitsPerEm
        rows.append({"page": page, "sha256": data["font"]["sha256"], "bytes": len(blob),
                     "inkHeightEm": (top - bottom) / em, "inkTopEm": top / em,
                     "inkBottomEm": bottom / em})
        font.close()
    summary = {"pages": len(rows), "source": "Authenticated V4 projection plus exact documented QF fonts",
               "missingGlyphs": 0, "markerOnlyLayers": [10, 11, 12], "layerUses": uses,
               "fontIdentities": rows}
    (OUT / "synced-font-verification.json").write_text(json.dumps(summary, indent=2)+"\n", encoding="utf-8")
    print(json.dumps({key: value for key, value in summary.items() if key != "fontIdentities"}))

if __name__ == "__main__":
    audit()
