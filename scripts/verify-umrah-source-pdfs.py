"""Verify saved full-source review PDFs and render representative pages with PDFium."""
import json
import re
import unicodedata
from collections import Counter
from pathlib import Path
from pypdf import PdfReader
import pypdfium2 as pdfium

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "output/books-audio-review-20261127/full-source-reader"
EVIDENCE = ROOT / "docs/agent/evidence/umrah-full-reader-pdf"
EVIDENCE.mkdir(parents=True, exist_ok=True)
manifest = json.loads((ROOT / "docs/learning/source-editions/umrah-full-export-manifest.json").read_text(encoding="utf8"))
source = json.loads((ROOT / "docs/learning/source-editions/umrah-full-source.ar.json").read_text(encoding="utf8"))

def structure(node, roles):
    if isinstance(node, list):
        for child in node:
            structure(child, roles)
    elif hasattr(node, "get_object"):
        value = node.get_object()
        if isinstance(value, dict):
            if value.get("/S"):
                roles[str(value["/S"])] += 1
            structure(value.get("/K"), roles)

def normalize(text):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text))

reports = []
for theme, asset in manifest["resource"]["pdfs"].items():
    file = ROOT / "docs/learning/assets" / asset["path"]
    reader = PdfReader(file)
    catalog = reader.trailer["/Root"]
    assert catalog.get("/Lang") == "ar", (theme, "Arabic document language")
    assert catalog.get("/MarkInfo", {}).get("/Marked"), (theme, "Tagged document")
    roles = Counter()
    structure(catalog.get("/StructTreeRoot"), roles)
    for role in ["/H1", "/H2", "/P", "/Link", "/Figure", "/Table", "/TR", "/TH", "/TD"]:
        assert roles[role] > 0, (theme, role)
    assert reader.outline, (theme, "Outline")
    page_text = [page.extract_text() for page in reader.pages]
    all_text = "".join(page_text)
    assert "\x00" not in all_text, (theme, "Unmapped font glyph")
    found = []
    for index, text in enumerate(page_text):
        for match in re.finditer(r"([0-9]+)\s*صفحة ملف المصدر", unicodedata.normalize("NFKC", text)):
            found.append((int(match.group(1)), index))
    # Extraction order around bidi numerals differs by PDF backend; only the
    # exact generated source-page label is used, never guessed prose matches.
    if len(found) != 138:
        found = []
        for index, text in enumerate(page_text):
            for match in re.finditer(r"صفحة ملف المصدر\s*([0-9]+)", unicodedata.normalize("NFKC", text)):
                found.append((int(match.group(1)), index))
    assert [number for number, _ in found] == list(range(1,139)), (theme, "Every original source-page label", found)
    destinations = reader.named_destinations
    entries = [entry for page in source["pages"] for block in page["blocks"] if block["type"] == "source-contents" for entry in block["entries"]]
    target_map = {}
    for entry in entries:
        key = "/" + entry["targetUnitId"]
        assert key in destinations, (theme, key)
        target_map[entry["targetUnitId"]] = reader.get_destination_page_number(destinations[key]) + 1
    assert len(entries) == 100
    # Source image/caption and heading must share a sheet for each artwork page.
    for number in [1,130,138]:
        index = dict(found)[number]
        assert "/XObject" in reader.pages[index]["/Resources"], (theme, number, "Stranded artwork heading")
    # The owner's revised p7 uses vector teaching figures; the original scan
    # remains secondary in HTML/native and is not duplicated in the PDF.
    diagram_text = normalize("".join(page_text[dict(found)[7]:dict(found)[8]]))
    for phrase in ["معالم الكعبة واتجاه الطواف", "السعي بين الصفا والمروة", "الميزاب", "الحجر الأسود", "من الصفا إلى المروة شوط"]:
        assert normalize(phrase) in diagram_text, (theme, "Missing selectable diagram text", phrase)
    pdf = pdfium.PdfDocument(str(file))
    for number in [1,7,103,130,134,138]:
        index = dict(found)[number]
        page = pdf[index]
        bitmap = page.render(scale=1.7)
        image = bitmap.to_pil()
        image.save(EVIDENCE / f"{theme}-source-{number}.png")
        bitmap.close()
        page.close()
    pdf.close()
    reports.append({"theme":theme,"physicalPages":len(reader.pages),"sourcePageLabels":len(found),"contentsLinks":len(entries),"destinations":target_map,"tagRoles":dict(roles),"renderedSourcePages":[1,7,103,130,134,138]})
    print(f"{theme}: {len(reader.pages)} saved pages, all 138 source labels, 100 linked contents rows, tags/font map and artwork placement passed.")
(EVIDENCE / "verification.json").write_text(json.dumps(reports, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
