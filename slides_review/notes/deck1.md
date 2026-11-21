# Deck 1 — Part 1: Maxwell's Equations (58 slides, Winter term 2026/27)

Source: `slides/1.pdf` = copy of `slides/Field_theory Part_1 Maxwells Equations.pdf` (added by the professor 2026-10-11).
The previous 39-slide Deck 1 (WS 2025/26) is kept in `slides/old/1_WS2025-26.pdf`. Everything of the old deck is
contained in the new one (re-ordered); `tools/remap_deck1.py` rewrote every old slide number in the project.

| Slide | Title | Content / equations |
|---|---|---|
| 1.1 | Modul 9 — Field Theory for Optical and Microwave Systems | Prof. Dr.-Ing. Thorsten Göbel, Winter term 2026/2027 |
| 1.2 | Content | intro to optical & MW systems · Maxwell's equations · plane waves and boundary conditions · transmission lines and waveguides · optical waveguides · antenna design |
| 1.3 | Recommended literature | Pozar, Collin, Balanis, Born & Wolf — "None of these books is required for this course!" |
| 1.4 | Terms and definitions | section title |
| 1.5 | The electromagnetic spectrum | radio < 300 MHz · microwaves 300 MHz – 300 GHz · mmWaves > 300 GHz · infrared 10.2 µm – 800 nm (28.8–375 THz) |
| 1.6 | High frequency engineering | generation, detection, handling of EM waves; components not explainable by a DC approach; component size comparable to λ |
| 1.7 | Applications | telecom (long / short distance), navigation (GPS, radar), sensing/imaging, basic research |
| 1.8 | Main driver: mobile communications | 1G … 6G timeline (Rohde & Schwarz) |
| 1.9 | Modern communication infrastructure | mobile network, IoT, Industry 4.0 linked by fiber — seamless integration of optics and microwaves |
| 1.10 | Submarine cable network 2025 | ~600 cable links, backbone of communication |
| 1.11 | Transmission media | transmission line (≥ 2 conductors, U, I) · waveguide (one or no conductor, E, H) · wireless (no conductor, E, H) |
| 1.12 | Notations | X⃗•Y⃗, X⃗×Y⃗, ∮, ∬_S, ∯_S, ∭_V |
| 1.13 | Notations | ⊙ towards viewer, ⊗ away, k̲ = k′ + jk″ |
| 1.14 | Field: definition | value at each point; scalar / vector field; homogeneous or inhomogeneous; static or time-varying |
| 1.15 | Scalar fields | number at each point (temperature, pressure, density) |
| 1.16 | Vector fields | vector at each point (E, H, wind speed) |
| 1.17 | Electromagnetic fields | static · quasi-static (constant over the regarded distance/time) · time-variant (amplitude/phase, HF effects) |
| 1.18 | Related physical quantities | electric: E, φ_E, U, D, ε, C · magnetic: H, φ_H, θ (magnetomotive force), B, μ, L |
| 1.19 | Related physical quantities | "Eight quantities": E V/m, D C/m² (coupled by ε), H A/m, B Tesla (coupled by μ), J A/m², ρ C/m³ (six listed + ε, μ) |
| 1.20 | Maxwell's equations | section title |
| 1.21 | Maxwell's equations | integral forms: ∯D•dS = ∭ρ dV · 0 = ∯B•dS · ∮E•dl = −∬∂B/∂t•dS · ∮H•dl = ∬(J + ∂D/∂t)•dS |
| 1.22 | Maxwell's equations | describe fields and interactions; charges → E, moving charges → H, accelerated charges → EM waves |
| 1.23 | Gauß's law for electricity | section title |
| 1.24 | Gauß's law for electricity | ∯D•dS = ∭ρ dV; div D = ρ; related quantities D, E, ρ, ε |
| 1.25 | Recap: electric field — Coulomb | \|F\| = (1/4πε)\|Q1Q2\|/r²; E(r) = F/Q = (1/4πε)(Q/r²) e_r |
| 1.26 | Electric field (strength) | field lines / vectors, density = strength, E from + to − |
| 1.27 | Electric field (strength) | small vs large charge — number of lines represents the charge (no math relation) |
| 1.28 | Electric flux / flux density | ψ = lines through a surface; D = (electric flux/area) e_r [C/m²] |
| 1.29 | Gauß's law for electricity | E: force, no info about the medium · D: includes the material response |
| 1.30 | Electric polarization (of materials) | dipole moment, superimposed field; P = ε0χE |
| 1.31 | Electric polarization | D = ε0E + P; isotropic & linear D = εE = ε0εrE, εr = 1 + χ |
| 1.32 | Permittivity ε | ε = ε0εr, ε0 = 8,8541·10⁻¹² As/Vm, εr ≥ 1 |
| 1.33 | Relative permittivity table | vacuum 1 … barium strontium titanate 500 |
| 1.34 | Example: parallel plate capacitor | free/bound charges; E = Q/(εA) decreases with ε; D = Q/A constant (free charges) |
| 1.35 | Gauß's law for electricity | Q = ∯D•dS = ∭ρ dV (two ways) |
| 1.36 | Gauß's law for electricity | simplified: capacitor D = (Q/A) e_r; single charge D = Q/(4πr²) e_r |
| 1.37 | Gauß's law for magnetism | section title |
| 1.38 | Magnetic field (strength) | E: cause charges, lines start/stop · H: cause current, lines always closed |
| 1.39 | Gauß's law for magnetism | 0 = ∯B•dS; div B = 0; related B, H, μ |
| 1.40 | Gauß's law for magnetism | flux lines always closed; net flux through a surface = 0 |
| 1.41 | Magnetic flux / flux density | ϕ = lines through a surface; B = (magnetic flux/area) e_r [Tesla] |
| 1.42 | Magnetic polarisation | M = μ0χmH |
| 1.43 | Permeability μ | μ = μ0μr, μ0 = 1,2566·10⁻⁶ N/A², μr ≥ 1 |
| 1.44 | Magnetic polarization | B = μ0H + M; B = μH = μ0μrH, μr = 1 + χm |
| 1.45 | Relative permeability table | vacuum 1, air 1,0000004, Al 1,00002, Co 250, Ni ~600, steel ~5000; only three ferromagnetic materials at room temperature |
| 1.46 | Faraday's law of induction | section title |
| 1.47 | Faraday's law | ∮E•dl = −∬∂B/∂t•dS; curl E = −∂B/∂t; related E, B, H, μ |
| 1.48 | Faraday's law | V = −∬∂B/∂t•dS; V = ∮E•ds |
| 1.49 | Ampere's law | section title |
| 1.50 | Ampere's law | ∮H•dl = ∬(J + ∂D/∂t)•dS; curl H = J + ∂D/∂t; related H, J, D |
| 1.51 | Current density / conduction current | I = ∬J dS |
| 1.52 | Currents I: conduction current | J = σE |
| 1.53 | Ampere's law | I = ∮H•ds |
| 1.54 | Currents II: displacement current | J_D = dD/dt; J_tot = J + dD/dt |
| 1.55 | Uniform notation | div/curl and ∇ forms of all four laws; ∇ = (∂/∂x, ∂/∂y, ∂/∂z) |
| 1.56 | Maxwell's equations for special conditions | section title |
| 1.57 | Static fields | div D = ρ, div B = 0, curl E = 0, curl H = J |
| 1.58 | Free space | J = 0, ρ = 0, εr = 1, μr = 1, LHI: div E = 0, div H = 0, curl E = −μ0 ∂H/∂t, curl H = ε0 ∂E/∂t |

