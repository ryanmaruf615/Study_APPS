# WS 2026/27 update (2026-11-20) — Part 5 Rectangular waveguides, 30 slides
New deck = `slides/5.pdf` (old one in `slides/old/5_WS2025-26.pdf`). Transcription: `tools/lectures/L5.html`.
Changes: waveguide dimensions table moved to 5.2 · + 5.18 explicit cut-off f_c = (1/(2π√(με)))√((mπ/a)² + (nπ/b)²), air: (c0/2)√((m/a)² + (n/b)²)
(printed with "mπ/b" / "m/b" in the second term — misprint, must be n) · + 5.25–5.30 waveguide losses: ohmic α_c (TE10, R_s = 1/σδ, WR340: 0.0124 dB/m),
dielectric α_d = 27.26 tanδ/(λ√(1 − (λ/λc)²)), loss tangent tanδ = ε″/ε′, material table, WR340 example α_d = 2.8 dB/m, total 2.8124 dB/m · − old 5.14 / 5.25 exercise slides.
5.11: k_x/k_y substitutions printed crosswise (results correct) · 5.12: H_x printed with k_y (should be k_x).
Old → new: 1 → 1 · 2 → 3 · 3 → 4 · 4 → 5 · 5 → 6 · 6 → 7 · 7 → 8 · 8 → 9 · 9 → 10 · 10 → 11 · 11 → 12 · 12 → 13 · 13 → 14 · 14 → (removed) · 15 → 15 · 16 → 16 · 17 → 2 ·
18 → 18 (k_z/propagation now on 5.17, cut-off formula on 5.18) · 19–24 → same · 25 → (removed).

---
(Below: transcription of the old WS 2025/26 deck — old numbering.)
# Deck 5 — Rectangular waveguides (25 slides)

Source: `slides/5.pdf`. Geometry: a along x (wide side, a > b), b along y, propagation along z, PEC walls.

