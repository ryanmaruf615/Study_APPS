"""Insert / refresh the "Slide check" box at the top of exercise pages.
The box lists the professor's slides the solution is based on (linked to the lecture pages) and any content
on the page that is NOT on the slides (kept as background, marked so it is never used as the exam method).
Everything between <!-- SLIDE-CHECK:BEGIN --> and <!-- SLIDE-CHECK:END --> is regenerated on every run.
usage: python tools/slide_check.py"""
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def s(n, text):
    """Link to one slide on its lecture page."""
    deck = n.split('.')[0]
    return f'<a href="/page/lecture-{deck}#s{n.replace(".", "-")}" target="_top" style="color:#7fd9c8">{n}</a> {text}'


# page file -> (slides used, items that are not on the slides)
CHECKS = {
    'exercise2_simulation.html': ([
        s('2.20', 'Jones vector, circular polarization — (1, j) = left-hand circular'),
        s('2.4', 'Maxwell in phasor form, curl E = −jωμH (H from E, part b)'),
        s('2.15', 'wave impedance Z = E/H = √(μ/ε)'),
        s('2.6', 'forward wave e<sup>−jkz</sup>, backward (reflected) wave e<sup>+jkz</sup>'),
        s('3.1', 'tangential E and H continuous'),
        s('3.3', 'fields in region I and II with r and t'),
        s('3.4', 'r = (Z₂ − Z₁)/(Z₂ + Z₁), t = 2Z₂/(Z₂ + Z₁)'),
        s('2.29', 'good-conductor α ≈ √(ωμσ/2) and ' ) + s('2.32', 'δ = 1/α (twist with a metal)'),
    ], [
        'Power fractions T = |t|²·Z₁/Z₂ and the power-balance plots — the slides only say “these coefficients are for amplitude, not for power” (slide 3.3).',
    ]),
    'exercise3_wire_grid_soil.html': ([
        s('1.52', 'J = σE (σ = ∞ ⇒ E<sub>y</sub> must vanish)'),
        s('3.5', 'PEC: Z₂ = 0 ⇒ r = −1, t = 0'),
        s('2.4', 'H from Faraday, curl E = −jωμH'),
        s('3.17', 'Snell’s law and r<sub>TM</sub>, t<sub>TM</sub>'),
        s('3.18', 'r<sub>TE</sub>, t<sub>TE</sub> (denominator Z₂cosφᵢ + Z₁cosφₜ)'),
        s('3.19', 'checks 1 + r<sub>TE</sub> = t<sub>TE</sub>, 1 + r<sub>TM</sub> = (cosφₜ/cosφᵢ)t<sub>TM</sub>'),
        s('3.21', 'Brewster angle φ<sub>B</sub> = tan⁻¹√(ε₂/ε₁) = 60°'),
        s('2.28', 'general α for the lossy soil') + ', ' + s('2.32', 'δ = 1/α = 30.7 m'),
        s('2.29', 'good-conductor case only for σ ≫ ωε (not the soil at 100 MHz)'),
    ], [
        'Power fractions with (Z₁/Z₂)(cosφₜ/cosφᵢ)|t|² — not on the slides (slide 3.3: amplitude coefficients only).',
        'Evanescent field above the surface in the “reverse direction” twist — the slides only state total reflection for φ &gt; φ<sub>C</sub> (slide 3.20).',
    ]),
    'exercise_solution_live.html': ([
        s('3.17', 'Snell’s law, r<sub>TM</sub>, t<sub>TM</sub>'),
        s('3.18', 'r<sub>TE</sub>, t<sub>TE</sub>'),
        s('3.19', 'Fresnel summary and checks'),
        s('3.15', 'wave vectors k = k sinφ (x) + k cosφ (z)'),
        s('2.17', 'n = √(μ<sub>r</sub>ε<sub>r</sub>), Z = Z₀/n'),
    ], []),
    'exercise5_interface.html': ([
        s('3.20', 'critical angle φ<sub>C</sub> = arcsin(n₂/n₁)'),
        s('3.12', 'TE wave') + ' / ' + s('3.13', 'TM wave — split of the given vector'),
        s('2.7', 'E₀·k = 0 — the TM part must be ⊥ k'),
        s('3.17', 'Snell, r<sub>TM</sub>, t<sub>TM</sub>') + ', ' + s('3.18', 'r<sub>TE</sub>, t<sub>TE</sub>'),
        s('3.16', 'TM field components E<sub>x</sub> = tE₀cosφₜ, |E<sub>z</sub>| = tE₀sinφₜ, H<sub>y</sub> = tE₀/Z₂'),
        s('3.1', 'boundary conditions used as checks (E<sub>t</sub>, D<sub>n</sub> continuous)'),
        s('3.21', 'Brewster angle (why r<sub>TM</sub> &lt; 0)'),
    ], [
        'Unit vectors <span class="nhat">p</span>ᵢ, <span class="nhat">p</span>ᵣ, <span class="nhat">p</span>ₜ — a compact way of writing slide 3.16; same numbers. In the exam write the components as on slide 3.16 (see the Study Coach “Line by line”).',
        'Evanescent-field decay constant α = k₀√(n₁²sin²θᵢ − n₂²) and “frustrated total reflection” — not on the slides; for n₂ = 1.5 the slide answer is simply total reflection (slide 3.20).',
        'Power fractions T = |t|²(Z₁/Z₂)(cosθₜ/cosθᵢ) — not on the slides (slide 3.3: amplitude only).',
    ]),
    'exercise4_simulation.html': ([
        s('4.5', 'parallel-plate guide: PEC plates at distance b'),
        s('4.8', 'wave equation and k<sub>x</sub>² = k² − k<sub>z</sub>²') + ', ' + s('4.9', 'k = √(k<sub>x</sub>² + k<sub>z</sub>²), ray picture'),
        s('4.11', 'E<sub>y</sub> = 0 at x = 0 and x = b ⇒ k<sub>x</sub> = mπ/b, m = 1, 2, 3 …'),
        s('4.12', 'E<sub>y</sub> = E₀ sin(mπx/b) e<sup>−jk<sub>z</sub>z</sup>') + ', ' + s('4.13', 'field sketches TE₁, TE₂'),
        s('4.19', 'dispersion relation, cut-off f<sub>c,m</sub> = m/(2b√(με))'),
        s('4.16', 'all field components; TE₀ does not exist'),
        s('4.22', 'TM modes; TM₀ exists') + ' / ' + s('4.22', 'TM₀ = valid solution'),
    ], [
        'Group velocity v<sub>g</sub> = c²/v<sub>p</sub> and the check v<sub>p</sub>·v<sub>g</sub> = c² (twist “guide wavelength, phase and group velocity”) — not on the slides.',
    ]),
    'exercise6_waveguide_modes.html': ([
        s('5.12', 'TE<sub>mn</sub> field components') + ', ' + s('5.13', 'm, n = number of half waves in x, y'),
        s('5.14', 'electric field patterns of the TE modes (pattern ↔ mode)'),
        s('5.18', 'k<sub>z</sub> = √(ω²με − (mπ/a)² − (nπ/b)²) ⇒ cut-off with k<sub>z</sub> = 0'),
        s('5.23', 'TM modes') + ', ' + s('5.24', 'TM needs m, n ≥ 1'),
        s('5.15', 'dispersion diagram, single-mode band'),
    ], [
        'Wave impedance Z<sub>TE</sub>, phase velocity v<sub>p</sub>, group velocity v<sub>g</sub> and attenuation in Np/m below cut-off (calculator and twists) — not on the slides; the slides only say “attenuated wave” (slide 5.18).',
    ]),
    'Exercise6_extended.html': ([
        s('5.12', 'TE<sub>mn</sub> field components') + ', ' + s('5.13', 'mode indices'),
        s('5.14', 'field patterns'),
        s('5.18', 'cut-off from k<sub>z</sub> = 0'),
    ], []),
    'exercise7_waveguide_mode.html': ([
        s('4.10', 'PEC walls: E ⊥ wall, H tangential ⇒ the figure shows E'),
        s('5.13', 'one half wave along the side b ⇒ TE<sub>10</sub>'),
        s('2.6', 'e<sup>−jβz</sup> for +z, e<sup>+jβz</sup> for −z'),
        s('4.4', 'Faraday in components') + ', ' + s('4.16', 'H<sub>x</sub> = −E₀(β/ωμ)sin, H<sub>z</sub> = jE₀(k<sub>x</sub>/ωμ)cos'),
        s('5.18', 'k<sub>z</sub> and cut-off f<sub>c</sub> = c/(2b)'),
    ], [
        'Guide wavelength λ<sub>g</sub>, wave impedance Z<sub>TE</sub>, phase/group velocity and attenuation below cut-off (calculator and twists) — not on the slides.',
    ]),
    'exercise8_parabolic_reflector_guide.html': ([
        s('7.31', 'reading the pattern: main lobe, side lobes, SLL in dB'),
        s('7.32', 'HPBW = angle between the −3 dB directions'),
        s('7.36', 'D₀ = 4π / ∫∫|F|² sin θ dθ dφ (cone: F = 1 inside)'),
        s('7.37', 'D(dB) = 10 log D'),
        s('7.38', 'G = ε<sub>rad</sub>·D'),
        s('7.24', 'far field r &gt; 2D²/λ'),
    ], [
        'Interpretation of the cone: the project uses θ ≤ HPBW/2 = 5° (D₀ ≈ 525, 27.2 dBi) because θ is measured from the beam axis. Slide 7.32 names the full HPBW “θ<sub>−3dB</sub>”; read literally as θ ≤ 10° the result would be D₀ ≈ 132 (21.2 dBi) — state your choice in the exam. Slide 9.31 (directivity from measured beamwidths, 38571/(10°·10°) ≈ 386 = 25.9 dB) supports the half-angle reading.',
    ]),
    'exercise8_complete.html': ([
        s('7.31', 'reading the pattern: main lobe, side lobes, SLL in dB'),
        s('7.32', 'HPBW = angle between the −3 dB directions'),
        s('7.36', 'D₀ = 4π / ∫∫|F|² sin θ dθ dφ (cone: F = 1 inside)'),
        s('7.37', 'D(dB) = 10 log D'),
        s('7.38', 'G = ε<sub>rad</sub>·D'),
        s('7.24', 'far field r &gt; 2D²/λ'),
    ], [
        'Interpretation of the cone: the project uses θ ≤ HPBW/2 = 5° (D₀ ≈ 525, 27.2 dBi) because θ is measured from the beam axis. Slide 7.32 names the full HPBW “θ<sub>−3dB</sub>”; read literally as θ ≤ 10° the result would be D₀ ≈ 132 (21.2 dBi) — state your choice in the exam. Slide 9.31 (directivity from measured beamwidths, 38571/(10°·10°) ≈ 386 = 25.9 dB) supports the half-angle reading.',
    ]),
    'exercise10_cone_45.html': ([
        s('7.36', 'D₀ = 4π / ∫∫|F|² sin θ dθ dφ'),
        s('7.16', 'area element r² sin θ dθ dφ') + ', ' + s('7.17', 'the sphere integral 4π'),
        s('7.34', 'D = 4πr² S<sub>av</sub>/P<sub>rad</sub>') + ', ' + s('7.25', 'isotropic radiator'),
        s('7.37', 'D(dB) = 10 log D'),
    ], [
        '“Beam solid angle Ω<sub>A</sub>” is only a name for the denominator integral of slide 7.36 — the slides do not use the term.',
    ]),
    'exercise10_conical_directivity_guide.html': ([
        s('7.36', 'D₀ = 4π / ∫∫|F|² sin θ dθ dφ'),
        s('7.16', 'area element') + ', ' + s('7.17', 'sphere integral'),
        s('7.37', 'D(dB) = 10 log D'),
    ], [
        '“Beam solid angle Ω<sub>A</sub>” is only a name for the denominator integral of slide 7.36 — the slides do not use the term.',
    ]),
    'exercise9_car_antenna.html': ([
        s('7.47', 'short dipole: λ/50 &lt; l &lt; λ/10, triangular current'),
        s('8.3', 'R<sub>rad,s</sub> = 20π²(l/λ)²'),
        s('8.4', 'R<sub>s</sub> = √(ωμ/2σ), R<sub>L,i</sub> ≈ (l/2πa)R<sub>s</sub>, R<sub>L,s</sub> = ⅓R<sub>L,i</sub>, ε<sub>rad</sub> = R<sub>rad</sub>/(R<sub>rad</sub> + R<sub>L</sub>)'),
        s('2.26', 'μ ≈ μ₀ (only σ of steel is given)'),
        s('7.13', 'short antennas: low input resistance, low efficiency'),
    ], [
        'Remarks about atmospheric noise at 1 MHz — background only, not part of the slide material.',
    ]),
    'exercise9_double_dipole_guide.html': ([
        s('8.8', 'superposition of two ideal dipoles') + ', ' + s('8.9', 'far field: 2E sin θ cos(k(d/2)cos θ)'),
        s('8.10', 'element × array factor') + ', ' + s('8.13', 'AF with ψ = (kd/2)cos θ'),
        s('8.14', 'nulls of the dipole') + ', ' + s('8.15', 'nulls of the array θ<sub>N</sub> = cos⁻¹(±[n + ½]λ/d)'),
        s('8.22', 'maxima θ<sub>m</sub> = cos⁻¹(±mλ/d)') + ', ' + s('8.21', 'spacing d changes the side lobes'),
    ], [
        'Tapered (unequal) element currents: the slides treat them only for continuous line sources and apertures (slides 9.14, 9.31); for discrete arrays only equal currents and a progressive phase (slides 8.18, 8.27).',
    ]),
    'exercise11_linear_array_guide.html': ([
        s('8.17', 'AF = Σ I<sub>n</sub>e<sup>jψn</sup>, ψ<sub>n</sub> = nkd cos θ') + ', ' + s('8.18', 'AF = sin((N/2)kd cos θ)/sin((1/2)kd cos θ)'),
        s('8.22', 'nulls, maxima, θ<sub>HPBW</sub> ≈ 0.886λ/(Nd), θ<sub>FNBW</sub> = 2 sin⁻¹(λ/Nd)'),
        s('8.23', 'SLL = 20 log[(1/N)/sin(3π/2N)] — N = 4: −11.35 dB, N → ∞: −13.46 dB'),
        s('8.24', 'D₀ ≈ 2Nd/λ') + ', ' + s('8.20', 'more elements: narrower beam, more side lobes'),
        s('8.10', 'pattern multiplication: x-dipoles on the x-axis ⇒ EF = sin γ'),
        s('8.27', 'phased array ψ<sub>n</sub> = n(kd cos θ + α)') + ', ' + s('8.28', 'normalized AF with α'),
    ], [
        'The exact sinc value −13.26 dB is not on the slides: use −13.46 dB for a discrete array (slide 8.23, N → ∞) and −13.2 dB for a continuous uniform line source (slide 9.14). Tapered distributions are on slide 9.14 (line sources only).',
    ]),
    'exercise11_complete.html': ([
        s('8.18', 'normalized array factor') + ', ' + s('8.22', 'nulls, HPBW, FNBW'),
        s('8.23', 'SLL formula and table (N = 4: −11.35 dB)'),
        s('8.24', 'D₀ ≈ 2Nd/λ') + ', ' + s('8.10', 'element × array factor'),
    ], []),
    'exercise12_cellular_downlink.html': ([
        s('7.46', 'short dipole D₀ = 3/2 = 1.76 dBi') + ' (' + s('7.48', 'same pattern as the ideal dipole') + ')',
        s('7.38', 'lossless ⇒ G = D'),
        s('8.41', 'Friis P<sub>R</sub> = P<sub>T</sub>G<sub>T</sub>G<sub>E</sub>(λ/4πr)²') + ', ' + s('8.42', 'α<sub>f</sub>[dB] = 20 log(4πr/λ)'),
        s('8.43', 'budget in dB: P<sub>R</sub> = P<sub>T</sub> + G<sub>T</sub> + G<sub>E</sub> − α<sub>f</sub>'),
        s('8.40', 'effective aperture a<sub>e</sub> = λ²G/4π'),
    ], [
        'The term EIRP (= P<sub>T</sub>·G<sub>T</sub>) is not used on the slides.',
    ]),
    'exercise12_link_budget_guide.html': ([
        s('8.41', 'Friis equation') + ', ' + s('8.42', 'free-space loss α<sub>f</sub>') + ', ' + s('8.43', 'budget in dB'),
        s('8.40', 'a<sub>e</sub> = λ²G/4π and the polarization factor cos²ψ<sub>P</sub>'),
        s('7.46', 'short dipole D₀ = 1.5'),
    ], [
        'Fade margin, rain fade, implementation losses and EIRP — engineering terms not on the slides (the slides only use P<sub>T</sub>, G<sub>T</sub>, G<sub>E</sub>, α<sub>f</sub>).',
    ]),
    'exercise13_finite_dipole_guide.html': ([
        s('9.6', 'sinusoidal current I(z) = I₀ sin[k(l/2 − |z|)]') + ', ' + s('9.7', 'far field of a finite dipole'),
        s('9.8', 'power patterns λ/2, λ') + ', ' + s('9.10', 'HPBW / D₀ table'),
        s('8.3', 'R<sub>rad</sub> of ideal and short dipole') + ', ' + s('9.13', 'Re{Z<sub>A</sub>} plot (λ/2 ≈ 73 Ω)'),
        s('8.4', 'R<sub>s</sub>, R<sub>L</sub>, ε<sub>rad</sub>') + ', ' + s('7.38', 'G = ε<sub>rad</sub>D'),
        s('9.21', 'quarter-wave monopole = λ/2 dipole') + ', ' + s('9.24', 'D₀ = 5.16 dB'),
    ], [
        'The “typical setup” (λ/2 at 300 MHz, copper) is a model task — there is no official Exercise 13 sheet in the PDF folder.',
        'Monopole radiation resistance ≈ 36.5 Ω and exact values like 73.1 Ω — not stated on the slides (slide 9.13 only shows the plot).',
    ]),
    'exercise14_chamber_measurement.html': ([
        s('7.24', 'far field r &gt; 2D²/λ (D = 250 mm receiver)'),
        s('8.42', 'α<sub>f</sub>[dB] = 20 log(4πr/λ)') + ', ' + s('8.43', 'P<sub>R</sub>(dBm) = P<sub>T</sub> + G<sub>T</sub> + G<sub>R</sub> − α<sub>f</sub>'),
        s('8.40', 'a<sub>e</sub> = λ²G/4π'),
        'ε<sub>ap</sub> = A<sub>e</sub>/A<sub>phys</sub> — defined in the exercise text (part d)',
    ], [
        'Phase-error criterion Δ = D²/(8r) and the 22.5° (λ/16) limit in the twists — not on the slides; the slides only give the region boundaries (slides 7.22–7.24).',
    ]),
    'exercise14_antenna_measurement_guide.html': ([
        s('7.24', 'far field') + ', ' + s('8.41', 'Friis') + ', ' + s('8.42', 'free-space loss') + ', ' + s('8.40', 'effective aperture'),
        s('9.31', 'D₀ ≈ 38571/(HPBW<sub>x</sub>·HPBW<sub>y</sub>) from measured beamwidths'),
    ], [
        'Phase-error criterion λ/16 — not on the slides.',
    ]),
    'exercise15_rectangular_aperture_guide.html': ([
        s('9.27', 'aperture space factor') + ', ' + s('9.28', 'SF = SF<sub>x</sub>·SF<sub>y</sub>') + ', ' + s('9.29', 'uniform aperture: si pattern'),
        s('9.31', 'D₀ ≈ πD<sub>x</sub>D<sub>y</sub>, D<sub>x</sub> = c·2l<sub>x</sub>/λ, c = 1 / 0.81 / 0.667; 38571/(HPBW<sub>x</sub>HPBW<sub>y</sub>)'),
        s('9.14', 'line source table: HPBW 50.8°·λ/l, FNBW 114.6°·λ/l, SLL −13.2 dB'),
        s('8.22', 'exact null form 2 sin⁻¹(λ/l)'),
        'Note: slide 9.14 prints 0.866·λ/l for the uniform HPBW in radians — a typo; its own degree value 50.8°·λ/l corresponds to 0.886 rad (as on slide 8.22).',
    ], []),
    'study_roadmap.html': ([
        'Start with the professor’s slides: ' + ', '.join(f'<a href="/page/lecture-{n}" target="_top" style="color:#7fd9c8">Lecture {n}</a>' for n in range(1, 10)) + ' (Dashboard → Professor’s Lecture Slides).',
        'Every exercise page now has its own “Slide check” box listing the slides it uses.',
    ], [
        'The name “loss tangent” for σ/(ωε) is not used on the slides — the quantity itself appears in slide 2.28.',
    ], '✓ Slide check — which professor’s slides this page explains'),
    'foundations_1_maxwell_plane_waves.html': ([
        s('1.21', 'Maxwell’s equations') + ', ' + s('1.55', 'nabla form') + ', ' + s('2.4', 'phasor form'),
        s('2.6', 'forward / backward wave') + ', ' + s('2.7', 'E ⊥ k, H ⊥ k') + ', ' + s('2.15', 'Z = √(μ/ε)'),
        s('2.11', 'Poynting vector') + ', ' + s('2.17', 'refractive index') + ', ' + s('2.18', 'polarization, Jones vector'),
    ], [
        'The word “evanescent” for a decaying field — the slides use it only for the reactive near field (slide 7.22).',
    ], '✓ Slide check — which professor’s slides this page explains'),
    'foundations_2_interfaces_media.html': ([
        s('2.23', 'complex permittivity') + ', ' + s('2.28', 'general α, β') + ', ' + s('2.29', 'limiting cases') + ', ' + s('2.32', 'skin depth'),
        s('3.1', 'boundary conditions') + ', ' + s('3.4', 'normal incidence r, t') + ', ' + s('3.5', 'PEC'),
        s('3.17', 'Snell, TM') + ', ' + s('3.18', 'TE') + ', ' + s('3.19', 'Fresnel summary') + ', ' + s('3.20', 'critical angle') + ', ' + s('3.21', 'Brewster angle'),
    ], [
        'The name “loss tangent” — the slides only use σ/(ωε) inside the formula of slide 2.28.',
    ], '✓ Slide check — which professor’s slides this page explains'),
    'foundations_3_waveguides.html': ([
        s('4.11', 'standing wave, k<sub>x</sub> = mπ/b') + ', ' + s('4.19', 'parallel-plate cut-off') + ', ' + s('4.16', 'TE field components'),
        s('5.12', 'rectangular TE<sub>mn</sub> fields') + ', ' + s('5.13', 'mode indices') + ', ' + s('5.18', 'k<sub>z</sub>, propagating / attenuated'),
        s('5.23', 'TM modes') + ', ' + s('5.24', 'TM needs m, n ≥ 1'),
    ], [
        'Wave impedance Z<sub>TE</sub>, guide wavelength λ<sub>g</sub>, phase and group velocity in a guide, and the attenuation constant below cut-off — not on the slides (slide 5.18 only says “attenuated wave”). Background only.',
    ], '✓ Slide check — which professor’s slides this page explains'),
    'field_theory_guide.html': ([
        s('2.6', 'e<sup>−j<span class="nvec">k</span>·<span class="nvec">r</span></sup> waves') + ', ' + s('3.15', 'wave vectors at oblique incidence') + ', ' + s('4.9', 'k = √(k<sub>x</sub>² + k<sub>z</sub>²)'),
    ], [
        'The TE wave impedance Z<sub>TE</sub> = η/√(1 − (f<sub>c</sub>/f)²) — not on the slides.',
    ], '✓ Slide check — which professor’s slides this page explains'),
    'oblique_incidence_guide.html': ([
        s('3.15', 'wave vectors') + ', ' + s('3.16', 'TM field components') + ', ' + s('3.17', 'Snell, TM') + ', ' + s('3.18', 'TE') + ', ' + s('3.20', 'critical angle') + ', ' + s('3.21', 'Brewster'),
    ], [
        'Case E (evanescent wave under total reflection) — the slides only state total reflection for φ &gt; φ<sub>C</sub> (slide 3.20). Background only.',
    ], '✓ Slide check — which professor’s slides this page explains'),
    'oblique_incidence_guide 22.html': ([
        s('3.15', 'wave vectors') + ', ' + s('3.16', 'TM components') + ', ' + s('3.19', 'Fresnel equations') + ', ' + s('3.20', 'critical angle'),
    ], [
        'Evanescent field under total reflection — background only (slide 3.20).',
    ], '✓ Slide check — which professor’s slides this page explains'),
    'field_theory_complete_exam_guide.html': ([
        'Ex 8: ' + s('7.32', 'HPBW') + ', ' + s('7.36', 'D₀') + ', ' + s('7.38', 'G') + ' · Ex 9: ' + s('8.4', 'R<sub>L</sub>, ε<sub>rad</sub>') + ' · Ex 10: ' + s('7.36', 'D₀ integral'),
        'Ex 11: ' + s('8.22', 'nulls, HPBW') + ', ' + s('8.23', 'SLL (N → ∞: −13.46 dB)') + ' · Ex 12/14: ' + s('8.43', 'link budget') + ', ' + s('8.40', 'a<sub>e</sub>'),
        'Ex 13: ' + s('9.10', 'dipole table') + ' · Ex 15: ' + s('9.31', 'D₀ ≈ πD<sub>x</sub>D<sub>y</sub>') + ', ' + s('9.14', 'line-source table (SLL −13.2 dB, FNBW 114.6°·λ/l)'),
    ], [], '✓ Slide check — which professor’s slides this page explains'),
    'Field_Theory_Complete_Interactive_Guide 33333.html': ([
        s('7.45', 'dipole pattern sin θ') + ', ' + s('8.9', 'double dipole') + ', ' + s('8.18', 'N-element array factor'),
        s('9.8', 'finite dipole patterns') + ', ' + s('9.14', 'line-source distributions (uniform/triangular/cosine/cos²)') + ', ' + s('9.31', 'aperture directivity'),
    ], [
        '“Beam solid angle” is only a name for the integral of slide 7.36.',
    ], '✓ Slide check — which professor’s slides this page explains'),
    'field_theory_exam_guide_ex2_7.html': ([
        'Ex 2: ' + s('2.20', 'Jones vector, (1, j) = left-hand circular') + ', ' + s('3.4', 'r, t') + ' · Ex 3: ' + s('3.5', 'PEC') + ', ' + s('3.19', 'Fresnel') + ', ' + s('2.28', 'general α'),
        'Ex 4: ' + s('4.19', 'cut-off, k<sub>z</sub>') + ' · Ex 5: ' + s('3.16', 'TM components') + ', ' + s('3.20', 'critical angle') + ', ' + s('3.21', 'Brewster'),
        'Ex 6/7: ' + s('5.18', 'k<sub>z</sub>, cut-off') + ', ' + s('5.12', 'TE<sub>mn</sub> fields') + ', ' + s('4.16', 'H from E'),
    ], [], '✓ Slide check — which professor’s slides this page explains'),
    'right_hand_rule.html': ([
        s('1.12', 'cross product notation') + ', ' + s('1.13', '⊙ / ⊗ symbols') + ', ' + s('2.8', 'E × H points along k (TEM)'),
    ], [], '✓ Slide check — which professor’s slides this page explains'),
    'oblique_incidence_lesson.html': ([
        s('3.11', 'plane of incidence') + ', ' + s('3.15', 'wave vectors') + ', ' + s('3.17', 'Snell’s law'),
    ], [], '✓ Slide check — which professor’s slides this page explains'),
    'coordinate_flip_effect.html': ([
        s('3.2', 'reflected H reverses (⊗)') + ', ' + s('3.16', 'signs of the reflected TM components'),
    ], [], '✓ Slide check — which professor’s slides this page explains'),
    'axis_convention_explorer.html': ([
        s('3.14', 'TE / TM field pictures') + ', ' + s('3.16', 'axis convention of the TM formulas'),
    ], [], '✓ Slide check — which professor’s slides this page explains'),
    'field_theory_formula_symbol_reference.html': ([
        'Formulas collected from all decks — open ' + ', '.join(f'<a href="/page/lecture-{n}" target="_top" style="color:#7fd9c8">Lecture {n}</a>' for n in range(1, 10)) + ' for the slide each one comes from.',
        s('8.23', 'array SLL: −13.46 dB for N → ∞') + ', ' + s('9.14', 'line source: −13.2 dB'),
    ], [], '✓ Slide check — which professor’s slides this page explains'),
    'field_theory_complete 55555555555.html': ([
        'Glossary of the course terms — every formula is on the lecture pages: ' + ', '.join(f'<a href="/page/lecture-{n}" target="_top" style="color:#7fd9c8">L{n}</a>' for n in range(1, 10)) + '.',
    ], [], '✓ Slide check — which professor’s slides this page explains'),
    'field_theory_exam_reference 444444.html': ([
        s('7.36', 'D₀') + ', ' + s('7.38', 'G = ε<sub>rad</sub>D') + ', ' + s('8.3', 'R<sub>rad</sub>') + ', ' + s('8.4', 'R<sub>L</sub>, ε<sub>rad</sub>') + ', ' + s('8.22', 'array beamwidths') + ', ' + s('8.43', 'link budget') + ', ' + s('9.10', 'dipole table') + ', ' + s('9.31', 'aperture directivity'),
    ], [
        'The noise / SNR section (Boltzmann constant, noise temperature T<sub>E</sub>, bandwidth Δf) — not on the slides. Background only.',
    ], '✓ Slide check — which professor’s slides this page explains'),
    'field_theory_symbols_glossary 55555.html': ([
        'Symbols of the course — see the lecture pages (Lecture 1–9) for the slide each symbol is defined on (e.g. ' + s('1.19', 'field quantities') + ', ' + s('7.31', 'F, P patterns') + ').',
    ], [], '✓ Slide check — which professor’s slides this page explains'),
    'exercise2_twisted_questions.html': ([
        s('2.30', 'real field E(z,t) = Re{E e<sup>jωt</sup>}') + ', ' + s('2.20', 'Jones vectors (1, j) left / (1, −j) right circular'),
        s('2.4', 'H from Faraday, curl E = −jωμH') + ', ' + s('2.15', 'Z = √(μ/ε)'),
        s('3.3', 'reflected wave e<sup>+jkz</sup>') + ', ' + s('3.4', 'r = (Z₂ − Z₁)/(Z₂ + Z₁), t = 2Z₂/(Z₂ + Z₁)') + ', ' + s('3.5', 'PEC limit'),
        s('3.6', 'Z = √(μ/(ε + σ/jω)) for a conducting medium') + ', ' + s('2.29', 'good conductor σ ≫ ωε'),
        s('3.17', 'Snell, r<sub>TM</sub>, t<sub>TM</sub>') + ', ' + s('3.18', 'r<sub>TE</sub>, t<sub>TE</sub>') + ', ' + s('3.19', 'checks') + ', ' + s('3.21', 'Brewster angle'),
    ], [
        'Q4: the sheet’s “exam-sheet” formula Z ≈ (1 + j)√(ωμ/2σ) is not written on the slides — the page derives it from slide 3.6.',
        'Q6: the sheet calls the reflected wave LHCP — its handedness is reversed because it travels towards −z (corrected on the page).',
    ]),
    'exercise_antenna_array_exam.html': ([
        s('2.14', 'λ, k = 2π/λ') + ', ' + s('7.24', 'far field r > 2D²/λ'),
        s('8.27', 'phased array, ψ = kd cosθ + α') + ', ' + s('8.28', 'normalized AF with α, main beam where ψ = 0'),
        s('8.22', 'nulls, HPBW ≈ 0.886λ/(Nd) for Nd ≫ λ') + ', ' + s('8.23', 'SLL (N = 4: −11.35 dB)') + ', ' + s('8.24', 'D₀ ≈ 2Nd/λ'),
        s('8.10', 'pattern = element factor × AF') + ', ' + s('7.45', 'ideal dipole F = sinθ'),
    ], [
        'The sheet’s −3 dB points (47.3°/72.7°) do not satisfy |AF|² = 0.5 — the page shows the exact points (43.3°–74.2°).',
    ]),
    'exercise_supplementary_a_g.html': ([
        s('2.4', 'curl E = −jωμH') + ', ' + s('2.8', 'E ⊥ H ⊥ k (TEM)') + ', ' + s('2.15', 'Z = √(μ/ε)') + ', ' + s('2.30', 'E(z,t) with e<sup>jωt</sup>') + ' — a',
        s('2.6', 'plane wave e<sup>−jk·r</sup>') + ', ' + s('2.7', 'k·E = 0') + ', ' + s('2.14', 'k = ω√(μ₀ε₀)') + ' — b',
        s('3.1', 'tangential E, H continuous') + ', ' + s('3.3', 'fields in region I and II') + ', ' + s('3.4', 'r, t at normal incidence') + ' — c, g',
        s('3.13', 'TM wave') + ', ' + s('3.16', 'TM field components') + ', ' + s('3.17', 'Snell, r<sub>TM</sub>, t<sub>TM</sub>') + ', ' + s('3.19', 'checks') + ', ' + s('3.21', 'Brewster angle') + ' — d',
        s('4.19', 'TE<sub>m</sub> dispersion, k<sub>z</sub> imaginary below cut-off') + ', ' + s('4.16', 'TE<sub>m</sub> field components') + ' — e, g',
        s('5.13', 'mode indices') + ', ' + s('5.15', 'lowest mode') + ', ' + s('5.18', 'k<sub>z</sub> and cut-off') + ', ' + s('5.23', 'TM field equations') + ', ' + s('5.24', 'TM needs m, n ≥ 1') + ' — f, g',
    ], []),
    # ---- New Exercises (WS 2026/27 sheets #1-#5) — built by tools/build_new_exercises.py
    'new_exercise1_vector_calculus.html': ([
        s('1.55', 'Nabla operator ∇ = (∂/∂x, ∂/∂y, ∂/∂z); div D = ∇•D, curl E = ∇ × E'),
        s('1.12', 'scalar product X•Y and cross product X × Y'),
        s('4.4', 'curl written out component by component') + ', ' + s('2.3', 'Laplacian Δ (= ∇•∇)'),
    ], [], '✓ Slide check — every step uses only the professor’s definitions'),
    'new_exercise2_maxwell.html': ([
        s('1.24', 'Gauß (electric) ∯D·dS = ∭ρ dV, div D = ρ') + ', ' + s('1.35', 'charge from the closed surface integral') + ', ' + s('1.36', 'D = Q/(4πr²) e<sub>r</sub>'),
        s('1.26', 'field lines from + to −') + ', ' + s('1.38', 'E-lines start/stop, B-lines closed') + ', ' + s('1.39', 'Gauß (magnetic) div B = 0') + ', ' + s('1.40', 'closed flux lines'),
        s('1.47', 'Faraday curl E = −∂B/∂t') + ', ' + s('1.48', 'V = −∬∂B/∂t·dS, V = ∮E·ds'),
        s('1.50', 'Ampère curl H = J + ∂D/∂t') + ', ' + s('1.52', 'J = σE') + ', ' + s('1.53', 'I = ∮H·ds') + ', ' + s('1.54', 'displacement current'),
        s('1.31', 'D = εE = ε₀εᵣE') + ', ' + s('1.55', 'div/curl with ∇') + ', ' + s('1.57', 'static fields: curl E = 0') + ', ' + s('2.29', 'good conductor σ ≫ ωε / dielectric σ = 0'),
    ], []),
    'new_exercise3_plane_waves.html': ([
        s('2.14', 'k = ω√(με), k = 2π/λ, v<sub>p</sub> = ω/k = λf') + ', ' + s('2.15', 'Z = √(μ/ε), Z₀ = 376.73 Ω') + ', ' + s('2.16', 'c₀ from μ₀, ε₀') + ', ' + s('2.17', 'n = √(μᵣεᵣ), v = v₀/n'),
        s('2.4', 'curl H = jωεE (phasor Ampère)') + ', ' + s('2.11', 'Poynting vector check') + ', ' + s('2.8', 'E ⊥ H ⊥ k'),
        s('2.18', 'Jones vector') + ', ' + s('2.19', 'linear polarization') + ', ' + s('2.20', '(1, j) left / (1, −j) right circular') + ', ' + s('2.21', 'elliptical') + ', ' + s('2.30', 'real field with e<sup>jωt</sup>'),
        s('2.26', 'μ ≈ μ₀') + ', ' + s('2.29', 'good conductor σ ≫ ωε') + ', ' + s('2.32', 'skin depth δ = 1/√(πfμσ)'),
    ], []),
    'new_exercise4_interfaces.html': ([
        s('3.3', 'fields in region I and II, H₁ = H₀(e<sup>−jkz</sup> − r e<sup>+jkz</sup>)') + ', ' + s('3.4', 'r = (Z₂ − Z₁)/(Z₂ + Z₁), t = 2Z₂/(Z₂ + Z₁)') + ', ' + s('3.5', 'PEC: r = −1, t = 0'),
        s('3.12', 'TE wave: E ⊥ plane of incidence') + ', ' + s('3.15', 'wave vectors k<sub>i</sub>, k<sub>r</sub>, k<sub>t</sub>') + ', ' + s('3.16', '|H| = |E|/Z of each wave'),
        s('3.17', 'Snell and r<sub>TM</sub>, t<sub>TM</sub>') + ', ' + s('3.18', 'r<sub>TE</sub>, t<sub>TE</sub>') + ', ' + s('3.19', 'checks 1 + r = …') + ', ' + s('3.21', 'Brewster angle tan⁻¹√(ε₂/ε₁)'),
        s('2.6', 'forward / backward wave e<sup>∓jk·r</sup>') + ', ' + s('2.14', 'k, λ') + ', ' + s('2.15', 'Z') + ', ' + s('2.30', 'instantaneous field = Re{…e<sup>jωt</sup>}'),
    ], []),
    'new_exercise5_parallel_plate.html': ([
        s('4.12', 'TE<sub>m</sub>: E<sub>y</sub> = E₀ sin(mπx/b)e<sup>−jk<sub>z</sub>z</sup>') + ', ' + s('4.13', 'TE₁/TE₂ field sketches') + ', ' + s('4.16', 'all TE components, TE₀ does not exist'),
        s('4.19', 'k<sub>z</sub> = √(ω²με − (mπ/b)²), f<sub>c,m</sub> = m/(2b√(με)), k<sub>z</sub> imaginary below cut-off'),
        s('4.22', 'TM<sub>m</sub> cut-off, TM₀ = TEM with f<sub>c</sub> = 0') + ', ' + s('4.10', 'PEC: tangential E = 0'),
        s('2.17', 'n = √(μᵣεᵣ)') + ', ' + s('2.27', 'k = β − jα, E ∝ e<sup>−αz</sup>') + ', ' + s('5.26', 'dB factor 8.686'),
    ], []),
    'new_exercise7_optical_waveguides.html': ([
        s('6.25', 'symmetric slab of thickness h') + ', ' + s('6.26', 'a symmetric slab always guides one mode') + ', ' + s('6.29', 'modes = V/π rounded up, V = hk₀√(n<sub>c</sub>² − n<sub>s</sub>²)'),
        s('6.36', 'NA = √(n<sub>c</sub>² − n<sub>s</sub>²)') + ', ' + s('6.38', 't<sub>min</sub> = Ln<sub>c</sub>/c, Δt = (Ln<sub>c</sub>/c)(n<sub>c</sub> − n<sub>s</sub>)/n<sub>s</sub>') + ', ' + s('6.40', 'B ≈ 0.44/Δt, C = 2B log₂M'),
        s('6.34', 'chromatic dispersion in ps/(nm·km): Δt ≈ D·L·Δλ') + ', ' + s('6.42', 'round fibre: λ<sub>c</sub> ≈ 2πa·NA/2.405 (twist 1)'),
        s('6.55', 'dispersion map of a span') + ', ' + s('6.56', 'L<sub>SSMF</sub>D<sub>SSMF</sub> + L<sub>DCF</sub>D<sub>DCF</sub> = 0'),
        'LED linewidth Δλ = λ²k<sub>B</sub>T/(hc) (7.3) — printed on the exercise sheet itself, with its constants',
    ], []),
    'Exercise5_extended.html': ([
        s('3.20', 'critical angle'),
        s('3.16', 'TM field components') + ', ' + s('3.17', 'Snell / TM coefficients') + ', ' + s('3.18', 'TE coefficients'),
        s('2.7', 'E ⊥ k'),
    ], [
        'Evanescent field and Poynting-vector discussion for total internal reflection — background only (slide 3.20 only states total reflection).',
    ]),
}

