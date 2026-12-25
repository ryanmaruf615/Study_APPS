"""Build the "New Exercises" section (professor's WS 2026/27 exercise sheets #1-#7, pdfs/new pdfs/).

1. Renders every sheet page (public/sheets/new/ex<n>-p<k>.webp) and cuts the sheet's own figures
   (public/sheets/new/ex<n>-<name>.webp) so the pages can show the question exactly as printed.
2. Builds pages/new_exercise<n>_*.html from tools/new_exercises/*.html (@@CSS@@ / @@JS@@ = the shared
   Exercise-4 style, like the official pages; @@FIG:name@@ = <img> of a cut figure, @@SHEET:n@@ = all sheet pages).
3. Adds the category "newexercises" (menu "New exercises", right after the lecture slides) and one catalog
   entry per page — the catalog is written BEFORE the pages so nothing shows up under "Other".
Afterwards run:  python tools/slide_check.py   and   python tools/fix_notation.py

usage: python tools/build_new_exercises.py      (needs pypdfium2 + pillow)"""
import json, os
from pathlib import Path
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stackfrac import stack_html  # noqa: E402  (stacked fractions)
import pypdfium2 as pdfium

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ROOT / 'tools'
SRC = TOOLS / 'new_exercises'
PDFS = ROOT / 'pdfs' / 'new pdfs'
OUT = ROOT / 'public' / 'sheets' / 'new'
CSS = (TOOLS / 'ex4style_css.html').read_text(encoding='utf-8')
JS = (TOOLS / 'ex4style_js.js').read_text(encoding='utf-8')

CATEGORY = {'id': 'newexercises', 'name': 'New Exercises (WS 2026/27)',
            'blurb': 'The professor’s new exercise sheets #1–#7 (Winter 2026/27): every task solved step by step with the slide equations only, with the sheet’s figures, explorers, twists and the Study Coach.'}

# figure crops (page, x0, y0, x1, y1) as fractions of the sheet page
FIGS = {
    2: {'fields22': (1, 0.11, 0.425, 0.86, 0.705), 'curl25': (1, 0.385, 0.795, 0.57, 0.935),
        'fields26': (2, 0.165, 0.115, 0.675, 0.37), 'sphere28': (2, 0.355, 0.51, 0.595, 0.685)},
    4: {'pec43': (1, 0.225, 0.5, 0.71, 0.74), 'iface44': (2, 0.23, 0.155, 0.71, 0.322)},
    5: {'ppwg51': (1, 0.22, 0.268, 0.722, 0.405)},
    6: {'modes61': (1, 0.135, 0.262, 0.835, 0.39), 'loop62': (1, 0.29, 0.568, 0.68, 0.728),
        'pattern63': (2, 0.095, 0.18, 0.87, 0.335)},
    7: {'led73': (1, 0.33, 0.585, 0.81, 0.676), 'table75': (2, 0.175, 0.172, 0.80, 0.25)},
}

PAGES = [
    ('new_exercise1_vector_calculus.html', 1, {'slug': 'new-exercise-1', 'number': 'N1', 'title': 'Repetition of Vector Calculus',
     'description': 'New sheet #1: grad, div and curl with the Nabla operator — which notations are correct, which identities hold (div curl ≡ 0, curl grad ≡ 0), and six fields simplified step by step; field explorer and twists.',
     'tags': ['Vector calculus', 'Nabla', 'New sheet', 'Twists']}),
    ('new_exercise2_maxwell.html', 2, {'slug': 'new-exercise-2', 'number': 'N2', 'title': 'Maxwell’s Equations',
     'description': 'New sheet #2: true/false statements checked with Maxwell’s equations, div and curl of field pictures, div curl = 0, electrostatic curl = 0, charge conservation, Gauß’s law for a charged hollow sphere in an LHI material, Ampère for conductors and insulators.',
     'tags': ['Maxwell', 'Gauß', 'New sheet', 'Twists']}),
    ('new_exercise3_plane_waves.html', 3, {'slug': 'new-exercise-3', 'number': 'N3', 'title': 'Plane Wave Propagation',
     'description': 'New sheet #3: k, λ, Z and v_p at 20 MHz in εr = 9; E from a given H with Maxwell (1 GHz, ε = 5ε0); the real field of E0(x + jy); LHCP + RHCP = linear; copper wall of a microwave oven (3δ = 4.0 µm); wave calculator and polarization explorer.',
     'tags': ['Interactive', 'Plane waves', 'Polarization', 'New sheet']}),
    ('new_exercise4_interfaces.html', 4, {'slug': 'new-exercise-4', 'number': 'N4', 'title': 'Plane Waves at Interfaces',
     'description': 'New sheet #4: r = −1/3, t = 2/3 at εr = 4; TM wave on a dry wall (εr = 5) at 40° with r_TM = −0.283, t_TM = 0.574 and Brewster 65.9°; standing wave at a PEC and H(z,t) at z = −0.5 m; TE wave at 45° onto εr = 9 — E at P(1,0,1) m and the H amplitudes.',
     'tags': ['Interactive', 'Fresnel', 'Interface', 'New sheet']}),
    ('new_exercise5_parallel_plate.html', 5, {'slug': 'new-exercise-5', 'number': 'N5', 'title': 'Parallel Plate Waveguides',
     'description': 'New sheet #5: b = 5 cm — TE₁ cut-off 3 GHz, 3 TE modes at 10 GHz, field sketches, with εr = 4: 1.5 GHz and 6 modes; TEM-only design b ≤ 3 cm, TM₃ cut-off 4.69 GHz with n = 3.2 and the evanescent TM₄ mode attenuated by 48 dB over 2 cm; mode explorer.',
     'tags': ['Interactive', 'Waveguides', 'Cut-off', 'New sheet']}),
    ('new_exercise6_rect_waveguides.html', 6, {'slug': 'new-exercise-6', 'number': 'N6', 'title': 'Rectangular Waveguides',
     'description': 'New sheet #6: TE₂₀ (28.04 GHz) and TE₀₂ (69.77 GHz) from their patterns; a closed H-loop = TM₁₁ (5.59 GHz, propagates at 6 GHz); E or H? TE₀₁ fields via Faraday; steak at 2.45 GHz (tan δ = 0.18, δ = 33.7 mm); PCB ε_r = 4.2 − j0.076, σ = 8.4 mS/m; filled copper guide 3.46 dB/m; mode and loss explorer.',
     'tags': ['Interactive', 'Waveguides', 'Losses', 'New sheet']}),
    ('new_exercise7_optical_waveguides.html', 7, {'slug': 'new-exercise-7', 'number': 'N7', 'title': 'Optical Waveguides',
     'description': 'New sheet #7: single-mode slab thickness h ≤ λ/(2NA) = 2.89 / 4.34 µm; multimode fibre NA ≈ 0.122 from 167 ns broadening and 5.27 Mbit/s; LED linewidth 46.9 nm ⇒ 2.2 km at 500 Mbit/s; max. linewidth 0.13 nm for 10 Gbit/s over 40 km; DCF 4.25 km and span loss 6.13 dB; fibre calculator.',
     'tags': ['Interactive', 'Optical fibres', 'Dispersion', 'New sheet']}),
]


