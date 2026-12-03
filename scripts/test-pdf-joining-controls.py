"""Regression for PDF shaping controls; letters remain significant."""
from pathlib import Path
import re
import unicodedata

source = Path("scripts/verify-corrected-arabic-pdfs.py").read_text("utf8")
namespace = {"re": re, "unicodedata": unicodedata}
exec(source[source.index("def normalize(text):"):source.index("expected =")], namespace)
normalize = namespace["normalize"]
assert normalize("اللهم إني أسألك \u200cخير \u200cالمسألة") == normalize("اللهم إني أسألك خير المسألة")
assert normalize("خير\u200dالمسألة") == normalize("خير المسألة")
assert normalize("خير المسألة") != normalize("شر المسألة")
assert normalize("أسألك") != normalize("أسالك")
print("PDF joining-control regressions: 4 passed")