| Slide | Title | Content / equations |
|---|---|---|
| 5.1 | Rectangular waveguides | title |
| 5.2 | Recall waveguide analysis | all transverse components (Ex, Ey, Hx, Hy) can be expressed by the longitudinal ones (Ez, Hz); subscripts depend on the propagation direction (here z). Approach: E⃗(x,y,z) = E⃗(x,y)e^(−jkz z), H⃗(x,y,z) = E⃗(x,y)e^(−jkz z) [printed with E⃗ — means H⃗(x,y)] |
| 5.3 | Maxwell's equations | (titles swapped on the slide: left box labelled Ampère, right Faraday) (1) ∂Ez/∂y + jkz Ey = −jωμHx (2) ∂Ez/∂x + jkz Ex = +jωμHy (3) ∂Ey/∂x − ∂Ex/∂y = −jωμHz (4) ∂Hz/∂y + jkz Hy = jωεEx (5) ∂Hz/∂x + jkz Hx = −jωεEy (6) ∂Hy/∂x − ∂Hx/∂y = jωεEz |
| 5.4 | TE wave — transverse from longitudinal | Hx = j/(k² − kz²)·(ωε ∂Ez/∂y − kz ∂Hz/∂x) · Hy = −j/(k² − kz²)·(ωε ∂Ez/∂x + kz ∂Hz/∂y) · Ex = −j/(k² − kz²)·(kz ∂Ez/∂x + ωμ ∂Hz/∂y) · Ey = j/(k² − kz²)·(−kz ∂Ez/∂y + ωμ ∂Hz/∂x) |
| 5.5 | TE wave | Ez = 0; E depends on x, y; k⃗ ≠ z⃗; a > b. Wave equation for Hz: ∂²Hz/∂x² + ∂²Hz/∂y² − kz² = −ω²μεHz ⇒ ∂²Hz/∂x² + ∂²Hz/∂y² + kc²Hz = 0, kc² = k² − kz² |
| 5.6 | TE wave | separation Hz(x,y) = Hz(x)Hz(y); Hz(x) = A cos(kx x) + B sin(kx x), Hz(y) = C cos(ky y) + D sin(ky y), ω²με = kx² + ky² + kz²; Hz(x,y) = [A cos(kx x) + B sin(kx x)][C cos(ky y) + D sin(ky y)] |
| 5.7 | TE wave — boundary conditions | Ex = 0 for y = 0 and y = b (all x); Ey = 0 for x = 0 and x = a (all y) |
| 5.8 | TE wave | Ex = (−j/kc²)(ωμ ∂Hz/∂y), Ey = (j/kc²)(ωμ ∂Hz/∂x) ⇒ Ex = (−jky/kc²)ωμ[A cos(kx x) + B sin(kx x)][−C sin(ky y) + D cos(ky y)], Ey = (jkx/kc²)ωμ[−A sin(kx x) + B cos(kx x)][C cos(ky y) + D sin(ky y)] |
| 5.9 | TE wave | BCs at x = 0 and y = 0 ⇒ B = D = 0: Hz = A cos(kx x) C cos(ky y); Hx = j(kx/kc²)kz AC sin(kx x)cos(ky y); Hy = j(ky/kc²)kz AC cos(kx x)sin(ky y); Ex = (jky/kc²)ωμ AC cos(kx x)sin(ky y); Ey = −(jkx/kc²)ωμ AC sin(kx x)cos(ky y); Ez = 0 |
| 5.10 | TE wave | BCs at x = a and y = b: 0 = (jky/kc²)ωμAC cos(kx a)sin(ky y) … ⇒ kx = mπ/a; 0 = −(jkx/kc²)ωμAC sin(kx x)cos(ky b) ⇒ ky = nπ/b (note: the arrows on the slide pair them this way) |
| 5.11 | TE — final equations | Hx = j(kz/kc²)ky H0 sin(mπx/a)cos(nπy/b) [printed with ky; slide 5.9 gives kx] · Hy = j(ky/kc²)kz H0 cos(mπx/a)sin(nπy/b) · Hz = H0 cos(mπx/a)cos(nπy/b) · Ex = (jky/kc²)ωμH0 cos(mπx/a)sin(nπy/b) · Ey = −(jkx/kc²)ωμH0 sin(mπx/a)cos(nπy/b) · Ez = 0 |
| 5.12 | TE — mode indices | m = number of half cosine waves in x-direction, n = in y-direction. Example sketch m = 4 ⇒ kx = 4π/a; n = 2 ⇒ ky = 2π/b |
| 5.13 | TE — field patterns | electric field patterns for a = 2b, m, n = 0…2; m = n = 0: (E, H = 0) |
| 5.14 | Exercise 5+6 | (exercise position) |
| 5.15 | Dispersion diagram TE modes | a = 6 cm, b = 3 cm: kz vs f for a plane wave and TE10, TE01, TE11; cut-off of the fundamental mode ≈ 2.5 GHz; single-mode operation between ≈ 2.5 GHz and ≈ 5 GHz |
| 5.16 | Dispersion diagram (εr) | TE10 for εr = 1, 3, 5, 7 (a = 6 cm, b = 3 cm): cut-off frequency is shifted toward lower frequencies for increasing permittivity |
| 5.17 | Waveguide dimensions | table of standard waveguides (R-band WR-430 … WR-1.5) with frequency limits and a × b in inch and mm; photos WR-90 (X band 8.2–12.4 GHz, 22.86 × 10.16 mm) and WR-3 |
| 5.18 | TE — cut-off frequencies | k² = kx² + ky² + kz², k² = ω²με, kx = mπ/a, ky = nπ/b ⇒ kz = √(ω²με − ((mπ/a)² + (nπ/b)²)). Propagating wave for ω²με > (mπ/a)² + (nπ/b)²; attenuated wave for ω²με < (mπ/a)² + (nπ/b)² |
| 5.19 | TM wave | Hz = 0; H depends on x, y; a > b. Wave equation for Ez: ∂²Ez/∂x² + ∂²Ez/∂y² + kc²Ez = 0, kc² = k² − kz² |
| 5.20 | TM wave | Ez(x,y) = [A cos(kx x) + B sin(kx x)][C cos(ky y) + D sin(ky y)], ω²με = kx² + ky² + kz² |
| 5.21 | TM — boundary conditions | Ez = 0 for y = 0, y = b (all x) and x = 0, x = a (all y) |
| 5.22 | TM | x = 0, y = 0 ⇒ A = C = 0 (slide writes "B and D are zero" but keeps the sines): Ez = B sin(kx x) D sin(ky y); x = a, y = b ⇒ kx = mπ/a, ky = nπ/b |
| 5.23 | TM — final equations | Hx = j(ωεky/kc²)E0 sin(mπx/a)cos(nπy/b) · Hy = −j(ωεkx/kc²)E0 cos(mπx/a)sin(nπy/b) · Hz = 0 · Ex = −j(kx/kc²)kz E0 cos(mπx/a)sin(nπy/b) · Ey = −j(ky/kc²)kz E0 sin(mπx/a)cos(nπy/b) · Ez = E0 sin(kx x)sin(ky y) |
| 5.24 | TM — field patterns | magnetic field patterns, a = 2b: every pattern with m = 0 or n = 0 is (E, H = 0) ⇒ TM needs m, n ≥ 1 |
| 5.25 | Exercise 7 | (exercise position) |

## Check against the project (deck 5)
1. Cut-off frequency: slides give kz (5.18); f_c,mn = (1/(2√(με)))√((m/a)² + (n/b)²) follows with kz = 0 — present it as "from slide 5.18". Ex 6 values 14.02 / 28.04 / 34.88 GHz ✓.
2. TE field components and mode indices (5.11, 5.12), TE00 = 0 (5.13), TM needs m, n ≥ 1 (5.24) ✓ — as used in Ex 6.
3. Ex 7: TE10 with the figure's labels (width along x labelled b): Ey ∝ sin(πx/b), Hx, Hz from Faraday (slides 4.3/5.3, same as 4.20). ✓
4. **Not on any slide:** wave impedance Z_TE = ωμ/β, guide wavelength λg = 2π/β, group velocity, phase velocity of a mode → remove from the exam-facing coach (Ex 4/6/7), label on pages.
5. Example worth adding: slide 5.15 (a = 6 cm, b = 3 cm): TE10 2.5 GHz, TE01 = TE20 5 GHz, TE11 5.59 GHz; single-mode 2.5–5 GHz. Slide 5.16: εr lowers the cut-off by √εr.
