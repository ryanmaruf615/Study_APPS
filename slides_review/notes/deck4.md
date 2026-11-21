# WS 2026/27 update (2026-11-20) — Part 4 Parallel plate waveguides, 23 slides
New deck = `slides/4.pdf` (old one in `slides/old/4_WS2025-26.pdf`). Transcription: `tools/lectures/L4.html`.
Changes: reordered · + 4.3 dielectric waveguides · Faraday (1)–(3) and Ampère (4)–(6) on one slide (4.6) · wave equation printed "+ ω²μεE_y = 0" (4.7) ·
all TE components (4.16) before the H-pattern (4.17) · TM0 merged into 4.22 ("TM0 does exist (TEM-mode; kz = β), cut-off zero") · − old 4.26 "Exercise 4".
Old → new: 1 → 1 · 2 → 2 · 3 → 4 · 4 → 1 · 5 → 5 · 6, 7 → 6 · 8 → 7 · 9 → 8 · 10 → 9 · 11 → 11 · 12 → 10 · 13 → 12 · 14 → 13 · 15 → 17 · 16 → 14 · 17 → 15 · 18 → 18 · 19 → 19 · 20 → 16 · 21 → 20 · 22 → 21 · 23 → 23 · 24, 25 → 22 · 26 → (removed).

---
(Below: transcription of the old WS 2025/26 deck — old numbering.)
# Deck 4 — Waveguides: parallel-plate waveguide (26 slides)

Source: `slides/4.pdf`. Geometry: PEC plates at x = 0 and x = b, infinite in y and z, propagation along z.

