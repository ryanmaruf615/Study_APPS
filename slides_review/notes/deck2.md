# WS 2026/27 update (2026-11-20) — Part 2 Plane Waves, 32 slides
New deck = `slides/2.pdf` (old one in `slides/old/2_WS2025-26.pdf`). Transcription: `tools/lectures/L2.html`.
Changes: + 2.12 Poynting vector magnitude |S| = ½|E0|²/Z0 · + 2.31 lossy-line animation · − old 2.17 "Exercise I".
Old → new: 1–11 → same · 12 → 14 · 13 → 13 · 14 → 15 · 15 → 16 · 16 → 17 · 17 → (removed) · 18–30 → same · 31 → 32.
References rewritten by `tools/remap_decks_2_5.py`. Figures: `tools/extract_figures.py`.

---
(Below: transcription of the old WS 2025/26 deck — old numbering.)
# Deck 2 — Electromagnetic waves (31 slides)

Source: `slides/2.pdf`. Underlined symbols on the slides (E̲, H̲, k̲, ε̲) = complex quantities.

| Slide | Title | Content / equations |
|---|---|---|
| 2.1 | Electromagnetic waves | title |
| 2.2 | EM waves in vacuum / free space | J = 0, ρ = 0, εr = 1, μr = 1; linear, homogeneous, isotropic. div E⃗ = 0 · div H⃗ = 0 · curl E⃗ = −μ0 ∂H⃗/∂t · curl H⃗ = ε0 ∂E⃗/∂t |
| 2.3 | The wave equation | from Ampère + Faraday; special case of the Helmholtz equation. ΔE⃗(r⃗,t) = μ0ε0 ∂²E⃗/∂t² · ΔH⃗(r⃗,t) = μ0ε0 ∂²H⃗/∂t² (spatial change ↔ temporal change) |
| 2.4 | Wave equation: further analysis | sinusoidal time dependence: div E̲ = 0, div H̲ = 0, curl E̲ = −jωμ0H̲, curl H̲ = jωε0E̲. "Note: the electric and the magnetic field are complex quantities now!" |
| 2.5 | Further analysis | arbitrary: ΔE⃗ − μ0ε0 ∂²E⃗/∂t² = 0 · sinusoidal: ΔE̲ + ω²μ0ε0E̲ = 0 · three decoupled equations ΔE̲x + k²E̲x = 0 (same for y, z) with k² = ω²μ0ε0 |
| 2.6 | Further analysis | solution for x-component: E̲x(r⃗) = E̲x1 e^(−jk⃗•r⃗) (forward wave) + E̲x2 e^(+jk⃗•r⃗) (backward wave); k⃗ = wave vector (direction of propagation), r⃗ = point in space. Forward wave as vector: E̲(r⃗) = E̲0 e^(−j(k⃗•r⃗)), E̲0 = (Ex0, Ey0, Ez0), k⃗ = (kx, ky, kz) |
| 2.7 | The wave equation | must fulfil all Maxwell eqs: div E̲ = 0, div H̲ = 0 with E̲(r⃗) = E̲0 e^(−j(kx x + ky y + kz z)) ⇒ kx² + ky² + kz² = k² (separation condition) · E̲0·k⃗ = 0 (E ⊥ propagation) · H̲0·k⃗ = 0 (H ⊥ propagation) |
| 2.8 | The wave equation | curl E̲ = −jωμ0H̲ (∇×E̲ = −jωμ0H̲). Cross product is orthogonal to both vectors ⇒ E ⊥ H, both ⊥ propagation ⇒ plane or transverse electromagnetic (TEM) wave |
| 2.9 | Classification of waves | TEM: no field component in the direction of propagation (Ez, Hz = 0). Figure "most textbooks" (E along x, H along y) — "but E and H may have x- and y-components" |
| 2.10 | TEM wave | 3-dimensional, infinite extent in all directions (figure of planes of constant phase) |
| 2.11 | Poynting vector | energy flux density: S⃗(r,t) = E⃗(r,t) × H⃗(r,t); for TEM in free space along k⃗; unit W/m². Time-harmonic complex Poynting vector: S̲(r) = ½ [E̲(r) × H̲*(r)] |
| 2.12 | Wave parameters (TEM, free space) | k⃗ wave vector; \|k⃗\| = k = ω√(μ0ε0) = wave number; k = 2π/λ; λ = distance between two neighbouring planes of equal phase; phase velocity v_p = ω/k = λf |
| 2.13 | Wave parameters list | impedance Z · refractive index n · wavelength λ · velocity v · wave number k · attenuation constant α · phase constant β |
| 2.14 | Impedance | Z = E/H (ratio of amplitudes); from Maxwell: Z = √(μ/ε) = √(μ0μr/(ε0εr)); vacuum Z0 = √(μ0/ε0) = 376,73 Ω |
| 2.15 | Velocity | compare ΔE⃗ = μ0ε0 ∂²E⃗/∂t² with general ΔΥ = (1/v²)∂²Υ/∂t² ⇒ v = 1/√(μ0ε0); with μ0 = 1,2566·10⁻⁶ N/A², ε0 = 8,8541·10⁻¹² As/Vm ⇒ v0 = 299 798 365 m/s (as printed on the slide) — speed of light |
| 2.16 | Refractive index | lossless linear material: v = 1/√(με) = 1/√(μ0μrε0εr) = (1/√(μ0ε0))·(1/n) · n = √(μrεr) · v = v0/n · λ1 = λ0/n1, λ2 = λ0/n2 (figure: shorter wavelength in n2 > n1). "Note: the frequency does never change in a linear material!" |
| 2.17 | Exercise I | (exercise placeholder — this is the professor's Exercise 1/2 position) |
| 2.18 | Polarization | direction of the time-varying E field. TEM wave in +z: E̲(z,t) = E̲0 e^(−jkz) e^(−jωt) = E0 (e⃗x, e⃗y)ᵀ e^(−jkz) e^(−jωt) — (e⃗x, e⃗y) = Jones vector |
| 2.19 | Linear polarization | x-pol: E0 (1, 0) e^(−jkz)e^(−jωt) · y-pol: E0 (0, 1) … · tilt φ: E0 (cos φ, sin φ) … |
| 2.20 | Circular polarization | Righthand (clockwise rotation): E0 (1/√2)(1, −j) e^(−jkz)e^(−jωt) · Lefthand (counterclockwise rotation): E0 (1/√2)(1, j) e^(−jkz)e^(−jωt) |
| 2.21 | Elliptical polarization | most general case; linear and circular are special cases: E̲(z,t) = (Ex, Ey)(1, −j) e^(−jkz)e^(−jωt), Ex ≠ Ey (figures linear / circular / elliptical) |
| 2.22 | Waves in media | section title |
| 2.23 | Waves in media | Ampère: curl H̲ = J⃗ + jωεE̲ = σE̲ + jωεE̲ = jωε̲E̲ with ε̲ = ε + σ/(jω) = ε0εr + σ/(jω). Complex permittivity ε̲, or real ε and real σ. Both depend on frequency / wavelength! |
| 2.24 | Waves in media | table of ε′, ε″, σ at 60 GHz for building materials (Pinhasi et al. 2008). "Don't use the term 'dielectric constant'!" |
| 2.25 | Waves in media | permittivity of α-lactose monohydrate vs THz frequency (Roggenbuck et al. 2010) — resonances |
| 2.26 | Waves in media | μ̲ = μ′ + jμ″; almost all materials are dielectrics (SiO2) or non-magnetic metals (gold, copper, aluminium, silver) ⇒ μ close to μ0. "Thus, we consider μ ≈ μ0 for this lecture." |
| 2.27 | Waves in media | complex permittivity ⇒ complex wave number k̲ = k′ − jk″: E̲(z) = E̲0 e^(−jk̲z) = E̲0 e^(−k″z) e^(−jk′z); with attenuation constant α and phase constant β (β = k for a TEM wave): E̲(z) = E̲0 e^(−αz) e^(−jβz), k̲ = β − jα |
| 2.28 | Waves in media | α = ω √(με/2) · √( √(1 + (σ/ωε)²) − 1 ) (loss information) · β = ω √(με/2) · √( √(1 + (σ/ωε)²) + 1 ) (phase information) |
| 2.29 | Waves in media | Lossless dielectric: σ = 0, α = 0, β = ω√(με) (no attenuation, good approx. for dielectrics) · Good conductor: σ ≫ ωε, α ≈ √(ωμσ/2), β ≈ √(ωμσ/2) (strong attenuation) · Perfect conductor: σ = ∞, α = ∞, β = ∞ (not physical, good approx. for conductors) |
| 2.30 | Physical picture of α and β | decay e^(−αz) (E0 → E0/e at z = 1/α), oscillation e^(−jβz), β = 2π/λ. E̲(z,t) = E̲0 e^(−αz) e^(−jβz) e^(jωt) |
| 2.31 | Skin depth and skin effect | δ = 1/α; δ = √(2/(ωμσ)) = 1/√(πfμσ). Skin effect: conductor resistance increases with frequency because the current is confined close to its surface ⇒ allows for hollow waveguides |

## Check against the project (deck 2)
1. **Exercise 3b skin depth** — the project (coach "Theories"/"Line by line", possibly the Ex 3 page) uses a *low-loss approximation* α ≈ (σ/2)√(μ/ε). That formula is NOT on the slides. Slides: general α (2.28) and δ = 1/α (2.31); the good-conductor formula (2.29/2.31) only for σ ≫ ωε. → replace with the general formula 2.28 (same result δ ≈ 30.7 m).
2. **Exercise 2 polarization naming** — slides name by Jones vector: (1, −j) right-hand (clockwise), (1, j) left-hand (counter-clockwise), written with e^(−jωt). Ex 2 is x + jy ⇒ Jones vector (1, j) ⇒ left-hand circular per slide 2.20. Note: slide 2.30 and Maxwell slides use e^(+jωt) (curl E = −jωμH); with e^(+jωt) the real field of (1, j) turns from +x towards −y. Name it from the Jones vector as on slide 2.20.
3. **μ ≈ μ0** (2.26) — justifies μ = μ0 for the steel antenna in Ex 9 and every other exercise.
4. Z0 = 376,73 Ω (2.14), v0 ≈ 3·10⁸ m/s (2.15 prints 299 798 365 m/s) — project uses 376.73 / 3·10⁸ ✓.
