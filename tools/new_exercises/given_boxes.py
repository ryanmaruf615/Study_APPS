"""'Given' box and 'Solution path' beside every task of the New Exercises: the data of the task, each value also in SI units
with powers of ten, the quantity asked for and the constants the solution uses.

Run once after editing the data below:  python tools/new_exercises/given_boxes.py
It rewrites the task panels of tools/new_exercises/new_exercise<n>_*.html (idempotent: an existing box is
replaced), then build with python tools/build_new_exercises.py.
"""
import glob
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from glance import G as GLANCE  # noqa: E402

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
               'wave number k, wavelength λ, wave impedance Z, phase velocity v<sub>p</sub>', [C0, Z0]),
        'q2': ([('f', '1 GHz', f'1*{p(9)} Hz'), ('ε', '5ε<sub>0</sub> (ε<sub>r</sub> = 5)', ''), ('μ', 'μ<sub>0</sub> (μ<sub>r</sub> = 1)', ''),
                ('σ', '0 (lossless)', ''), ('H', '2 e<sub>x</sub> cos(ωt − kz) A/m', 'amplitude 2 A/m')],
               'wave number k and electric field E(z,t)', [C0, MU0, EPS0]),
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
               'reflection coefficient r and transmission coefficient t', [Z0]),
        'q2': ([('f', '1 GHz', f'1*{p(9)} Hz (not needed)'), ('φ<sub>i</sub>', '40°', ''), ('ε<sub>r2</sub>', '5', ''), ('μ<sub>r2</sub>', '1', ''),
                ('wave', 'TM', '')],
               'reflection r<sub>TM</sub>, transmission t<sub>TM</sub>, Brewster angle φ<sub>B</sub>', [Z0]),
        'q3': ([('E<sub>i</sub>', 'E<sub>0</sub> e<sub>x</sub> e<sup>−j2πz</sup> e<sup>jωt</sup>', 'k = 2π rad/m, λ = 1 m'),
                ('medium 1', 'ε<sub>0</sub>, μ<sub>0</sub>', ''), ('medium 2', 'σ = ∞ (PEC)', 'r = −1'), ('z', '−0.5 m', '')],
               'magnetic field H(z,t) at z = −0.5 m', [Z0]),
        'q4': ([('φ<sub>i</sub>', '45°', ''), ('wave', 'TE (E ⊥ plane)', ''), ('|E<sub>in</sub>|', '100 V/m', f'1*{p(2)} V/m'),
                ('f', '100 MHz', f'1*{p(8)} Hz'), ('ε<sub>r1</sub>, μ<sub>r1</sub>', '1, 1', ''), ('ε<sub>r2</sub>, μ<sub>r2</sub>', '9, 1', ''),
                ('P', '(1, 0, 1) m', '')],
               'electric field E at P; magnetic amplitudes |H<sub>i</sub>| (incident), |H<sub>r</sub>| (reflected), |H<sub>t</sub>| (transmitted)', [C0, Z0]),
    },
    5: {
        'q1': ([('b', '5 cm', f'5*{p(-2)} m'), ('plates', 'PEC, air', ''), ('f', '10 GHz', f'1*{p(10)} Hz')],
               'cut-off frequency f<sub>c,1</sub> of the fundamental mode; number of modes at 10 GHz', [C0]),
        'q1c': ([('b', '5 cm', f'5*{p(-2)} m'), ('f', '10 GHz', f'1*{p(10)} Hz')],
                'sketch of E<sub>y</sub> for TE<sub>1</sub>, TE<sub>2</sub>, TE<sub>3</sub>', []),
        'q1d': ([('b', '5 cm', f'5*{p(-2)} m'), ('ε<sub>r</sub>', '4', ''), ('μ<sub>r</sub>', '1', ''), ('f', '10 GHz', f'1*{p(10)} Hz')],
                'cut-off frequency f<sub>c,1</sub> and number of modes again', [C0]),
        'q2': ([('f<sub>TEM</sub>', 'below 5 GHz', f'5*{p(9)} Hz'), ('n', '3.2', 'ε<sub>r</sub> = n² = 10.24'), ('μ<sub>r</sub>', '1', ''),
                ('l', '2 cm', f'2*{p(-2)} m'), ('f', 'f<sub>c</sub> of TM<sub>3</sub>', '')],
               'plate spacing b; cut-off frequency f<sub>c</sub> of TM<sub>3</sub>; attenuation A of TM<sub>4</sub> in dB', [C0]),
    },
    6: {
        'q1': ([('a', '1.07 cm', f'1.07*{p(-2)} m'), ('b', '0.43 cm', f'4.3*{p(-3)} m'), ('filling', 'air', '')],
               'mode numbers m, n and cut-off frequencies f<sub>c</sub>', [C0]),
        'q2': ([('a', '6 cm', f'6*{p(-2)} m'), ('b', '3 cm', f'3*{p(-2)} m'), ('f', '6 GHz', f'6*{p(9)} Hz'), ('filling', 'ε<sub>0</sub>, μ<sub>0</sub>', '')],
               'mode; does it propagate (f > f<sub>c</sub>)?; magnetic field components', [C0]),
        'q3': ([('a', '10 cm', f'1*{p(-1)} m'), ('b', '5 cm', f'5*{p(-2)} m'), ('filling', 'air', '')],
               'E or H?; mode; all field components', [C0, MU0]),
        'q4': ([('f', '2.45 GHz', f'2.45*{p(9)} Hz'), ('σ', '1 S/m', ''), ('ε<sub>r</sub>', '40', ''), ('μ', 'μ<sub>0</sub>', '')],
               'skin depth δ (penetration depth); loss tangent tan δ', [MU0, EPS0, C0]),
        'q5': ([('ε<sub>r</sub>′', '4.2', ''), ('tan δ', '0.018', f'1.8*{p(-2)}'), ('f', '2 GHz', f'2*{p(9)} Hz')],
               'complex relative permittivity ε<sub>r</sub> = ε<sub>r</sub>′ − jε<sub>r</sub>″; conductivity σ', [EPS0]),
        'q6': ([('mode', 'TE<sub>10</sub>', ''), ('a', '0.048 m', f'4.8*{p(-2)} m'), ('b', '0.024 m', f'2.4*{p(-2)} m'),
                ('ε<sub>r</sub>', '2.4', ''), ('tan δ', '0.006', f'6*{p(-3)}'), ('f', '3 GHz', f'3*{p(9)} Hz'),
                ('ρ (Cu)', f'1.72*{p(-8)} Ωm', 'σ = 1/ρ = 5.81*' + p(7) + ' S/m')],
               'total attenuation α = α<sub>d</sub> (dielectric) + α<sub>c</sub> (copper walls), in dB/m', [C0, MU0, Z0]),
    },
    7: {
        'q1': ([('n<sub>c</sub>', '1.5', ''), ('n<sub>s</sub>', '1.49', ''), ('λ<sub>1</sub>', '1 µm', f'1*{p(-6)} m'),
                ('λ<sub>2</sub>', '1.5 µm', f'1.5*{p(-6)} m')],
               'maximum core thickness h for single-mode operation', []),
        'q2': ([('L', '10 km', f'1*{p(4)} m'), ('n<sub>c</sub>', '1.5', ''), ('Δt', '167 ns', f'1.67*{p(-7)} s'), ('signal', 'binary', 'M = 2')],
               'numerical aperture NA; maximum data rate C', [C3]),
        'q3': ([('λ', '1.5 µm', f'1.5*{p(-6)} m'), ('T', '300 K', ''), ('D', '17 ps/(nm*km)', f'1.7*{p(-5)} s/m²'),
                ('C', '500 Mbit/s', f'5*{p(8)} bit/s'), ('signal', 'binary', 'M = 2')],
               'maximum transmission distance L', [KB, HP, C3]),
        'q4': ([('C', '10 Gbit/s', f'1*{p(10)} bit/s'), ('L', '40 km', f'4*{p(4)} m'), ('D', '17 ps/(nm*km)', f'1.7*{p(-5)} s/m²'),
                ('signal', 'binary', 'M = 2')],
               'maximum spectral linewidth Δλ of the source (nm)', []),
        'q5': ([('L<sub>SMF</sub>', '20 km', f'2*{p(4)} m'), ('D<sub>SMF</sub>', '17 ps/(nm*km)', ''), ('α<sub>SMF</sub>', '0.2 dB/km', ''),
                ('D<sub>DCF</sub>', '−80 ps/(nm*km)', ''), ('α<sub>DCF</sub>', '0.5 dB/km', '')],
               'total loss A<sub>span</sub> of one span (SMF + DCF), dispersion fully compensated', []),
    },
}
PREFIXES = (f'k = {p(3)} · M = {p(6)} · G = {p(9)} · c = {p(-2)} · m = {p(-3)} · µ = {p(-6)} · '
            f'n = {p(-9)} · p = {p(-12)}').replace(' · ', '&nbsp;&nbsp;')


