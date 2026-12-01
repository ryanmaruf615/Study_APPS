/* Which of the professor's slide examples (worked out in lecture-examples.js) match each exercise.
   key = exercise number (catalog "number"); topic = group heading in the Coach tab;
   s = slide of the example; why = how it connects to this exercise. */
window.COACH_EXAMPLES = {
  '2': [
    { topic: 'Wave speed & impedance (part b)', s: '2.16', why: 'Same comparison of the wave equation that gives v = 1/√(με) — the wave impedance Z = √(μ/ε) of part (b) comes from the same μ and ε.' },
    { topic: 'Normal incidence r and t (part c)', s: '3.5', why: 'The PEC case of r = (Z₂ − Z₁)/(Z₂ + Z₁): use it as a check of your part-(c) formula (Z₂ → 0 must give r = −1, t = 0).' },
    { topic: 'Normal incidence r and t (part c)', s: '3.22', why: 'Step 2 is a numerical normal-incidence r for εᵣ = 2.25 — exactly the formula you derive in part (c).' },
  ],
  '3': [
    { topic: '3a — metal rods act as a PEC for E_y', s: '3.5', why: 'σ_y = ∞ makes region II a perfect conductor for E_y: r = −1, t = 0 and a standing wave — the y-part of Exercise 3a.' },
    { topic: '3b(a) — TE/TM at the soil, Brewster', s: '3.22', why: 'Same Fresnel/special-angle reasoning; for the soil (εᵣ = 3) the Brewster angle is tan⁻¹√3 = 60°.' },
    { topic: '3b(b) — skin depth with the general α', s: '2.24', why: 'Identical method: compute σ/(ωε), see that it is not ≫ 1, use the general α of slide 2.28, then δ = 1/α.' },
  ],
  '4': [
    { topic: 'Modes between the plates', s: '4.11', why: 'Derivation of E_y = E₀ sin(mπx/b) — the field sketched in part (c).' },
    { topic: 'Cut-off and number of modes', s: '4.19', why: 'Uses b = 5 cm: f_c,m = m·3 GHz — exactly parts (a) and (b). For part (d) divide by √εᵣ = 2.' },
    { topic: 'Effect of a dielectric (part d)', s: '5.16', why: 'Same rule for the rectangular guide: filling with εᵣ lowers every cut-off by √εᵣ.' },
  ],
  '5': [
    { topic: 'Critical angle (part a) & total reflection (n₂ = 1.5)', s: '3.22', why: 'φ_C = arcsin(1/1.5) = 41.81° — the glass/air value of part (a).' },
    { topic: 'Brewster angle — why r_TM < 0', s: '3.22', why: 'Brewster tan⁻¹(n₂/n₁); in part (b) 53.13° lies above φ_B = 40.36°, so r_TM changes sign.' },
    { topic: 'Wave speed in the media', s: '2.16', why: 'v = 1/√(με) = c/n: the refractive indices n₁ = 2, n₂ = 1.7 come from the same relation (slide 2.17).' },
  ],
  '6': [
    { topic: 'Reading m and n from a pattern', s: '5.13', why: 'm = half waves along a, n = half waves along b — how you name the three patterns.' },
    { topic: 'Cut-off frequencies', s: '5.15', why: 'Same formula f_c,mn = (c/2)√((m/a)² + (n/b)²); here a = 6 cm, b = 3 cm — in the exercise a = 1.07 cm, b = 0.43 cm.' },
    { topic: 'Cut-off frequencies', s: '5.2', why: 'A real guide (WR-90): first cut-offs and the single-mode band — the same kind of list you make for 1.07 × 0.43 cm.' },
    { topic: 'Dielectric filling (typical twist)', s: '5.16', why: 'If the professor fills the guide, every cut-off drops by √εᵣ.' },
  ],
  '7': [
    { topic: 'Half-wave profile across the guide', s: '4.11', why: 'Same boundary-condition argument: E must vanish at both side walls ⇒ sin(πx/b) for the side labelled b.' },
    { topic: 'TE₁₀ propagation constant β = k_z', s: '5.15', why: 'Step 6–7 computes k_z of TE₁₀ — the β in E_y = E₀ sin(πx/b) e^{∓jβz}.' },
    { topic: 'TE₁₀ cut-off', s: '5.2', why: 'f_c = c/(2·width) for TE₁₀ — in Exercise 7 the width is called b.' },
  ],
  '8': [
    { topic: 'Reading HPBW from a pattern (part a)', s: '7.27', why: 'Half-power points ⇒ HPBW, the same reading you do on the measured reflector pattern.' },
    { topic: 'Directivity integral (part b)', s: '7.17', why: 'The θ- and φ-integration steps; for the cone the θ-integral simply stops at θ_3dB.' },
    { topic: 'Directivity integral (part b)', s: '7.46', why: 'A complete D₀ = 4π/∫∫|F|² sin θ dθ dφ calculation — same formula, the cone just has F = 1 inside.' },
    { topic: 'Directivity from beamwidths (check)', s: '9.30', why: 'How beamwidth and directivity belong together (slides 9.14, 9.31). Quick check for Exercise 8 with slide 9.31: D₀ ≈ 38571/(10·10) ≈ 386 — same order as the cone result 525.' },
  ],
  '9': [
    { topic: 'Short-dipole radiation resistance', s: '7.48', why: 'Derives R_rad,s = 20π²(l/λ)² — the first formula of Exercise 9.' },
    { topic: 'Short-dipole radiation resistance', s: '7.46', why: 'Where P_rad = (π/3)Z₀I₀²(Δl/λ)² comes from (ideal dipole); the short dipole has ¼ of it.' },
    { topic: 'Skin effect (R_s)', s: '2.24', why: 'Same skin-effect physics: R_s = √(ωμ/2σ) is the surface resistance of the skin-depth layer (slides 2.32, 8.4).' },
  ],
  '9x': [
    { topic: 'Nulls and maxima of two dipoles', s: '8.15', why: 'The professor’s own double-dipole pattern analysis for d = λ and d = λ/2.' },
    { topic: 'Effect of the spacing d', s: '8.21', why: 'Where maxima and grating lobes appear for d = λ/2, λ, 2λ.' },
    { topic: 'Ground plane = second dipole', s: '9.20', why: 'Image theory turns a dipole over ground into exactly this 2-element array.' },
  ],
  '10': [
    { topic: 'The sphere integral', s: '7.17', why: 'Same two integrations; for the 45° cone the θ-integral stops at 45°: 2π(1 − cos 45°).' },
    { topic: 'Directivity integral', s: '7.46', why: 'D₀ = 4π/∫∫|F|² sin θ dθ dφ worked out completely for sin²θ — Exercise 10 uses F = 1 inside the cone.' },
    { topic: 'Directivity with a half space', s: '9.24', why: 'The monopole radiates only into θ ≤ 90° — like a 90° “cone”: half the space ⇒ twice the directivity.' },
  ],
  '11': [
    { topic: 'Nulls and maxima (part a)', s: '8.15', why: 'cos(…) = 0 ⇒ nulls; maxima at cos θ = ±mλ/d — same steps for the 4-element array.' },
    { topic: 'More elements (part c) & HPBW (part d)', s: '8.20', why: 'HPBW ≈ 0.886λ/(Nd), SLL table, D₀ ≈ 2Nd/λ — the formulas of parts (a), (c), (d).' },
    { topic: 'Spacing and grating lobes', s: '8.21', why: 'Why d = λ/2 gives only one main lobe.' },
    { topic: 'Phase shift α (typical twist)', s: '8.29', why: 'If the professor adds a progressive phase: cos θ₀ = −α/(kd).' },
  ],
  '12': [
    { topic: 'Link budget in dB (parts b–e)', s: '8.43', why: 'The professor’s satellite budget — identical steps: P_R = P_T + G_T + G_R − α_f, α_f = 20 log(4πr/λ).' },
    { topic: 'Gain of the short dipole (part a)', s: '7.46', why: 'D₀ = 3/2 (1.76 dBi); lossless ⇒ G = D₀.' },
    { topic: 'Gain of the short dipole (part a)', s: '7.48', why: 'Short dipole has the same pattern as the ideal dipole ⇒ same D₀ = 1.5.' },
  ],
  '13': [
    { topic: 'Far field of a finite dipole', s: '9.7', why: 'The space-factor integral behind the finite-dipole pattern.' },
    { topic: 'λ/2 dipole: HPBW, D₀, R_rad', s: '9.10', why: 'Checks the table row l = λ/2 (78°, 1.64) and gives R_rad = 73 Ω from slides 9.12 and 8.3.' },
    { topic: 'Quarter-wave monopole', s: '9.24', why: 'Integral and D₀ = 5.16 dB of the monopole over ground.' },
    { topic: 'Ideal vs short dipole', s: '7.48', why: 'R_rad of ideal and short dipole — the small-length limit of Exercise 13.' },
  ],
  '14': [
    { topic: 'Friis link budget (part b)', s: '8.43', why: 'Same dB budget, solved for P_R; Exercise 14 solves the same equation for G_R.' },
    { topic: 'Directivity from beamwidths', s: '9.30', why: 'Aperture directivity D₀ ≈ π·D_x·D_y and beamwidths — compare with the measured gain of the dish.' },
    { topic: 'Horn as transmitter', s: '9.36', why: 'An open waveguide is weakly directive — the transmit horn (16.4 dB) is a flared waveguide (slides 9.37–9.39).' },
  ],
  '15': [
    { topic: 'Uniform aperture pattern', s: '9.29', why: 'The si(·) pattern of a uniform rectangular aperture — the basis of HPBW and FNBW in Exercise 15.' },
    { topic: 'HPBW and directivity', s: '9.30', why: 'Same formulas with a = 3λ, b = 2λ; Exercise 15 has a = b = 4λ.' },
    { topic: 'A non-uniform aperture', s: '9.36', why: 'Cosine (TE₁₀) distribution — what changes when the aperture is not uniform (typical twist).' },
  ],

  'S': [
    { topic: 'a, b — wave number and speed', s: '2.16', why: 'Same comparison of the wave equation that gives k = ω√(με) and v = 1/√(με) — used for k in exercises a and b.' },
    { topic: 'c — normal incidence', s: '3.5', why: 'The PEC limit of r = (Z₂ − Z₁)/(Z₂ + Z₁): a check of the formula you use in exercise c.' },
    { topic: 'd — Brewster angle', s: '3.22', why: 'Brewster angle tan⁻¹(n₂/n₁) worked out — exercise d hits it exactly (60° for εᵣ = 3).' },
    { topic: 'e — cut-off of the parallel-plate guide', s: '4.19', why: 'f_c,m = m·c/(2b): exercise e has b = 3 cm ⇒ f_c,1 = 5 GHz, so 2.5 GHz is below cut-off.' },
    { topic: 'f — reading m and n', s: '5.13', why: 'Half waves along a and b give m and n — how you name the TM₂₁ pattern.' },
    { topic: 'f, g — cut-off and k_z in the rectangular guide', s: '5.15', why: 'Same cut-off formula and k_z calculation as in exercises f and g.' },
    { topic: 'g — dielectric filling', s: '5.16', why: 'Filling with εᵣ lowers the cut-off by √εᵣ — region 1 of exercise g.' },
  ],
  'Arr': [
    { topic: 'Steering with the phase α', s: '8.29', why: 'The professor’s beam-steering example: cos θ₀ = −α/(kd). With kd = π, α = −π/2 ⇒ 60°.' },
    { topic: 'HPBW, SLL, directivity', s: '8.20', why: 'The large-array formulas HPBW ≈ 0.886λ/(Nd), SLL table and D₀ ≈ 2Nd/λ used in steps 6–7.' },
    { topic: 'Spacing and grating lobes', s: '8.21', why: 'Why d = λ/2 keeps a single main lobe even when the beam is steered.' },
    { topic: 'Element × array factor', s: '8.15', why: 'Pattern analysis of two dipoles — the same pattern multiplication as step 8.' },
    { topic: 'Dipole element factor', s: '7.46', why: 'Ideal dipole F = sin θ and D₀ = 1.5 — the element factor of step 8.' },
  ],
};
window.COACH_EXAMPLES['3b'] = window.COACH_EXAMPLES['3'];
