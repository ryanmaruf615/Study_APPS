"""'Given' box beside every task of the New Exercises: the data of the task, each value also in SI units
with powers of ten, the quantity asked for and the constants the solution uses.

Run once after editing the data below:  python tools/new_exercises/given_boxes.py
It rewrites the task panels of tools/new_exercises/new_exercise<n>_*.html (idempotent: an existing box is
replaced), then build with python tools/build_new_exercises.py.
"""
import glob
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))


def p(e):
    """10 to the power e, as HTML."""
    return f'10<sup>{str(e).replace("-", "−")}</sup>'


# constants (symbol, value in SI)
C0 = ('c<sub>0</sub>', f'2.998*{p(8)} m/s')
C3 = ('c', f'3*{p(8)} m/s')
MU0 = ('μ<sub>0</sub>', f'4π*{p(-7)} = 1.2566*{p(-6)} H/m')
EPS0 = ('ε<sub>0</sub>', f'8.854*{p(-12)} F/m')
Z0 = ('Z<sub>0</sub>', '376.73 Ω')
KB = ('k<sub>B</sub>', f'1.38*{p(-23)} J/K')
HP = ('h', f'6.626*{p(-34)} J*s')

# per task: given rows (symbol, as on the sheet, SI form or ''), asked (text), constants
G = {
    3: {
        'q1': ([('f', '20 MHz', f'2*{p(7)} Hz'), ('ε<sub>r</sub>', '9', ''), ('μ<sub>r</sub>', '1 (non-magnetic)', '')],
               'k, λ, Z, v<sub>p</sub>', [C0, Z0]),
        'q2': ([('f', '1 GHz', f'1*{p(9)} Hz'), ('ε', '5ε<sub>0</sub> (ε<sub>r</sub> = 5)', ''), ('μ', 'μ<sub>0</sub> (μ<sub>r</sub> = 1)', ''),
                ('σ', '0 (lossless)', ''), ('H', '2 e<sub>x</sub> cos(ωt − kz) A/m', 'amplitude 2 A/m')],
               'k and E(z,t)', [C0, MU0, EPS0]),
        'q3': ([('E', 'E<sub>0</sub>(e<sub>x</sub> + j e<sub>y</sub>) e<sup>j(ωt − k<sub>z</sub>z)</sup> V/m', ''),
                ('hint', 'j = e<sup>jπ/2</sup>', '')],
               'real field E(z,t)', []),
        'q4': ([('RHCP', '(1, −j)/√2', 'Jones vector'), ('LHCP', '(1, +j)/√2', 'Jones vector')],
               'show: RHCP + LHCP = linear', []),
        'q5': ([('f', '2.45 GHz', f'2.45*{p(9)} Hz'), ('σ', f'5.8*{p(5)} S/cm', f'5.8*{p(7)} S/m'), ('μ', 'μ<sub>0</sub> (copper)', ''),
                ('d', '3δ', '')],
               'wall thickness d', [MU0, EPS0]),
    },
    4: {
        'q1': ([('ε<sub>r1</sub>', '1 (air)', ''), ('ε<sub>r2</sub>', '4', ''), ('μ<sub>r</sub>', '1', ''), ('φ<sub>i</sub>', '0° (normal)', '')],
               'r and t', [Z0]),
        'q2': ([('f', '1 GHz', f'1*{p(9)} Hz (not needed)'), ('φ<sub>i</sub>', '40°', ''), ('ε<sub>r2</sub>', '5', ''), ('μ<sub>r2</sub>', '1', ''),
                ('wave', 'TM', '')],
               'r<sub>TM</sub>, t<sub>TM</sub>, φ<sub>B</sub>', [Z0]),
        'q3': ([('E<sub>i</sub>', 'E<sub>0</sub> e<sub>x</sub> e<sup>−j2πz</sup> e<sup>jωt</sup>', 'k = 2π rad/m, λ = 1 m'),
                ('medium 1', 'ε<sub>0</sub>, μ<sub>0</sub>', ''), ('medium 2', 'σ = ∞ (PEC)', 'r = −1'), ('z', '−0.5 m', '')],
               'H(z,t) at z = −0.5 m', [Z0]),
        'q4': ([('φ<sub>i</sub>', '45°', ''), ('wave', 'TE (E ⊥ plane)', ''), ('|E<sub>in</sub>|', '100 V/m', f'1*{p(2)} V/m'),
                ('f', '100 MHz', f'1*{p(8)} Hz'), ('ε<sub>r1</sub>, μ<sub>r1</sub>', '1, 1', ''), ('ε<sub>r2</sub>, μ<sub>r2</sub>', '9, 1', ''),
                ('P', '(1, 0, 1) m', '')],
               'E(P); |H<sub>i</sub>|, |H<sub>r</sub>|, |H<sub>t</sub>|', [C0, Z0]),
    },
    5: {
        'q1': ([('b', '5 cm', f'5*{p(-2)} m'), ('plates', 'PEC, air', ''), ('f', '10 GHz', f'1*{p(10)} Hz')],
               'f<sub>c,1</sub>; number of modes at 10 GHz', [C0]),
        'q1c': ([('b', '5 cm', f'5*{p(-2)} m'), ('f', '10 GHz', f'1*{p(10)} Hz')],
                'sketch of E<sub>y</sub> for TE<sub>1</sub>, TE<sub>2</sub>, TE<sub>3</sub>', []),
        'q1d': ([('b', '5 cm', f'5*{p(-2)} m'), ('ε<sub>r</sub>', '4', ''), ('μ<sub>r</sub>', '1', ''), ('f', '10 GHz', f'1*{p(10)} Hz')],
                'f<sub>c,1</sub> and number of modes again', [C0]),
        'q2': ([('f<sub>TEM</sub>', 'below 5 GHz', f'5*{p(9)} Hz'), ('n', '3.2', 'ε<sub>r</sub> = n² = 10.24'), ('μ<sub>r</sub>', '1', ''),
                ('l', '2 cm', f'2*{p(-2)} m'), ('f', 'f<sub>c</sub> of TM<sub>3</sub>', '')],
               'b; f<sub>c</sub>(TM<sub>3</sub>); attenuation of TM<sub>4</sub> in dB', [C0]),
    },
    6: {
        'q1': ([('a', '1.07 cm', f'1.07*{p(-2)} m'), ('b', '0.43 cm', f'4.3*{p(-3)} m'), ('filling', 'air', '')],
               'mode numbers and f<sub>c</sub>', [C0]),
        'q2': ([('a', '6 cm', f'6*{p(-2)} m'), ('b', '3 cm', f'3*{p(-2)} m'), ('f', '6 GHz', f'6*{p(9)} Hz'), ('filling', 'ε<sub>0</sub>, μ<sub>0</sub>', '')],
               'mode; propagates?; H components', [C0]),
        'q3': ([('a', '10 cm', f'1*{p(-1)} m'), ('b', '5 cm', f'5*{p(-2)} m'), ('filling', 'air', '')],
               'E or H?; mode; all field components', [C0, MU0]),
        'q4': ([('f', '2.45 GHz', f'2.45*{p(9)} Hz'), ('σ', '1 S/m', ''), ('ε<sub>r</sub>', '40', ''), ('μ', 'μ<sub>0</sub>', '')],
               'skin depth δ; loss tangent tan δ', [MU0, EPS0, C0]),
        'q5': ([('ε<sub>r</sub>′', '4.2', ''), ('tan δ', '0.018', f'1.8*{p(-2)}'), ('f', '2 GHz', f'2*{p(9)} Hz')],
               'complex ε<sub>r</sub>; conductivity σ', [EPS0]),
        'q6': ([('mode', 'TE<sub>10</sub>', ''), ('a', '0.048 m', f'4.8*{p(-2)} m'), ('b', '0.024 m', f'2.4*{p(-2)} m'),
                ('ε<sub>r</sub>', '2.4', ''), ('tan δ', '0.006', f'6*{p(-3)}'), ('f', '3 GHz', f'3*{p(9)} Hz'),
                ('ρ (Cu)', f'1.72*{p(-8)} Ωm', 'σ = 1/ρ = 5.81*' + p(7) + ' S/m')],
               'total attenuation α (dB/m)', [C0, MU0, Z0]),
    },
    7: {
        'q1': ([('n<sub>c</sub>', '1.5', ''), ('n<sub>s</sub>', '1.49', ''), ('λ<sub>1</sub>', '1 µm', f'1*{p(-6)} m'),
                ('λ<sub>2</sub>', '1.5 µm', f'1.5*{p(-6)} m')],
               'maximum thickness h for single-mode', []),
        'q2': ([('L', '10 km', f'1*{p(4)} m'), ('n<sub>c</sub>', '1.5', ''), ('Δt', '167 ns', f'1.67*{p(-7)} s'), ('signal', 'binary', 'M = 2')],
               'NA; maximum data rate C', [C3]),
        'q3': ([('λ', '1.5 µm', f'1.5*{p(-6)} m'), ('T', '300 K', ''), ('D', '17 ps/(nm*km)', f'1.7*{p(-5)} s/m²'),
                ('C', '500 Mbit/s', f'5*{p(8)} bit/s'), ('signal', 'binary', 'M = 2')],
               'maximum distance L', [KB, HP, C3]),
        'q4': ([('C', '10 Gbit/s', f'1*{p(10)} bit/s'), ('L', '40 km', f'4*{p(4)} m'), ('D', '17 ps/(nm*km)', f'1.7*{p(-5)} s/m²'),
                ('signal', 'binary', 'M = 2')],
               'maximum linewidth Δλ (nm)', []),
        'q5': ([('L<sub>SMF</sub>', '20 km', f'2*{p(4)} m'), ('D<sub>SMF</sub>', '17 ps/(nm*km)', ''), ('α<sub>SMF</sub>', '0.2 dB/km', ''),
                ('D<sub>DCF</sub>', '−80 ps/(nm*km)', ''), ('α<sub>DCF</sub>', '0.5 dB/km', '')],
               'loss of one span, dispersion fully compensated', []),
    },
}
PREFIXES = (f'k = {p(3)} · M = {p(6)} · G = {p(9)} · c = {p(-2)} · m = {p(-3)} · µ = {p(-6)} · '
            f'n = {p(-9)} · p = {p(-12)}').replace(' · ', '&nbsp;&nbsp;')