# ---- Solution path: the order of the calculation, equations only ----
# node = (equation, result) or (equation, result, 1) for a parallel branch; ('#', label) starts a part
def _s(x):
    """tiny markup: a_b -> a<sub>b</sub> (b: one character, a number or capitals; braces for more), ^x -> <sup>x</sup>"""
    x = re.sub(r'_\{([^}]*)\}', r'<sub>\1</sub>', x)
    x = re.sub(r'_([0-9]+|[A-Z]{2,}(?![a-z])|[^\W_]|[″′])', r'<sub>\1</sub>', x)
    x = re.sub(r'\^\{([^}]*)\}', r'<sup>\1</sup>', x)
    x = re.sub(r'\^([−\-0-9]+)', r'<sup>\1</sup>', x)
    return x.replace('<sup>-', '<sup>−')


PATH = {
    3: {
        'q1': [('√(με) = √ε_r/c_0', 'non-magnetic'), ('k = 2πf√ε_r/c_0', '1.257 rad/m'), ('λ = 2π/k = c_0/(f√ε_r)', '5.00 m'),
               ('Z = Z_0/√ε_r', '125.6 Ω'), ('v_p = ω/k = c_0/√ε_r', '1.0*10^8 m/s')],
        'q2': [('H(z) = H_0 e^{−jkz} e_x', 'phasor'), ('E = curl H/(jωε)', 'lossless'), ('curl H = (0, ∂H_x/∂z, 0)', ''),
               ('E_y = −(k/(ωε))H_0 e^{−jkz}', ''), ('k/(ωε) = √(μ/ε) = Z', ''),
               ('E(z,t) = −Z H_0 cos(ωt − kz) e_y', '−337 cos(ωt − 46.86z) e_y V/m')],
        'q3': [('j = e^{jπ/2}', ''), ('E = E_0[e_x e^{jφ} + e_y e^{j(φ+π/2)}]', 'φ = ωt − k_z z'),
               ('E(z,t) = Re{E}', ''), ('cos(φ + π/2) = −sin φ', 'E_0 cos φ e_x − E_0 sin φ e_y')],
        'q4': [('E_R = (E_0/√2)(1, −j)', ''), ('E_L = (E_0/√2)(1, +j)', ''),
               ('E = E_R + E_L', '√2 E_0 (1, 0) ⇒ linear')],
        'q5': [('σ: S/cm → S/m (×100)', '5.8*10^7 S/m'), ('σ/(2πfε_0) ≫ 1 ?', 'good conductor'),
               ('δ = 1/√(πfμ_0σ)', '1.335 µm'), ('d = 3δ', '4.0 µm')],
    },
    4: {
        'q1': [('Z_1 = Z_0 ; Z_2 = Z_0/√ε_{r2}', ''), ('r = (1 − √ε_{r2})/(1 + √ε_{r2})', '−0.333'),
               ('t = 2/(1 + √ε_{r2})', '0.667')],
        'q2': [('cos φ_t = √(1 − (n_1/n_2)²sin²φ_i)', ''), ('r_TM = (n_1cos φ_t − n_2cos φ_i)/(n_1cos φ_t + n_2cos φ_i)', '−0.283'),
               ('t_TM = 2n_1cos φ_i/(n_1cos φ_t + n_2cos φ_i)', '0.574'), ('φ_B = tan^{−1}(n_2/n_1)', '65.9°')],
        'q3': [('H_1 = H_0(e^{−jkz} − r e^{+jkz}), r = −1', ''), ('e^{−jx} + e^{jx} = 2cos x', ''),
               ('H(z,t) = (2E_0/Z_0)cos(kz)cos(ωt) e_y', 'final formula'), ('k = 2π, z = −0.5 m', '−(2E_0/Z_0)cos(ωt) e_y')],
        'q4': [('cos φ_t = √(1 − (n_1/n_2)²sin²φ_i)', ''), ('r_TE, t_TE in n_1, n_2', '−0.610 ; 0.390'),
               ('k_i•r = k_1(z sin φ_i − x cos φ_i)', '0 rad', 1), ('k_r•r = k_1(z sin φ_i + x cos φ_i)', '2.964 rad', 1),
               ('E(P) = E_0[e^{−jk_i•r} + r_TE e^{−jk_r•r}]', '160.4 V/m ∠3.85°'),
               ('|H| = n|E|/Z_0', '0.265 ; 0.162 ; 0.311 A/m')],
    },
    5: {
        'q1': [('f_{c,m} = m*c_0/(2b)', 'f_{c,1} = 3.0 GHz'), ('f > f_{c,m} ⇒ m < 2bf/c_0', 'TE_1, TE_2, TE_3'),
               ('k_{z,m} = √((2πf/c_0)² − (mπ/b)²)', '199.9 ; 167.7 ; 91.6 rad/m')],
        'q1c': [('E_y = E_0 sin(mπx/b)', 'm half-waves across b')],
        'q1d': [('f_{c,m} = m*c_0/(2b√ε_r)', 'f_{c,1} = 1.5 GHz'), ('m < 2bf√ε_r/c_0', 'TE_1 … TE_6')],
        'q2': [('b ≤ c_0/(2f_{TEM})', '3.0 cm'), ('f_{c,3} = 3f_{TEM}/n', '4.69 GHz'),
               ('k_{z,4} = −j√7*π/b ⇒ α = √7π/b', ''), ('A = 8.686√7*π*l/b', '48.2 dB')],
    },
    6: {
        'q1': [('count half-waves along x (m) and y (n)', 'TE_02, TE_20'), ('f_c = (c_0/2)*√((m/a)² + (n/b)²)', ''),
               ('TE_20: f_c = c_0/a', '28.04 GHz', 1), ('TE_02: f_c = c_0/b', '69.77 GHz', 1)],
        'q2': [('closed loops ⇒ H of a TM mode', ''), ('count half-waves', 'TM_11'),
               ('f_c = (c_0/2)*√(1/a² + 1/b²)', '5.59 GHz < 6 GHz ✓'),
               ('k = 2πf/c_0', '125.7 rad/m'), ('k_c² = (π/a)² + (π/b)²', '13708 1/m²'),
               ('k_z = √(k² − k_c²)', '45.6 rad/m'), ('λ_g = 2π/k_z', '13.8 cm'),
               ('H_x, H_y from slide 5.23 ; H_z = 0', '')],
        'q3': [('E ends ⊥ on the walls ⇒ E field', ''), ('count half-waves', 'TE_01'),
               ('E_x = E_0 sin(πy/b) e<sup>−jk<sub>z</sub>z</sup>', ''), ('H = (j/(ωμ_0))*curl E', ''),
               ('(curl E)_y = ∂E_x/∂z', 'H_y = (k_z/(ωμ_0))E_0 sin(πy/b)…', 1),
               ('(curl E)_z = −∂E_x/∂y', 'H_z = −j(π/(bωμ_0))E_0 cos(πy/b)…', 1)],
        'q4': [('tan δ = σ/(2πfε_0ε_r)', '0.183'), ('ω√(με/2) = 2πf√ε_r/(c_0√2)', '229.5 1/m'),
               ('√(√(1 + tan²δ) − 1)', '0.1292'), ('α = 229.5*0.1292', '29.65 1/m'), ('δ = 1/α', '33.7 mm')],
        'q5': [('ε_r = ε_r′(1 − j tan δ)', '4.2 − j0.0756'), ('σ = 2πf ε_0 ε_r′ tan δ', '8.41*10^{−3} S/m')],
        'q6': [('f_c = c_0/(2a√ε_r)', '2.017 GHz'), ('λ = c_0/(f√ε_r) ; √(1 − (f_c/f)²)', '0.0645 m ; 0.740'),
               ('α_d = 27.26 tan δ/(λ√(1 − (f_c/f)²))', '3.42 dB/m', 1),
               ('R_s = √(πfμ_0ρ) ; Z = Z_0/√ε_r', '0.0143 Ω ; 243.2 Ω', 1), ('α_c = 8.686R_s(1 + (2b/a)(f_c/f)²)/(bZ√(1 − (f_c/f)²))', '0.042 dB/m', 1),
               ('α = α_d + α_c', '3.46 dB/m')],
    },
    7: {
        'q1': [('NA = √(n_c² − n_s²)', '0.1729'), ('V = h*k_0*NA ≤ π', 'single-mode'), ('k_0 = 2π/λ', ''),
               ('h ≤ λ/(2*NA) = λ/0.3458', 'formula for h'),
               ('λ = 1 µm', '2.89 µm', 1), ('λ = 1.5 µm', '4.34 µm', 1)],
        'q2': [('Δt = (L*n_c/c)*(n_c − n_s)/n_s', 'solve for n_s'), ('n_s = n_c/(1 + cΔt/(L*n_c))', '1.4950'),
               ('NA = √(n_c² − n_s²)', '0.122'),
               ('C = 2B ; B ≈ 0.44/Δt', ''), ('C = 0.88/Δt', '5.27 Mbit/s')],
        'q3': [('Δλ = λ²k_{B}T/(hc)', '46.9 nm'), ('B = C/2', '250 MHz'), ('Δt = 0.44/B', '1.76 ns'),
               ('L = Δt/(D*Δλ)', '2.2 km')],
        'q4': [('B = C/2', '5 GHz'), ('Δt = 0.44/B', '88 ps'), ('Δλ = Δt/(D*L)', '0.13 nm')],
        'q5': [('L_SMF*D_SMF + L_DCF*D_DCF = 0', 'L_DCF = −L_SMF*D_SMF/D_DCF'), ('L_DCF', '4.25 km', 1),
               ('A = α*L', 'A_SMF = 4.0 dB ; A_DCF = 2.125 dB'), ('A_{span} = A_SMF + A_DCF', '6.13 dB')],
    },
}


