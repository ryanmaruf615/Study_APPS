# Deck 7 — Antenna design 1: parameters, ideal and short dipole (48 slides)

Source: `slides/7.pdf`. Spherical coordinates: θ from the z-axis, φ in the x–y plane.

| Slide | Title | Content / equations |
|---|---|---|
| 7.1 | Antenna design | title |
| 7.2 | Electromagnetic spectrum | size references and sources from AM radio to gamma rays (J. Cheng et al., Adv. Funct. Mater. 2022) |
| 7.3 | Antenna: definition | Duden / Oxford / Merriam-Webster definitions (device for emitting/receiving EM waves; usually metallic rod or wire) |
| 7.4 | Larger scope | 4G vs 5G requirement chart (data rate, latency, mobility, devices …) |
| 7.5 | Larger scope | mobile communications, IoT, Industrie 4.0 linked by fibre-optic nodes |
| 7.6 | Wire antennas | dipole, loop, helix |
| 7.7 | Aperture antennas | pyramidal horn, circular horn, rectangular waveguide antenna |
| 7.8 | Reflector antennas | parabolic dish with feed, offset, Cassegrain (hyperboloidal subreflector), Gregorian (ellipsoidal) |
| 7.9 | Patch antennas | rectangular patch, shapes of microstrip patch elements |
| 7.10 | Lens antennas | lens horns, lens configurations n > 1 / n < 1 |
| 7.11 | Log-periodic antennas | log-spiral, log-tooth, bow-tie |
| 7.12 | Antenna arrays | phased array (massive MIMO 5G), patch array, slot antenna |
| 7.13 | Short antennas | extent ≪ λ (short dipole, short loop): very low directivity, low input resistance, low radiation efficiency |
| 7.14 | Resonant antennas | operate at a single frequency / narrow band (λ/2 dipole, microstrip patch): low to moderate directivity, real input impedance, low radiation efficiency [as printed] |
| 7.15 | Broadband antennas | performance almost constant over a wide range (log-spiral, log-tooth, Vivaldi): low to moderate, constant directivity; wide bandwidth (~100s of GHz) |
| 7.16 | Recap: surfaces in spherical coordinates | dA = r dθ · r dφ in the x/y-plane; width decreases toward the poles: dA = r² sin θ dθ dφ ("length" r dθ, "width" r sin θ dφ) |
| 7.17 | Example: surface of a sphere | A_sp = ∬ r² sin θ dθ dφ = r² ∫0^π sin θ dθ ∫0^2π dφ = 2πr² [−cos θ]0^π = 4πr² |
| 7.18 | Poynting vector | time-averaged Poynting vector = average radiated power density: S⃗av = ½ Re{E(r,θ,φ) × H*(r,θ,φ)} (W/m²) |
| 7.19 | Poynting vector — spherical wave | S⃗av = ½ Re{E⃗(r,θ) × H⃗*(r,φ)}, H(φ) = E(θ)/Z0 ⇒ S⃗av(r,θ,φ) = r̂ (1/(2Z0)) |Eθ(r,θ,φ)|² |
| 7.20 | Radiated power | P_rad = ∯_sphere S_av(θ,φ) dA = ∫0^2π ∫0^π S_av(θ,φ) r² sin θ dθ dφ |
| 7.21 | Radiation process | radiation if time-varying current and/or acceleration/deceleration of charges; uniform velocity: no radiation for a straight infinite wire, radiation if bent, discontinuous, truncated or terminated; oscillating charges radiate even on a straight wire |
| 7.22 | Field regions — reactive near field | r < 0.62 √(D³/λ) (r distance, D largest dimension, λ wavelength); directly adjacent; E and H out of phase, evanescent; E ∝ 1/r³ |
| 7.23 | Radiative near field (Fresnel) | 0.62 √(D³/λ) < r < 2D²/λ; angular distribution varies with distance; E ∝ 1/r² |
| 7.24 | Far field | r > 2D²/λ; angular distribution independent of distance; E ⊥ H; "spherical" TEM wave; E ∝ 1/r |
| 7.25 | Isotropic radiator | radiates the same energy in all directions: S_i(r) = P_rad/(4πr²) (W/m²) |
| 7.26 | Radiation pattern | angular variation (single beam, multiple beams, omnidirectional). Horizontal (azimuth) plane: θ fixed (e.g. 90°), φ = 0–360°; vertical (elevation) plane: θ = 0–360°, φ fixed (e.g. 0°) |
| 7.27 | Example: dipole radiation pattern | doughnut 3D pattern; elevation plane figure-eight; azimuth plane circle |
| 7.28 | Example: dipole array pattern | flattened 3D pattern with side lobes; narrow elevation beam; azimuth circle at θ = 90° |
| 7.29 | Radiation pattern | 3D pattern and circular 2D pattern (major lobe, side lobes, minor lobes, back lobe, HPBW, FNBW) — Balanis 2016 |
| 7.30 | Radiation pattern | circular 2D vs linear 2D pattern (HPBW, FNBW, side lobe, back lobe) |
| 7.31 | Radiation pattern | figure with HPBW, FNBW, SLL in dB, main lobe, side/minor/back lobes. Normalized field strength pattern F(θ,φ) = E(θ,φ)/E0; normalized power pattern P(θ,φ) = S(θ,φ)/S0 = |F(θ,φ)|² |
| 7.32 | HPBW and FNBW | HPBW (θ_−3dB): angle between the two directions where the radiation intensity has dropped to half its peak; specification beamwidth always means the −3 dB points (others like θ_−10dB exist). FNBW: angle between the first nulls adjacent to the main lobe. θ_HPBW ≈ θ_FNBW/2 |
| 7.33 | Resolution | HPBW used for the resolution of an antenna (two sources); resolution criterion θ_res = θ_FNBW/2 |
| 7.34 | Directivity | ratio of the average power density in a direction to the average over all directions: D(θ,φ) = S_av(θ,φ)/S_i(r) = 4πr² S_av(θ,φ)/P_rad |
| 7.35 | Directivity | with P_rad = ∫∫ S_av r² sin θ dθ dφ: D(θ,φ) = 4π S_av(θ,φ)/∫0^2π∫0^π S_av sin θ dθ dφ; figure: S(θ,φ) = D(θ,φ) S_i, S_i = P_rad/(4πr²), D0(θ0,φ0) on the main-lobe axis |
| 7.36 | Maximum directivity | D(θ0,φ0) = 4πr² S0/P_rad ⇒ D0 = 4π / ∫0^2π∫0^π (S_av/S0) sin θ dθ dφ ⇒ **D0(θ0,φ0) = 4π / ∫0^2π∫0^π |F(θ,φ)|² sin θ dθ dφ** |
| 7.37 | Directivity of some antennas | dipole & loop 1.7–3 dB; patch 2.5–9 dB; small arrays 5–17 dB; medium arrays, horn 10–22 dB; large arrays, reflector, lens 20–70 dB. D(dB) = 10 log D |
| 7.38 | Efficiency | r = (Zin − Z0)/(Zin + Z0); εc conduction, εd dielectric, εr reflection efficiency εr = (1 − |r|²); total efficiency ε_tot = εc + εd + εr (printed with "+"; εc, εd under the brace = radiation efficiency ε_rad); **G = ε_rad D**. Input terminals = gain reference, output terminals = directivity reference (horn sketch) |
| 7.39 | Gain, polarization, bandwidth | gain = directivity reduced by the antenna losses (e.g. impedance mismatch); polarization = oscillation direction (linear, circular, elliptical); bandwidth = frequency range with acceptable performance |
| 7.40 | Exercise 8 | (exercise position) |
| 7.41 | Ideal (Hertzian) dipole | Δl ≪ λ (Δl < λ/50); infinitesimal diameter; constant current over Δl; sinusoidal time dependence |
| 7.42 | Hertzian dipole — full fields | I(z) = I0 for |z| < Δl/2, 0 elsewhere. E̲ = (j/2) I0 (Δl/λ) √(μ/ε) (2/(jkr) + 2/(jkr)²) (e^(−jkr)/r) cos θ r̂ + (j/2) I0 (Δl/λ) √(μ/ε) (1 + 1/(jkr) + 1/(jkr)²) (e^(−jkr)/r) sin θ θ̂ ; H̲ = (j/2) I0 (Δl/λ) (1 + 1/(jkr)) (e^(−jkr)/r) sin θ φ̂ |
| 7.43 | Far field | r very large: terms ∝ 1/r² and 1/r³ neglected compared with 1/r (struck through on the slide) |
| 7.44 | Far field | E̲ff = (j/2) I0 (Δl/λ) √(μ/ε) (e^(−jkr)/r) sin θ θ̂ ; H̲ff = (j/2) I0 (Δl/λ) (e^(−jkr)/r) sin θ φ̂ ; Eθ = √(μ/ε) Hφ (√(μ/ε) = impedance of the medium, Z, η). E has no radial component (θ-polarized), E ⊥ H, TEM wave |
| 7.45 | Field pattern | F(θ,φ) = E(θ,φ)/E0 = sin θ; P(θ,φ) = |F|² = sin² θ; omnidirectional pattern (doughnut, figure-eight) |
| 7.46 | Maximum directivity | D0 = 4π/∫∫ sin³θ dθ dφ = 4π / (2π[−cos θ + ⅓ cos³ θ]0^π) = 3/2 (≡ 1.76 dBi). Radiated power P_rad = (π/3) Z0 I0² (Δl/λ)² |
| 7.47 | Short dipole | λ/50 < l < λ/10; triangular current I(z) = I0[1 − 2|z|/l] for |z| ≤ l/2. Far fields Eff(θ) = jZ0 (kI0 l/8π)(e^(−jkr)/r) sin θ θ̂, Hff(φ) = j (kI0 l/8π)(e^(−jkr)/r) sin θ φ̂ |
| 7.48 | Hertzian vs short dipole | Hertzian: Eff = jZ0 (kI0Δl/4π)(e^(−jkr)/r) sin θ, F = sin θ, P_rad = (π/3) Z0 I0² (Δl/λ)² · Short: Eff = jZ0 (kI0 l/8π)(e^(−jkr)/r) sin θ, F = sin θ, P_rad = (π/12) Z0 I0² (l/λ)² |

