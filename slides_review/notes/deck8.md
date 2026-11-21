# Deck 8 — Finite-length dipoles, line sources, image theory, aperture antennas (41 slides)

Source: `slides/8.pdf`.

| Slide | Title | Content / equations |
|---|---|---|
| 8.1 | Finite-length dipole antennas | title |
| 8.2 | E-field of finite length dipoles | divide into infinitesimal dipoles: dEθ = jZ0 (k I(z)/(4πr)) e^(−jkr) sin θ dz; antenna not small ⇒ include the phase of each element: dEθ = jZ0 (k I(z)/(4πr)) e^(−jkr) sin θ e^(+jkz cos θ) dz; sum (integrate) from −l/2 to +l/2 |
| 8.3 | E-field of finite length dipoles | Eθ = ∫ dEθ ≈ jZ0 (k/4π)(e^(−jkr)/r) sin θ · ∫ I(z) e^(jkz cos θ) dz = element factor × space factor. Element factor: far field of an infinitesimal dipole with unit current; space factor: far field due to the amplitude and phase distribution of the current. H-field Hφ = Eθ/Z0 |
| 8.4 | Fourier transform method | SF = ∫_{−l/2}^{l/2} I(z)e^(jkz cos θ) dz = ∫_{−∞}^{∞} I(z) e^(−jΩz) dz, Ω = −k cos θ; SF(Ω) = ∫ I(z)e^(−jΩz) dz, I(z) = (1/2π) ∫ SF(Ω) e^(jΩz) dΩ |
| 8.5 | Exercise 13 | (exercise position) |
| 8.6 | Current distributions | for l ~ λ sinusoidal: I(z) = I0 sin[k(l/2 − |z|)], |z| < l/2; position of the current maximum |Z_Imax| = (l/2)(1 − λ/(2l)); sketches l = λ/2, λ, 3λ/2 |
| 8.7 | Sinusoidal current distribution | SF = I0[∫_{−l/2}^0 sin(k(l/2 + z)) e^(jkz cos θ) dz + ∫_0^{l/2} sin(k(l/2 − z)) e^(−jkz cos θ) dz] = (2I0/(k sin²θ))[cos(k(l/2)cos θ) − cos(kl/2)]; far field Eθ = jZ0 (I0 e^(−jkr)/(2πr)) [cos(k(l/2)cos θ) − cos(kl/2)]/sin θ |
| 8.8 | Normalized power patterns | ideal dipole |F|² = sin²θ; λ/2 dipole |F|² = [cos((π/2)cos θ)/sin θ]²; λ dipole |F|² = [(1 + cos(π cos θ))/sin θ]² (polar plots L ≪ λ0, λ0/2, λ0) |
| 8.9 | Normalized power/radiation pattern | plots for L ≪ λ, λ/2, λ, 3λ/2: maximum always at θ = 90° for l < λ and the directivity increases; for l > λ the number of lobes increases and the antenna loses its directional properties |
| 8.10 | HPBW and directivity of finite dipoles | main lobe, sinusoidal current: l/λ ≪ 1, 1/4, 1/2, 3/4, 1, 5/4 → HPBW° 90, 87, 78, 64, 47.8, 32; D0 1.5, 1.53, 1.64, 1.88, 2.41, 3.28 |
| 8.11 | Radiated power | S⃗av = ½Re{E × E*/Z0} = r̂ (1/2Z0)|Eθ|²; S_av(r,θ) = Z0 (I0²/(8π²r²)) [ (cos(k(l/2)cos θ) − cos(kl/2))/sin θ ]² — bracket = normalized power pattern |F|² |
| 8.12 | Radiated power and directivity | P_rad = ∯ S_av r² sin θ dθ dφ = Z0 (I0²/4π) ∫0^π [cos(k(l/2)cos θ) − cos(kl/2)]²/sin θ dθ (as printed with sin θ in the bracket); D0 = 4πr² S0/P_rad; plot D0 vs dipole length 0.5…5 λ |
| 8.13 | Radiation resistance | plots of Re{Z_A} and Im{Z_A} vs l/λ (wire radius 0.0005λ): ideal and short dipole curves at small l; resonance (Im = 0) slightly below l = λ/2, Re ≈ 70–75 Ω there; huge Re near l = λ |
| 8.14 | HPBW and directivity of line sources (l ≫ λ) | table, u = (πl/λ) cos Θ: Uniform I0: SF = I0 l sin(u)/u, HPBW 0.866 λ/l rad (printed; degree row 50.8 λ/l = 0.886 rad), 50.8 λ/l deg, FNBW 114.6 λ/l deg, SLL −13.2 dB, D = 2(l/λ). Triangular I0(1 − 2|z|/l): HPBW 1.281 λ/l rad, 73.2 λ/l deg, FNBW 229.2 λ/l, SLL −26.4, D = 0.75·[2l/λ]. Cosine I0 cos(πz/l): 1.189 λ/l, 68.1 λ/l, 171.9 λ/l, SLL −23.2, D = 0.810·[2l/λ]. Cosine² : 1.45 λ/l, 83.2 λ/l, 229.2 λ/l, SLL −31.5, D = 0.667·[2l/λ]. General D = c·2l/λ |
| 8.15 | Line source vs antenna array | line source = continuous array: larger side lobes, difficult to scan, not versatile; array: difficult to implement, costly, narrow bandwidth |
| 8.16 | Image theory | title |
| 8.17 | Image theory | antennas so far in free space; in practice the environment matters (antenna on a car roof = conducting ground plane). Assumption: perfectly conducting, infinite ⇒ perfect ground plane |
| 8.18 | Image theory | ideal dipole at height d above a perfect ground plane (σ = ∞): direct + reflected ray: Eθ(P) = E0 (e^(−jkr1)/r1) sin θ + r E0 (e^(−jkr2)/r2) sin θ1, E0 = jZ0 (kΔz/4π) I0 |
| 8.19 | Image source | the ground plane can be modelled by an image source at −d |
| 8.20 | Resulting E-field | Eθ(P) = jZ0 (kΔz/4π)[I1 (e^(−jkr1)/r1) sin θ1 − I2 (e^(−jkr2)/r2) sin γ]; for I1 = −I2 and θ ≈ γ (good conductor), r1 = r − d cos θ, r2 = r + d cos θ: Eθ = jZ0 (kΔz/4π) I1 sin θ1 (e^(−jkr)/r)[e^(jkd cos θ) + e^(−jkd cos θ)] = jZ0 (kΔz/4π) I1 sin θ1 (e^(−jkr)/r) 2cos(kd cos θ) ⇒ 2-dipole array |
| 8.21 | Example | quarter-wave monopole (l = λ/4) above a PEC surface = modelled as a λ/2 dipole with sinusoidal current I(z) = I0 sin[k(l/2 − |z|)] |
| 8.22 | Quarter-wave monopole | l = λ/2 ⇒ I(z) = I0 cos(kz); E of an infinitesimal dipole Eθ = jZ0 (kI(z)Δz/4π)(e^(−jkr)/r) sin θ; integrate: Eθ = jZ0 (k/4π)(e^(−jkr)/r) sin θ ∫_{−λ/4}^{λ/4} I0 cos(kz) e^(−jkz cos θ) dz; integral formula cos(bx)e^(ax) = e^(ax)/(a² + b²)·(a cos(bx) + b sin(bx)) [antiderivative] |
| 8.23 | Quarter-wave monopole | same as 8.22 (repeated slide) |
| 8.24 | Quarter-wave monopole | Eθ = jZ0 (e^(−jkr)/(2πr)) (I0/sin θ) cos((π/2) cos θ); D0 = 4π/∫∫|F|² sin θ dθ dφ with |F| = cos((π/2)cos θ)/sin θ ⇒ D0 = 4π/∫∫ [cos²((π/2)cos θ)/sin θ] dθ dφ; numerical result D0 = 5.16 dB |
| 8.25 | Exercise 14 | (exercise position) |
| 8.26 | Aperture antennas | title |
| 8.27 | Aperture antenna | far-field phase approximation r ≈ r − x sin θ cos φ − y sin θ sin φ; SF of a continuous rectangular aperture in the x/y-plane: SF = ∫_{−b/2}^{b/2}∫_{−a/2}^{a/2} I(x,y) e^(jα(x,y)) e^(jk(x sin θ cos φ + y sin θ sin φ)) dx dy (printed with "−y") |
| 8.28 | Aperture antenna | separable (e.g. open waveguide): I(x,y)e^(jα(x,y)) = I(x)e^(jαx) I(y)e^(jαy) ⇒ SF = SF_x · SF_y |
| 8.29 | Example: uniform rectangular aperture | I = 1 for |x| ≤ a/2, |y| ≤ b/2; SF_x = ∫ e^(jk x sin θ cos φ) dx, SF_y = ∫ e^(jk y sin θ sin φ) dy; far field E(θ,φ) = jE0 (k/4π)(e^(−jkr)/r) sin θ · a · b · si(½ka sin θ cos φ) si(½kb sin θ sin φ) |
| 8.30 | Uniform aperture — patterns | 3D far fields for a = 3λ, b = 2λ and a = b = 3λ |
| 8.31 | Rectangular aperture: directivity | D0 ≈ π Dx Dy, Dx = cx 2lx/λ, Dy = cy 2ly/λ; c = 1 (uniform), 0.81 (cosine), 0.667 (cosine-squared). From measurements: D0 ≈ 4π·0.935/(HPBWx HPBWy) (rad²) ≈ 38571/(HPBWx HPBWy) (deg²) |
| 8.32 | Exercise 15 | (exercise position) |
| 8.33 | Example: waveguide TE10 aperture | Ex = E0 cos(πx/a), Ey = Ez = 0, I(x,y) = I0 cos(πx/a); SF_x = ∫ cos(πx/a) e^(jk x sin θ cos φ) dx, SF_y = ∫ e^(jk y sin θ sin φ) dy |
| 8.34 | TE10 — SF_x | γ = (1/λ) sin θ cos φ; integral via Bronstein p.114 no. 459 ⇒ SF_x = a · (π/2)cos(π(a/λ) sin θ cos φ) / [(π/2)² − (π(a/λ) sin θ cos φ)²] |
| 8.35 | TE10 — SF_y | χ = (1/λ) sin θ sin φ; SF_y = b sin(π(b/λ) sin θ sin φ)/(π(b/λ) sin θ sin φ) |
| 8.36 | TE10 — total field | E(θ,φ) = jE0 (k/4π)(e^(−jkr)/r) sin θ · a · b · [(π/2)cos(π(a/λ) sin θ cos φ)/((π/2)² − (π(a/λ) sin θ cos φ)²)] · si(½kb sin θ sin φ); measured E/H-plane patterns at 55–65 GHz (Liu et al. 2018) |
| 8.37 | E-plane sectoral horn | E- and H-plane patterns |
| 8.38 | H-plane sectoral horn | E- and H-plane patterns |
| 8.39 | Directivity of sectoral horns | (λ/b)D_H vs A/λ for R0 = 6λ…100λ; horn photos with gain 15 dB and 25 dB |
| 8.40 | Pyramidal horn | E- and H-plane patterns |
| 8.41 | Further aperture antennas | corrugated horn (low side lobes, wide bandwidth, low cross polarization, feed of reflectors); ridged-waveguide horn (constant gain, wide bandwidth, characterization of other antennas) |