# symbols that first appear in the solution path (not in Given): shown as a key under the path
PATH_KEYS = {
    3: {'q1': 'ω angular frequency ; n refractive index ; k wave number ; λ wavelength ; Z wave impedance ; v_p phase velocity',
        'q2': 'k wave number ; Z wave impedance ; E_y y-component of E ; e^{jωt} time factor (Re{…} gives the real field)',
        'q3': 'φ phase (= ωt − k_z z) ; e_x, e_y unit vectors ; Re{…} real part (instantaneous field)',
        'q4': 'E_R right-hand wave ; E_L left-hand wave ; (1, ±j) Jones vectors',
        'q5': 'σ/(2πfε_0) good-conductor test ; δ skin depth ; d wall thickness'},
    4: {'q1': 'Z_1, Z_2 wave impedances of medium 1 and 2 ; Z_0 free-space impedance ; r reflection coefficient ; t transmission coefficient',
        'q2': 'n_1, n_2 refractive indices (n = √ε_r) ; φ_t angle of the transmitted wave ; r_TM, t_TM TM coefficients ; φ_B Brewster angle',
        'q3': 'k wave number ; r = −1 reflection at a perfect conductor ; H_0 = E_0/Z_0 incident H amplitude ; Z_0 free-space impedance',
        'q4': 'n_1, n_2 refractive indices ; k_1 wave number in medium 1 ; φ_t transmission angle ; r_TE, t_TE TE coefficients ; k_i•r, k_r•r phases at the point r'},
    5: {'q1': 'f_{c,m} cut-off frequency of mode m ; k wave number ; k_{z,m} propagation constant along z',
        'q1c': 'E_y transverse electric field ; m mode number (number of half-waves)',
        'q1d': 'f_{c,m} cut-off frequency of mode m',
        'q2': 'f_{c,m} cut-off frequency ; f_{TEM} TEM-only limit ; k_{z,4} propagation constant of TM_4 ; β phase constant ; α attenuation constant ; A attenuation in dB'},
    6: {'q1': 'm, n half-waves along x and y ; f_c cut-off frequency',
        'q2': 'f_c cut-off frequency ; k wave number ; k_c cut-off wave number ; k_z propagation constant ; λ_g guide wavelength',
        'q3': 'E_x x-component of E ; k_z propagation constant ; curl(E) curl of E (Faraday: curl E = −jωμ_0H) ; H_y, H_z components of H',
        'q4': 'ω angular frequency ; tan&nbsp;δ loss tangent ; α attenuation constant ; δ skin depth',
        'q5': 'ε_r″ imaginary part of ε_r ; σ conductivity',
        'q6': 'f_c cut-off frequency ; λ wavelength in the filling ; λ_c cut-off wavelength ; α_d dielectric loss ; ρ resistivity of copper ; R_s surface resistance ; α_c wall (copper) loss ; Z wave impedance of the filling'},
    7: {'q1': 'NA numerical aperture ; V normalized frequency ; k_0 = 2π/λ wave number in vacuum ; h core thickness',
        'q2': 'c speed of light ; n_s cladding index ; NA numerical aperture ; B bandwidth ; C data rate ; M number of signal levels',
        'q3': 'Δλ spectral linewidth of the LED ; B bandwidth ; Δt largest allowed pulse broadening ; L transmission distance ; h Planck constant ; k_{B} Boltzmann constant',
        'q4': 'B bandwidth ; Δt largest allowed pulse broadening ; Δλ linewidth of the source',
        'q5': 'L_DCF length of DCF needed ; A_{span} loss of one span in dB ; α attenuation per km'},
}