| Slide | Title | Content / equations |
|---|---|---|
| 4.1 | Waveguides | title |
| 4.2 | Rectangular waveguides | among the first waveguides for microwave transmission; low loss (vs transmission lines/cables); high power, easy to fabricate; convenient with antennas; applications radar, satellite communication, sensing (photos) |
| 4.3 | Waveguide analysis | Faraday curl E̲ = −jωμH̲, Ampère curl H̲ = jωεE̲, component form: ∂Ez/∂y − ∂Ey/∂z = −jωμHx · ∂Ez/∂x − ∂Ex/∂z = +jωμHy · ∂Ey/∂x − ∂Ex/∂y = −jωμHz · ∂Hz/∂y − ∂Hy/∂z = jωεEx · ∂Hz/∂x − ∂Hx/∂z = −jωεEy · ∂Hy/∂x − ∂Hx/∂y = jωεEz. "Set of six equations with nine correlations of field components must be solved!" |
| 4.4 | Parallel plate waveguides | title |
| 4.5 | Parallel plate waveguide | two parallel plates at distance b; infinite extent in z and y; PEC (figure: E along x between plates? — sketch of E oscillating along z) |
| 4.6 | TE wave | no E in z; E has no y-dependence; in general k⃗ ≠ z⃗. Faraday via det|x y z; ∂/∂x ∂/∂y ∂/∂z; Ex Ey Ez| = −jωμH̲ ⇒ (1) ∂Ez/∂y − ∂Ey/∂z = −jωμHx (2) ∂Ez/∂x − ∂Ex/∂z = +jωμHy (3) ∂Ey/∂x − ∂Ex/∂y = −jωμHz |
| 4.7 | TE wave | Ampère via det ⇒ (4) ∂Hz/∂y − ∂Hy/∂z = jωεEx (5) ∂Hz/∂x − ∂Hx/∂z = −jωεEy (6) ∂Hy/∂x − ∂Hx/∂y = jωεEz |
| 4.8 | TE wave | from (1): ∂²Ey/∂z² = jωμ ∂Hx/∂z; from (3): ∂²Ey/∂x² = −jωμ ∂Hz/∂x ⇒ ∂²Ey/∂x² + ∂²Ey/∂z² = −jωμ(∂Hz/∂x − ∂Hx/∂z); with (5): ∂²Ey/∂x² + ∂²Ey/∂z² = −ω²μεEy (wave equation TE wave) |
| 4.9 | TE wave | approach z-dependence e^(−jkz z), x-dependence Ey(x): Ey(x,z) = Ey(x)e^(−jkz z) ⇒ ∂²Ey(x)/∂x² − kz²Ey(x) = −ω²μεEy(x) ⇒ ∂²Ey/∂x² + kx²Ey = 0 with kx² = ω²με − kz² = k² − kz² |
| 4.10 | TE wave | k = √(kx² + kz²): k⃗ wave vector of the medium, k⃗x transversal wave vector, k⃗z longitudinal wave vector; intuitive ray-optics picture (wave bouncing between the plates) |
| 4.11 | TE wave | x-dependence = superposition of up- and downward wave: Ey(x) = E0e^(−jkx x) + E0e^(+jkx x) ⇒ standing wave; Ey(x) = A cos(kx x) + B sin(kx x). BC: Ey(x) = 0 for x = 0, x = b and all y ⇒ A = 0, kx = mπ/b, m = 1, 2, 3 … (modes) |
| 4.12 | Boundary conditions: recap | general: Et2 − Et1 = 0, n⃗×(E⃗2 − E⃗1) = 0; Ht2 − Ht1 = J⃗s, n⃗×(H⃗2 − H⃗1) = J⃗s; Dn2 − Dn1 = 0, n⃗·(D⃗2 − D⃗1) = 0; Bn2 − Bn1 = 0, n⃗·(B⃗2 − B⃗1) = 0. PEC surface: n⃗×E⃗1 = 0; n⃗×H⃗1 = J⃗s; n⃗·D⃗1 = ρs; n⃗·B⃗1 = 0 |
| 4.13 | TE wave | infinite set of solutions Ey(x,z) = E0 sin(mπx/b) e^(−jkz z), m = 1, 2, 3 … Waveguide modes: solutions of the wave equation in waveguides; defined pattern for E and H; propagate in longitudinal direction; total field may be a superposition of different modes |
| 4.14 | TE wave | TE1: sin(πx/b), TE2: sin(2πx/b); field patterns at z = 0 and z = π/kz (arrows along y, reversed after π/kz) |
| 4.15 | TE wave | TE1 field pattern Ey(x,z) = E0 sin(πx/b) e^(−jβz) (written with β) — H loops in the x–z plane, E ⊙/⊗ alternating every π/kz |
| 4.16 | TE wave | E field of the fundamental TE mode (simulation; small deviation from a "perfect" TE1 due to simulation artefacts) |
| 4.17 | TE wave | magnitude and direction of the E field along the guide (simulation) |
| 4.18 | TE wave | magnitude and direction of the H field along the guide (simulation) |
| 4.19 | TE wave | dispersion relation of the TEm modes: kz = √(ω²με − (mπ/b)²); kz purely imaginary if ωc < (1/√(με))(mπ/b) [ωc = cut-off frequency for the TEm mode]; f_c,m = m/(2b√(με)) |
| 4.20 | TE wave — all components | Ex = 0; Ey = E0 sin(mπx/b)e^(−jβz); Ez = 0; Hx = −E0 (β/ωμ) sin(mπx/b)e^(−jβz); Hy = 0; Hz = jE0 (kx/ωμ) cos(mπx/b)e^(−jβz). Cut-off f_c,m = m/(2b√(με)). "TE0 mode does not exist (E-field would vanish)" |
| 4.21 | TM wave | no H in z; uniform in y; k⃗ ≠ z⃗. Wave equation TM: ∂²Hy/∂x² + ∂²Hy/∂z² = −ω²μεHy; solutions Hy(x,z) = H0 cos(mπx/b)e^(−jβz), m = 1, 2, 3 … |
| 4.22 | TM wave | TM1: cos(πx/b), TM2: cos(2πx/b) — field patterns at z = 0 and z = π/kz |
| 4.23 | TM wave | TM1 field pattern Hy = H0 cos(πx/b)e^(−jβz) (E loops, H ⊙/⊗ along the plates) |
| 4.24 | TM wave — all components | Ex = H0 (β/ωε) cos(mπx/b)e^(−jβz); Ey = 0; Ez = H0 (kx/ωε) sin(mπx/b)e^(−jβz) (as printed); Hx = 0; Hy = H0 cos(mπx/b)e^(−jβz); Hz = 0. Cut-off f_c,m = m/(2b√(με)). "TM0 mode does exist" |
| 4.25 | TM0 mode analysis (m = 0) | Ex = H0 (kz/ωε)e^(−jβz), Ey = Ez = 0, Hx = 0, Hy = H0 e^(−jβz), Hz = 0 ⇒ valid solution (a TEM wave between the plates) |
| 4.26 | Exercise 4 | (exercise position) |

## Check against the project (deck 4)
1. Ex 4 cut-off f_c,m = m/(2b√(με)) = m·c/(2b√εr), TE_m = sin(mπx/b), m = 1, 2, 3 …, TE0 does not exist — all slide 4.11/4.19/4.20 ✓. Counting modes from f > f_c,m ✓.
2. Ex 7 Faraday result Hx = ∓(β/ωμ)E0 sin(πx/b), Hz = j(π/(ωμb))E0 cos(πx/b) — identical to slide 4.20 (kx = π/b) ✓.
3. Ex 3a surface current J_s = n×H on the PEC — slide 4.12 ✓.
4. Notation: slides use kz and β for the propagation constant (kz = β for a propagating mode), kx = transverse wave number.
5. Not in deck 4 (check deck 5 before deciding): guide wavelength λg = 2π/β, phase velocity v_p = ω/β in a guide, wave impedance Z_TE = ωμ/β, evanescent α written explicitly.
