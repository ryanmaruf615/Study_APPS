/* Study Coach — "Line by line" tab: the official exercise solved one line at a time.
   Each part: { p: part title, l: [ [math line, explanation], ... ] }                     */
window.COACH_SOLVE = {

'2': [
  { p: 'a) Real-valued incident field', l: [
    ['Ê<sub>i</sub> = E<sub>0</sub>(x + j y) e<sup>j(ωt − k<sub>z</sub>z)</sup>', 'Start from the given phasor. The factor j sits only in front of the y component — that is the phase difference between E<sub>x</sub> and E<sub>y</sub>.'],
    ['j = e<sup>jπ/2</sup>', 'The hint: a factor j is a rotation by +90° in the complex plane, so write it as an exponential.'],
    ['Ê<sub>i</sub> = E<sub>0</sub>[ x e<sup>j(ωt − k<sub>z</sub>z)</sup> + y e<sup>j(ωt − k<sub>z</sub>z + π/2)</sup> ]', 'Multiply the exponentials: the +π/2 is simply added to the phase of the y part.'],
    ['E(z,t) = Re{Ê<sub>i</sub>} = E<sub>0</sub>cos(ωt − k<sub>z</sub>z) x + E<sub>0</sub>cos(ωt − k<sub>z</sub>z + π/2) y', 'The physical field is the real part. Re{e<sup>jφ</sup>} = cos φ, applied to each component separately.'],
    ['cos(φ + π/2) = −sin φ', 'Trigonometric identity to remove the phase shift.'],
    ['<b>E(z,t) = E<sub>0</sub>cos(ωt − k<sub>z</sub>z) x − E<sub>0</sub>sin(ωt − k<sub>z</sub>z) y</b>', 'Final real field. Both components have amplitude E<sub>0</sub> and are 90° apart.'],
    ['z = 0: ωt = 0 → E<sub>0</sub>x,  ωt = 90° → −E<sub>0</sub>y', 'Constant length, 90° phase ⇒ circular. Name it from the Jones vector (1, j) as on slide 2.20 ⇒ left-hand circular polarization.'],
  ]},
  { p: 'b) Magnetic field and wave impedance (E<sub>y</sub> = 0)', l: [
    ['E = E<sub>0</sub> e<sup>−jk<sub>1</sub>z</sup> x', 'Drop the y part as instructed and the time factor (we work with phasors).'],
    ['∇ × E = −jωμ<sub>1</sub> H', 'Faraday’s law in phasor form (time derivative → jω).'],
    ['(∇ × E)<sub>y</sub> = ∂E<sub>x</sub>/∂z = −jk<sub>1</sub>E<sub>0</sub> e<sup>−jk<sub>1</sub>z</sup>', 'E<sub>x</sub> depends only on z, so the only non-zero curl component is y.'],
    ['−jωμ<sub>1</sub>H<sub>y</sub> = −jk<sub>1</sub>E<sub>0</sub> e<sup>−jk<sub>1</sub>z</sup>', 'Equate the y components of both sides.'],
    ['<b>H = (k<sub>1</sub>/ωμ<sub>1</sub>) E<sub>0</sub> e<sup>−jk<sub>1</sub>z</sup> y</b>', 'Solve for H<sub>y</sub>. H is along y, perpendicular to E and to the direction of travel.'],
    ['<b>Z<sub>1</sub> = E<sub>x</sub>/H<sub>y</sub> = ωμ<sub>1</sub>/k<sub>1</sub> = √(μ<sub>1</sub>/ε<sub>1</sub>)</b>', 'The wave impedance is the ratio E/H. Inserting k<sub>1</sub> = ω√(μ<sub>1</sub>ε<sub>1</sub>) removes ω: it depends only on the material.'],
  ]},
  { p: 'c) Reflection and transmission coefficient', l: [
    ['Region I: E = E<sub>0</sub>(e<sup>−jk<sub>1</sub>z</sup> + r e<sup>+jk<sub>1</sub>z</sup>) x', 'Incident wave (→ +z) plus reflected wave (→ −z) with unknown amplitude r.'],
    ['Region I: H = (E<sub>0</sub>/Z<sub>1</sub>)(e<sup>−jk<sub>1</sub>z</sup> − r e<sup>+jk<sub>1</sub>z</sup>) y', 'The reflected H gets a minus sign because its direction of travel is reversed (E × H must point along −z).'],
    ['Region II: E = tE<sub>0</sub> e<sup>−jk<sub>2</sub>z</sup> x,  H = (tE<sub>0</sub>/Z<sub>2</sub>) e<sup>−jk<sub>2</sub>z</sup> y', 'Only a transmitted wave in region II, unknown amplitude t.'],
    ['z = 0, E<sub>tan</sub> continuous: 1 + r = t', 'First boundary condition (all exponentials are 1 at z = 0).'],
    ['z = 0, H<sub>tan</sub> continuous: (1 − r)/Z<sub>1</sub> = t/Z<sub>2</sub>', 'Second boundary condition (no surface current at a dielectric interface).'],
    ['Z<sub>2</sub>(1 − r) = Z<sub>1</sub>(1 + r)', 'Insert t = 1 + r into the second equation and multiply by Z<sub>1</sub>Z<sub>2</sub>.'],
    ['<b>r = (Z<sub>2</sub> − Z<sub>1</sub>)/(Z<sub>2</sub> + Z<sub>1</sub>)</b>', 'Collect the r terms on one side.'],
    ['<b>t = 1 + r = 2Z<sub>2</sub>/(Z<sub>2</sub> + Z<sub>1</sub>)</b>', 'Back-substitute into the first condition.'],
  ]},
],

'3': [
  { p: '3a) Split the incident wave', l: [
    ['E<sub>i</sub> = (E<sub>x0</sub> x + E<sub>y0</sub> y) e<sup>−jk<sub>0</sub>z</sup>', 'A general wave travelling in +z with both transverse components.'],
    ['σ<sub>x</sub> = 0 ⇒ r<sub>x</sub> = 0, t<sub>x</sub> = 1', 'For E<sub>x</sub> region II is identical to free space: no change of impedance, so no reflection.'],
    ['σ<sub>y</sub> = ∞ ⇒ E<sub>y</sub> = 0 in II ⇒ r<sub>y</sub> = −1, t<sub>y</sub> = 0', 'A finite current with infinite conductivity needs E<sub>y</sub> = 0 — for E<sub>y</sub> the rods act as a PEC.'],
  ]},
  { p: '3a) Fields in region I', l: [
    ['E<sub>y</sub> = E<sub>y0</sub>(e<sup>−jk<sub>0</sub>z</sup> − e<sup>+jk<sub>0</sub>z</sup>) = −2jE<sub>y0</sub> sin(k<sub>0</sub>z)', 'Incident + reflected with r = −1. Euler: e<sup>−jx</sup> − e<sup>jx</sup> = −2j sin x ⇒ a standing wave.'],
    ['<b>E<sub>I</sub> = E<sub>x0</sub>e<sup>−jk<sub>0</sub>z</sup> x − 2jE<sub>y0</sub> sin(k<sub>0</sub>z) y</b>', 'The x part travels on unchanged, the y part stands.'],
    ['H = −(1/jωμ<sub>0</sub>) ∇ × E', 'Faraday’s law solved for H.'],
    ['x part: H<sub>y</sub> = (E<sub>x0</sub>/Z<sub>0</sub>) e<sup>−jk<sub>0</sub>z</sup>', 'Same result as a normal travelling plane wave.'],
    ['y part: (∇ × E)<sub>x</sub> = −∂E<sub>y</sub>/∂z = 2jk<sub>0</sub>E<sub>y0</sub> cos(k<sub>0</sub>z)', 'Differentiate the standing wave.'],
    ['H<sub>x</sub> = −2k<sub>0</sub>E<sub>y0</sub>cos(k<sub>0</sub>z)/(ωμ<sub>0</sub>) = −(2E<sub>y0</sub>/Z<sub>0</sub>) cos(k<sub>0</sub>z)', 'Divide by −jωμ<sub>0</sub> and use ωμ<sub>0</sub>/k<sub>0</sub> = Z<sub>0</sub>.'],
    ['<b>H<sub>I</sub> = −(2E<sub>y0</sub>/Z<sub>0</sub>)cos(k<sub>0</sub>z) x + (E<sub>x0</sub>/Z<sub>0</sub>)e<sup>−jk<sub>0</sub>z</sup> y</b>', 'H of the standing part is maximal at the wall (z = 0), where E<sub>y</sub> = 0.'],
  ]},
  { p: '3a) Region II and surface current', l: [
    ['<b>E<sub>II</sub> = E<sub>x0</sub>e<sup>−jk<sub>0</sub>z</sup> x,  H<sub>II</sub> = (E<sub>x0</sub>/Z<sub>0</sub>)e<sup>−jk<sub>0</sub>z</sup> y</b>', 'Only the x-polarized part enters region II.'],
    ['J<sub>s</sub> = <span class="nhat">n</span> × H<sub>I</sub>(0),  <span class="nhat">n</span> = −z', 'The jump of tangential H at z = 0 is carried by a surface current on the rods.'],
    ['<b>J<sub>s</sub> = (2E<sub>y0</sub>/Z<sub>0</sub>) y</b>', '(−z) × (−2E<sub>y0</sub>/Z<sub>0</sub>)x = (2E<sub>y0</sub>/Z<sub>0</sub>) y — the current flows along the rods.'],
  ]},
  { p: '3b a) TE and TM coefficients', l: [
    ['n<sub>1</sub> = 1, n<sub>2</sub> = √3 = 1.732; Z<sub>1</sub> = 376.7 Ω, Z<sub>2</sub> = Z<sub>0</sub>/√3 = 217.5 Ω', 'Refractive indices and impedances of air and soil (μ<sub>r</sub> = 1).'],
    ['sin φ<sub>t</sub> = sin 40°/√3 = 0.6428/1.732 = 0.3711 ⇒ φ<sub>t</sub> = 21.78°', 'Snell’s law gives the angle in the soil.'],
    ['cos φ<sub>i</sub> = 0.7660,  cos φ<sub>t</sub> = 0.9286', 'The two cosines used in every Fresnel formula.'],
    ['TE: Z<sub>2</sub>cosφ<sub>i</sub> = 166.6,  Z<sub>1</sub>cosφ<sub>t</sub> = 349.8', 'Compute the two products once.'],
    ['<b>r<sub>TE</sub> = (166.6 − 349.8)/516.4 = −0.355,  t<sub>TE</sub> = 2·166.6/516.4 = 0.645</b>', 'Check: 1 + r<sub>TE</sub> = t<sub>TE</sub> ✓'],
    ['TM: Z<sub>2</sub>cosφ<sub>t</sub> = 202.0,  Z<sub>1</sub>cosφ<sub>i</sub> = 288.6', 'Note the swapped cosines compared with TE.'],
    ['<b>r<sub>TM</sub> = (202.0 − 288.6)/490.6 = −0.177,  t<sub>TM</sub> = 2·166.6/490.6 = 0.679</b>', 'Check: 1 + r<sub>TM</sub> = (cosφ<sub>t</sub>/cosφ<sub>i</sub>)·t<sub>TM</sub> = 0.823 ✓'],
    ['φ<sub>B</sub> = arctan √3 = 60°', 'Interpretation: 40° is approaching the Brewster angle, so TM reflects much less than TE.'],
  ]},
  { p: '3b b) Skin depth', l: [
    ['ω = 2π·10<sup>8</sup> = 6.283·10<sup>8</sup> s<sup>−1</sup>,  ε = 3ε<sub>0</sub> = 2.656·10<sup>−11</sup> F/m', 'Angular frequency and permittivity of the soil.'],
    ['σ/(ωε) = 3·10<sup>−4</sup>/0.01669 = 0.018', 'Loss tangent: conduction current is only 1.8 % of the displacement current.'],
    ['0.018 is not ≫ 1 ⇒ not a good conductor', 'So the good-conductor shortcut of slide 2.29 is not allowed — use the general formula of slide 2.28.'],
    ['α = ω√(με/2) · √( √(1 + 0.018²) − 1 )', 'Slide 2.28 (attenuation constant, valid for any σ).'],
    ['ω√(με/2) = 2.567 m<sup>−1</sup>,  √(1 + 0.018²) − 1 = 1.615·10<sup>−4</sup>', 'Evaluate the two parts separately.'],
    ['α = 2.567 · √(1.615·10<sup>−4</sup>) = 2.567 · 0.01271 = 0.0326 Np/m', 'Attenuation constant of the soil.'],
    ['<b>δ = 1/α ≈ 30.7 m</b>', 'Skin depth (slide 2.32) = distance where the field drops to 1/e.'],
    ['(√(2/(ωμσ)) = 2.9 m would be wrong here)', 'The good-conductor formula (slides 2.29, 2.32) is only valid for σ ≫ ωε.'],
  ]},
],

'4': [
  { p: 'a) Cut-off of the fundamental mode', l: [
    ['E<sub>y</sub> = E<sub>0</sub> sin(mπx/b) e<sup>−jk<sub>z</sub>z</sup>', 'Slides 4.11/4.12: E<sub>y</sub> is tangential to the PEC plates, so it must be zero at x = 0 and x = b ⇒ A = 0 and k<sub>x</sub> = mπ/b.'],
    ['k<sub>z</sub> = √(ω²με − (mπ/b)²)', 'Dispersion relation of the TE<sub>m</sub> modes (slide 4.19), from k<sub>x</sub>² + k<sub>z</sub>² = k².'],
    ['k<sub>z</sub> = 0 ⇒ f<sub>c,m</sub> = m/(2b√(με)) = m·c/(2b)', 'Cut-off frequency (slide 4.19): below it k<sub>z</sub> is purely imaginary and the mode does not propagate.'],
    ['<b>f<sub>c,1</sub> = 3·10<sup>8</sup>/(2·0.05) = 3 GHz</b>', 'The fundamental TE mode is TE<sub>1</sub> (m = 0 gives no field).'],
  ]},
  { p: 'b) Propagating modes at 10 GHz', l: [
    ['f<sub>c,m</sub> = m · 3 GHz: 3, 6, 9, 12 GHz …', 'List the cut-offs.'],
    ['m · 3 GHz &lt; 10 GHz ⇒ m &lt; 3.33', 'A mode propagates only if f is above its cut-off.'],
    ['<b>3 modes: TE<sub>1</sub>, TE<sub>2</sub>, TE<sub>3</sub></b>', 'TE<sub>4</sub> (12 GHz) is below cut-off and decays.'],
    ['TE<sub>1</sub>: k<sub>z</sub> = √(209.4² − 62.8²) = 199.8 rad/m', 'Example with slide 4.19: k = ω√(με) = 2π·10<sup>10</sup>/c = 209.4 rad/m, k<sub>x</sub> = π/b = 62.8 rad/m.'],
  ]},
  { p: 'c) Sketch of the transverse field', l: [
    ['TE<sub>1</sub>: sin(πx/b)', 'One half-sine: zero at both plates, maximum in the middle, all arrows in the same direction.'],
    ['TE<sub>2</sub>: sin(2πx/b)', 'Two humps with opposite direction, zero also in the middle.'],
    ['TE<sub>3</sub>: sin(3πx/b)', 'Three humps, alternating direction (+, −, +).'],
  ]},
  { p: 'd) Filled with ε<sub>r</sub> = 4', l: [
    ['c → c/√ε<sub>r</sub> = c/2', 'The wave is slower in the dielectric, so every cut-off drops by √ε<sub>r</sub> = 2.'],
    ['<b>f<sub>c,1</sub> = 3 GHz/2 = 1.5 GHz</b>', 'New fundamental cut-off.'],
    ['m · 1.5 GHz &lt; 10 GHz ⇒ m &lt; 6.67', 'Count again.'],
    ['<b>6 modes: TE<sub>1</sub> … TE<sub>6</sub></b>', 'Cut-offs 1.5, 3, 4.5, 6, 7.5, 9 GHz; TE<sub>7</sub> at 10.5 GHz does not propagate.'],
  ]},
],

'5': [
  { p: 'a) Critical angle glass/air (slide 3.20)', l: [
    ['n<sub>1</sub> sin φ<sub>C</sub> = n<sub>2</sub> sin(90°)', 'At the critical angle the angle of transmission is exactly 90° (slide 3.20).'],
    ['<b>φ<sub>C</sub> = arcsin(n<sub>2</sub>/n<sub>1</sub>) = arcsin(1/1.5) = 41.81°</b>', 'Only exists for n<sub>1</sub> &gt; n<sub>2</sub> (from glass into air).'],
    ['φ<sub>i</sub> &gt; φ<sub>C</sub>: total reflection, |r| = 1', 'Physical meaning: no wave is transmitted into the air — the light is trapped in the glass (principle of the optical fibre).'],
  ]},
  { p: 'b) Geometry and decomposition', l: [
    ['sin θ<sub>i</sub> = 0.8, cos θ<sub>i</sub> = 0.6', 'θ<sub>i</sub> = 53.13° is chosen for these exact values.'],
    ['k<sub>i</sub> ∥ (0.8, 0, 0.6)', 'Exercise axes: x to the right, z down into medium 2 — the wave travels in +x and +z.'],
    ['TE part: E<sub>y</sub> = 1·E<sub>0</sub>', 'E perpendicular to the plane of incidence (x–z) ⇒ TE wave (slide 3.12).'],
    ['TM amplitude = √(0.8² + 0.6²) = 1, direction (0.6, 0, −0.8)', 'Slide 2.7: E<sub>0</sub>·k = 0. The given (0.8, 0.6) lies along k, so the amplitude 1 is placed perpendicular to k.'],
  ]},
  { p: 'b) Angles and Fresnel coefficients (slides 3.17, 3.18)', l: [
    ['sin θ<sub>t</sub> = (2/1.7)·0.8 = 0.9412 ⇒ θ<sub>t</sub> = 70.25°, cos θ<sub>t</sub> = 0.338', 'Snell’s law (slide 3.17). sin θ<sub>t</sub> &lt; 1, so there is a transmitted wave.'],
    ['Z<sub>1</sub> = Z<sub>0</sub>/2 = 188.4 Ω,  Z<sub>2</sub> = Z<sub>0</sub>/1.7 = 221.6 Ω', 'Z = √(μ/ε) = Z<sub>0</sub>/n (slides 2.15, 2.17).'],
    ['<b>r<sub>TE</sub> = (132.96 − 63.68)/196.64 = 0.3525,  t<sub>TE</sub> = 1.3525</b>', 'Z<sub>2</sub>cosθ<sub>i</sub> = 132.96, Z<sub>1</sub>cosθ<sub>t</sub> = 63.68. Check (slide 3.19): 1 + r<sub>TE</sub> = t<sub>TE</sub> ✓'],
    ['<b>r<sub>TM</sub> = (74.90 − 113.04)/187.94 = −0.2029,  t<sub>TM</sub> = 1.415</b>', 'Z<sub>2</sub>cosθ<sub>t</sub> = 74.90, Z<sub>1</sub>cosθ<sub>i</sub> = 113.04. Negative because 53.13° is above the Brewster angle tan<sup>−1</sup>(1.7/2) = 40.36° (slide 3.21).'],
  ]},
  { p: 'b) Reflected field (slide 3.16)', l: [
    ['E<sub>y,r</sub> = r<sub>TE</sub>·1 = 0.353', 'TE part.'],
    ['E<sub>x,r</sub> = r<sub>TM</sub>·E<sub>0</sub>cosφ<sub>r</sub> = −0.2029·0.6 = −0.122', 'x-component of the reflected TM wave, slide 3.16.'],
    ['|E<sub>z,r</sub>| = |r<sub>TM</sub>|·sinφ<sub>r</sub> = 0.2029·0.8 = 0.162, sign from E<sub>r</sub> ⊥ k<sub>r</sub>', 'k<sub>r</sub> ∥ (0.8, 0, −0.6): −0.122·0.8 + E<sub>z,r</sub>·(−0.6) = 0 ⇒ E<sub>z,r</sub> = −0.162 (slide 2.7).'],
    ['<b>E<sub>r</sub> = (−0.122, 0.353, −0.162) E<sub>0</sub></b>', 'Reflected field in medium 1.'],
  ]},
  { p: 'b) Transmitted field — the answer (slide 3.16)', l: [
    ['E<sub>y,t</sub> = t<sub>TE</sub>·1 = 1.353', 'TE part.'],
    ['E<sub>x,t</sub> = t<sub>TM</sub>·E<sub>0</sub>cosφ<sub>t</sub> = 1.415·0.338 = 0.478', 'Slide 3.16. Check with slide 3.1 (tangential E continuous): 0.6 + (−0.122) = 0.478 ✓'],
    ['|E<sub>z,t</sub>| = t<sub>TM</sub>·sinφ<sub>t</sub> = 1.415·0.941 = 1.332, sign from E<sub>t</sub> ⊥ k<sub>t</sub>', 'k<sub>t</sub> ∥ (0.941, 0, 0.338): 0.478·0.941 + E<sub>z,t</sub>·0.338 = 0 ⇒ E<sub>z,t</sub> = −1.332.'],
    ['<b>E<sub>t</sub> = (0.478, 1.353, −1.332) E<sub>0</sub></b>', 'Electric field in medium 2.'],
    ['n<sub>1</sub>²E<sub>z1</sub> = 4·(−0.8 − 0.162) = −3.85 = n<sub>2</sub>²E<sub>z,t</sub> = 2.89·(−1.332) ✓', 'Normal D continuous (slide 3.1) — confirms the result.'],
  ]},
  { p: 'b) What if n<sub>2</sub> = 1.5?', l: [
    ['sin θ<sub>t</sub> = (2/1.5)·0.8 = 1.067 &gt; 1', 'Snell’s law has no solution — no transmitted angle.'],
    ['φ<sub>C</sub> = arcsin(1.5/2) = 48.59° &lt; 53.13°', 'The angle of incidence is above the critical angle (slide 3.20).'],
    ['<b>Total reflection: no wave is transmitted into medium 2 (|r| = 1)</b>', 'All power is reflected back into medium 1.'],
  ]},
],

'6': [
  { p: 'Cut-off formula (slide 5.18)', l: [
    ['k<sub>z</sub> = √( ω²με − ((mπ/a)² + (nπ/b)²) )', 'Slide 5.18. The mode propagates only while the root is real.'],
    ['k<sub>z</sub> = 0 ⇒ f<sub>c,mn</sub> = (c/2)√((m/a)² + (n/b)²)', 'Air filled (√(με) = 1/c). m counts half-waves along a (x), n along b (y) — slide 5.13.'],
    ['c/2 = 1.5·10<sup>8</sup> m/s = 15 GHz·cm', 'Handy constant when a and b are in cm.'],
  ]},
  { p: 'The lowest TE modes', l: [
    ['<b>TE<sub>10</sub>: 15/1.07 = 14.02 GHz</b>', 'One half-wave along a, uniform along b — the dominant mode.'],
    ['<b>TE<sub>20</sub>: 2·14.02 = 28.04 GHz</b>', 'Two half-waves along a.'],
    ['<b>TE<sub>01</sub>: 15/0.43 = 34.88 GHz</b>', 'One half-wave along b. It comes after TE<sub>20</sub> because a/b ≈ 2.5 &gt; 2.'],
    ['TE<sub>11</sub>/TM<sub>11</sub>: 15·√(0.873 + 5.408) = 37.60 GHz', 'The next mode — confirms the three shown are TE<sub>10</sub>, TE<sub>20</sub>, TE<sub>01</sub>.'],
  ]},
  { p: 'Assign the patterns', l: [
    ['one maximum across the wide side → TE<sub>10</sub>', 'Count field maxima along x: 1 ⇒ m = 1; constant along y ⇒ n = 0 (compare slide 5.14, a = 2b).'],
    ['two maxima (opposite direction) across the wide side → TE<sub>20</sub>', 'm = 2, n = 0.'],
    ['one maximum across the narrow side → TE<sub>01</sub>', 'm = 0, n = 1 — the field varies only along y.'],
  ]},
],

'7': [
  { p: 'a) Electric or magnetic field?', l: [
    ['arrows end perpendicular on top and bottom wall', 'At a perfect conductor tangential E = 0, so E lines must hit the wall at 90°.'],
    ['arrows vanish at the side walls', 'There E would be tangential, so it must be zero.'],
    ['<b>⇒ electric field</b>', 'Magnetic field lines would form closed loops running parallel to the walls.'],
  ]},
  { p: 'b) E<sub>y</sub> of the mode', l: [
    ['E<sub>y</sub> ∝ sin(πx/b)', 'Zero at both side walls (x = 0, x = b), maximum in the middle: one half-sine along the side labelled b.'],
    ['uniform along y', 'No variation between top and bottom ⇒ no index along a.'],
    ['<b>E<sub>y</sub> = E<sub>0</sub> sin(πx/b) e<sup>∓jβz</sup></b>', '− for propagation in +z, + for −z (the question asks for the direction dependency).'],
  ]},
  { p: 'b) Magnetic field via Faraday', l: [
    ['H = (j/ωμ) ∇ × E', 'From ∇ × E = −jωμH.'],
    ['(∇ × E)<sub>x</sub> = −∂E<sub>y</sub>/∂z = ±jβ E<sub>y</sub>', 'Derivative of e<sup>∓jβz</sup> gives ∓jβ, times −1.'],
    ['(∇ × E)<sub>z</sub> = ∂E<sub>y</sub>/∂x = (π/b) E<sub>0</sub> cos(πx/b) e<sup>∓jβz</sup>', 'Derivative of the sine across the guide.'],
    ['<b>H<sub>x</sub> = ∓(β/ωμ) E<sub>0</sub> sin(πx/b) e<sup>∓jβz</sup></b>', 'j·(±jβ) = ∓β. In phase with E<sub>y</sub>: carries the power.'],
    ['<b>H<sub>z</sub> = j(π/(ωμb)) E<sub>0</sub> cos(πx/b) e<sup>∓jβz</sup></b>', 'Longitudinal H, 90° out of phase, maximal at the side walls.'],
    ['β = k<sub>z</sub> = √(ω²με − (π/b)²)', 'Propagation constant of this mode (slides 4.19 / 5.18 with the half-wave along the side b).'],
  ]},
  { p: 'c) Which mode?', l: [
    ['E has no z component, H does ⇒ TE', 'Transverse electric.'],
    ['<b>TE<sub>10</sub>: one half-wave along b, none along a</b>', 'The fundamental mode, with cut-off f<sub>c</sub> = c/(2b).'],
  ]},
],

'8': [
  { p: 'a) HPBW and SLL from the plot', l: [
    ['peak = −14 dBm at θ = 0°', 'Read the main-lobe maximum.'],
    ['−14 dBm − 3 dB = −17 dBm', 'Half power = 3 dB below the peak.'],
    ['−17 dBm crossed at θ = ±5°', 'Read both crossing angles from the graph.'],
    ['<b>HPBW = 5° − (−5°) = 10°</b>', 'Full width between the half-power points.'],
    ['highest side lobe = −28 dBm', 'Read the first side lobe peak.'],
    ['<b>SLL = −28 − (−14) = −14 dB</b>', 'Difference of two dBm values is in dB, and negative.'],
  ]},
  { p: 'b) Directivity (slide 6.36 with the cone approximation)', l: [
    ['D<sub>0</sub> = 4π / ∫<sub>0</sub><sup>2π</sup>∫<sub>0</sub><sup>π</sup> |F(θ,φ)|² sin θ dθ dφ', 'Maximum directivity, slide 6.36.'],
    ['F = 1 for θ ≤ θ<sub>3dB</sub> = HPBW/2 = 5°, else 0', 'θ is measured from the beam axis; the 10° beam reaches 5° on each side.'],
    ['∫<sub>0</sub><sup>2π</sup>∫<sub>0</sub><sup>5°</sup> sin θ dθ dφ = 2π(1 − cos 5°) = 2π · 0.003805 = 0.0239', 'φ integral = 2π, θ integral = 1 − cos 5° (slide 6.17 method).'],
    ['<b>D<sub>0</sub> = 4π/0.0239 = 2/(1 − cos 5°) ≈ 525 ⇒ 27.2 dBi</b>', 'D(dB) = 10 log D (slide 6.37). Plausible for a reflector (20–70 dB, slide 6.37).'],
    ['(literal reading θ ≤ 10°: D<sub>0</sub> = 2/(1 − cos 10°) ≈ 132 ⇒ 21.2 dBi)', 'Only if θ<sub>3dB</sub> is taken as the full HPBW (slide 6.32 notation) — state which one you use.'],
  ]},
  { p: 'c) Gain', l: [
    ['G = ε<sub>rad</sub> · D<sub>0</sub> = 0.62 · 525', 'Losses reduce directivity to gain.'],
    ['<b>G ≈ 325 ⇒ 25.1 dBi</b>', 'Or in dB: 27.2 + 10 log 0.62 = 27.2 − 2.1.'],
  ]},
  { p: 'd) Far-field distance', l: [
    ['λ = c/f = 3·10<sup>8</sup>/10<sup>10</sup> = 0.03 m', 'Wavelength at 10 GHz.'],
    ['<b>r<sub>ff</sub> = 2D²/λ = 2 · 0.25²/0.03 = 4.17 m</b>', 'Also r ≫ D and r ≫ λ are satisfied.'],
  ]},
],

'9': [
  { p: 'Common data', l: [
    ['l = 1.575 m,  a = 0.159 cm/2 = 0.795 mm', 'Use the radius, not the diameter.'],
    ['l/(2πa) = 1.575/(2π · 7.95·10<sup>−4</sup>) = 315.3', 'Geometry factor of the loss resistance, used for both frequencies.'],
  ]},
  { p: 'a) f = 1 MHz', l: [
    ['λ = 300 m ⇒ l/λ = 0.00525 &lt; 0.1', 'Short-dipole model is valid.'],
    ['R<sub>rad</sub> = 20π²(l/λ)² = 197.4 · 2.76·10<sup>−5</sup> = 5.44 mΩ', 'Radiation resistance of a short dipole (triangular current).'],
    ['R<sub>s</sub> = √(πfμ<sub>0</sub>/σ) = √(π·10<sup>6</sup>·4π·10<sup>−7</sup>/2·10<sup>6</sup>) = 1.405 mΩ', 'Surface resistance from the skin effect.'],
    ['R<sub>L</sub> = (1/3) · 315.3 · 1.405·10<sup>−3</sup> = 0.148 Ω', 'Loss resistance; 1/3 because the current is triangular.'],
    ['<b>ε<sub>rad</sub> = 5.44·10<sup>−3</sup>/(5.44·10<sup>−3</sup> + 0.148) ≈ 3.6 %</b>', 'Almost all input power becomes heat.'],
  ]},
  { p: 'b) f = 20 MHz', l: [
    ['λ = 15 m ⇒ l/λ = 0.105', 'At the limit of the short-dipole model.'],
    ['R<sub>rad</sub> = 197.4 · 0.011 = 2.18 Ω', '20× higher frequency ⇒ 400× higher R<sub>rad</sub>.'],
    ['R<sub>s</sub> = 1.405 mΩ · √20 = 6.28 mΩ  ⇒  R<sub>L</sub> = (1/3)·315.3·6.28·10<sup>−3</sup> = 0.66 Ω', 'R<sub>L</sub> only grows with √f.'],
    ['<b>ε<sub>rad</sub> = 2.18/(2.18 + 0.66) ≈ 76.7 %</b>', 'The antenna is far more efficient at 20 MHz.'],
  ]},
],

'9x': [
  { p: 'Field of two dipoles on the z-axis (slides 7.8, 7.9)', l: [
    ['E<sub>tot</sub> = E<sub>1</sub>(e<sup>−jkR<sub>1</sub></sup>/R<sub>1</sub>) sin θ<sub>1</sub> + E<sub>2</sub>(e<sup>−jkR<sub>2</sub></sup>/R<sub>2</sub>) sin θ<sub>2</sub>', 'Superposition of the two ideal dipoles (slide 7.8), spacing d.'],
    ['R<sub>1,2</sub> ≈ r ∓ (d/2) cos θ,  θ<sub>1</sub> ≈ θ<sub>2</sub> = θ,  E<sub>1</sub> = E<sub>2</sub> = E', 'Far-field approximation (slide 7.9): only the phases differ.'],
    ['E<sub>tot</sub> = E (e<sup>−jkr</sup>/r) sin θ (e<sup>+jk(d/2)cos θ</sup> + e<sup>−jk(d/2)cos θ</sup>)', 'Insert the path differences into the phases.'],
    ['<b>E<sub>tot</sub> = 2E (e<sup>−jkr</sup>/r) sin θ cos(k(d/2) cos θ)</b>', 'Euler: e<sup>jx</sup> + e<sup>−jx</sup> = 2cos x — slide 7.9.'],
    ['F(θ,φ) = sin θ · cos(k(d/2) cos θ)', 'Element factor × array factor (slides 7.10, 7.14).'],
  ]},
  { p: 'Nulls (slides 7.14, 7.15)', l: [
    ['dipole: sin θ<sub>N</sub> = 0 ⇒ θ = 0°, 180°', 'Nulls of the single element.'],
    ['array: k(d/2) cos θ<sub>N</sub> = ±(2n + 1)π/2', 'Zeros of the cosine.'],
    ['<b>θ<sub>N</sub> = cos<sup>−1</sup>(±[n + ½] λ/d)</b>', 'Real only if [n + ½]λ/d ≤ 1.'],
    ['d = λ/2: θ<sub>N</sub> = cos<sup>−1</sup>(±1) = 0°, 180°', 'The array nulls fall on the dipole nulls — maximum broadside (θ = 90°).'],
    ['d = λ: θ<sub>N</sub> = cos<sup>−1</sup>(±½) = 60°, 120°', 'Slide 7.15 plot; maxima (slide 7.22) at cos θ = 0, ±1 — the dipole removes the ones at 0° and 180°.'],
  ]},
],

'10': [
  { p: 'Directivity of the 45° cone', l: [
    ['F(θ) = 1 for 0 ≤ θ ≤ 45°, 0 otherwise', 'Normalized radiation intensity (already a power quantity).'],
    ['D<sub>0</sub> = 4π / ∫<sub>0</sub><sup>2π</sup>∫<sub>0</sub><sup>π</sup> |F(θ,φ)|² sin θ dθ dφ', 'Maximum directivity, slide 6.36 (|F|² = power pattern; here F is 1 or 0, so |F|² = F).'],
    ['∫<sub>0</sub><sup>2π</sup> dφ = 2π', 'The pattern does not depend on φ (as in slide 6.17).'],
    ['∫<sub>0</sub><sup>π/4</sup> sin θ dθ = [−cos θ]<sub>0</sub><sup>π/4</sup> = 1 − cos 45° = 0.2929', 'Only the cone contributes; outside F = 0.'],
    ['denominator = 2π · 0.2929 = 1.840', 'The whole integral (also called beam solid angle, in sr).'],
    ['<b>D<sub>0</sub> = 4π/1.840 = 2/(1 − cos 45°) = 6.83</b>', 'Peak intensity compared with an isotropic radiator.'],
    ['<b>D<sub>0</sub> = 10 log 6.83 = 8.34 dBi</b>', 'D(dB) = 10 log D (slide 6.37).'],
  ]},
],

'11': [
  { p: 'a) Array factor, main lobe, SLL', l: [
    ['ψ = kd cos γ + α = π cos γ', 'd = λ/2 ⇒ kd = π; equal phases ⇒ α = 0. γ is measured from the array axis (x).'],
    ['|AF| = |sin(4ψ/2) / (4 sin(ψ/2))|', 'Normalized array factor for N = 4 equal currents.'],
    ['ψ = 0 ⇒ cos γ = 0 ⇒ <b>γ = 90°</b>', 'Main lobe broadside: every direction in the y–z plane.'],
    ['2π cos γ = nπ ⇒ cos γ = 1/2, 1 ⇒ nulls at γ = 60°, 120°, 0°, 180°', 'Nulls where sin(Nψ/2) = 0 but ψ ≠ 0.'],
    ['side lobe: Nψ/2 = 3π/2 ⇒ cos γ = 0.75 ⇒ γ = 41.4°', 'Approximately halfway between the nulls at 60° and 0°.'],
    ['|AF| = 1/(4 sin(3π/8)) = 1/(4·0.924) = 0.271', 'Value at the side lobe.'],
    ['<b>SLL = 20 log 0.271 = −11.35 dB</b>', 'First side-lobe level for N = 4 — same as the formula of slide 7.23: 20 log[1/(4 sin(3π/8))].'],
  ]},
  { p: 'b) x-oriented ideal dipoles', l: [
    ['F = EF · |AF|,  EF = sin γ', 'Pattern multiplication; an x-dipole radiates as the sine of the angle from its own axis (x).'],
    ['y–z plane (γ = 90°): EF = 1', 'Main lobe unchanged.'],
    ['along ±x (γ = 0°, 180°): EF = 0', 'The dipole null coincides with an AF null.'],
    ['side lobe at 41.4°: × sin 41.4° = 0.66 (−3.6 dB) ⇒ ≈ −15 dB', 'Side lobes near the axis are reduced in planes containing the x-axis.'],
  ]},
  { p: 'c) More elements', l: [
    ['HPBW ∝ 1/N,  D<sub>0</sub> ≈ 2Nd/λ = N', 'The main beam gets narrower and the directivity grows.'],
    ['more side lobes (∝ N), SLL → −13.46 dB', 'Slides 7.20 and 7.23: the side-lobe level tends to −13.46 dB for N → ∞.'],
  ]},
  { p: 'd) Array length 20λ', l: [
    ['HPBW ≈ 0.886 λ/(Nd) rad', 'Large-array approximation (Nd ≫ λ).'],
    ['= 0.886/20 = 0.0443 rad', 'Insert Nd = 20λ.'],
    ['<b>HPBW ≈ 2.54°</b>', 'Convert: × 180°/π.'],
  ]},
],

'12': [
  { p: 'a) Gain of a short dipole', l: [
    ['D<sub>0</sub> = 1.5', 'Same sin θ pattern as the ideal dipole.'],
    ['<b>G = D<sub>0</sub> = 1.5 ⇒ 1.76 dBi</b>', 'Lossless ⇒ ε<sub>rad</sub> = 1.'],
  ]},
  { p: 'b) Power per channel', l: [
    ['10 log 8 = 9.03 dB', 'The total power is split equally over 8 users.'],
    ['<b>P<sub>ch</sub> = 42 − 9.03 = 32.97 dBm</b>', 'dBm − dB = dBm.'],
  ]},
  { p: 'c) Maximum distance', l: [
    ['α<sub>f,max</sub> = 32.97 + 10 + 1.76 − (−80) = 124.73 dB', 'P<sub>R</sub>(dBm) = P<sub>T</sub> + G<sub>T</sub> + G<sub>E</sub> − α<sub>f</sub> (slide 7.43) solved for the allowed free-space loss.'],
    ['λ = 0.3 m ⇒ λ/(4π) = 0.02387 m', 'Wavelength at 1 GHz.'],
    ['r = (λ/4π) · 10<sup>α<sub>f</sub>/20</sup> = 0.02387 · 10<sup>6.236</sup>', 'Invert α<sub>f</sub>[dB] = 20 log(4πr/λ) (slide 7.42).'],
    ['<b>R<sub>max</sub> ≈ 41.2 km</b>', 'Line-of-sight, free space only.'],
  ]},
  { p: 'd) Double the distance', l: [
    ['Δα<sub>f</sub> = 20 log 2 = 6.02 dB', 'Twice the distance costs 6.02 dB more free-space loss (slide 7.42).'],
    ['<b>G<sub>MS</sub> + 6.02 dB (1.76 → 7.78 dBi)</b>', 'The extra loss must be compensated by more gain (×4 linear).'],
  ]},
  { p: 'e) 2 GHz', l: [
    ['λ → λ/2 ⇒ α<sub>f</sub> + 6.02 dB at the same r', 'α<sub>f</sub> = 20 log(4πr/λ): with fixed gains the loss grows with f.'],
    ['<b>R<sub>max</sub> = 41.2/2 = 20.6 km</b>', 'The maximum distance is halved.'],
  ]},
],

'13': [
  { p: 'Typical setup: l = λ/2, f = 300 MHz, a = 1 mm, copper', l: [
    ['λ = c/f = 1 m ⇒ l = 0.5 m', 'Electrical length l/λ = 1/2: half-wave dipole.'],
    ['<b>HPBW = 78°,  D<sub>0</sub> = 1.64 (2.15 dBi)</b>', 'From the table of slide 8.10 for l/λ = 1/2.'],
    ['<b>R<sub>rad</sub> ≈ 73 Ω</b>', 'Read from the Re{Z<sub>A</sub>} plot of slide 8.13 at l/λ = 0.5 (no closed formula on the slides).'],
    ['R<sub>s</sub> = √(ωμ<sub>0</sub>/2σ) = √(π·3·10<sup>8</sup>·4π·10<sup>−7</sup>/5.8·10<sup>7</sup>) = 4.52 mΩ', 'Surface resistance of copper at 300 MHz (slide 7.4).'],
    ['R<sub>L</sub> ≈ (l/2πa)·R<sub>s</sub> = 79.6 · 4.52·10<sup>−3</sup> = 0.36 Ω', 'R<sub>L,i</sub> of slide 7.4 (uniform current) — an upper bound for the sinusoidal current.'],
    ['<b>ε<sub>rad</sub> = 73/(73 + 0.36) ≈ 99.5 %</b>', 'ε<sub>rad</sub> = R<sub>rad</sub>/(R<sub>rad</sub> + R<sub>L</sub>) (slide 7.4). R<sub>rad</sub> ≫ R<sub>L</sub> ⇒ almost lossless.'],
    ['<b>G = 0.995 · 1.64 ≈ 1.63 (2.13 dBi)</b>', 'G = ε<sub>rad</sub>·D (slide 6.38).'],
    ['2D²/λ = 2·0.5²/1 = 0.5 m', 'Slide 6.24 with D = l. (Here 2D²/λ is smaller than λ itself — stay several wavelengths away as well.)'],
  ]},
],

'14': [
  { p: 'a) Far-field condition', l: [
    ['λ = c/f = 0.03 m', 'Wavelength at 10 GHz.'],
    ['r<sub>ff</sub> = 2D²/λ = 2 · 0.25²/0.03', 'Use the larger antenna (receiver, D = 250 mm).'],
    ['<b>r<sub>ff</sub> = 4.17 m &lt; 5 m ✓</b>', 'Also r ≫ D and r ≫ λ ⇒ far-field condition fulfilled.'],
  ]},
  { p: 'b) Receiver gain', l: [
    ['P<sub>R</sub> = P<sub>T</sub> + G<sub>T</sub> + G<sub>R</sub> − 20 log(4πr/λ)', 'Friis equation in dB.'],
    ['20 log(4π · 5/0.03) = 20 log 2094 = 66.42 dB', 'Free-space loss at 5 m.'],
    ['G<sub>R</sub> = −14 − 10 − 16.4 + 66.42', 'Solve for the unknown gain.'],
    ['<b>G<sub>R</sub> = 26.0 dB (≈ 400)</b>', 'Linear: 10<sup>2.6</sup>.'],
  ]},
  { p: 'c) Effective areas', l: [
    ['A<sub>e</sub> = λ²G/(4π),  λ²/(4π) = 7.16·10<sup>−5</sup> m²', 'Relation between gain and effective area (G linear).'],
    ['<b>A<sub>e,T</sub> = 7.16·10<sup>−5</sup> · 43.65 = 31.3 cm²</b>', 'G<sub>T</sub> = 16.4 dB = 43.65.'],
    ['<b>A<sub>e,R</sub> = 7.16·10<sup>−5</sup> · 400 = 286.5 cm²</b>', 'G<sub>R</sub> = 26.0 dB = 400.'],
  ]},
  { p: 'd) Aperture efficiency', l: [
    ['A<sub>phys</sub> = πD²/4 = π · 0.25²/4 = 490.9 cm²', 'Physical area of the 250 mm dish.'],
    ['<b>ε<sub>ap</sub> = 286.5/490.9 = 58.4 %</b>', 'Typical value for a reflector antenna (50–80 %).'],
  ]},
],

'15': [
  { p: 'Directivity, HPBW, FNBW of a 4λ × 4λ uniform aperture (slides 8.29, 8.31, 8.14)', l: [
    ['λ = c/f = 3 cm ⇒ l<sub>x</sub> = l<sub>y</sub> = 12 cm', 'The frequency only fixes the physical size.'],
    ['uniform ⇒ c<sub>x</sub> = c<sub>y</sub> = 1', 'Constant of slide 8.31 for a uniform distribution.'],
    ['D<sub>x</sub> = c<sub>x</sub>·2l<sub>x</sub>/λ = 2·4 = 8,  D<sub>y</sub> = 8', 'Slide 8.31.'],
    ['D<sub>0</sub> ≈ π·D<sub>x</sub>·D<sub>y</sub> = π·8·8 = 64π', 'Slide 8.31 approximation (identical to 4πA/λ² for a uniform aperture).'],
    ['<b>D<sub>0</sub> ≈ 201 ⇒ 23.0 dBi</b>', 'D(dB) = 10 log D (slide 6.37).'],
    ['HPBW ≈ 50.8°·λ/l = 50.8°/4', 'Uniform line source, slide 8.14 — each principal plane separately (slide 8.28: SF = SF<sub>x</sub>·SF<sub>y</sub>).'],
    ['<b>HPBW ≈ 12.7°</b> (both planes)', 'Square aperture ⇒ same in the x–z and y–z plane.'],
    ['FNBW ≈ 114.6°·λ/l = 114.6°/4', 'Slide 8.14, uniform line source.'],
    ['<b>FNBW ≈ 28.65°</b>', 'Exact check: first zero of si at sin θ = λ/l = 0.25 ⇒ 2·14.48° = 28.96° (same form as slide 7.22).'],
  ]},
],

'S': [
  { p: 'a) H, f and E(z,t) for Z = 150 Ω', l: [
    ['E = 10 e<sup>−j4πz</sup> e<sub>x</sub>,  k = 4π rad/m', 'Read k from the exponent.'],
    ['H = (1/Z) e<sub>z</sub> × E = (10/150) e<sup>−j4πz</sup> e<sub>y</sub>', 'Slides 2.8, 2.15: e<sub>z</sub> × e<sub>x</sub> = e<sub>y</sub>.'],
    ['<b>H = 0.0667 e<sup>−j4πz</sup> e<sub>y</sub> A/m</b>', ''],
    ['ω = kZ/μ<sub>0</sub> = 4π·150/(4π·10<sup>−7</sup>) = 1.5·10<sup>9</sup> s<sup>−1</sup>', 'k = ω√(με) and Z = √(μ/ε) ⇒ k/Z = ωμ (slides 2.14, 2.15).'],
    ['<b>f = 238.7 MHz</b>, <b>E(z,t) = 10 cos(1.5·10<sup>9</sup>t − 4πz) e<sub>x</sub> V/m</b>', 'Re{E e<sup>jωt</sup>} (slide 2.30).'],
  ]},
  { p: 'b) Oblique TEM wave', l: [
    ['k = ω/c = 2π·10<sup>8</sup>/3·10<sup>8</sup> = 2.094 rad/m', 'Slide 2.14.'],
    ['k·r = (k/√2)(x + z) = 1.481(x + z)', 'Slide 2.6.'],
    ['<b>E(r) = 3 e<sup>−j1.481(x+z)</sup> e<sub>y</sub> V/m</b>', 'e<sub>y</sub> ⊥ k ✓ (slide 2.7).'],
    ['<b>E(r,t) = 3 cos(2π·10<sup>8</sup>t − 1.481(x + z)) e<sub>y</sub></b>', ''],
  ]},
  { p: 'c) Normal incidence on ε<sub>r2</sub> = 9', l: [
    ['Z<sub>2</sub> = Z<sub>0</sub>/3 ⇒ r = −0.5, t = 0.5', 'Slide 3.4.'],
    ['k<sub>1</sub> = 2πf/c = 0.785 rad/m, k<sub>2</sub> = 3k<sub>1</sub> = 2.356 rad/m', ''],
    ['E(−1) = 25(e<sup>jk<sub>1</sub></sup> − 0.5e<sup>−jk<sub>1</sub></sup>) = <b>27.95 V/m ∠71.6°</b>', 'Region I: incident + reflected (slide 3.3).'],
    ['H(−1) = (25/Z<sub>0</sub>)(e<sup>jk<sub>1</sub></sup> + 0.5e<sup>−jk<sub>1</sub></sup>) = <b>0.0742 A/m ∠18.4°</b>', 'Reflected H has the opposite sign.'],
    ['E(+1) = 12.5 e<sup>−j2.356</sup> = <b>12.5 V/m ∠−135°</b>, H(+1) = <b>0.0995 A/m ∠−135°</b>', 'Region II: transmitted wave only, H = E/Z<sub>2</sub>.'],
  ]},
  { p: 'd) TM at 60° into ε<sub>r</sub> = 3', l: [
    ['φ<sub>B</sub> = tan<sup>−1</sup>√3 = 60° = φ<sub>i</sub> ⇒ <b>r<sub>TM</sub> = 0</b>', 'Slide 3.21.'],
    ['sin φ<sub>t</sub> = sin60°/√3 = 0.5 ⇒ φ<sub>t</sub> = 30°', 'Snell (slide 3.17).'],
    ['<b>t<sub>TM</sub> = (cos φ<sub>i</sub>/cos φ<sub>t</sub>)(1 + r) = 0.577</b>', 'Slide 3.19.'],
    ['E<sub>tan</sub> = E<sub>0</sub> cos60° = 0.5E<sub>0</sub> = t E<sub>0</sub> cos30° ✓', 'Slide 3.16: E<sub>x</sub> = E<sub>0</sub> cos φ.'],
  ]},
  { p: 'e) TE<sub>1</sub> below cut-off', l: [
    ['f<sub>c,1</sub> = c/(2b) = 5 GHz &gt; 2.5 GHz', 'Slide 4.19.'],
    ['|k<sub>z</sub>| = √((π/b)² − (ω/c)²) = √(104.72² − 52.36²) = 90.69 1/m', 'k<sub>z</sub> imaginary ⇒ evanescent.'],
    ['<b>20 log(e<sup>−0.9069</sup>) = −7.88 dB per cm</b>', ''],
  ]},
  { p: 'f) Mode in the 10 × 5 cm guide', l: [
    ['two half waves in x, one in y, E<sub>z</sub> ≠ 0 ⇒ <b>TM<sub>21</sub></b>', 'Slides 5.13, 5.24.'],
    ['<b>f<sub>c</sub> = (c/2)√((2/0.1)² + (1/0.05)²) = 4.24 GHz</b>', 'Slide 5.18.'],
    ['H<sub>x</sub>, H<sub>y</sub> from slide 5.23 with m = 2, n = 1, H<sub>z</sub> = 0', ''],
  ]},
  { p: 'g) Two materials along the guide', l: [
    ['lowest mode (a &gt; b): TE<sub>10</sub>', 'Slides 5.15, 5.18.'],
    ['E<sub>y</sub>: 1 + r = t,  H<sub>x</sub>: β<sub>1</sub>(1 − r) = β<sub>2</sub>t', 'Tangential fields continuous (slide 3.1), H<sub>x</sub> ∝ β (slide 4.16).'],
    ['<b>r = (β<sub>1</sub> − β<sub>2</sub>)/(β<sub>1</sub> + β<sub>2</sub>), t = 2β<sub>1</sub>/(β<sub>1</sub> + β<sub>2</sub>)</b>', ''],
  ]},
],

'Arr': [
  { p: '1–2) λ, k and the element currents', l: [
    ['λ = c/f = 0.1 m, k = 2π/λ = 62.83 rad/m, kd = π', 'Slide 2.14, d = λ/2.'],
    ['<b>i<sub>n</sub> = I<sub>in</sub>/N = 1 A</b>, phases 0°, −90°, −180°, −270°', 'Lossless symmetric feed ⇒ uniform array.'],
  ]},
  { p: '3) Far-field distance', l: [
    ['D = (N − 1)d = 15 cm', 'Largest dimension of the array.'],
    ['<b>r<sub>ff</sub> = 2D²/λ = 0.45 m</b>', 'Slide 6.24.'],
  ]},
  { p: '4–5) Array factor and main beam', l: [
    ['ψ = kd cosθ + α = π cosθ − π/2', 'Slide 7.27.'],
    ['|AF| = (1/4)|sin 2ψ| / |sin(ψ/2)|', 'Slide 7.28, N = 4.'],
    ['ψ = 0 ⇒ cosθ<sub>m</sub> = 0.5 ⇒ <b>θ<sub>m</sub> = 60°</b>', ''],
  ]},
  { p: '6–7) SLL, HPBW, D<sub>0</sub>', l: [
    ['<b>SLL = 20 log[(1/4)/sin 67.5°] = −11.35 dB</b>', 'Slide 7.23.'],
    ['θ<sub>HPBW</sub> ≈ 0.886/2 = 0.443 rad = <b>25.4°</b> (approx.)', 'Slide 7.22, valid for Nd ≫ λ.'],
    ['exact: |AF|² = 0.5 at 43.3° and 74.2° ⇒ 30.9°', 'Check value.'],
    ['<b>D<sub>0</sub> ≈ 2Nd/λ = 4 (6.02 dBi)</b>', 'Slide 7.24.'],
  ]},
  { p: '8) Total pattern', l: [
    ['F(θ) = sinθ · |AF(θ)|', 'Slides 7.10, 6.45.'],
    ['<b>F(60°) = 0.866 = −1.25 dB</b>', 'Peak of F at ≈ 63° (0.879).'],
  ]},
],

};
window.COACH_SOLVE['3b'] = window.COACH_SOLVE['3'];