def key_html(txt):
    rows = []
    for part in txt.split(' ; '):
        m = re.match(r'^([^\s,]+(?:,\s*[^\s,]+)*(?:\s=\s\S+)?)\s+(.*)$', part)
        sym, name = (m.group(1), m.group(2)) if m else (part, '')
        rows.append(f'<tr><td class="s">{_s(sym)}</td><td>{_s(name)}</td></tr>')
    return '<h5 class="k">Symbols</h5><table class="key">' + ''.join(rows) + '</table>'


def path_html(nodes, key=''):
    items = []
    for nd in nodes:
        if nd[0] == '#':
            items.append(f'<li class="hd">{_s(nd[1])}</li>')
            continue
        eq, res = _s(nd[0]), _s(nd[1])
        cls = ' class="par"' if len(nd) > 2 and nd[2] else ''
        items.append(f'<li{cls}><span class="pe">{eq}</span>' + (f'<span class="pr">→ {res}</span>' if res else '') + '</li>')
    return '<div class="path"><h5>Solution path</h5><ol>' + ''.join(items) + '</ol>' + (key_html(key) if key else '') + '</div>'


# what each symbol stands for (shown above its value); per-exercise entries win
NAMES = {
    'f': 'frequency', 'ε<sub>r</sub>': 'relative permittivity', 'μ<sub>r</sub>': 'relative permeability',
    'σ': 'conductivity', 'ε': 'permittivity', 'μ': 'permeability', 'H': 'magnetic field', 'E': 'electric field',
    'hint': 'hint from the sheet', 'RHCP': 'right-hand circular polarization', 'LHCP': 'left-hand circular polarization',
    'd': 'wall thickness', 'ε<sub>r1</sub>': 'relative permittivity, medium 1 (air)', 'ε<sub>r2</sub>': 'relative permittivity, medium 2',
    'μ<sub>r2</sub>': 'relative permeability, medium 2', 'φ<sub>i</sub>': 'angle of incidence', 'wave': 'polarization of the wave',
    'E<sub>i</sub>': 'incident electric field', 'medium 1': 'material in front of the plane', 'medium 2': 'material of the plane',
    'z': 'position on the z-axis', '|E<sub>in</sub>|': 'amplitude of the incident E-field',
    'ε<sub>r1</sub>, μ<sub>r1</sub>': 'material of medium 1', 'ε<sub>r2</sub>, μ<sub>r2</sub>': 'material of medium 2',
    'P': 'point where E is asked', 'plates': 'plate material and filling', 'f<sub>TEM</sub>': 'only TEM up to this frequency',
    'n': 'refractive index of the filling', 'l': 'length of the waveguide', 'a': 'waveguide width (broad side)',
    'b': 'waveguide height (narrow side)', 'filling': 'material inside the waveguide', 'ε<sub>r</sub>′': 'real part of ε<sub>r</sub>',
    'tan δ': 'loss tangent', 'mode': 'propagating mode', 'ρ (Cu)': 'resistivity of the copper walls',
    'n<sub>c</sub>': 'refractive index of the core', 'n<sub>s</sub>': 'refractive index of the cladding',
    'λ<sub>1</sub>': 'wavelength, case i)', 'λ<sub>2</sub>': 'wavelength, case ii)', 'λ': 'centre wavelength of the LED',
    'L': 'fibre length', 'Δt': 'pulse broadening (spread in arrival time)', 'signal': 'signal type (M = number of levels)',
    'T': 'temperature of the LED', 'D': 'chromatic dispersion parameter of the SSMF', 'C': 'data rate (bit rate)',
    'L<sub>SMF</sub>': 'length of the standard single-mode fibre', 'D<sub>SMF</sub>': 'dispersion of the SMF',
    'α<sub>SMF</sub>': 'attenuation of the SMF', 'D<sub>DCF</sub>': 'dispersion of the dispersion-compensating fibre',
    'α<sub>DCF</sub>': 'attenuation of the DCF',
    # constants
    'c<sub>0</sub>': 'speed of light in vacuum', 'c': 'speed of light (rounded)', 'μ<sub>0</sub>': 'permeability of vacuum',
    'ε<sub>0</sub>': 'permittivity of vacuum', 'Z<sub>0</sub>': 'wave impedance of free space', 'k<sub>B</sub>': 'Boltzmann constant',
    'h': 'Planck constant',
}
NAMES_EX = {
    3: {'d': 'wall thickness of the oven', 'μ': 'permeability'},
    5: {'b': 'spacing between the plates', 'f': 'operating frequency', 'l': 'length of the filled waveguide'},
    6: {'ε<sub>r</sub>': 'relative permittivity (of the steak / filling)'},
    7: {},
}


