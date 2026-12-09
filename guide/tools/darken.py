# Paints the page margins of the guide PDF dark (Chromium leaves them unpainted, so they show white): python3 darken.py file.pdf
import sys
from pypdf import PdfReader, PdfWriter, PageObject
from pypdf.generic import DecodedStreamObject, NameObject, ArrayObject

f = sys.argv[1]
w = PdfWriter(clone_from=PdfReader(f))
for page in w.pages:
    bx = page.mediabox
    bg = DecodedStreamObject()
    bg.set_data(b'q 0.0471 0.0510 0.0588 rg %f %f %f %f re f Q\n' % (float(bx.left), float(bx.bottom), float(bx.width), float(bx.height)))  # #0c0d0f
    ref = w._add_object(bg)
    c = page[NameObject('/Contents')]
    old = c.get_object() if hasattr(c, 'get_object') else c
    arr = ArrayObject([ref] + (list(old) if isinstance(old, ArrayObject) else [c]))
    page[NameObject('/Contents')] = arr
w.write(f)