## Old → new slide numbers (applied everywhere by tools/remap_deck1.py)
1→1, 2→2, 3→3, 4→4, 5→5, 6→12, 7→13, 8→15, 9→16, 10→17, 11→19, 12→30, 13→32, 14→33, 15→31, 16→34, 17→42, 18→43,
19→45, 20→44, 21→51, 22→52, 23→54, 24→20, 25→21, 26→22, 27→36, 28→27, 29→35, 30→24, 31→40, 32→39, 33→48, 34→47,
35→53, 36→54, 37→50, 38→55, 39→58.

## What is new compared with the old deck
- 1.6–1.11 HF engineering, applications, transmission media · 1.14 field definition · 1.18 related quantities
- 1.25 Coulomb's law and E = F/Q · 1.26–1.28 field lines and electric flux · 1.29 E vs D · 1.34 capacitor example
- 1.38 E vs H field · 1.41 magnetic flux density · 1.57 Maxwell's equations for static fields · 1.58 now states μr = 1
- notation: surfaces are now S / dS and paths dl (old deck: A / dA and ds)
- dropped: old 1.16 figure "E vs D at an ε1/ε2 layer" (its message is in the new 1.34); old 1.36 "I = ∬J•dA ⇒ ∮H•ds = ∬J•dA" (content now in 1.51/1.53/1.54)

## Check against the project (deck 1)
- Constants ε0 = 8.854·10⁻¹² F/m, μ0 = 4π·10⁻⁷ = 1.2566·10⁻⁶ — identical to slides 1.32 / 1.43 ✓.
- Ex 9 uses μ = μ0 for the steel antenna (slide 2.26 "μ ≈ μ0 for this lecture"); slide 1.45 lists μr ≈ 5000 for steel at DC — flagged on the lecture page.
- No exercise depends on anything in deck 1 that is not on the slides. New worked solutions added for slides 1.25 (Coulomb) and 1.34 (capacitor), new visual for 1.34.
- Slide 1.19 says "eight quantities" but lists six; the page explains it as the six fields + ε and μ.
