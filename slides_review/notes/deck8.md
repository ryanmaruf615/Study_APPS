# Deck 8 — Antenna design 2: impedance, arrays, link budget (44 slides)

Source: `slides/8.pdf`. Arrays: elements (ideal dipoles along z) stacked along the z-axis, spacing d, θ from the z-axis (= array axis).

| Slide | Title | Content / equations |
|---|---|---|
| 8.1 | Antenna power matching | title |
| 8.2 | Input impedance | antenna at terminals A, B; Rr radiation resistance, RL ohmic (loss) resistance, XA antenna reactance; termination ZT = RT + jXT; antenna input impedance ZA = RA + jXA, RA = RL + Rr; for maximum power transfer from a receiving antenna, termination and input impedance must be complex conjugates |
| 8.3 | Radiation resistance | P_in = ½RA|IA|² = ½Rr|IA|² (P_rad) + ½RL|IA|² (P_L); R_rad = 2P_rad/|IA|²; ideal dipole R_rad,i = 80π²(Δl/λ)²; short dipole R_rad,s = 20π²(l/λ)² |
| 8.4 | Loss resistance | R_L = 2P_L/|IA|² = 2(P_in − P_rad)/|IA|²; ideal dipole R_L,i ≈ (l/(2πa)) R_s, R_s = √(ωμ/(2σ)); short dipole R_L,s = ⅓ R_L,i (l wire length, a wire radius, R_s surface resistance, σ conductivity); radiation efficiency ε_rad = P_rad/P_in = R_rad/(R_rad + R_L) |
| 8.5 | Antenna reactance | reactive part = power stored in the near field (imaginary part of the near-field power). Ideal dipole X_A,i(Ω) ≈ −Z0 (π/3)(Δl/λ)² · 1/(kr)³; short dipole X_A,s(Ω) ≈ −(120/(π l/λ))[ln(l/(2a)) − 1] |
| 8.6 | Exercise 9+10 | (exercise position) |
| 8.7 | Antenna arrays | title |
| 8.8 | Superposition of two ideal dipoles | single: E̲(θ) = E̲0 (e^(−jkr)/r) sin θ, E̲0 = (j/2) I0 (Δl/λ) √(μ/ε); double: E_tot = E̲1 (e^(−jkR1)/R1) sin θ1 + E̲2 (e^(−jkR2)/R2) sin θ2 (dipoles stacked on the z-axis, distance d) |
| 8.9 | Far-field approximation | θ1 ≈ θ2 = θ, E̲1 = E̲2 = E̲ ⇒ E_tot = 2E̲ (e^(−jkr)/r) sin θ cos(k(d/2) cos θ) (single dipole: E̲ (e^(−jkr)/r) sin θ) |
| 8.10 | Array factor | pattern of an array = pattern of a single element × array factor (AF). AF of a two-element array, spacing d: 2 cos(k(d/2) cos θ) (polar plots: single element × AF = array) |
| 8.11 | Double dipole field pattern | analytical vs simulation (d = λ); main lobe, HPBW, FNBW from simple expressions |
| 8.12 | Array factor | depends on number of elements, geometrical arrangement, relative magnitudes, relative phase, spacing |
| 8.13 | Array factor | AF does not depend on the element pattern ⇒ elements can be replaced by isotropic point sources. Two elements: AF = I1 e^(−j(kd/2)cos θ) + I2 e^(+j(kd/2)cos θ) = I1 e^(−jψ) + I2 e^(+jψ), ψ = (kd/2) cos θ |
| 8.14 | Pattern analysis | double dipole E_tot = 2E̲ (e^(−jkr)/r) sin θ cos(k(d/2)cos θ); normalized F(θ,φ) = sin θ cos(k(d/2) cos θ) = 0; 1) nulls from the dipole: sin θN = 0 ⇒ θ1 = 0°, θ2 = 180° |
| 8.15 | Pattern analysis | 2) nulls from the array: cos(k(d/2) cos θN) = 0 ⇒ k(d/2) cos θN = ±(2n + 1)π/2, n = 0, 1, 2 … ⇒ θN = cos⁻¹((2/kd)[±(2n + 1)π/2]) = cos⁻¹(±[n + ½] λ/d); plots for d = λ |
| 8.16 | Linear arrays of N elements | title |
| 8.17 | Linear arrays with equal spacing | AF = I0e^(jψ0) + I1e^(jψ1) + … + I_(N−1)e^(jψ(N−1)) = Σ In e^(jψn), ψn = nkd cos θ. Array of N ideal dipoles: E(θ) = jZ0 (kI0Δl/4π)(e^(−jkr)/r) sin θ · Σ In e^(jnkd cos θ) (element factor × array factor) |
| 8.18 | Equal spacing, identical currents | AF = I0 Σ e^(jnkd cos θ) = I0 Σ e^(jψn) ⇒ AF = sin((N/2)kd cos θ)/sin((1/2)kd cos θ); total field E(θ) = jZ0 (kI0Δl/4π)(e^(−jkr)/r) sin θ · (1/N) sin((N/2)kd cos θ)/sin((1/2)kd cos θ) (element factor × normalized array factor) |
| 8.19 | Examples | double dipole vs linear array with 5 elements (3D and polar plots) |
| 8.20 | Design parameter N (d = λ) | N = 3, 5, 10: main lobe direction identical; directivity increases with N (∝ N); number of side lobes increases with N (∝ N) |
| 8.21 | Design parameter d (N = 5) | d = λ/2, λ, 2λ: main lobe direction identical; position, number and magnitude of the side lobes change (grating lobes at d = 2λ) |
| 8.22 | Equal spacing (isotropic!) | θ_FNBW = 2 sin⁻¹(λ/(Nd)); θ_HPBW ≈ 0.886 λ/(Nd) — valid for Nd ≫ λ. Nulls θn = cos⁻¹(±nλ/(Nd)), n = 1, 2, 3 …; maxima θm = cos⁻¹(±mλ/d), m = 0, 1, 2 … |
| 8.23 | Side lobe level (isotropic!) | SLL of the first maxima = 20 log[(1/N)·1/sin(3π/(2N))]; table N = 3: −9.54, 5: −12.14, 10: −13.14, 20: −13.38, ∞: −13.46 dB |
| 8.24 | Directivity (isotropic!) | D0 = 4π/∫∫|F|² sin θ dθ dφ = 4π/∫∫|EF·AF|² sin θ dθ dφ; for L = Nd ≫ λ: D0 ≈ 2Nd/λ |
| 8.25 | Exercise 11 | (exercise position) |
| 8.26 | Phased arrays | title |
| 8.27 | Linear phased array (isotropic!) | phase shift α between elements: AF = I0e^(jα0) + I1e^(jα1)e^(jkd cos θ) + I2e^(jα2)e^(j2kd cos θ) + … = Σ In e^(jαn) e^(jnkd cos θ) = Σ In e^(jψn), ψn = nkd cos θ + αn; identical amplitudes and constant progressive phase: AF = I0 Σ e^(jψn), ψn = n(kd cos θ + α) |
| 8.28 | Linear phased array | normalized AF = (1/N) sin((N/2)[kd cos θ + α]) / sin((1/2)[kd cos θ + α]); total field with ideal dipoles = element factor × normalized AF |
| 8.29 | Beam steering 1D | N = 5, d = λ/2, α = 0°, 30°, 60°: main lobe direction changes with the phase shift |
| 8.30 | Beam steering | analytical vs simulation; main lobe, HPBW, FNBW by simple analytical expressions |
| 8.31 | 2D phased arrays | power confined in θ and φ ⇒ a "beam"; 2D beam steering |
| 8.32 | Example | linear phased array at 12 GHz, individually controlled amplitude and phase (Nikfalazar et al., IEEE AWPL 2017) |
| 8.33 | Dipole as base station | omnidirectional coverage |
| 8.34 | Fixed array as base station | one beam — "lucky user" |
| 8.35 | Phased array as base station | steered beam follows the user |
| 8.36 | Massive MIMO | MIMO = multiple-in multiple-out; "antenna" = number of equally fed elements (α1 = α = const, α1…α4, α1…α6 groups); massive MIMO > 32/64 elements; efficiency rises with elements per user ⇒ higher data rate (Björnson et al.) |
| 8.37 | Massive MIMO base station | spatial multiplexing + beam steering |
| 8.38 | Power budget links | title |
| 8.39 | Satellite link: transmitter | highly directive antenna, power P_T; far away a spherical TEM wave. Power density in P: S_av(θ,φ) = P_T G(θ,φ)/(4πr²); free space propagation loss a_f(dB) = 20 log(4πr/λ) |
| 8.40 | Effective aperture | ψP = angle between the polarization of the receiving antenna and the incident plane wave: a_e = (P_r/S_av) cos²(ψP); fundamental relationship a_e = (λ²/4π) G |
| 8.41 | Satellite link: power budget | S_e(θ0,φ0) = P_T G0/(4πr²); received P_R = S_e a_e = (P_T G0/(4πr_e²))(λ²/4π) G_E ⇒ Friis: P_R = P_T G_T G_E (λ/(4πr))² |
| 8.42 | Free space propagation loss | Friis P_R = P_T G_T G_E (λ/4πr)²; P_r/P_t = α_f = (λ/4πr)²; α_f[dB] = 20 log(4πr/λ); plot of α_f vs distance (1.5–100 GHz, GEO line) |
| 8.43 | Example: power budget | satellite P_T = 50 dBm, G_S = 34 dBi, G_E = 36 dBi, r = 36 000 km, f = 12 GHz, α_f ≈ 205 dB ⇒ P_R(dBm) = P_T + G_S + G_E − α_f = −85 dBm = 3.16 pW |
| 8.44 | Exercise 12 | (exercise position) |

