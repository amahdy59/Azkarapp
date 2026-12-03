"""Check saved corrected PDFs, including complete reading text and actual source links."""
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]


def normalize(text):
    text = unicodedata.normalize("NFKC", text)
    # Amiri's isolated hamza-seat glyph extracts as dotless yeh plus a
    # combining hamza. Preserve the hamza identity before removing vowels.
    text = re.sub("\u0649[\u064b-\u0652]*[\u0654\u0655]", "\u0626", text)
    text = "".join(character for character in text if not unicodedata.category(character).startswith("P"))
    # Direction and zero-width joining controls affect glyph shaping, not the
    # quotation's letters. PDF extraction may omit these source controls.
    return re.sub(r"[\s\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u200c-\u200f\u202a-\u202e\u2066-\u2069]", "", text)


expected = json.loads(sys.stdin.buffer.read().decode("utf8"))
reports = []
for resource in expected:
    for theme, asset in resource["pdfs"].items():
        file = ROOT / "docs/learning/assets" / asset["path"]
        data = file.read_bytes()
        assert len(data) == asset["bytes"]
        assert hashlib.sha256(data).hexdigest() == asset["sha256"]
        reader = PdfReader(file)
        catalog = reader.trailer["/Root"]
        assert catalog.get("/Lang") == "ar"
        assert catalog.get("/MarkInfo", {}).get("/Marked")
        assert catalog.get("/StructTreeRoot") and reader.outline
        text = "".join(page.extract_text() for page in reader.pages)
        assert "\x00" not in text and "\ufffd" not in text
        normalized = normalize(text)
        for reading in resource["readings"]:
            # PDF extraction reorders adjacent RTL quotation/alternative runs.
            # Require every complete punctuation-delimited clause; the DOM test
            # separately proves the exact ordered reading before it is printed.
            clauses = re.split(r"[«»؛،:;,.()\[\]—ـ\-0-9٠-٩]+|(?=ﷺ)|(?<=ﷺ)", reading["text"])
            for clause in clauses:
                if normalize(clause):
                    assert normalize(clause) in normalized, (
                        resource["resourceId"], theme, "Missing corrected PDF clause", reading["unitId"], clause
                    )
        uris = set()
        for page in reader.pages:
            for ref in page.get("/Annots", []):
                annotation = ref.get_object()
                action = annotation.get("/A", {})
                if action.get("/URI"):
                    uris.add(str(action["/URI"]))
        assert set(resource["references"]).issubset(uris), (
            resource["resourceId"], theme, "Missing primary-reference link", set(resource["references"]) - uris
        )
        report = {"resourceId": resource["resourceId"], "theme": theme, "pages": len(reader.pages),
                  "correctedReadings": len(resource["readings"]), "sourceUrls": len(resource["references"]),
                  "sha256": asset["sha256"]}
        reports.append(report)
        print(json.dumps(report), flush=True)
output = ROOT / "output/books-lessons-audit-2026-11-30/corrected-arabic-pdf-verification.json"
output.write_text(json.dumps({"status": "pass", "editions": reports}, indent=2) + "\n", encoding="utf8")
