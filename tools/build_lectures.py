"""Build the lecture pages (one per slide deck) from tools/lectures/L<n>.html.
The catalog entry is written BEFORE the page, so a new page never shows up under "Other".
usage: python tools/build_lectures.py            (builds every L<n>.html that exists)"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'lectures')

LECTURES = {
    '1': ('lecture1_maxwell.html', 'lecture-1', 'Lecture 1 — Materials & Maxwell’s Equations',
          'Slides 1.1–1.58 (new Part 1 deck, WS 2026/27): HF engineering & transmission media, notation, fields, Coulomb’s law and flux, permittivity & permeability, currents, the four Maxwell equations in integral and differential form, static fields and free space — with every figure.',
          ['Slides', 'Maxwell', 'Figures']),
    '2': ('lecture2_waves.html', 'lecture-2', 'Lecture 2 — Electromagnetic Waves',
          'Slides 2.1–2.32 (new Part 2 deck, WS 2026/27): wave equation, plane waves, TEM, Poynting vector and its magnitude, wave parameters, polarization, waves in lossy media, skin depth — with every figure of the slides.',
          ['Slides', 'Plane waves', 'Figures']),
    '3': ('lecture3_interfaces.html', 'lecture-3', 'Lecture 3 — Boundary Conditions & Interfaces',
          'Slides 3.1–3.22 (new Part 3 deck, WS 2026/27): boundary conditions, normal incidence, PEC and good conductors, wire-grid polarizer example, oblique incidence TE/TM, Fresnel equations, critical and Brewster angle — with every figure.',
          ['Slides', 'Interfaces', 'Figures']),
    '4': ('lecture4_parallel_plate.html', 'lecture-4', 'Lecture 4 — Waveguides: Parallel-Plate Guide',
          'Slides 4.1–4.23 (new Part 4 deck, WS 2026/27): rectangular and dielectric waveguides, parallel-plate TE and TM modes, field patterns and simulations, dispersion relation, cut-off, TM0 = TEM — with every figure.',
          ['Slides', 'Waveguides', 'Figures']),
    '5': ('lecture5_rectangular.html', 'lecture-5', 'Lecture 5 — Rectangular Waveguides',
          'Slides 5.1–5.30 (new Part 5 deck, WS 2026/27): waveguide sizes, transverse fields from Ez/Hz, TE and TM modes, cut-off frequencies, dispersion diagram, field patterns, ohmic and dielectric losses, loss tangent — with every figure.',
          ['Slides', 'Waveguides', 'Figures']),
    '6': ('lecture6_optical_waveguides.html', 'lecture-6', 'Lecture 6 — Optical Waveguides',
          'Slides 6.1–6.62 (new Part 6 deck, WS 2026/27): optical communication system, fibre attenuation, history, fibre types, dielectric slab waveguide (guided modes, characteristic equations, number of modes), attenuation, modal dispersion and numerical aperture, bandwidth and bit rate, single-mode fibre, chromatic dispersion, dispersion compensation, WDM — with every figure.',
          ['Slides', 'Optical fibres', 'Figures']),
    '7': ('lecture7_antenna_basics.html', 'lecture-7', 'Lecture 7 — Antenna Design 1: Parameters & Dipoles',
          'Slides 7.1–7.48: antenna types, field regions, Poynting vector, radiation pattern, HPBW, directivity, efficiency, gain, ideal and short dipole.',
          ['Slides', 'Antennas']),
    '8': ('lecture8_arrays_links.html', 'lecture-8', 'Lecture 8 — Antenna Design 2: Impedance, Arrays, Link Budget',
          'Slides 8.1–8.44: input impedance, radiation and loss resistance, double dipole, array factor, linear and phased arrays, effective aperture, Friis equation.',
          ['Slides', 'Arrays']),
    '9': ('lecture9_dipoles_apertures.html', 'lecture-9', 'Lecture 9 — Finite Dipoles, Image Theory, Apertures',
          'Slides 9.1–9.41: finite-length dipoles, space factor, HPBW/directivity table, line sources, image theory, quarter-wave monopole, aperture antennas.',
          ['Slides', 'Apertures']),
}

CATEGORY = {'id': 'lectures', 'name': 'Professor’s Lecture Slides',
            'blurb': 'Read first: the professor’s 9 slide decks, slide by slide — every equation, figure and example. Only these equations are used in the exercises.'}


def update_catalog(numbers):
    path = os.path.join(ROOT, 'catalog.json')
    cat = json.load(open(path, encoding='utf-8'))
    if not any(c['id'] == 'lectures' for c in cat['categories']):
        cat['categories'].insert(0, CATEGORY)
    by_file = {p['file']: p for p in cat['pages']}
    for n in numbers:
        file, slug, title, desc, tags = LECTURES[n]
        entry = {'file': file, 'slug': slug, 'category': 'lectures', 'title': title,
                 'description': desc, 'tags': tags, 'number': n}
        if file in by_file:
            by_file[file].update(entry)
        else:
            # keep lectures together, in deck order, before every other page
            lec = [(i, p) for i, p in enumerate(cat['pages']) if p['category'] == 'lectures']
            later = [i for i, p in lec if int(p.get('number') or 0) > int(n)]
            idx = min(later) if later else max([i + 1 for i, _ in lec] or [0])
            cat['pages'].insert(idx, entry)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(cat, f, ensure_ascii=False, indent=2)
        f.write('\n')


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mulstar import star_html  # noqa: E402  (multiplication as *)
from stackfrac import stack_html  # noqa: E402  (stacked fractions)


def main():
    template = open(os.path.join(SRC, 'template.html'), encoding='utf-8').read()
    numbers = [n for n in LECTURES if os.path.exists(os.path.join(SRC, f'L{n}.html'))]
    update_catalog(numbers)
    for n in numbers:
        file, slug, title, *_ = LECTURES[n]
        body = open(os.path.join(SRC, f'L{n}.html'), encoding='utf-8').read()
        html = stack_html(star_html(template.replace('@@TITLE@@', title).replace('@@DECK@@', n).replace('@@BODY@@', body)))
        with open(os.path.join(ROOT, 'pages', file), 'w', encoding='utf-8') as f:
            f.write(html)
        print('built', file)


if __name__ == '__main__':
    main()
