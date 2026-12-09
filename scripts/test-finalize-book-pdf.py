"""Regression for Skia's renumbered Type3 Arabic glyph extraction metadata."""
import importlib.util
import tempfile
import unittest
import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from pypdf.generic import ArrayObject, DictionaryObject, NameObject, NumberObject, DecodedStreamObject

root = Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location("book_finalize", root / "docs/external-sources/finalize-book-pdf.py")
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class Type3UnicodeTests(unittest.TestCase):
    def fixture(self, file, glyph="/g3A7"):
        writer = PdfWriter()
        page = writer.add_blank_page(420, 595)
        cmap = DecodedStreamObject()
        cmap.set_data(b"2 beginbfchar\n<AA> <0000>\n<AB> <0628>\nendbfchar")
        painted = DecodedStreamObject()
        painted.set_data(b"q Q")
        font = DictionaryObject({
            NameObject("/Type"): NameObject("/Font"),
            NameObject("/Subtype"): NameObject("/Type3"),
            NameObject("/CIDToGIDMap"): NameObject("/Identity"),
            NameObject("/FontDescriptor"): DictionaryObject({NameObject("/FontName"): NameObject("/SUBSET+AmiriQuran-Regular")}),
            NameObject("/Encoding"): DictionaryObject({NameObject("/Differences"): ArrayObject([NumberObject(170), NameObject(glyph), NameObject("/g22")])}),
            NameObject("/ToUnicode"): writer._add_object(cmap),
            NameObject("/CharProcs"): DictionaryObject({NameObject(glyph): writer._add_object(painted)}),
        })
        page[NameObject("/Resources")] = DictionaryObject({NameObject("/Font"): DictionaryObject({NameObject("/F1"): writer._add_object(font)})})
        page[NameObject("/Contents")] = writer._add_object(painted)
        writer.write(file)

    def test_uses_original_hexadecimal_glyph_not_subset_character_code(self):
        with tempfile.TemporaryDirectory() as directory:
            file = Path(directory) / "font.pdf"
            self.fixture(file)
            self.assertEqual(module.finalize(file), 1)
            page = PdfReader(file).pages[0]
            font = page["/Resources"]["/Font"]["/F1"]
            self.assertIn(b"<AA> <0646>", font["/ToUnicode"].get_data())
            self.assertIn(b"<AB> <0628>", font["/ToUnicode"].get_data())
            self.assertEqual(page["/Contents"].get_data(), b"q Q")
            self.assertEqual(font["/CharProcs"]["/g3A7"].get_data(), b"q Q")
            self.assertEqual(module.finalize(file), 0)

    def test_unknown_original_glyph_is_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            file = Path(directory) / "font.pdf"
            self.fixture(file, "/gFFFF")
            before = file.read_bytes()
            with self.assertRaisesRegex(AssertionError, "Unmapped composite glyph"):
                module.finalize(file)
            self.assertEqual(file.read_bytes(), before)

    def test_prunes_placeholder_and_duplicate_outlines_preserving_valid_bookmarks(self):
        with tempfile.TemporaryDirectory() as directory:
            file = Path(directory) / "outlines.pdf"
            writer = PdfWriter()
            p1 = writer.add_blank_page(420, 595)
            p2 = writer.add_blank_page(420, 595)
            root_b = writer.add_outline_item("الورد النبوي", 0)
            writer.add_outline_item("المقدمة", 0, parent=root_b)
            writer.add_outline_item("صفحة فاصلة", 0, parent=root_b)
            writer.add_outline_item("ورد النوم", 1, parent=root_b)
            writer.add_outline_item("ورد النوم", 1, parent=root_b)
            writer.add_outline_item("توثيق الطبعة الرقمية · هامش", 1, parent=root_b)
            writer.write(file)
            module.finalize(file)
            titles = []
            for item in PdfReader(file).outline:
                if isinstance(item, list):
                    titles.extend(str(sub["/Title"]) for sub in item)
                else:
                    titles.append(str(item["/Title"]))
            self.assertEqual(titles, ["الورد النبوي", "المقدمة", "ورد النوم"])


if __name__ == "__main__":
    unittest.main()
