# WS 2026/27 update (2026-11-20) — Part 3 Plane Waves at interfaces (updated version), 22 slides
New deck = `slides/3.pdf` (old one in `slides/old/3_WS2025-26.pdf`). Transcription: `tools/lectures/L3.html`.
Changes: + 3.7–3.10 example wire-grid polarizer (= old Exercise 3a, solved on the slides: r = −1 for E_y, H via Faraday) ·
3.14 TM/TE pictures on one slide · TE denominator now printed correctly (3.18/3.19) · − old 3.7/3.17 exercise slides.
Old → new: 1–6 → same · 7 → (removed) · 8 → 11 · 9 → 12 · 10 → 13 · 11 → 14 · 12 → 15 · 13 → 16 · 14 → 17 · 15 → 18 · 16 → 19 · 17 → (removed) · 18 → 20 · 19 → 21 · 20 → 22.

---
(Below: transcription of the old WS 2025/26 deck — old numbering.)
# Deck 3 — Boundary conditions & EM waves at interfaces (20 slides)

Source: `slides/3.pdf`. Geometry of slides 3.2–3.16: interface = plane z = 0, medium 1 (ε1, μ1, Z1) for z < 0,
medium 2 (ε2, μ2, Z2) for z > 0, x up, y out of the page (⊙). Angles φ measured from the normal (z-axis).

