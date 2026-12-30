"""'Derivation at a glance' under each task's steps: one line per algebra step, equation on the left and what was
done on the right, then the numbers. ('→', text) is a result line. Used by given_boxes.py."""

G = {
    3: {
        'q1': [('k = ω√(με)', 'formula'), ('√(με) = √ε_r/c_0', 'μ = μ_0, ε = ε_rε_0'), ('k = 2πf√ε_r/c_0', 'put ω = 2πf in'),
               ('λ = 2π/k = c_0/(f√ε_r)', 'put k in'), ('Z = √(μ_0/(ε_rε_0)) = Z_0/√ε_r', 'take √ε_r out'),
               ('v_p = ω/k = c_0/√ε_r', '2πf cancels'), ('→', 'numbers → k = 1.257 rad/m ; λ = 5.00 m ; Z = 125.6 Ω ; v_p = 1.0*10^8 m/s')],
        'q2': [('H(z) = H_0 e^{−jkz} e_x', 'phasor of H'), ('E = curl H/(jωε)', 'Ampère, J = 0'),
               ('curl H = (0, ∂H_x/∂z, 0)', 'only H_x(z)'), ('∂H_x/∂z = −jkH_0 e^{−jkz}', 'derivative'),
               ('E_y = −(k/(ωε))H_0 e^{−jkz}', 'divide by jωε'), ('k/(ωε) = √(μ/ε) = Z', 'put k = ω√(με) in'),
               ('E(z,t) = −Z H_0 cos(ωt − kz) e_y', 'real part — final formula'),
               ('→', 'numbers → k = 46.86 rad/m ; E(z,t) = −337 cos(ωt − 46.86z) e_y V/m')],
        'q3': [('j = e^{jπ/2}', 'Euler'), ('E = E_0[e_x e^{jφ} + e_y e^{j(φ+π/2)}]', 'merge exponents, φ = ωt − k_z z'),
               ('E(z,t) = E_0[cos φ e_x + cos(φ+π/2) e_y]', 'real part'), ('cos(φ + π/2) = −sin φ', 'identity'),
               ('→', 'E(z,t) = E_0 cos φ e_x − E_0 sin φ e_y — circular polarization')],
        'q4': [('E_R = (E_0/√2)(1, −j) e^{…}', 'RHCP'), ('E_L = (E_0/√2)(1, +j) e^{…}', 'LHCP'),
               ('E = (E_0/√2)[(1, −j) + (1, +j)]', 'add'), ('E = (E_0/√2)(2, 0) = √2 E_0 (1, 0)', '−j + j = 0'),
               ('→', 'Jones vector (1, 0): linear polarization')],
        'q5': [('σ/(ωε_0) = 4.3*10^8 ≫ 1', 'good conductor'), ('δ = 1/√(πfμ_0σ)', 'calculate first'),
               ('→', 'δ = 1/√(5.61*10^{11}) = 1.335 µm'), ('d = 3δ', 'put δ in'), ('→', 'd = 3*1.335 µm = 4.0 µm')],
    },
    4: {
        'q1': [('r = (Z_2 − Z_1)/(Z_2 + Z_1)', 'formula'), ('Z_1 = Z_0 ; Z_2 = Z_0/√ε_{r2}', 'air ; μ_r = 1'),
               ('r = (1/√ε_{r2} − 1)/(1/√ε_{r2} + 1)', 'Z_0 cancels'), ('r = (1 − √ε_{r2})/(1 + √ε_{r2})', 'multiply by √ε_{r2}'),
               ('t = 2/(1 + √ε_{r2})', 'same for t'), ('→', 'numbers (√4 = 2) → r = −1/3 ; t = 2/3')],
        'q2': [('sin φ_t = (n_1/n_2) sin φ_i', 'Snell'), ('cos φ_t = √(1 − (n_1/n_2)²sin²φ_i)', 'cos = √(1 − sin²)'),
               ('r_TM = ((Z_0/n_2)cos φ_t − (Z_0/n_1)cos φ_i)/(…)', 'put Z = Z_0/n in'),
               ('r_TM = (n_1cos φ_t − n_2cos φ_i)/(n_1cos φ_t + n_2cos φ_i)', 'Z_0 cancels, multiply by n_1n_2'),
               ('t_TM = 2n_1cos φ_i/(n_1cos φ_t + n_2cos φ_i)', 'same for t'), ('φ_B = tan^{−1}(n_2/n_1)', 'Brewster'),
               ('→', 'numbers → r_TM = −0.283 ; t_TM = 0.574 ; φ_B = 65.9°')],
        'q3': [('H_1 = H_0(e^{−jkz} − r e^{+jkz})', 'formula'), ('H_1 = H_0(e^{−jkz} + e^{+jkz})', 'PEC: r = −1'),
               ('H_1 = 2H_0 cos(kz) = (2E_0/Z_0)cos(kz)', 'Euler, H_0 = E_0/Z_0'),
               ('H(z,t) = (2E_0/Z_0)cos(kz)cos(ωt) e_y', 'real part — final formula'),
               ('→', 'numbers (k = 2π, z = −0.5 m, cos(−π) = −1) → H = −5.31*10^{−3}*E_0 cos(ωt) e_y A/m')],
        'q4': [('cos φ_t = √(1 − (n_1/n_2)²sin²φ_i)', 'Snell'),
               ('r_TE = (n_1cos φ_i − n_2cos φ_t)/(n_1cos φ_i + n_2cos φ_t)', 'Z = Z_0/n, Z_0 cancels'),
               ('t_TE = 2n_1cos φ_i/(n_1cos φ_i + n_2cos φ_t)', 'same for t'),
               ('k_i•r = k_1(z sin φ_i − x cos φ_i)', 'incident goes down'), ('k_r•r = k_1(z sin φ_i + x cos φ_i)', 'reflected goes up'),
               ('E(P) = E_0[e^{−jk_i•r} + r_TE e^{−jk_r•r}] e_y', 'P in medium 1 — final formula'),
               ('|H| = n|E|/Z_0', 'Z = Z_0/n of each medium'),
               ('→', 'numbers → r_TE = −0.610 ; E(P,t) = 160.4 cos(ωt + 3.85°) e_y V/m ; |H| = 0.265 ; 0.162 ; 0.311 A/m')],
    },
    5: {
        'q1': [('f_{c,m} = m/(2b√(με))', 'formula'), ('f_{c,m} = m*c_0/(2b)', 'air: √(μ_0ε_0) = 1/c_0'),
               ('f > m*c_0/(2b) ⇒ m < 2bf/c_0', 'propagation condition'), ('k_{z,m} = √((2πf/c_0)² − (mπ/b)²)', 'put k = 2πf/c_0 in'),
               ('→', 'numbers → f_{c,1} = 3.0 GHz ; 2bf/c_0 = 3.34 ⇒ TE_1, TE_2, TE_3')],
        'q1c': [('E_y = E_0 sin(mπx/b) e^{−jk_z z}', 'TE_m field'), ('m half-waves across b', 'zero at both plates'),
                ('→', 'draw ±y arrows, length ∝ |sin(mπx/b)|, sign flips every b/m')],
        'q1d': [('f_{c,m} = m*c_0/(2b√ε_r)', '√(με) = √ε_r/c_0'), ('m < 2bf√ε_r/c_0', 'propagation condition'),
                ('→', 'numbers (√4 = 2) → f_{c,1} = 1.5 GHz ; 6.67 ⇒ TE_1 … TE_6')],
        'q2': [('c_0/(2b) ≥ f_{TEM}', 'first mode above f_{TEM}'), ('b ≤ c_0/(2f_{TEM})', 'solve for b'),
               ('f_{c,3} = 3c_0/(2bn) = 3f_{TEM}/n', 'put b in'), ('k_{z,4} = √((3π/b)² − (4π/b)²) = −j√7π/b', 'f = f_{c,3}'),
               ('α = √7π/b', 'k_z = β − jα'), ('A = 8.686*√7*π*l/b', 'A = 8.686αl — final formula'),
               ('→', 'numbers → b ≤ 3.0 cm ; f_{c,3} = 4.69 GHz ; A ≈ 48.1 dB')],
    },
    6: {
        'q1': [('m, n = half-waves along x, y', 'read the picture'), ('f_c = (c_0/2)√((m/a)² + (n/b)²)', 'formula'),
               ('TE_20: f_c = (c_0/2)(2/a) = c_0/a', 'm = 2, n = 0'), ('TE_02: f_c = (c_0/2)(2/b) = c_0/b', 'm = 0, n = 2'),
               ('→', 'numbers → TE_20: 28.04 GHz ; TE_02: 69.77 GHz')],
        'q2': [('f_c = (c_0/2)√(1/a² + 1/b²)', 'm = n = 1'), ('→', 'f_c = 5.59 GHz < 6 GHz ✓'),
               ('k = 2πf/c_0', 'calculate first'), ('→', 'k = 125.7 rad/m'),
               ('k_c² = (π/a)² + (π/b)²', 'calculate first'), ('→', 'k_c² = 2742 + 10966 = 13708'),
               ('k_z = √(k² − k_c²)', 'put k, k_c in'), ('→', 'k_z = √(15791 − 13708) = 45.6 rad/m'),
               ('λ_g = 2π/k_z', 'put k_z in'), ('→', 'λ_g = 13.8 cm')],
        'q3': [('E tangential = 0 at the walls ⇒ E field, TE_01', 'read the picture'), ('E_x = E_0 sin(πy/b) e^{−jk_z z}', 'field'),
               ('H = (j/(ωμ_0)) curl E', 'Faraday'), ('(curl E)_y = ∂E_x/∂z = −jk_z E_x', 'derivative in z'),
               ('(curl E)_z = −∂E_x/∂y = −(π/b)E_0cos(πy/b)e^{…}', 'derivative in y'),
               ('→', 'H_x = 0 ; H_y = (k_z/(ωμ_0))E_0 sin(πy/b)e^{−jk_z z} ; H_z = −j(π/(bωμ_0))E_0 cos(πy/b)e^{−jk_z z}')],
        'q4': [('tan δ = σ/(2πfε_0ε_r)', 'calculate first'), ('→', 'tan δ = 1/5.452 = 0.183'),
               ('ω√(με/2) = 2πf√ε_r/(c_0√2)', 'calculate first'), ('→', '229.5 1/m'),
               ('√(√(1 + tan²δ) − 1)', 'calculate first'), ('→', '0.1292'),
               ('α = 229.5*0.1292', 'put both in'), ('→', 'α = 29.65 1/m'), ('δ = 1/α', 'put α in'), ('→', 'δ = 33.7 mm')],
        'q5': [('ε_r″ = ε_r′ tan δ', 'tan δ = ε_r″/ε_r′'), ('ε_r = ε_r′(1 − j tan δ)', 'complex ε_r'),
               ('σ = ωε_0ε_r″ = 2πf ε_0 ε_r′ tan δ', 'ε″ = σ/ω'), ('→', 'numbers → ε_r = 4.2 − j0.0756 ; σ = 8.41*10^{−3} S/m')],
        'q6': [('f_c = c_0/(2a√ε_r)', 'calculate first'), ('→', 'f_c = 2.017 GHz ; λ = 0.0645 m ; √(1 − (f_c/f)²) = 0.740'),
               ('α_d = 27.26 tan δ/(λ√(1 − (f_c/f)²))', 'put numbers in'), ('→', 'α_d = 3.42 dB/m'),
               ('R_s = √(πfμ_0ρ) ; Z = Z_0/√ε_r', 'calculate first'), ('→', 'R_s = 0.0143 Ω ; Z = 243.2 Ω'),
               ('α_c = 8.686R_s(1 + (2b/a)(f_c/f)²)/(bZ√(1 − (f_c/f)²))', 'put numbers in'), ('→', 'α_c = 0.042 dB/m'),
               ('α = α_d + α_c', 'add'), ('→', 'α ≈ 3.46 dB/m')],
    },
    7: {
        'q1': [('NA = √(n_c² − n_s²)', 'calculate first'), ('→', 'NA = √0.0299 = 0.1729'),
               ('V = h k_0 NA ≤ π', 'single-mode'), ('h (2π/λ) NA ≤ π', 'k_0 = 2π/λ'), ('h ≤ λ/(2*NA)', 'divide by π, solve for h'),
               ('→', 'h ≤ λ/0.3458 ⇒ 2.89 µm at 1 µm ; 4.34 µm at 1.5 µm')],
        'q2': [('Δt = (L*n_c/c)*(n_c − n_s)/n_s', 'formula'), ('c*Δt/(L*n_c) = (n_c − n_s)/n_s', 'multiply by c/(L*n_c)'),
               ('c*Δt/(L*n_c) = n_c/n_s − 1', 'split the fraction'), ('n_c/n_s = 1 + c*Δt/(L*n_c)', 'add 1'),
               ('n_s = n_c/(1 + c*Δt/(L*n_c))', 'flip, multiply by n_c'),
               ('→', 'numbers → c*Δt/(L*n_c) = 3.34*10^{−3} ⇒ n_s = 1.5/1.00334 = 1.4950'),
               ('NA = √(n_c² − n_s²) = √(1.5² − 1.4950²)', 'put n_s in'),
               ('→', 'NA ≈ 0.122'), ('C = 2B = 0.88/Δt', 'M = 2, B ≈ 0.44/Δt'), ('→', 'numbers → C ≈ 5.27 Mbit/s')],
        'q3': [('Δλ = λ²k_BT/(hc)', 'calculate first'), ('→', 'Δλ = 46.9 nm'),
               ('B = C/2', 'C = 2B (binary)'), ('→', 'B = 250 MHz'), ('Δt = 0.44/B', 'B ≈ 0.44/Δt'), ('→', 'Δt = 1.76 ns'),
               ('L = Δt/(D*Δλ)', 'Δt = D*L*Δλ'), ('→', 'L = 1.76*10^{−9}/(1.7*10^{−5} * 4.686*10^{−8}) ≈ 2.2 km')],
        'q4': [('B = C/2', 'binary'), ('→', 'B = 5 GHz'), ('Δt = 0.44/B', 'B ≈ 0.44/Δt'), ('→', 'Δt = 88 ps'),
               ('Δλ = Δt/(D*L)', 'Δt = D*L*Δλ'), ('→', 'Δλ = 88 ps/(17 ps/(nm*km) * 40 km) ≈ 0.13 nm')],
        'q5': [('L_SMF*D_SMF + L_DCF*D_DCF = 0', 'full compensation'), ('L_DCF = −L_SMF*D_SMF/D_DCF', 'solve for L_DCF'),
               ('→', 'L_DCF = 340/80 km = 4.25 km'), ('A = α*L', 'each fibre'), ('→', 'A_SMF = 4.0 dB ; A_DCF = 2.125 dB'),
               ('A_{span} = A_SMF + A_DCF', 'dB add'), ('→', 'A_{span} ≈ 6.13 dB')],
    },
}


