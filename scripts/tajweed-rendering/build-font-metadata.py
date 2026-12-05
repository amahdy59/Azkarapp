"""Private app metadata, not a redistributable font/content dataset."""
import hashlib
import json
from pathlib import Path
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "output/tajweed-phase4"
SOURCE_GROUPS = {1, 2, 3, 4, 5, 6, 7, 8, 9, 15}

def build():
    audit = json.loads((OUT / "synced-font-verification.json").read_text(encoding="utf-8"))
    rows = []
    for identity in audit["fontIdentities"]:
        page = identity["page"]
        file = OUT / f"fonts/p{page}.woff2"
        assert hashlib.sha256(file.read_bytes()).hexdigest() == identity["sha256"]
        font = TTFont(file)
        cmap = font.getBestCmap()
        # Extra grey indices differ slightly from the documented grey. Preserve
        # their identities as unclassified source paint, not a new named rule.
        ranges = []
        for point in sorted(cmap):
            if ranges and point == ranges[-1][1]+1:
                ranges[-1][1] = point
            else:
                ranges.append([point, point])
        groups = {}
        for point, name in cmap.items():
            ids = set()
            for layer in font["COLR"].ColorLayers.get(name, []):
                index = layer.colorID
                if index in SOURCE_GROUPS:
                    ids.add(index)
            if ids:
                groups[str(point)] = sorted(ids)
        rows.append({**identity, "cmapRanges": ranges, "groups": groups})
        font.close()
    result = {"schema": 1, "source": "Verified original Quran Foundation V4 fonts; private application metadata only", "fontIdentities": rows}
    (OUT / "private-font-metadata.json").write_text(json.dumps(result, separators=(",", ":"))+"\n", encoding="utf-8")
    print(json.dumps({"pages": len(rows), "sourceOriginalsUnchanged": True, "unclassifiedGreyRetained": True, "scope": "Private application metadata; no raw font or glyph dataset publication"}))

if __name__ == "__main__":
    build()