| Slide | Title | Content / equations |
|---|---|---|
| 3.1 | Boundary conditions: semi-infinite media | tangential E and H continuous (Et1 = Et2, Ht1 = Ht2); normal D and B continuous (Dn1 = Dn2, Bn1 = Bn2); tangential components of the wave vector k continuous (kt1 = kt2) |
| 3.2 | Normal incidence (figure) | Z1 = √(μ1/ε1), Z2 = √(μ2/ε2); E0 along x, H0 along y (⊙), ki along z; Er along x, Hr ⊗ (−y), kr along −z; Et, Ht (⊙), kt |
| 3.3 | Normal incidence | Region I: E̲1 = E⃗0 (e^(−jki z) + r e^(+jkr z)); H̲1 = H⃗0 (e^(−jki z) − r e^(+jkr z)). Region II: E̲2 = E⃗0 t e^(−jkt z); H̲2 = H⃗0 t e^(−jkt z). r = reflection coefficient, t = transmission coefficient. "Note: these coefficients are for amplitude not for power." |
| 3.4 | Normal incidence | r̲ = (Z2 − Z1)/(Z2 + Z1) · t̲ = 2Z2/(Z2 + Z1) |
| 3.5 | Air / perfect conductor (PEC), σ = ∞ | Z1 = √(μ0/ε0) = 377 Ω; Z2 = √(μ/ε) = √(μ/(ε + σ/jω)) = 0 (complex impedance) ⇒ r = (0 − 377 Ω)/(0 + 377 Ω) = −1, t = 2·0/(0 − 377 Ω) = 0 (sign in the denominator printed "−", result 0 either way) |
| 3.6 | Good conductor (σ ≫ ωε) | E̲(z) = E̲0 e^(−αz) e^(−jβz), α ≈ √(ωμσ/2), β ≈ √(ωμσ/2). Identical procedure as before, but with the complex impedance Z = √(μ/ε̲) = √(μ/(ε + σ/jω)) |
| 3.7 | Exercise 2 | (exercise position) |
| 3.8 | Oblique incidence | plane of incidence = plane defined by the incident wave vector and the normal vector n⃗ of the interface (3D figure) |
| 3.9 | TE wave | E-field perpendicular to the plane of incidence; E-field has no component in direction of propagation (figure E0 ⊥ plane, H0 in plane) |
| 3.10 | TM wave | H-field perpendicular to the plane of incidence; H-field has no component in direction of propagation |
| 3.11 | TM and TE figures | TM: H0, Hr, Ht along y (⊙/⊗), E in the x–z plane; TE: E0, Er, Et along y (⊙), H in the x–z plane; angles φi, φr, φt |
| 3.12 | Oblique incidence (TM) — wave vectors | k⃗i = k1 sin φi + k1 cos φi · k⃗r = k1 sin φi − k1 cos φi · k⃗t = k2 sin φt + k2 cos φ2 (printed φ2, means φt) — first term = k⃗x (tangential), second = k⃗z |
| 3.13 | Oblique incidence (TM) — fields | Incident: Ex,i = E0 cos φi e^(−jk⃗i r⃗), Ez,i = E0 sin φi e^(−jk⃗i r⃗), Hy,i = (E0/Z1) e^(−jk⃗i r⃗) · Reflected: Ex,r = r E0 cos φr e^(−jk⃗r r⃗), Ez,r = −r E0 sin φr e^(−jk⃗r r⃗), Hy,r = −r (E0/Z1) e^(−jk⃗r r⃗) · Transmitted: Ex,t = t E0 cos φt e^(−jk⃗t r⃗), Ez,t = t E0 sin φt e^(−jk⃗t r⃗), Hy,t = t (E0/Z2) e^(−jk⃗t r⃗) |
| 3.14 | TM — results | from the BCs: φi = φr; Snell: sin φi / sin φt = n2/n1. r̲TM = (Z2 cos φt − Z1 cos φi)/(Z2 cos φt + Z1 cos φi) · t̲TM = 2Z2 cos φi/(Z2 cos φt + Z1 cos φi) |
| 3.15 | TE — results | r̲TE = (Z2 cos φi − Z1 cos φt)/(Z2 cos φi + Z1 cos φi) [denominator misprinted, must be Z1 cos φt] · t̲TE = 2Z2 cos φi/(Z2 cos φi + Z1 cos φt) |
| 3.16 | Fresnel equations (summary) | TM: rTM, tTM as above, check 1 + rTM = (cos φt/cos φi) tTM · TE: rTE (same misprint), tTE, check 1 + rTE = tTE |
| 3.17 | Exercise 3 | (exercise position) |
| 3.18 | Critical angle | angle of transmission exactly 90°: n1 sin φi = n2 sin φt ⇒ n1 sin φC = n2 sin(90°) ⇒ φC = arcsin(n2/n1), n1 > n2 |
| 3.19 | Brewster angle | reflection vanishes for a TM wave: rTM = 0 ⇒ Z2 cos φt = Z1 cos φB ⇒ Z2 √(1 − sin² φt) = Z1 cos φB; Snell n1 sin φB = n2 sin φt ⇒ sin φt = (n1/n2) sin φB ⇒ Brewster angle for μ1 = μ2: φB = tan⁻¹(√(ε2/ε1)) |
| 3.20 | Special angles — example | for ideal dielectrics the reflection never vanishes for TE, zero reflection possible for TM. Example plot of |rTE|², |rTM|² vs angle with εr1 = 1, εr2 = 2,25 (the curves reach |r|² = 1 at ≈ 42° and the Brewster dip is at ≈ 34° — i.e. the plot shows incidence from the εr = 2.25 side; from εr1 = 1 the Brewster angle would be 56.3°) |

## Check against the project (deck 3)
1. Fresnel formulas (TE/TM) in Ex 3b, Ex 5, coach, guides: identical to 3.14/3.15 with the correct TE denominator ✓. Checks 1 + r = t (TE) and 1 + r = (cosφt/cosφi) t (TM) are slide 3.16 ✓.
2. Brewster written as arctan(n2/n1) in the project → write the slide form φB = tan⁻¹√(ε2/ε1) (identical for μ1 = μ2).
3. **Not on the slides** (keep only as clearly-labelled background, never as the exam method):
   - power coefficients T = |t|² Z1/Z2 (slides only say "amplitude, not power"; |r|² appears in the 3.20 plot);
   - evanescent-field decay constant α = k0√(n1² sin²θi − n2²) used in Ex 5 (n2 = 1.5) — slides: only "φ > φC ⇒ total reflection";
   - unit vectors p̂i, p̂r, p̂t used in Ex 5 → rewrite with the component form of slide 3.13 + E⃗0·k⃗ = 0 (slide 2.7).
4. Good conductor impedance: slide 3.6 uses Z = √(μ/(ε + σ/jω)) — not (1 + j)√(ωμ/2σ) (correctly removed in deck 2 step).
5. Ex 3a PEC: r = −1, t = 0 is slide 3.5 ✓.