## Check against the project (deck 8)
1. Ex 9: R_rad,s = 20π²(l/λ)², R_s = √(ωμ/2σ), R_L,i ≈ (l/2πa)R_s, R_L,s = R_L,i/3, ε_rad = R_rad/(R_rad + R_L) — identical (8.3, 8.4) ✓.
2. Ex 11 / double dipole: AF, nulls, maxima, θ_HPBW ≈ 0.886λ/(Nd), θ_FNBW = 2 sin⁻¹(λ/Nd), D0 ≈ 2Nd/λ ✓.
   **Fix:** SLL limit for N → ∞ is −13.46 dB on slide 8.23 (formula 20 log[1/(N sin(3π/2N))]); the project wrote −13.26 / −13.2 dB (textbook sinc value). N = 4 → −11.35 dB unchanged.
3. Ex 12 / 14: Friis (8.41/8.42), a_f(dB) = 20 log(4πr/λ) (8.39), a_e = λ²G/4π (8.40) ✓. Slide 8.43 satellite example → add to lecture page.
4. Double-dipole guide: slides stack the two dipoles on the z-axis (collinear) ⇒ AF = 2cos((kd/2)cos θ), θ from the z-axis — coach 9x rewritten with the slide's θ.
5. Ex 11b (x-oriented dipoles along the x-axis) = slide 8.17/8.18 geometry relabelled (array axis = dipole axis) ⇒ F = sin γ · |AF(γ)|, γ from the x-axis ✓.
