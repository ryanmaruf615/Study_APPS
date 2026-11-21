"""Export the professor's slides (slides/<n>.pdf) as WebP images for the lecture pages.
usage: python tools/export_slides.py <deck number> [<deck number> ...]
Writes public/slides/d<n>/<n>-<page>.webp (1100 px wide). Removes stale images of slides that no longer exist.
Uses pypdfium2 (pip install pypdfium2 pillow) — it ships its own PDF engine, no Visual C++ runtime needed."""
import os, sys, glob
import pypdfium2 as pdfium

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WIDTH = 1100

for deck in sys.argv[1:]:
    out = os.path.join(ROOT, 'public', 'slides', 'd' + deck)
    os.makedirs(out, exist_ok=True)
    doc = pdfium.PdfDocument(os.path.join(ROOT, 'slides', deck + '.pdf'))
    keep, total = set(), 0
    for i in range(len(doc)):
        page = doc[i]
        im = page.render(scale=WIDTH / page.get_width()).to_pil().convert('RGB')
        path = os.path.join(out, f'{deck}-{i + 1:02d}.webp')
        im.save(path, 'WEBP', quality=72, method=6)
        keep.add(os.path.abspath(path))
        total += os.path.getsize(path)
    for old in glob.glob(os.path.join(out, '*.webp')):
        if os.path.abspath(old) not in keep:
            os.remove(old)
    print(f'deck {deck}: {len(doc)} slides, {total // 1024} KB')
