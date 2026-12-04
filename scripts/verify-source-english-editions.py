"""Verify actual saved complete-source English PDFs, not just their source HTML."""
import hashlib
import json
import re
import sys
import unicodedata
from pathlib import Path
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]


def normalize(value):
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKC", value).lower())


expected = json.loads(sys.stdin.buffer.read().decode("utf8"))
reports = []
for resource in expected:
    for appearance, asset in resource["pdfs"].items():
        data = (ROOT / "docs/learning/assets" / asset["path"]).read_bytes()
        assert len(data) == asset["bytes"]
        assert hashlib.sha256(data).hexdigest() == asset["sha256"]
        reader = PdfReader(ROOT / "docs/learning/assets" / asset["path"])
        catalog = reader.trailer["/Root"]
        assert str(catalog.get("/Lang", "")).startswith("en")
        assert catalog.get("/MarkInfo", {}).get("/Marked")
        assert catalog.get("/StructTreeRoot") and reader.outline
        text = "\n".join(re.sub(r"English source edition\s*·\s*Page\s*\d+\s*/\s*\d+", "", page.extract_text()) for page in reader.pages)
        assert "\x00" not in text and "\ufffd" not in text
        normalized = normalize(text)
        if resource["id"] == "al-mukhtar":
            numbered = set()
            for page in reader.pages:
                body = re.sub(r"English source edition\s*·\s*Page\s*\d+\s*/\s*\d+", "", page.extract_text())
                labels = list(re.finditer(r"\bItem\s+(\d+)\b", body))
                for index, label in enumerate(labels):
                    numbered.add(int(label.group(1)))
                    following = body[label.end():labels[index + 1].start() if index + 1 < len(labels) else len(body)]
                    following = re.sub(r"Quran\s+[\d:\s–−-]+", "", following)
                    following = re.sub(r"Translation\s+of\s+meaning:\s*Saheeh\s+International", "", following)
                    assert re.search(r"[A-Za-z\u0600-\u06ff]", following), (
                        resource["id"], appearance, "Orphan numbered item", label.group(1)
                    )
            assert numbered == set(range(1, 208)), (resource["id"], appearance, "Numbered item coverage")
        for phrase in resource["englishPhrases"]:
            assert normalize(phrase) in normalized, (resource["id"], appearance, "Missing English phrase", phrase[:180])
        for page in range(1, resource["originalPages"] + 1):
            assert normalize(f"Original PDF page {page} of {resource['originalPages']}") in normalized
        uris = set()
        for page in reader.pages:
            for ref in page.get("/Annots", []):
                action = ref.get_object().get("/A", {})
                if action.get("/URI"):
                    uris.add(str(action["/URI"]))
        assert set(resource["references"]).issubset(uris), (
            resource["id"], appearance, "Missing primary-reference link", set(resource["references"]) - uris
        )
        for page in reader.pages:
            assert abs(float(page.mediabox.width) - 419.53) < 2
            assert abs(float(page.mediabox.height) - 595.28) < 2
        report = {"id": resource["id"], "appearance": appearance, "pages": len(reader.pages), "originalPages": resource["originalPages"], "englishPhrases": len(resource["englishPhrases"]), "sourceUrls": len(resource["references"]), "sha256": asset["sha256"]}
        reports.append(report)
        print(json.dumps(report), flush=True)
output = ROOT / "output/books-lessons-audit-2026-11-30/source-english-pdf-verification.json"
output.write_text(json.dumps({"status": "pass", "editions": reports}, indent=2) + "\n", encoding="utf8")