def render_sheets():
    OUT.mkdir(parents=True, exist_ok=True)
    sheets = {}
    for n in range(1, 8):
        doc = pdfium.PdfDocument(str(PDFS / f'Field theory - Exercise {n}.pdf'))
        pages = []
        cache = {}
        for i in range(len(doc)):
            p = doc[i]
            im = p.render(scale=2200 / p.get_width()).to_pil().convert('RGB')
            cache[i + 1] = im
            small = im.resize((1100, round(im.height * 1100 / im.width)))
            name = f'ex{n}-p{i + 1}.webp'
            small.save(OUT / name, 'WEBP', quality=78, method=6)
            pages.append((name, small.width, small.height))
        sheets[n] = pages
        for key, (pg, x0, y0, x1, y1) in FIGS.get(n, {}).items():
            im = cache[pg]
            W, H = im.size
            crop = im.crop((round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H)))
            if crop.width > 1100:
                crop = crop.resize((1100, round(crop.height * 1100 / crop.width)))
            crop.save(OUT / f'ex{n}-{key}.webp', 'WEBP', quality=84, method=6)
        print(f'sheet {n}: {len(pages)} page(s), {len(FIGS.get(n, {}))} figure(s)')
    return sheets


def fill(src, n, sheets):
    from PIL import Image
    out = (src.replace('@@CSS@@', CSS + (SRC / '_style.html').read_text(encoding='utf-8'))
              .replace('@@JS@@', JS + (SRC / '_helpers.js').read_text(encoding='utf-8')))
    for key in FIGS.get(n, {}):
        w, h = Image.open(OUT / f'ex{n}-{key}.webp').size
        tag = (f'<img class="sheetfig" src="/assets/sheets/new/ex{n}-{key}.webp" width="{w}" height="{h}" '
               f'style="width:min(100%,{max(260, w // 2)}px)" alt="Figure of the exercise sheet">')
        out = out.replace(f'@@FIG:{key}@@', tag)
    imgs = ''.join(f'<img class="sheetpage" src="/assets/sheets/new/{nm}" width="{w}" height="{h}" loading="lazy" alt="Exercise sheet #{n}, page {i + 1}">'
                   for i, (nm, w, h) in enumerate(sheets[n]))
    return out.replace(f'@@SHEET:{n}@@', imgs)


def update_catalog():
    path = ROOT / 'catalog.json'
    cat = json.loads(path.read_text(encoding='utf-8'))
    cats = [c for c in cat['categories'] if c['id'] != 'newexercises']
    idx = next((i + 1 for i, c in enumerate(cats) if c['id'] == 'lectures'), 0)
    cats.insert(idx, CATEGORY)
    cat['categories'] = cats
    files = {f for f, _, _ in PAGES}
    pages = [p for p in cat['pages'] if p['file'] not in files]
    at = max([i + 1 for i, p in enumerate(pages) if p['category'] == 'lectures'] or [0])
    for k, (file, _, entry) in enumerate(PAGES):
        pages.insert(at + k, dict(file=file, category='newexercises', **entry))
    cat['pages'] = pages
    path.write_text(json.dumps(cat, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def main():
    sheets = render_sheets()
    update_catalog()
    for file, n, _ in PAGES:
        src = (SRC / file).read_text(encoding='utf-8')
        (ROOT / 'pages' / file).write_text(stack_html(fill(src, n, sheets)), encoding='utf-8')
        print('built', file)


if __name__ == '__main__':
    main()