# ---- multi-part tasks: one part finished (formula -> simplify -> numbers) before the next; ('#', label) = part heading ----
G[3]['q1'] = [
    ('#', 'material'), ('√(με) = √(μ_0ε_0)*√ε_r = √ε_r/c_0', 'non-magnetic'),
    ('#', 'i) wave number'), ('k = ω√(με) = 2πf√ε_r/c_0', 'ω = 2πf, √(με) in'), ('→', 'k = 2π*2*10^7*3/(2.998*10^8) = 1.257 rad/m'),
    ('#', 'ii) wavelength'), ('λ = 2π/k = c_0/(f√ε_r)', '2π cancels'), ('→', 'λ = 2.998*10^8/(6*10^7) = 5.00 m'),
    ('#', 'iii) impedance'), ('Z = √(μ/ε) = Z_0/√ε_r', ''), ('→', 'Z = 376.73/3 = 125.6 Ω'),
    ('#', 'iv) phase velocity'), ('v_p = ω/k = c_0/√ε_r', '2πf cancels'), ('→', 'v_p = 2.998*10^8/3 = 1.0*10^8 m/s')]
G[4]['q1'] = [
    ('#', 'impedances'), ('Z_1 = Z_0 ;; Z_2 = Z_0/√ε_{r2}', 'μ_r = 1'),
    ('#', 'r'), ('r = (Z_2 − Z_1)/(Z_2 + Z_1)', 'put Z in'), ('= (1 − √ε_{r2})/(1 + √ε_{r2})', '÷Z_0, ×√ε_{r2}'), ('→', 'r = (1 − 2)/(1 + 2) = −0.333'),
    ('#', 't'), ('t = 2Z_2/(Z_2 + Z_1)', 'put Z in'), ('= 2/(1 + √ε_{r2})', '÷Z_0, ×√ε_{r2}'), ('→', 't = 2/3 = 0.667')]
