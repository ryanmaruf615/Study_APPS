"""Render a slide deck into 2x2 grids (or single pages) for reading.
usage: python tools/render_deck.py <deck number> [per=4|2|1] [width_per_slide]
Reads slides/<n>.pdf, writes slides_review/_render/d<n>/*.png. Uses pypdfium2."""
import sys, os
import pypdfium2 as pdfium
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
deck = sys.argv[1]
per = int(sys.argv[2]) if len(sys.argv) > 2 else 4
W = int(sys.argv[3]) if len(sys.argv) > 3 else 800
SRC = os.path.join(ROOT, 'slides', deck + '.pdf')
OUT = os.path.join(ROOT, 'slides_review', '_render', 'd' + deck)
os.makedirs(OUT, exist_ok=True)
doc = pdfium.PdfDocument(SRC)
imgs = []
for i in range(len(doc)):
    p = doc[i]
    im = p.render(scale=W / p.get_width()).to_pil().convert('RGB')
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 70, 22], fill=(200, 0, 0))
    d.text((5, 5), f'{deck}.{i + 1}', fill=(255, 255, 255))
    imgs.append(im)
h = imgs[0].height
cols = 2 if per >= 2 else 1
rows = (per + 1) // 2 if per >= 2 else 1
for g in range(0, len(imgs), per):
    chunk = imgs[g:g + per]
    sheet = Image.new('RGB', (cols * W + (cols - 1) * 6, rows * h + (rows - 1) * 6), (60, 60, 60))
    for k, im in enumerate(chunk):
        sheet.paste(im, ((k % cols) * (W + 6), (k // cols) * (h + 6)))
    name = os.path.join(OUT, f'd{deck}_{g + 1:02d}-{g + len(chunk):02d}.png')
    sheet.save(name)
    print(name)