def name_of(n, sym):
    return NAMES_EX.get(n, {}).get(sym) or NAMES.get(sym, '')


def box(rows, asked, consts, path='', n=0):
    def nm(sym):
        t = name_of(n, sym)
        return f'<span class="nm">{t}</span>' if t else ''
    tr = ''.join(f'<tr><td class="s">{s}</td><td>{nm(s)}{v}' + (f'<span class="si">= {si}</span>' if si and si[0].isdigit() else
                                                          (f'<span class="si">{si}</span>' if si else '')) + '</td></tr>'
                 for s, v, si in rows)
    cs = ''.join(f'<tr><td class="s">{s}</td><td>{nm(s)}{v}</td></tr>' for s, v in consts)
    return ('<!--GIVEN--><aside class="gv-side"><div class="given">'
            f'<h5>Given</h5><table>{tr}</table>'
            f'<h5>Asked</h5><p>{asked}</p>'
            + (f'<h5>Constants</h5><table>{cs}</table>' if cs else '')
            + f'<p class="pre">{PREFIXES}</p></div>{path}</aside><!--/GIVEN-->')


def _balanced(s, i):
    depth = 0
    for mm in re.finditer(r'<div\b|</div>', s[i:]):
        depth += 1 if mm.group(0) == '<div' else -1
        if depth == 0:
            return i + mm.end()
    raise ValueError('unbalanced div')


