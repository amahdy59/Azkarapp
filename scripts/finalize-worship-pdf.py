"""Restore three source-font-verified combining-mark mappings in Chrome PDFs."""
from pathlib import Path
import base64
import hashlib
import json
import re
import sys
from pypdf import PdfReader, PdfWriter

mapping = json.loads(Path('docs/learning/curriculum/graphics/pdf-font-unicode.json').read_text(encoding='utf8'))
fonts = json.loads(Path(mapping['fontFile']).read_text(encoding='utf8'))
assert hashlib.sha256(base64.b64decode(fonts[mapping['fontKey']])).hexdigest() == mapping['fontSha256'], 'Changed source font; re-inspect glyph identities'
file = Path(sys.argv[1])
reader = PdfReader(file, strict=True)
seen = set()
repairs = 0
for page in reader.pages:
    for reference in page.get('/Resources', {}).get('/Font', {}).values():
        font = reference.get_object()
        if id(font) in seen or not str(font.get('/BaseFont', '')).endswith('+' + mapping['font']):
            continue
        seen.add(id(font))
        stream = font.get('/ToUnicode')
        if stream is None:
            continue
        stream = stream.get_object()
        data = stream.get_data().decode('ascii')
        for code, glyph in mapping['glyphs'].items():
            pattern = r'<' + code + r'>\s*<0000>'
            data, count = re.subn(pattern, '<' + code + '> <' + glyph['unicode'] + '>', data, flags=re.I)
            repairs += count
        assert not re.search(r'<[0-9A-F]+>\s*<0000>', data, re.I), 'Unreviewed NUL glyph in source font'
        stream.set_data(data.encode('ascii'))
writer = PdfWriter()
writer.clone_document_from_reader(reader)
temporary = file.with_suffix('.finalizing.pdf')
with temporary.open('wb') as target:
    writer.write(target)
check = PdfReader(temporary, strict=True)
assert len(check.pages) == len(reader.pages)
assert check.trailer['/Root'].get('/StructTreeRoot') and check.outline
assert all('\x00' not in page.extract_text() for page in check.pages), 'Unreviewed NUL in final PDF text'
temporary.replace(file)
print(json.dumps({'pdf': str(file), 'unicodeMappingsRestored': repairs, 'paintedGlyphsChanged': False, 'nulCharacters': 0}))