## Check against the project (deck 7)
1. Ex 8: HPBW/SLL reading (7.31, 7.32) ✓; D0 from 7.36 with the cone (F = 1 inside) ✓; G = ε_rad·D (7.38) ✓; far field 2D²/λ (7.24) ✓.
   **Ambiguity:** slide 7.32 writes the HPBW itself as θ_−3dB. The project uses the half-angle (cone up to HPBW/2 = 5° ⇒ D0 ≈ 525, 27.2 dBi), which is the geometrically correct description of a 10° beam. The literal reading "θ ≤ θ_3dB = 10°" gives D0 = 2/(1 − cos 10°) ≈ 132 (21.2 dBi). Both are now shown with the reasoning; 525 stays the main answer.
2. Kraus estimate D0 ≈ 41253/(θ1θ2) — NOT on the slides → removed from the coach.
3. Short dipole D0 = 1.5 (7.46/7.48 same pattern sin θ) — Ex 12a ✓. Hertzian P_rad (π/3)Z0I0²(Δl/λ)² and short (π/12)… — basis of R_rad (deck 8).
4. Ex 10: D0 from 7.36 (the given F is 1/0, so |F|² = F) ✓.
5. Efficiency: slide 7.38 prints ε_tot = εc + εd + εr (sum) — the project never uses that sum; Ex 8c uses G = ε_rad D only ✓.