def glance_html(lines):
    rows = []
    for eq, note in lines:
        if eq == '→':
            rows.append(f'<tr class="r"><td colspan="2">→ {_s(note)}</td></tr>')
        elif eq == '#':
            rows.append(f'<tr class="h"><td colspan="2">{_s(note)}</td></tr>')
        else:
            rows.append(f'<tr><td class="e">{_s(eq)}</td><td class="n">{_s(note)}</td></tr>')
    return ('<!--GLANCE--><div class="glance"><h5>Derivation at a glance</h5><table>' + ''.join(rows)
            + '</table></div><!--/GLANCE-->')



# ---- multi-part tasks: the path follows the parts in order ('#', label) ----
PATH[3]['q1'] = [('#', 'i) wave number'), ('k = 2πf√ε_r/c_0', '1.257 rad/m'), ('#', 'ii) wavelength'), ('λ = 2π/k', '5.00 m'),
                 ('#', 'iii) impedance'), ('Z = Z_0/√ε_r', '125.6 Ω'), ('#', 'iv) phase velocity'), ('v_p = 2πf/k', '1.0*10^8 m/s')]
PATH[4]['q1'] = [('Z_2 = Z_0/√ε_{r2}', 'Z_1 = Z_0'), ('#', 'r'), ('r = (1 − √ε_{r2})/(1 + √ε_{r2})', '−0.333'),
                 ('#', 't'), ('t = 2/(1 + √ε_{r2})', '0.667')]