def box(rows, asked, consts):
    tr = ''.join(f'<tr><td class="s">{s}</td><td>{v}' + (f'<span class="si">= {si}</span>' if si and si[0].isdigit() else
                                                          (f'<span class="si">{si}</span>' if si else '')) + '</td></tr>'
                 for s, v, si in rows)
    cs = ''.join(f'<tr><td class="s">{s}</td><td>{v}</td></tr>' for s, v in consts)
    return ('<!--GIVEN--><aside class="gv-side"><div class="given">'
            f'<h5>Given</h5><table>{tr}</table>'
            f'<h5>Asked</h5><p>{asked}</p>'
            + (f'<h5>Constants</h5><table>{cs}</table>' if cs else '')
            + f'<p class="pre">{PREFIXES}</p></div></aside><!--/GIVEN-->')


def main():
    for n, tasks in G.items():
        path = glob.glob(os.path.join(HERE, f'new_exercise{n}_*.html'))[0]
        s = open(path, encoding='utf-8').read()
        # undo an earlier run (both layouts)
        s = re.sub(r'<div class="gv"><div class="gv-main">(.*?)</div><!--GIVEN-->.*?<!--/GIVEN--></div>(?=</section>)',
                   r'\1', s, flags=re.S)
        s = re.sub(r'<div class="gv-col"><!--GIVEN-->.*?<!--/GIVEN-->(.*?)</div><!--/gv-col-->', r'\1', s, flags=re.S)
        for t, (rows, asked, consts) in tasks.items():
            m = re.search(rf'(<section class="panel" id="tab-{t}">)(.*?)(</section>)', s, re.S)
            if not m:
                raise SystemExit(f'no panel tab-{t} in {path}')
            body, b = m.group(2), box(rows, asked, consts)
            cards = [c.start() for c in re.finditer(r'\n    <div class="card"', body)]
            if body.lstrip().startswith('<div class="grid">') and len(cards) >= 2:
                # two-column task: the box goes on top of the right-hand column
                end = body.rstrip().rfind('</div>')
                body = body[:cards[1]] + '<div class="gv-col">' + b + body[cards[1]:end] + '</div><!--/gv-col-->' + body[end:]
            else:
                # one-column task: the box sits on the right of the solution
                body = '<div class="gv"><div class="gv-main">' + body + '</div>' + b + '</div>'
            s = s[:m.start()] + m.group(1) + body + m.group(3) + s[m.end():]
        open(path, 'w', encoding='utf-8').write(s)
        print('given boxes:', os.path.basename(path), len(tasks))


if __name__ == '__main__':
    main()
