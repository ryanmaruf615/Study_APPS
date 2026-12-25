"""Build the 'official exercise' pages (questions exactly as on the professor's PDFs) from tools/official/*.html.

Each source file contains @@CSS@@ and @@JS@@ placeholders that are filled with the shared Exercise-4-style
stylesheet (tools/ex4style_css.html) and helper script (tools/ex4style_js.js). The catalog is updated
BEFORE the pages are written so a new page never shows up under "Other" on the dashboard.

Usage:  python tools/build_official_pages.py
"""
import json
import os
import sys
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stackfrac import stack_html  # noqa: E402  (stacked fractions)

ROOT = Path(__file__).resolve().parent.parent
TOOLS = ROOT / 'tools'
CSS = (TOOLS / 'ex4style_css.html').read_text(encoding='utf-8')
JS = (TOOLS / 'ex4style_js.js').read_text(encoding='utf-8')

# new official page -> (catalog entry, existing guide file to relabel, new data for that guide)
PAGES = {
    'exercise9_car_antenna.html': (
        {'slug': 'exercise-9', 'number': '9', 'title': 'Radiation Efficiency of a Car Antenna (Short Dipole)',
         'description': 'The professor\'s Exercise 9: 1.575 m steel antenna, short-dipole model, R_rad, R_L (skin effect) and efficiency at 1 MHz (3.6 %) and 20 MHz (76.7 %), efficiency-vs-frequency explorer, twists.',
         'tags': ['Interactive', 'Efficiency', 'Official question', 'Twists']},
        'exercise9_double_dipole_guide.html',
        {'slug': 'double-dipole-guide', 'number': '9x', 'title': 'Double Dipole — Extra Topic Guide (pattern multiplication)',
         'description': 'Not the official Exercise 9 (that is the car-antenna efficiency). Two-element arrays, nulls, pattern multiplication and 21 twists — useful background for Exercise 11.'}),
    'exercise10_cone_45.html': (
        {'slug': 'exercise-10', 'number': '10', 'title': 'Directivity of a 45° Conical Pattern',
         'description': 'The professor\'s Exercise 10: F = 1 for θ ≤ 45°, beam solid angle 2π(1 − cos45°), D0 = 6.83 (8.34 dBi), θ0 explorer and twists.',
         'tags': ['Interactive', 'Directivity', 'Official question', 'Twists']},
        'exercise10_conical_directivity_guide.html',
        {'slug': 'exercise-10-guide', 'number': '10', 'title': 'Conical Pattern Directivity — Extended Topic Guide',
         'description': 'General cone-directivity guide with other angles, patterns and 23 twists (the official 45° question has its own page).'}),
    'exercise12_cellular_downlink.html': (
        {'slug': 'exercise-12', 'number': '12', 'title': 'Cellular Downlink — 8 Users at 1 GHz',
         'description': 'The professor\'s Exercise 12: short-dipole gain 1.76 dBi, 32.97 dBm per channel, R_max = 41.2 km at −80 dBm, +6.02 dB to double the range, range halves at 2 GHz; link calculator and twists.',
         'tags': ['Interactive', 'Link budget', 'Official question', 'Twists']},
        'exercise12_link_budget_guide.html',
        {'slug': 'exercise-12-guide', 'number': '12', 'title': 'Friis Link Budget — Extended Topic Guide',
         'description': 'General link-budget guide with example numbers and 23 twists (the official 8-user downlink has its own page).'}),
    'exercise14_chamber_measurement.html': (
        {'slug': 'exercise-14', 'number': '14', 'title': 'Anechoic-Chamber Measurement — Gain & Aperture Efficiency',
         'description': 'The professor\'s Exercise 14: far field 4.17 m < 5 m, G_R = 26.0 dB, A_e = 31.3 cm² (TX) and 286.5 cm² (RX), aperture efficiency 58.4 %; measurement calculator and twists.',
         'tags': ['Interactive', 'Measurement', 'Official question', 'Twists']},
        'exercise14_antenna_measurement_guide.html',
        {'slug': 'exercise-14-guide', 'number': '14', 'title': 'Antenna Measurement — Extended Topic Guide',
         'description': 'General measurement guide with example numbers and 22 twists (the official chamber question has its own page).'}),
}

# extra practice sheets: new file -> (catalog entry, slug of the page it is listed after)
EXTRA = {
    'exercise2_twisted_questions.html': (
        {'slug': 'exercise-2-twisted', 'number': '2', 'title': 'Exercise 2 — Twisted Practice Questions (6)',
         'description': 'Six re-posed versions of Exercise 2: x − jy polarization, εr = 4 into vacuum, TE at 45°, a metal surface (Z from slide 3.6), the Brewster angle and a circular wave at glass — slide-cited solutions plus a slide check of the sheet.',
         'tags': ['Worked solution', 'Polarization', 'Interface', 'Twists']},
        'exercise-2'),
    'exercise_antenna_array_exam.html': (
        {'slug': 'exercise-array-exam', 'number': 'Arr', 'title': 'Antenna Array — Exam Exercise (N = 4, d = λ/2, α = −π/2)',
         'description': 'Exam-style array question: far-field distance 0.45 m, main beam at 60°, SLL −11.35 dB, HPBW, D0 = 4 and the dipole element factor — 8 slide-cited steps, a slide check of the sheet and a polar-plot explorer.',
         'tags': ['Interactive', 'Arrays', 'Exam practice', 'Worked solution']},
        'exercise-11-study-guide'),
    'exercise_supplementary_a_g.html': (
        {'slug': 'exercise-supplementary', 'number': 'S', 'title': 'Supplementary Exercises a–g (waves, interfaces, waveguides)',
         'description': 'Seven supplementary problems: plane wave fields and frequency, an oblique plane wave, the field at an interface, Brewster incidence, an evanescent mode, TM21 and a TE10 guide with a dielectric step — each solved with the slide formulas, with drawings and a calculator.',
         'tags': ['Worked solution', 'Plane waves', 'Interface', 'Waveguide']},
        'exercise-15'),
}


def main():
    cat_file = ROOT / 'catalog.json'
    cat = json.loads(cat_file.read_text(encoding='utf-8'))
    pages = [p for p in cat['pages'] if p['file'] not in PAGES and p['file'] not in EXTRA]
    for new_file, (entry, old_file, old_update) in PAGES.items():
        old = next(p for p in pages if p['file'] == old_file)
        old.update(old_update)
        idx = pages.index(old)
        pages.insert(idx, dict(file=new_file, category='exercises', **entry))
    for new_file, (entry, after) in EXTRA.items():
        idx = next(i for i, p in enumerate(pages) if p['slug'] == after)
        pages.insert(idx + 1, dict(file=new_file, category='exercises', **entry))
    cat['pages'] = pages
    cat_file.write_text(json.dumps(cat, ensure_ascii=False, indent=2), encoding='utf-8')
    for new_file in [*PAGES, *EXTRA]:
        src = (TOOLS / 'official' / new_file).read_text(encoding='utf-8')
        (ROOT / 'pages' / new_file).write_text(stack_html(src.replace('@@CSS@@', CSS).replace('@@JS@@', JS)), encoding='utf-8')
        print('built', new_file)


if __name__ == '__main__':
    main()