PATH[4]['q2'] = [('#', 'φ_t'), ('sin φ_t = (n_1/n_2) sin φ_i', 'φ_t = 16.71°'), ('#', 'r_TM'),
                 ('r_TM = (n_1cosφ_t − n_2cosφ_i)/(n_1cosφ_t + n_2cosφ_i)', '−0.283'), ('#', 't_TM'),
                 ('t_TM = 2n_1cosφ_i/(n_1cosφ_t + n_2cosφ_i)', '0.574'), ('#', 'Brewster'), ('φ_B = tan^{−1}(n_2/n_1)', '65.9°')]
PATH[4]['q4'] = [('#', '1 angle'), ('k_1 = 2πf/c_0', '2.096 rad/m'), ('cos φ_t = √(1 − (n_1/n_2)² sin²φ_i)', '0.9718'),
                 ('#', '2 r_TE'), ('r_TE = (n_1cosφ_i − n_2cosφ_t)/(…)', '−0.610'), ('#', '3 t_TE'), ('t_TE = 2n_1cosφ_i/(…)', '0.390'),
                 ('#', '4 E at P'), ('E(P) = E_0[e^{−jk_i•r} + r_TE e^{−jk_r•r}]', '160.4 V/m ∠3.85°'),
                 ('#', '5 |H|'), ('|H| = n|E|/Z_0', '0.265 ; 0.162 ; 0.311 A/m')]