G[4]['q2'] = [
    ('#', 'φ_t'), ('sin φ_t = (n_1/n_2) sin φ_i', 'Snell'), ('→', 'sin φ_t = 0.6428/2.236 = 0.2875 ⇒ φ_t = 16.71°, cos φ_t = 0.9578'),
    ('#', 'r_TM'), ('r_TM = (n_1cosφ_t − n_2cosφ_i)/(n_1cosφ_t + n_2cosφ_i)', 'Z = Z_0/n, ×n_1n_2'), ('→', 'r_TM = −0.7551/2.6707 = −0.283'),
    ('#', 't_TM'), ('t_TM = 2n_1cosφ_i/(n_1cosφ_t + n_2cosφ_i)', 'same steps'), ('→', 't_TM = 1.5321/2.6707 = 0.574'),
    ('#', 'Brewster'), ('φ_B = tan^{−1}(n_2/n_1)', 'ε_1 = 1'), ('→', 'φ_B = tan^{−1}(2.236) = 65.9°')]
G[4]['q4'] = [
    ('#', '1 angle'), ('cos φ_t = √(1 − (n_1/n_2)² sin²φ_i)', 'Snell'), ('→', 'k_1 = 2.096 rad/m ;; cos φ_t = 0.9718'),
    ('#', '2 r_TE'), ('r_TE = (n_1cosφ_i − n_2cosφ_t)/(n_1cosφ_i + n_2cosφ_t)', ''), ('→', 'r_TE = −2.2084/3.6226 = −0.610'),
    ('#', '3 t_TE'), ('t_TE = 2n_1cosφ_i/(n_1cosφ_i + n_2cosφ_t)', ''), ('→', 't_TE = 1.4142/3.6226 = 0.390'),
    ('#', '4 E at P'), ('E(P) = E_0[e^{−jk_i•r} + r_TE e^{−jk_r•r}] e_y', 'P in medium 1'), ('→', 'k_i•r = 0 ;; k_r•r = 2.964 ⇒ |E(P)| = 160.4 V/m, 3.85°'),
    ('#', '5 |H|'), ('|H| = n|E|/Z_0', 'Z = Z_0/n'), ('→', '|H_i| = 0.265 ;; |H_r| = 0.162 ;; |H_t| = 0.311 A/m')]