## Check against the project (deck 8)
1. Ex 15 (lx = ly = 4λ, uniform): D0 = π(2·4)(2·4) = 64π = 201 (23.0 dB) — slide 8.31 ✓. HPBW = 50.8°·λ/l = 12.7° (slide 8.14) ✓.
   FNBW: slide 8.14 gives 114.6°·λ/l = 28.65°; the project used 2 sin⁻¹(λ/l) = 28.96° (= slide 7.22 array form). Show 28.65° (slide 8.14) as the answer, 28.96° as the exact-arcsin check.
   Slide 8.14 prints HPBW 0.866·λ/l rad for uniform — inconsistent with its own 50.8° (= 0.886 rad) and slide 7.22 (0.886) ⇒ 0.866 is a typo.
2. Tapering IS on the slides for line sources/apertures (8.14: triangular, cosine, cos²; 8.31: c = 0.81, 0.667) — the deck-7 notes saying "tapering not on the slides" must be corrected.
3. SLL of a continuous uniform line source: −13.2 dB (8.14) vs discrete array N → ∞: −13.46 dB (7.23). Both are slide values — keep the context (array vs line source).
4. Ex 8: slide 8.31 gives D0 ≈ 38571/(HPBWx·HPBWy) (deg²) "from measurements" ⇒ 38571/(10·10) = 386 (25.9 dB). Slide-based plausibility check that supports the half-angle cone (525) rather than 132. Add.
5. Ex 13: HPBW/D0 table (8.10), patterns (8.8), current (8.6), monopole D0 = 5.16 dB (8.24) ✓. R_rad ≈ 73 Ω for λ/2 — only readable from the plot of 8.13 (≈ 70–75 Ω), monopole 36.5 Ω not on slides → label.
6. Ex 14: deck 6/7 formulas + aperture efficiency defined in the exercise text itself ✓.