PATH[5]['q1'] = [('#', 'a) fundamental mode'), ('f_{c,1} = c_0/(2b)', '3.0 GHz'), ('#', 'b) modes at 10 GHz'),
                 ('m < 2bf/c_0', '3.34 ⇒ m = 1, 2, 3'), ('k_{z,m} = √((2πf/c_0)² − (mπ/b)²)', '199.9 ; 167.7 ; 91.6 rad/m')]
PATH[5]['q1d'] = [('#', 'a) fundamental mode'), ('f_{c,1} = c_0/(2b√ε_r)', '1.5 GHz'), ('#', 'b) modes at 10 GHz'),
                  ('m < 2bf√ε_r/c_0', '6.67 ⇒ m = 1 … 6')]
PATH[5]['q2'] = [('#', 'a) spacing'), ('b ≤ c_0/(2f_TEM)', '3.0 cm'), ('#', 'b) TM_3 cut-off'), ('f_{c,3} = 3c_0/(2bn)', '4.69 GHz'),
                 ('#', 'c) TM_4 attenuation'), ('k_{z,4} = √(k² − (4π/b)²), k = 3π/b', 'α = 277.3 1/m'), ('A = 8.686*α*l', '48.2 dB')]
PATH[6]['q1'] = [('#', 'read the pictures'), ('left: m = 0, n = 2', 'TE_02'), ('right: m = 2, n = 0', 'TE_20'),
                 ('#', 'TE_20'), ('f_c = c_0/a', '28.04 GHz'), ('#', 'TE_02'), ('f_c = c_0/b', '69.77 GHz')]
PATH[6]['q5'] = [('#', '1) ε_r'), ('ε_r″ = ε_r′*tan δ', '0.0756'), ('ε_r = ε_r′(1 − j tan δ)', '4.2 − j0.0756'),
                 ('#', '2) σ'), ('σ = 2πfε_0ε_r″', '8.41*10^{−3} S/m')]


def main():
    for n, tasks in G.items():
        path = glob.glob(os.path.join(HERE, f'new_exercise{n}_*.html'))[0]
        s = open(path, encoding='utf-8').read()
        # undo an earlier run (both layouts)
        s = re.sub(r'<div class="gv"><div class="gv-main">(.*?)</div><!--GIVEN-->.*?<!--/GIVEN--></div>(?=</section>)',
                   r'\1', s, flags=re.S)
        s = re.sub(r'<div class="gv-col">(.*?)<!--GIVEN-->.*?<!--/GIVEN-->(.*?)</div><!--/gv-col-->', r'\1\2', s, flags=re.S)
        s = re.sub(r'<!--GLANCE-->.*?<!--/GLANCE-->', '', s, flags=re.S)
        for t, (rows, asked, consts) in tasks.items():
            m = re.search(rf'(<section class="panel" id="tab-{t}">)(.*?)(</section>)', s, re.S)
            if not m:
                raise SystemExit(f'no panel tab-{t} in {path}')
            body = m.group(2)
            if t in GLANCE.get(n, {}):
                i = body.find('<div class="steps">')
                if i != -1:
                    j = _balanced(body, i)
                    body = body[:j] + glance_html(GLANCE[n][t]) + body[j:]
            b = box(rows, asked, consts, path_html(PATH[n][t], PATH_KEYS.get(n, {}).get(t, '')) if t in PATH.get(n, {}) else '', n)
            cards = [c.start() for c in re.finditer(r'\n    <div class="card"', body)]
            if body.lstrip().startswith('<div class="grid">') and len(cards) >= 2:
                # two-column task: the box goes on top of the right-hand column
                end = body.rstrip().rfind('</div>')
                right = body[cards[1]:end]
                if 'class="figcap"' in right:
                    # the sheet's figure belongs next to the question: figure first, then Given and path
                    body = body[:cards[1]] + '<div class="gv-col">' + right + b + '</div><!--/gv-col-->' + body[end:]
                else:
                    body = body[:cards[1]] + '<div class="gv-col">' + b + right + '</div><!--/gv-col-->' + body[end:]
            else:
                # one-column task: the box sits on the right of the solution
                body = '<div class="gv"><div class="gv-main">' + body + '</div>' + b + '</div>'
            s = s[:m.start()] + m.group(1) + body + m.group(3) + s[m.end():]
        open(path, 'w', encoding='utf-8').write(s)
        print('given boxes:', os.path.basename(path), len(tasks))


if __name__ == '__main__':
    main()