G[5]['q1'] = [
    ('#', 'a) f_{c,1}'), ('f_{c,m} = m*c_0/(2b)', 'air'), ('f_{c,1} = c_0/(2b)', 'm = 1'), ('→', 'f_{c,1} = 2.998*10^8/0.1 = 3.0 GHz'),
    ('#', 'b) modes at 10 GHz'), ('f > m*c_0/(2b)', 'propagation'), ('m < 2bf/c_0', '×2b/c_0'), ('→', '2bf/c_0 = 3.34 ⇒ m = 1, 2, 3'),
    ('k_{z,m} = √((2πf/c_0)² − (mπ/b)²)', ''), ('→', 'k_z = 199.9 ;; 167.7 ;; 91.6 rad/m')]
G[5]['q1d'] = [
    ('#', 'a) f_{c,1}'), ('f_{c,m} = m*c_0/(2b√ε_r)', 'μ_r = 1'), ('f_{c,1} = c_0/(2b√ε_r)', 'm = 1'), ('→', 'f_{c,1} = 2.998*10^8/0.2 = 1.5 GHz'),
    ('#', 'b) modes at 10 GHz'), ('m < 2bf√ε_r/c_0', ''), ('→', '= 6.67 ⇒ m = 1 … 6')]
G[5]['q2'] = [
    ('#', 'a) spacing'), ('f_{c,1} = c_0/(2b) ≥ f_TEM', 'air, m = 1'), ('b ≤ c_0/(2f_TEM)', '×b/f_TEM'), ('→', 'b ≤ 2.998*10^8/(1*10^{10}) = 3.0 cm'),
    ('#', 'b) f_{c,3}'), ('f_{c,3} = 3c_0/(2bn)', 'm = 3'), ('f_{c,3} = 3f_TEM/n', 'b = c_0/(2f_TEM) in'), ('→', 'f_{c,3} = 15*10^9/3.2 = 4.69 GHz'),
    ('#', 'c) attenuation'), ('k_{z,4} = √((3π/b)² − (4π/b)²) = −j√7*π/b', 'f = f_{c,3}'), ('α = √7*π/b', 'k_z = β − jα'),
    ('A = 8.686*α*l', ''), ('→', 'α = 277.1 1/m ⇒ A = 8.686*277.1*0.02 = 48.1 dB')]
G[6]['q1'] = [
    ('#', 'modes'), ('arrows → ←, change across b', 'TE_02 (left)'), ('arrows ↓ ↑, change across a', 'TE_20 (right)'),
    ('#', 'TE_20'), ('f_c = (c_0/2)√((m/a)² + (n/b)²) = c_0/a', 'm = 2, n = 0'), ('→', 'f_c = 3*10^8/0.0107 = 28.04 GHz'),
    ('#', 'TE_02'), ('f_c = c_0/b', 'm = 0, n = 2'), ('→', 'f_c = 3*10^8/0.0043 = 69.77 GHz')]
G[6]['q5'] = [
    ('#', '1) ε_r'), ('ε_r″ = ε_r′*tan δ', '×ε_r′'), ('ε_r = ε_r′(1 − j tan δ)', ''), ('→', 'ε_r″ = 0.0756 ⇒ ε_r = 4.2 − j0.0756'),
    ('#', '2) σ'), ('σ = ωε_0ε_r″ = 2πfε_0ε_r″', '×ω'), ('→', 'σ = 2π*2*10^9*8.854*10^{−12}*0.0756 = 8.41*10^{−3} S/m')]
