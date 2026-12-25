"""Given box + solution path beside every calculation task of the OLD exercises (as in New Exercises 3-7).

    python tools/old_given.py            # hand-made pages in pages/ and the sources in tools/official/
Idempotent: an earlier box is taken out before the new one goes in.  Run tools/build_official_pages.py after it.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'new_exercises'))
from given_boxes import p, C0, MU0, EPS0, Z0, PREFIXES, _s, path_html  # noqa: E402

C3 = ('c', f'3*{p(8)} m/s', 'speed of light (rounded)')
C0n = (C0[0], C0[1], 'speed of light in vacuum')
MU0n = (MU0[0], MU0[1], 'permeability of vacuum')
EPS0n = (EPS0[0], EPS0[1], 'permittivity of vacuum')
Z0n = (Z0[0], Z0[1], 'wave impedance of free space')

# task: (rows [(symbol, name, value as on the sheet, SI form or '')], asked, constants, path [(eq, result[, branch])], symbols)
T = {}

# ---------------- Exercise 2 (hand page) ----------------
T['pages/exercise2_simulation.html'] = {
    'a': ([('E_i', 'incident electric field', 'E_0(x + jy) e^{j(ωt − k_z z)}', '')],
          'real-valued field Re{E_i}', [],
          [('j = e^{jπ/2}', 'j as a phase'), ('E_i = E_0 x e^{−jk_z z} + E_0 y e^{j(π/2 − k_z z)}', 'e^{jωt} dropped'),
           ('Re{e^{jφ}} = cos φ', ''), ('cos(π/2 − x) = sin x', ''),
           ('Re{E_i} = E_0 x cos(k_z z) + E_0 y sin(k_z z)', 'circular')], ''),
    'b': ([('E', 'electric field (linear, x only)', 'E_0 x e^{−jk_z z}', 'E_y = 0'), ('μ, ε', 'material of the medium', 'μ, ε', '')],
          'magnetic field H and wave impedance Z', [],
          [('curl E = −jωμH', 'Faraday'), ('(curl E)_y = ∂E_x/∂z', 'only term left'), ('∂E_x/∂z = −jk_z E_x', ''),
           ('H_y = (k_z/(ωμ)) E_0 e^{−jk_z z}', ''), ('Z = E_x/H_y = ωμ/k_z', ''), ('k_z = ω√(με)', ''), ('Z = √(μ/ε)', '')], ''),
    'c': ([('Z_1', 'wave impedance, medium 1', 'Z_1', ''), ('Z_2', 'wave impedance, medium 2', 'Z_2', ''),
           ('z = 0', 'position of the interface', 'boundary', '')],
          'reflection coefficient r and transmission coefficient t', [],
          [('1 + r = t', 'tangential E continuous'), ('(1 − r)/Z_1 = t/Z_2', 'tangential H continuous'),
           ('r = (Z_2 − Z_1)/(Z_2 + Z_1)', ''), ('t = 2Z_2/(Z_1 + Z_2)', '')], ''),
}

# ---------------- Exercise 3 (hand page) ----------------
_ex3a = [('σ', 'conductivity of region II (rod wall)', '(0, ∞, 0)', 'σ_x = 0, σ_y = ∞, σ_z = 0'),
         ('region I', 'material in front of the wall', 'vacuum (ε_0, μ_0)', ''),
         ('E_i', 'incident electric field', '(E_{x0} x + E_{y0} y) e^{−jk_0 z}', '')]
T['pages/exercise3_wire_grid_soil.html'] = {
    'a1': (_ex3a, 'what σ = (0, ∞, 0) means; r and t for the x- and y-parts', [Z0n],
           [('J = σE per component', ''), ('σ_y = ∞, J_y finite', 'E_y = 0 ⇒ Z_{2,y} = 0'),
            ('r_y = (0 − Z_0)/(0 + Z_0)', 'r_y = −1, t_y = 0'), ('σ_x = 0 ⇒ Z_{2,x} = Z_0', ''),
            ('r_x = 0, t_x = 1', 'x-part passes')], ''),
    'a2': (_ex3a, 'E and H in regions I and II', [Z0n],
           [('E_{I,x} = E_{x0} e^{−jk_0 z}', 'passes'), ('E_{I,y} = E_{y0}(e^{−jk_0 z} − e^{+jk_0 z})', 'r_y = −1'),
            ('= −2jE_{y0} sin(k_0 z)', 'standing wave'), ('H from curl E = −jωμ_0 H', ''),
            ('E_{II} = E_{x0} e^{−jk_0 z} x', 'E_y = 0')], ''),
    'b1': ([('f', 'frequency', '100 MHz', f'1*{p(8)} Hz'), ('φ_i', 'angle of incidence', '40°', ''),
            ('region 1', 'material in front of the soil', 'free space', ''), ('ε_r', 'relative permittivity of the soil', '3', ''),
            ('μ_r', 'relative permeability', '1', '')],
           'r_{TE}, t_{TE}, r_{TM}, t_{TM}', [Z0n],
           [('Z_2 = Z_0/√ε_r', '217.7 Ω'), ('n_2 = √ε_r', '1.732'), ('sin φ_t = (n_1/n_2) sin φ_i', 'φ_t = 21.78°'),
            ('cos φ_i, cos φ_t', '0.7660; 0.9286'),
            ('r_{TE} = (Z_2cosφ_i − Z_1cosφ_t)/(Z_2cosφ_i + Z_1cosφ_t)', '−0.355', 1), ('t_{TE} = 1 + r_{TE}', '0.645', 1),
            ('r_{TM} = (Z_2cosφ_t − Z_1cosφ_i)/(Z_2cosφ_t + Z_1cosφ_i)', '−0.177', 1),
            ('t_{TM} = 2Z_2cosφ_i/(Z_2cosφ_t + Z_1cosφ_i)', '0.679', 1)], ''),
    'b2': ([('f', 'frequency', '100 MHz', f'1*{p(8)} Hz'), ('ε_r', 'relative permittivity of the soil', '3', ''),
            ('σ', 'conductivity of the soil', f'3*{p(-4)} S/m', '')],
           'attenuation α and skin depth δ', [EPS0n, MU0n],
           [('ω = 2πf', f'6.283*10^8 1/s'), ('σ/(ωε)', '0.018 ≪ 1 ⇒ low-loss dielectric'),
            ('α = ω√(με/2) [√(1 + (σ/(ωε))²) − 1]^{1/2}', '0.0326 Np/m'), ('δ = 1/α', '30.7 m')], ''),
}

# ---------------- Exercise 4 (hand page) ----------------
_ex4 = [('b', 'spacing between the plates', '5 cm', f'5*{p(-2)} m'), ('filling', 'material between the plates', 'air', ''),
        ('wave', 'wave type', 'TE, E only along y', '')]
T['pages/exercise4_simulation.html'] = {
    'a': (_ex4, 'cut-off frequency of the fundamental mode', [C3],
          [('f_{c,m} = m/(2b√(με))', 'parallel plates'), ('m = 1', 'fundamental'), ('f_{c,1} = c/(2b)', '3 GHz')], ''),
    'b': (_ex4 + [('f', 'operating frequency', '10 GHz', f'1*{p(10)} Hz')], 'modes that propagate at 10 GHz', [C3],
          [('f_{c,m} = m*f_{c,1}', 'm*3 GHz'), ('f_{c,m} < f', 'propagation rule'), ('m < f/f_{c,1} = 3.33', 'm = 1, 2, 3')], ''),
    'd': (_ex4 + [('ε_r', 'relative permittivity of the new filling', '4', ''), ('f', 'operating frequency', '10 GHz', f'1*{p(10)} Hz')],
          'new cut-off frequencies and modes at 10 GHz', [C3],
          [('√(με) = √(μ_rε_r)/c', '√ε_r = 2'), ('f_{c,m} = m*c/(2b√ε_r)', 'm*1.5 GHz'), ('f_{c,1}', '1.5 GHz'),
           ('m < f/f_{c,1} = 6.67', 'm = 1 … 6')], ''),
}

# ---------------- Exercise 5 (hand page) ----------------
_ex5b = [('θ_i', 'angle of incidence', '53.13°', 'sin θ_i = 0.8; cos θ_i = 0.6'), ('n_1', 'refractive index, medium 1', '2', ''),
         ('n_2', 'refractive index, medium 2', '1.7 (then 1.5)', ''), ('μ_r', 'relative permeability', '1 (both media)', ''),
         ('E_i', 'incident E-field (x, y, z)', '(0.8, 1, 0.6)*E_0', 'TE part 1*E_0; TM part 1*E_0')]
T['pages/exercise5_interface.html'] = {
    'a': ([('n_{glass}', 'refractive index of glass', '1.5', ''), ('n_{air}', 'refractive index of air', '1', '')],
          'critical angle θ_c', [],
          [('n_1 sin θ_i = n_2 sin θ_t', 'Snell'), ('θ_t = 90°', 'grazing'), ('sin θ_c = n_2/n_1', '0.6667'), ('θ_c = arcsin(0.6667)', '41.81°')], ''),
    'fres': (_ex5b, 'transmission angle and Fresnel coefficients (n_2 = 1.7)', [Z0n],
             [('sin θ_t = (n_1/n_2) sin θ_i', '0.9412 ⇒ θ_t = 70.25°'), ('Z = Z_0/n', 'Z_1 = 188.5 Ω, Z_2 = 221.8 Ω'),
              ('r_{TE} = (Z_2cosθ_i − Z_1cosθ_t)/(Z_2cosθ_i + Z_1cosθ_t)', '+0.3525', 1), ('t_{TE} = 1 + r_{TE}', '1.3525', 1),
              ('r_{TM} = (Z_2cosθ_t − Z_1cosθ_i)/(Z_2cosθ_t + Z_1cosθ_i)', '−0.2029', 1),
              ('t_{TM} = 2Z_2cosθ_i/(Z_2cosθ_t + Z_1cosθ_i)', '1.4152', 1)], ''),
    'n15': (_ex5b, 'what happens for n_2 = 1.5', [],
            [('sin θ_t = (n_1/n_2) sin θ_i', '1.067 > 1'), ('θ_c = arcsin(n_2/n_1)', '48.59° < 53.13° ⇒ total reflection'),
             ('k_x = n_1k_0 sin θ_i', '1.6k_0 > k_2 = 1.5k_0'), ('k_{z2} = √(k_2² − k_x²) = −jα', ''),
             ('α = k_0√(1.6² − 1.5²)', '0.557k_0'), ('1/α', '0.286λ_0 (evanescent)')], ''),
}

# ---------------- Exercise 6 (hand page) ----------------
T['pages/exercise6_waveguide_modes.html'] = {
    'fc': ([('a', 'waveguide width (broad side)', '1.07 cm', f'1.07*{p(-2)} m'), ('b', 'waveguide height (narrow side)', '0.43 cm', f'4.3*{p(-3)} m'),
            ('filling', 'material inside the guide', 'air', ''), ('modes', 'the three lowest TE modes', 'TE_{10}, TE_{20}, TE_{01}', '')],
           'cut-off frequency of each mode', [C3],
           [('f_{c,mn} = (c/2)√((m/a)² + (n/b)²)', 'air'), ('f_{c,10} = c/(2a)', '14.02 GHz', 1), ('f_{c,20} = 2c/(2a)', '28.04 GHz', 1),
            ('f_{c,01} = c/(2b)', '34.88 GHz', 1)], ''),
}

# ---------------- Exercise 7 (hand page) ----------------
T['pages/exercise7_waveguide_mode.html'] = {
    'b': ([('picture', 'field shown in the figure', 'E_y only; one half-sine across x', ''), ('b', 'side along x', 'b', ''),
           ('walls', 'wall material', 'perfect conductor (PEC)', '')],
          'E_y(x, z) and H from Faraday', [],
          [('E_y = E_0 sin(πx/b) e^{−jβz}', 'from the picture'), ('curl E = −jωμ_0 H', 'Faraday'),
           ('∂E_y/∂z = −jβE_y', ''), ('H_x = −(β/(ωμ_0)) E_0 sin(πx/b) e^{−jβz}', '', 1),
           ('H_z = j(π/(ωμ_0 b)) E_0 cos(πx/b) e^{−jβz}', '', 1), ('H_y = 0', '', 1)], ''),
    'c': ([('picture', 'field shown in the figure', 'E_y only; one half-sine along x, constant along y', ''), ('b', 'side along x', 'b', '')],
          'which mode it is and its cut-off', [C0n],
          [('E_z = 0', 'TE mode'), ('half-waves along x', 'm = 1'), ('half-waves along y', 'n = 0'), ('f_c = c_0/(2b)', 'TE_{10}')], ''),
    'num': ([('b', 'side along x (WR-90)', '2.286 cm', f'2.286*{p(-2)} m'), ('a', 'side along y (WR-90)', '1.016 cm', f'1.016*{p(-2)} m'),
             ('f', 'frequency', '10 GHz', f'1*{p(10)} Hz'), ('filling', 'material inside the guide', 'air', '')],
            'f_c, β, λ_g, Z_{TE} of TE_{10}', [C3, Z0n],
            [('f_{c,10} = c_0/(2b)', '6.56 GHz'), ('k_0 = 2πf/c_0', '209.4 1/m'), ('k_c = π/b', '137.4 1/m'),
             ('β = √(k_0² − k_c²)', '158.0 1/m'), ('λ_g = 2π/β', '3.98 cm'), ('Z_{TE} = Z_0 k_0/β', '499 Ω')], ''),
}

# ---------------- Exercise 9 (official) ----------------
_ex9 = [('l', 'antenna length', '1.575 m', ''), ('d', 'wire diameter', '0.159 cm', f'1.59*{p(-3)} m'),
        ('a', 'wire radius a = d/2', '0.0795 cm', f'7.95*{p(-4)} m'), ('σ', 'conductivity of steel', f'2*{p(6)} S/m', ''),
        ('μ', 'permeability', 'μ_0', '')]
_ex9path = lambda f, lam, ll, rr, rs, rli, rls, e: [
    ('λ = c/f', lam), ('l/λ', ll), ('R_{rad,s} = 20π²(l/λ)²', rr), ('R_s = √(ωμ_0/(2σ))', rs),
    ('R_{L,i} = (l/(2πa))*R_s', rli), ('R_{L,s} = R_{L,i}/3', rls), ('ε_{rad} = R_{rad,s}/(R_{rad,s} + R_{L,s})', e)]
T['tools/official/exercise9_car_antenna.html'] = {
    'a': (_ex9 + [('f', 'frequency, part a', '1 MHz', f'1*{p(6)} Hz')], 'radiation efficiency ε_{rad} at 1 MHz (short dipole)', [C3, MU0n],
          _ex9path('1 MHz', '300 m', '5.25*10^{−3} ≪ 0.1', '5.44*10^{−3} Ω', '1.405*10^{−3} Ω', '0.443 Ω', '0.148 Ω', '3.6 % (−14.5 dB)'), ''),
    'b': (_ex9 + [('f', 'frequency, part b', '20 MHz', f'2*{p(7)} Hz')], 'radiation efficiency ε_{rad} at 20 MHz (short dipole)', [C3, MU0n],
          _ex9path('20 MHz', '15 m', '0.105 ≈ 0.1', '2.176 Ω', '6.283*10^{−3} Ω', '1.981 Ω', '0.660 Ω', '76.7 % (−1.15 dB)'), ''),
}

# ---------------- Exercise 10 (official) ----------------
T['tools/official/exercise10_cone_45.html'] = {
    'sol': ([('F(θ)', 'normalized radiation intensity', '1 for 0° ≤ θ ≤ 45°; 0 for 45° < θ ≤ 180°', ''),
             ('φ', 'azimuth', 'pattern does not depend on φ', '')],
            'directivity D_0', [],
            [('Ω_A = ∫∫F(θ) sin θ dθ dφ', 'beam solid angle'), ('Ω_A = 2π ∫_0^{π/4} sin θ dθ', 'F = 1 only in the cone'),
             ('Ω_A = 2π(1 − cos45°)', '1.840 sr'), ('D_0 = 4π/Ω_A', '6.83 (8.34 dBi)')], ''),
}

# ---------------- Exercise 12 (official) ----------------
_ex12 = [('P_{BS}', 'transmit power of the base station', '42 dBm', '15.85 W'), ('users', 'number of mobile systems', '8', ''),
         ('f', 'carrier frequency', '1 GHz', f'1*{p(9)} Hz'), ('G_{BS}', 'gain of the base-station array', '10 dB', ''),
         ('MS antenna', 'antenna of the mobile station', 'short lossless dipole', ''),
         ('P_{min}', 'minimum received power', '−80 dBm', '')]
T['tools/official/exercise12_cellular_downlink.html'] = {
    'a': (_ex12, 'gain of a lossless short dipole', [],
          [('F(θ) = sin θ', ''), ('Ω_A = ∫∫sin²θ sin θ dθ dφ', '8π/3'), ('D_0 = 4π/Ω_A', '1.5'), ('G = D_0 (lossless)', '1.76 dBi')], ''),
    'b': (_ex12, 'power per user channel P_{ch} in dBm', [],
          [('P_{ch} = P_{BS}/8', ''), ('10log(8)', '9.03 dB'), ('P_{ch} = 42 − 9.03', '32.97 dBm (1.98 W)')], ''),
    'c': (_ex12, 'maximum distance R_{max}', [C3],
          [('L_{fs,max} = P_{ch} + G_{BS} + G_{MS} − P_{min}', '124.73 dB'), ('λ = c/f', '0.3 m'),
           ('L_{fs} = 20log(4πR/λ)', 'solve for R'), ('4πR/λ = 10^{L_{fs}/20}', '1.724*10^6'), ('R = (λ/(4π))*10^{L_{fs}/20}', '41.2 km')], ''),
    'de': (_ex12 + [('2R', 'part d: double distance', '2R_{max}', ''), ('f′', 'part e: new frequency', '2 GHz', f'2*{p(9)} Hz')],
           'extra MS gain for 2R; R_{max} at 2 GHz', [],
           [('L_{fs} ∝ 20log(R)', ''), ('20log(2)', '6.02 dB more G_{MS} (7.78 dBi)'), ('λ′ = λ/2', '0.15 m'),
            ('R_{max} ∝ λ', '41.2/2 = 20.6 km')], ''),
}

# ---------------- Exercise 14 (official) ----------------
_ex14 = [('P_T', 'transmitter power', '10 dBm', ''), ('G_T', 'transmitter gain', '16.4 dB', ''), ('r', 'distance', '5 m', ''),
         ('D', 'diameter of the receiver', '250 mm', '0.25 m'), ('f', 'frequency', '10 GHz', f'1*{p(10)} Hz'),
         ('P_R', 'measured received power', '−14 dBm', '')]
T['tools/official/exercise14_chamber_measurement.html'] = {
    'a': (_ex14, 'far-field condition', [C3],
          [('λ = c/f', '0.03 m'), ('r_{ff} = 2D²/λ', '4.17 m'), ('r > r_{ff}', '5 m > 4.17 m ✓')], ''),
    'b': (_ex14, 'gain of the receiving antenna G_R', [C3],
          [('P_R = P_T + G_T + G_R − L_{fs}', 'Friis in dB'), ('L_{fs} = 20log(4πr/λ)', '66.42 dB'),
           ('G_R = P_R − P_T − G_T + L_{fs}', '26.0 dB ≈ 400')], ''),
    'c': (_ex14, 'effective areas A_{e,T} and A_{e,R}', [C3],
          [('G_T = 10^{16.4/10}', '43.65'), ('A_e = Gλ²/(4π)', ''), ('A_{e,T}', '3.13*10^{−3} m²', 1), ('A_{e,R}', '2.87*10^{−2} m²', 1)], ''),
    'd': (_ex14, 'aperture efficiency ε_{ap} of the receiver', [],
          [('A = πD²/4', '0.0491 m²'), ('ε_{ap} = A_{e,R}/A', '58.4 %')], ''),
}

# ---------------- Linear array exam (official) ----------------
T['tools/official/exercise_antenna_array_exam.html'] = {
    'sol': ([('f', 'operating frequency', '3 GHz', f'3*{p(9)} Hz'), ('N', 'number of elements', '4', ''),
             ('d', 'element spacing (z-axis)', 'λ/2', ''), ('Δl', 'ideal dipole length', 'λ/20', ''),
             ('α', 'progressive phase shift', '−π/2 = −90°', ''), ('I_{in}', 'total feed current', '4 A', '')],
            'λ, k, i_n, r_{ff}, |AF(θ)|, θ_m, SLL, HPBW, D_0, F(θ_m)', [C3],
            [('λ = c/f', '0.1 m'), ('k = 2π/λ', '62.83 rad/m ⇒ kd = π'), ('i_n = I_{in}/N', '1 A each'),
             ('r_{ff} = 2D²/λ, D = 1.5λ', '0.45 m'), ('ψ = kd cos θ + α', ''), ('|AF| = (1/N)|sin(Nψ/2)/sin(ψ/2)|', ''),
             ('kd cos θ_m + α = 0', 'θ_m = 60°'), ('SLL = 20log(0.2706)', '−11.35 dB'), ('|AF|² = 0.5', 'HPBW = 30.9°'),
             ('D_0 ≈ 2Nd/λ', '4 (6.02 dBi)'), ('F = EF*AF, EF = sin θ', 'F(60°) = −1.25 dB')], ''),
}

# ---------------- Supplementary a-g (official) ----------------
T['tools/official/exercise_supplementary_a_g.html'] = {
    'a': ([('Z', 'wave impedance of the medium', '150 Ω', ''), ('E', 'electric field (phasor)', '10 e^{−j4πz} e_x V/m', 'amplitude 10 V/m'),
           ('μ', 'permeability', 'μ_0', '')], 'H, frequency f, E(z,t)', [MU0n],
          [('k = 4π rad/m', 'read from e^{−jkz}'), ('H = (1/Z) e_z × E', '0.0667 e^{−j4πz} e_y A/m'),
           ('Z = ωμ/k ⇒ ω = kZ/μ_0', '1.5*10^9 rad/s'), ('f = ω/(2π)', '238.7 MHz'),
           ('E(z,t) = Re{E e^{jωt}}', '10 cos(1.5*10^9 t − 4πz) e_x V/m')], ''),
    'b': ([('E(0)', 'field at r = 0', '3 e_y V/m', ''), ('k̂', 'propagation direction', '(1/√2)(e_x + e_z)', ''),
           ('ω', 'angular frequency', f'2π*{p(8)} rad/s', 'f = 100 MHz'), ('medium', 'where the wave travels', 'free space', '')],
          'E(r) and E(r,t)', [C0n],
          [('k = ω/c_0', '2.094 rad/m'), ('k = k*k̂', '1.481(e_x + e_z) rad/m'), ('E_0•k = 0', 'TEM ✓'),
           ('E(r) = E_0 e^{−jk•r}', '3 e^{−j1.481(x + z)} e_y V/m'), ('E(r,t) = Re{E e^{jωt}}', '3 cos(2π*10^8 t − 1.481(x + z)) e_y')], ''),
    'c': ([('medium 1', 'material in front of the surface', 'free space', ''), ('ε_{r2}', 'relative permittivity, medium 2', '9', ''),
           ('μ_2', 'permeability, medium 2', 'μ_0', ''), ('|E_i|', 'amplitude of the incident wave', '25 V/m', ''),
           ('f', 'frequency', '37.5 MHz', f'3.75*{p(7)} Hz'), ('z', 'points asked', '−1 m and +1 m', '')],
          'E and H at z = −1 m and z = +1 m', [C3, Z0n],
          [('λ_0 = c/f', '8 m'), ('k_1 = 2π/λ_0', 'π/4 rad/m'), ('k_2 = n_2k_1', '3π/4 rad/m'), ('Z_2 = Z_0/n_2', '125.58 Ω'),
           ('r = (Z_2 − Z_1)/(Z_2 + Z_1)', '−0.5'), ('t = 1 + r', '0.5'),
           ('E_x(−1) = 25(e^{−jk_1z} + r e^{+jk_1z})', '27.95 V/m ∠71.6°', 1), ('H_y(−1)', '0.0742 A/m ∠18.4°', 1),
           ('E_x(+1) = 12.5 e^{−jk_2z}', '−8.84 − j8.84 V/m', 1), ('H_y(+1) = E_x/Z_2', '−0.0704 − j0.0704 A/m', 1)], ''),
    'd': ([('medium 1', 'material in front', 'free space', ''), ('ε_r', 'relative permittivity, medium 2', '3', ''),
           ('μ', 'permeability, medium 2', 'μ_0', ''), ('φ_i', 'angle of incidence', '60°', ''),
           ('wave', 'polarization from the figure', 'TM (E in the plane of incidence)', '')],
          'r_{TM}, t_{TM} and the tangential E-field', [Z0n],
          [('sin φ_t = (n_1/n_2) sin φ_i', '0.5 ⇒ φ_t = 30°'), ('Z_2 = Z_0/√ε_r', '217.5 Ω'),
           ('r_{TM} = (Z_2cosφ_t − Z_1cosφ_i)/(…)', '0 (Brewster)'), ('t_{TM} = 2Z_2cosφ_i/(Z_2cosφ_t + Z_1cosφ_i)', '1/√3'),
           ('E_{tan} = E_0 cos φ', '0.5 E_0 on both sides')], ''),
    'e': ([('b', 'spacing between the plates', '3 cm', f'3*{p(-2)} m'), ('filling', 'material between the plates', 'air', ''),
           ('mode', 'mode', 'TE_1', ''), ('l', 'length of the guide', '1 cm', f'1*{p(-2)} m'), ('f', 'frequency', '2.5 GHz', f'2.5*{p(9)} Hz')],
          'attenuation of TE_1 over 1 cm', [C3],
          [('f_{c,1} = c/(2b)', '5 GHz > 2.5 GHz ⇒ cut off'), ('k = 2πf/c', '52.36 rad/m'), ('k_c = π/b', '104.72 rad/m'),
           ('k_z = √(k² − k_c²)', '−j90.69 1/m'), ('e^{−90.69*0.01}', '0.404'), ('20log(0.404)', '−7.88 dB')], ''),
    'f': ([('a', 'waveguide width', '10 cm', '0.1 m'), ('b', 'waveguide height', '5 cm', '0.05 m'),
           ('filling', 'material inside', 'ε_0, μ_0 (air)', ''), ('picture', 'field shown', 'mode picture on the sheet', '')],
          'mode, magnetic field components, cut-off frequency', [C3],
          [('count half-waves', 'm = 2, n = 1 ⇒ TM_{21}'), ('k_x = mπ/a, k_y = nπ/b', '62.83 1/m each'), ('k_c² = k_x² + k_y²', '7896 1/m²'),
           ('H_x, H_y from slide 5.23', 'H_z = 0'), ('f_c = (c/2)√((m/a)² + (n/b)²)', '4.24 GHz')], ''),
    'g': ([('z < 0', 'material, region 1', 'ε_1, μ_0', ''), ('z > 0', 'material, region 2', 'ε_0, μ_0', ''),
           ('a > b', 'guide dimensions', 'a > b', ''), ('wave', 'direction', '+z', '')],
          'fields in both regions for the lowest mode (TE_{10})', [],
          [('lowest mode: TE_{10}', 'f_c = c/(2a√ε_r)'), ('β = √(ω²με − (π/a)²)', 'β_1, β_2'),
           ('E_y = E_0 sin(πx/a)[e^{−jβ_1z} + r e^{+jβ_1z}]', 'region 1'), ('E_y = tE_0 sin(πx/a) e^{−jβ_2z}', 'region 2'),
           ('1 + r = t; β_1(1 − r) = β_2 t', 'E_y, H_x continuous'), ('r = (β_1 − β_2)/(β_1 + β_2)', 't = 2β_1/(β_1 + β_2)')], ''),
}

# ---------------- Twisted questions to Exercise 2 (official) ----------------
T['tools/official/exercise2_twisted_questions.html'] = {
    'q1': ([('E_i', 'incident electric field', 'E_0(x − jy) e^{j(ωt − kz)}', ''), ('k', 'wave number', 'ω√(μ_0ε_0)', '')],
           'real components, polarization, rotation', [],
           [('−j = e^{−jπ/2}', ''), ('E_x = E_0 cos(ωt − kz)', ''), ('E_y = E_0 cos(ωt − kz − π/2)', '= E_0 sin(ωt − kz)'),
            ('Jones vector (1, −j)', 'right-hand circular'), ('original (1, +j)', 'opposite rotation')], ''),
    'q2': ([('ε_r', 'relative permittivity, region I', '4', ''), ('μ_r', 'relative permeability', '1', ''),
            ('E_i', 'incident electric field', 'E_0 x e^{j(ωt − k_1z)}', ''), ('region II', 'material behind the interface', 'vacuum', '')],
           'H, Z_1, r and t', [Z0n],
           [('curl E = −jωμ_0 H', 'Faraday'), ('H = (E_0/Z_1) e^{−jk_1z} e_y', ''), ('Z_1 = Z_0/√ε_r', '188.4 Ω'),
            ('r = (Z_2 − Z_1)/(Z_2 + Z_1)', '1/3'), ('t = 2Z_2/(Z_1 + Z_2)', '4/3')], ''),
    'q3': ([('φ_i', 'angle of incidence', '45°', ''), ('medium 1', 'material in front', 'vacuum', ''),
            ('ε_{r2}', 'relative permittivity, medium 2', '4 (n_2 = 2)', ''), ('μ_r', 'relative permeability', '1', ''),
            ('wave', 'polarization', 'TE', '')],
           'φ_t, r_{TE}, t_{TE}; check 1 + r = t', [Z0n],
           [('sin φ_t = (n_1/n_2) sin φ_i', '0.3536 ⇒ φ_t = 20.7°'), ('Z_2 = Z_0/n_2', '188.4 Ω'),
            ('r_{TE} = (Z_2cosφ_i − Z_1cosφ_t)/(Z_2cosφ_i + Z_1cosφ_t)', '−0.451'), ('t_{TE} = 1 + r_{TE}', '0.549')], ''),
    'q4': ([('σ', 'conductivity, region II', f'{p(6)} S/m', ''), ('ε_r, μ_r', 'material, region II', '1, 1', ''),
            ('f', 'frequency', '1 GHz', f'1*{p(9)} Hz'), ('region I', 'material in front', 'vacuum', '')],
           'check good conductor; Z_2; r and |r|', [EPS0n, MU0n, Z0n],
           [('ωε_0', '0.0556 S/m'), ('σ/(ωε_0)', '1.8*10^7 ≫ 1'), ('Z_2 = √(jωμ/σ) = (1 + j)√(ωμ/(2σ))', '(0.0628 + j0.0628) Ω'),
            ('r = (Z_2 − Z_0)/(Z_2 + Z_0)', '|r| = 0.9997 ≈ 1')], ''),
    'q5': ([('ε_{r1}', 'relative permittivity, air', '1', ''), ('ε_{r2}', 'relative permittivity, glass', '9 (n_2 = 3)', ''),
            ('μ_r', 'relative permeability', '1', ''), ('wave', 'polarization', 'TM', '')],
           'Brewster angle φ_B, φ_t, t_{TM}', [Z0n],
           [('φ_B = tan^{−1}√(ε_2/ε_1)', '71.57°'), ('sin φ_t = (n_1/n_2) sin φ_B', '0.3162 ⇒ φ_t = 18.43°'),
            ('Z_2 = Z_0/n_2', '125.6 Ω'), ('t_{TM} = 2Z_2cosφ_i/(Z_2cosφ_t + Z_1cosφ_i)', '1/3; r_{TM} = 0')], ''),
    'q6': ([('E_i', 'incident wave (left-hand circular)', 'E_0(x + jy) e^{−jkz}', ''), ('medium 1', 'material in front', 'vacuum', ''),
            ('n_2', 'refractive index, medium 2', '1.5', ''), ('incidence', 'direction', 'normal', '')],
           'r, reflected field, its polarization', [Z0n],
           [('E_x, E_y see the same Z_1, Z_2', 'same r'), ('Z_2 = Z_0/n_2', '251.2 Ω'), ('r = (Z_2 − Z_1)/(Z_2 + Z_1)', '−0.2'),
            ('t = 1 + r', '0.8'), ('E_r = r E_0(x + jy) e^{+jkz}', 'circular, travels −z, hand reversed')], ''),
}

# ------------------------------------------------------------------------------------------
CSS_BEGIN, CSS_END = '<!-- OLDGIVEN-CSS:BEGIN -->', '<!-- OLDGIVEN-CSS:END -->'


def css():
    st = open(os.path.join(ROOT, 'tools', 'new_exercises', '_style.html'), encoding='utf-8').read()
    a = st.index('/* "Given" box beside each task')
    b = st.index('@media(max-width:880px)')
    b = st.index('\n', b)
    block = st[a:b]
    block = '\n'.join(l for l in block.split('\n') if '.glance' not in l)
    return f'{CSS_BEGIN}<style>\n{block}\n</style>{CSS_END}'


def box(rows, asked, consts, path):
    tr = ''.join(f'<tr><td class="s">{_s(s)}</td><td><span class="nm">{nm}</span>{_s(v)}'
                 + (f'<span class="si">= {_s(si)}</span>' if si and si[0].isdigit() else (f'<span class="si">{_s(si)}</span>' if si else ''))
                 + '</td></tr>' for s, nm, v, si in rows)
    cs = ''.join(f'<tr><td class="s">{s}</td><td><span class="nm">{nm}</span>{v}</td></tr>' for s, v, nm in consts)
    return ('<!--GIVEN--><aside class="gv-side"><div class="given">'
            f'<h5>Given</h5><table>{tr}</table><h5>Asked</h5><p>{_s(asked)}</p>'
            + (f'<h5>Constants</h5><table>{cs}</table>' if cs else '')
            + f'<p class="pre">{PREFIXES}</p></div>{path_html(path)}</aside><!--/GIVEN-->')


def _end(s, i):
    d = 0
    for m in re.finditer(r'<div\b|</div>', s[i:]):
        d += 1 if m.group(0) == '<div' else -1
        if d == 0:
            return i + m.end()
    raise ValueError('unbalanced')


def children(s, i):
    """top-level <div> children of the div that starts at i -> [(start, end)]"""
    j = s.index('>', i) + 1
    end = _end(s, i) - len('</div>')
    out = []
    while True:
        k = s.find('<div', j, end)
        if k == -1:
            return out
        e = _end(s, k)
        out.append((k, e))
        j = e


def undo(s):
    s = re.sub(r'<div class="gv"><div class="gv-main">(.*?)</div><!--GIVEN-->.*?<!--/GIVEN--></div><!--/gv-->', r'\1', s, flags=re.S)
    s = re.sub(r'<div class="gv-col"><!--GIVEN-->.*?<!--/GIVEN-->(.*?)</div><!--/gv-col-->', r'\1', s, flags=re.S)
    return s


def apply(path, tasks):
    s = undo(open(path, encoding='utf-8').read())
    for t, (rows, asked, consts, pth, _k) in tasks.items():
        m = re.search(rf'(<section class="panel[^"]*" id="tab-{t}">)(.*?)(</section>)', s, re.S)
        if not m:
            raise SystemExit(f'no tab-{t} in {path}')
        body = m.group(2)
        b = box(rows, asked, consts, pth)
        g = re.match(r'\s*<div class="grid">', body)
        kids = children(body, body.index('<div class="grid">')) if g else []
        if len(kids) >= 2:
            k0, k1 = kids[1]
            body = body[:k0] + '<div class="gv-col">' + b + body[k0:k1] + '</div><!--/gv-col-->' + body[k1:]
        else:
            body = '<div class="gv"><div class="gv-main">' + body + '</div>' + b + '</div><!--/gv-->'
        s = s[:m.start()] + m.group(1) + body + m.group(3) + s[m.end():]
    s = re.sub(re.escape(CSS_BEGIN) + '.*?' + re.escape(CSS_END), '', s, flags=re.S)
    s = s.replace('</head>', css() + '</head>', 1) if '</head>' in s else css() + s
    open(path, 'w', encoding='utf-8').write(s)
    print('given boxes:', os.path.relpath(path, ROOT), len(tasks))


if __name__ == '__main__':
    for rel, tasks in T.items():
        apply(os.path.join(ROOT, rel), tasks)