BEGIN, END = '<!-- SLIDE-CHECK:BEGIN -->', '<!-- SLIDE-CHECK:END -->'


def box(used, extra, title='✓ Slide check — the solution on this page uses only the professor’s slides'):
    li = lambda items: ''.join(f'<li style="margin:3px 0">{x}</li>' for x in items)
    html = (f'{BEGIN}\n<details open id="slide-check" style="max-width:1100px;margin:14px auto 6px;padding:12px 16px;'
            'border:1px solid #2f5f56;border-left:4px solid #5fd0bd;border-radius:12px;background:#0f1f1d;color:#d8efe9;'
            'font:14px/1.55 Inter,Segoe UI,system-ui,sans-serif;position:relative;z-index:2">'
            f'<summary style="cursor:pointer;font-weight:700;color:#5fd0bd">{title}</summary>'
            f'<ul style="margin:8px 0 0;padding-left:20px">{li(used)}</ul>')
    if extra:
        html += ('<div style="margin-top:10px;padding:8px 12px;border-radius:9px;background:#2a1d0c;border:1px solid #5a4318;color:#f3dcae">'
                 '<b>Not on the slides — background only, do not use as the exam method:</b>'
                 f'<ul style="margin:6px 0 0;padding-left:20px">{li(extra)}</ul></div>')
    return html + f'</details>\n{END}'


def main():
    for file, entry in CHECKS.items():
        used, extra = entry[0], entry[1]
        title = entry[2] if len(entry) > 2 else None
        path = os.path.join(ROOT, 'pages', file)
        html = open(path, encoding='utf-8').read()
        html = re.sub(re.escape(BEGIN) + r'.*?' + re.escape(END) + r'\n?', '', html, flags=re.S)
        m = re.search(r'<body[^>]*>', html, flags=re.I)
        block = (box(used, extra, title) if title else box(used, extra)) + '\n'
        html = html[:m.end()] + '\n' + block + html[m.end():] if m else block + html
        with open(path, 'w', encoding='utf-8') as f:
            f.write(html)
        print('slide check:', file)


if __name__ == '__main__':
    main()
