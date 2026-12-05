"""Verify complete documented CDN font coverage against unchanged app word tuples."""
import hashlib
import json
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/"output/tajweed-phase4"
sys.path.insert(0,str(ROOT/"output/tajweed-rendering-3/python"))
from fontTools.ttLib import TTFont


def confirm():
    acquired=json.loads((OUT/"edition-acquisition.json").read_text())
    assert len(acquired["records"])==604
    rows=[]
    all_keys=set()
    semantic=[]
    for record in acquired["records"]:
        page=record["page"]
        source=ROOT/f"public/data/mushaf/{page}.json"
        verses=json.loads(source.read_text(encoding="utf-8"))
        file=OUT/f"fonts/p{page}.woff2"
        blob=file.read_bytes()
        assert hashlib.sha256(blob).hexdigest()==record["sha256"]
        font=TTFont(file)
        cmap=font.getBestCmap()
        words=[]
        for verse in verses:
            for word in verse["w"]:
                key=f'{verse["k"]}:{word[0]}'
                assert key not in all_keys
                all_keys.add(key)
                assert len(word)==5 and word[4]
                words.append((key,word))
                semantic.append({"key":key,"verse":verse["k"],"position":word[0],"page":page,"line":word[1],"end":bool(word[2]),"text":word[3],"code":word[4]})
        missing=[key for key,w in words if any(ord(c) not in cmap for c in w[4] if c!=" ")]
        palette=[]
        if "CPAL" in font:
            palette=[[[c.red,c.green,c.blue,c.alpha]for c in p]for p in font["CPAL"].palettes]
        layer_uses={}
        layers=getattr(font["COLR"],"ColorLayers",{}) if "COLR" in font else {}
        for key,w in words:
            for cp in w[4].replace(" ",""):
                for layer in layers.get(cmap.get(ord(cp)),[]):
                    id=str(layer.colorID)
                    if id not in layer_uses:layer_uses[id]={"ordinaryWords":0,"endMarkers":0,"firstKey":key}
                    layer_uses[id]["endMarkers"if w[2]else"ordinaryWords"]+=1
        rows.append({"page":page,"wordsAndMarkers":len(words),"sha256":record["sha256"],"bytes":len(blob),"cmapMissingKeys":missing,"colrVersion":font["COLR"].version if "COLR" in font else None,"paletteSignature":hashlib.sha256(json.dumps(palette,separators=(",",":")).encode()).hexdigest(),"palette":palette if page==1 else None,"layerUses":layer_uses})
        font.close()
    canonical_hash=hashlib.sha256(json.dumps(semantic,ensure_ascii=False,separators=(",",":")).encode()).hexdigest()
    assert canonical_hash==acquired["canonicalSha256"],"Canonical input changed"
    result={"date":"2026-12-04","scope":"Font cmap and palette coverage only; not a synced layout, religious content or licence confirmation","pageCount":len(rows),"wordsAndMarkers":len(all_keys),"canonicalSha256":canonical_hash,"totalBytes":sum(r["bytes"]for r in rows),"missingWordCount":sum(len(r["cmapMissingKeys"])for r in rows),"paletteSignatures":sorted(set(r["paletteSignature"]for r in rows)),"pages":rows}
    (OUT/"complete-font-audit.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in result.items()if k!="pages"},indent=2))
    if result["missingWordCount"]:raise ValueError("Missing cmap prevents activation")


if __name__=="__main__":confirm()
