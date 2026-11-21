"""Inject the "Full solution" pop-up window into every exercise page that has professor-twist questions.

The page's original content is never changed: the component is inserted just before </body> between
TWIST-MODAL:BEGIN / TWIST-MODAL:END markers, and re-running this script replaces only that block.

Solutions live in tools/twist_solutions/<page file stem>.js as a JavaScript array literal, one entry per
twist in on-page order. The complete, self-contained twisted question for each twist (shown at the top of the
window) lives in tools/twist_questions/<page file stem>.js as an array of HTML strings in the same order.
Solution entry fields (all optional):
  g   given data                        s   list of lines: "§Step title", "=equation", "!warning", or plain text
  r   result                            n   why / exam tip
  fix correction to the short answer shown on the card
For pages whose twists already contain a worked solution (mode "clone"), that solution is copied into
the window and the entry only adds extra lines / corrections.

Usage:  python tools/inject_twists.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = ROOT / 'pages'
SOLS = ROOT / 'tools' / 'twist_solutions'
QUESTIONS = ROOT / 'tools' / 'twist_questions'
TEMPLATE = (ROOT / 'tools' / 'twist_modal_template.html').read_text(encoding='utf-8')
BLOCK = re.compile(r'\n?<!-- TWIST-MODAL:BEGIN.*?<!-- TWIST-MODAL:END -->\n?', re.S)

# page file -> how to find its twist cards
CONFIG = {
    'exercise2_simulation.html': {'card': '#twistGrid .twist', 'title': 'h4', 'tag': '.num'},
    'exercise3_wire_grid_soil.html': {'card': '#twistGrid .twist', 'title': 'h4', 'tag': '.num'},
    'exercise4_simulation.html': {'card': '#twistGrid .twist', 'title': 'h4', 'tag': '.num', 'clone': '.solbox'},
    'exercise7_waveguide_mode.html': {'card': '#twistGrid .twist', 'title': 'h4', 'tag': '.num'},
    'exercise5_interface.html': {'card': '#twistGrid .twist', 'title': 'h4', 'tag': '.num'},
    'exercise6_waveguide_modes.html': {'card': '#twistGrid .twist', 'title': 'h4', 'tag': '.num'},
    'exercise9_car_antenna.html': {'card': '#twistGrid .twist', 'title': 'h4', 'tag': '.num'},
    'exercise10_cone_45.html': {'card': '#twistGrid .twist', 'title': 'h4', 'tag': '.num'},
    'exercise12_cellular_downlink.html': {'card': '#twistGrid .twist', 'title': 'h4', 'tag': '.num'},
    'exercise14_chamber_measurement.html': {'card': '#twistGrid .twist', 'title': 'h4', 'tag': '.num'},
    'Exercise6_extended.html': {'mode': 'pairs', 'start': 'h2#twist', 'stop': 'h2', 'q': 'h3', 'a': '.note',
                                'label': 'Question'},
    'exercise8_complete.html': {'card': '#twists .twist', 'title': '.twist-title', 'clone': '.twist-body',
                                'btnIn': '.twist-header'},
    'exercise11_complete.html': {'card': '#twists .twist', 'title': '.twist-title', 'clone': '.twist-body',
                                 'btnIn': '.twist-header'},
}
for stem in ['exercise8_parabolic_reflector_guide', 'exercise9_double_dipole_guide',
             'exercise10_conical_directivity_guide', 'exercise11_linear_array_guide',
             'exercise12_link_budget_guide', 'exercise13_finite_dipole_guide',
             'exercise14_antenna_measurement_guide', 'exercise15_rectangular_aperture_guide']:
    CONFIG[stem + '.html'] = {'card': '#twists .twist-card', 'title': '.tq', 'tag': '.tcat'}


def main():
    for name, cfg in CONFIG.items():
        page = PAGES / name
        html = page.read_text(encoding='utf-8')
        sol_file = SOLS / (page.stem + '.js')
        sol = sol_file.read_text(encoding='utf-8').strip() if sol_file.exists() else '[]'
        q_file = QUESTIONS / (page.stem + '.js')
        qst = q_file.read_text(encoding='utf-8').strip() if q_file.exists() else '[]'
        block = (TEMPLATE.replace('__CFG__', json.dumps(cfg, ensure_ascii=False))
                         .replace('__SOL__', sol)
                         .replace('__QST__', qst))
        html = BLOCK.sub('\n', html)
        idx = html.lower().rfind('</body>')
        if idx < 0:
            raise SystemExit(f'{name}: no </body>')
        html = html[:idx] + block + '\n' + html[idx:]
        page.write_text(html, encoding='utf-8')
        print(f'{name:48s} solutions: {"yes" if sol_file.exists() else "clone only"}   full questions: {"yes" if q_file.exists() else "no"}')


if __name__ == '__main__':
    main()
