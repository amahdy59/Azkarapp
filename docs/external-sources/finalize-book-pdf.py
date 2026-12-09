"""Repair source-font Unicode maps while preserving the painted glyphs and tags.

Skia maps a few combined shadda/vowel glyphs to U+0000. The checked glyph map
comes from the exact embedded source fonts, not from interpreting a passage.
Only text extraction metadata changes. The existing font programs, glyph IDs,
page content, semantic tags and destinations remain intact.
"""

import hashlib
import json
import os
import re
import sys
import unicodedata
from pathlib import Path
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, NumberObject

BASE = Path(__file__).resolve().parent
mapping = json.loads((BASE / "assets/font-unicode-map.json").read_text())
assert hashlib.sha256((BASE / "fonts_base64.json").read_bytes()).hexdigest() == mapping["sourceSha256"], "Source fonts changed; regenerate and review the glyph map"


SKIP_OUTLINE_TITLES = {"صفحة فاصلة", "صفحة خالية في الأصل", "صفحة خالية"}


def _clean_outline_level(parent_ref, writer):
    """Prune blank placeholders, reference titles, and consecutive duplicates."""
    parent = parent_ref.get_object()
    was_closed = int(parent.get("/Count", 0)) < 0
    kept = []
    node_ref = parent.get("/First")
    seen = set()
    while node_ref is not None and id(node_ref.get_object()) not in seen:
        seen.add(id(node_ref.get_object()))
        node = node_ref.get_object()
        next_ref = node.get("/Next")
        title = re.sub(r"\s+", " ", str(node.get("/Title", ""))).strip()
        drop = (
            title in SKIP_OUTLINE_TITLES
            or "توثيق الطبعة الرقمية" in title
            or (kept and re.sub(r"\s+", " ", str(kept[-1].get_object().get("/Title", ""))).strip() == title)
        )
        if not drop:
            _clean_outline_level(node_ref, writer)
            kept.append(node_ref)
        node_ref = next_ref
    for key in ("/First", "/Last", "/Count"):
        parent.pop(NameObject(key), None)
    if not kept:
        return 0
    total = 0
    for index, ref in enumerate(kept):
        item = ref.get_object()
        item.pop(NameObject("/Prev"), None)
        item.pop(NameObject("/Next"), None)
        item[NameObject("/Parent")] = parent_ref
        if index > 0:
            item[NameObject("/Prev")] = kept[index - 1]
        if index + 1 < len(kept):
            item[NameObject("/Next")] = kept[index + 1]
        total += 1 + max(0, int(item.get("/Count", 0)))
    parent[NameObject("/First")] = kept[0]
    parent[NameObject("/Last")] = kept[-1]
    parent[NameObject("/Count")] = NumberObject(-total if was_closed else total)
    return 0 if was_closed else total


def finalize(file):
    reader = PdfReader(file)
    seen = set()
    repaired = 0
    for page in reader.pages:
        for value in page["/Resources"].get("/Font", {}).values():
            font = value.get_object()
            if value.idnum in seen or "/ToUnicode" not in font:
                continue
            seen.add(value.idnum)
            descriptor = font.get("/FontDescriptor", {})
            name = str(font.get("/BaseFont", descriptor.get("/FontName", ""))).split("+")[-1]
            if name not in mapping["fonts"]:
                continue
            type3 = font.get("/Subtype") == "/Type3"
            descendant = font if type3 else font["/DescendantFonts"][0].get_object()
            assert descendant.get("/CIDToGIDMap") == "/Identity", f"Non-identity glyph map: {name}"
            glyph_ids = {}
            if type3:
                # Skia's Type3 subsets renumber character codes. The encoding
                # explicitly retains original hexadecimal glyph IDs as /gHEX;
                # never treat the subset character code as an original glyph.
                code = 0
                for value in font["/Encoding"]["/Differences"]:
                    if isinstance(value, int):
                        code = value
                    else:
                        glyph = re.fullmatch(r"/g([0-9A-Fa-f]+)", str(value))
                        if glyph:
                            glyph_ids[code] = int(glyph.group(1), 16)
                        code += 1
            cmap = font["/ToUnicode"].get_object()
            original = cmap.get_data().decode("ascii")

            def entry(match):
                nonlocal repaired
                cid, output = match.groups()
                if output == "0000":
                    code = int(cid, 16)
                    glyph_id = glyph_ids.get(code) if type3 else code
                    glyph = mapping["fonts"][name].get(str(glyph_id))
                    assert glyph, f"Unmapped composite glyph {name}/{cid}"
                    repaired += 1
                    return f"<{cid}> <{glyph}>"
                # Presentation forms are glyph encodings, not the characters
                # users type into search. Decode only those compatibility
                # characters; do not normalize any authored Quran content.
                text = bytes.fromhex(output).decode("utf-16-be")
                if any("\ufb50" <= c <= "\ufdff" or "\ufe70" <= c <= "\ufeff" for c in text):
                    text = unicodedata.normalize("NFKC", text)
                    return f"<{cid}> <{text.encode('utf-16-be').hex().upper()}>"
                return match.group(0)

            def section(match):
                return match.group(1) + re.sub(r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>", entry, match.group(2)) + match.group(3)

            updated = re.sub(r"(\d+ beginbfchar\s*)(.*?)(\s*endbfchar)", section, original, flags=re.S)
            if updated != original:
                cmap.set_data(updated.encode("ascii"))
    writer = PdfWriter()
    writer.clone_document_from_reader(reader)
    if "/Outlines" in writer._root_object:
        _clean_outline_level(writer._root_object["/Outlines"], writer)
    temporary = file.with_suffix(".pdf.pending")
    with temporary.open("wb") as stream:
        writer.write(stream)
    os.replace(temporary, file)
    return repaired


if __name__ == "__main__":
    for name in sys.argv[1:]:
        file = Path(name)
        print(f"{file.name}: repaired {finalize(file)} composite Unicode mappings", flush=True)
