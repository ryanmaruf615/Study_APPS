/* Study Coach content for the "New Exercises" (WS 2026/27 sheets #1–#5), catalog numbers N1–N5.
   Same structure as coach-data.js (theory / tips / think), coach-solve.js (line by line) and coach-examples.js (slide maths).
   Only the professor's slide equations are used; every item names its slide. */
(() => {
  const D = window.COACH_DATA = window.COACH_DATA || {};
  const S = window.COACH_SOLVE = window.COACH_SOLVE || {};
  const X = window.COACH_EXAMPLES = window.COACH_EXAMPLES || {};

  D.N1 = {
    title: 'Repetition of vector calculus — grad, div, curl with Nabla',
    theory: [
      { h: 'Nabla operator (slide 1.55)', f: '∇ = (∂/∂x, ∂/∂y, ∂/∂z)<sup>T</sup>', b: 'A vector of derivatives. Every Maxwell equation on slide 1.55 is written with it.' },
      { h: 'Scalar and cross product (slide 1.12)', f: 'X•Y = X<sub>x</sub>Y<sub>x</sub> + X<sub>y</sub>Y<sub>y</sub> + X<sub>z</sub>Y<sub>z</sub> · X × Y = (X<sub>y</sub>Y<sub>z</sub> − X<sub>z</sub>Y<sub>y</sub>, X<sub>z</sub>Y<sub>x</sub> − X<sub>x</sub>Y<sub>z</sub>, X<sub>x</sub>Y<sub>y</sub> − X<sub>y</sub>Y<sub>x</sub>)', b: 'Dot → scalar, cross → vector.' },
      { h: 'grad, div, curl', f: 'grad φ = ∇φ (vector) · div F = ∇•F (scalar) · curl F = ∇ × F (vector)', b: 'Slide 1.55 writes div D = ∇•D and curl E = ∇ × E side by side. The curl components are the left sides of slide 4.4.' },
      { h: 'Two identities', f: '∇•(∇ × F) ≡ 0 · ∇ × (∇φ) ≡ 0', b: 'Write them out component by component: mixed second derivatives cancel in pairs.' },
    ],
    tips: [
      'Check the type first: grad → vector, div → scalar, curl → vector. Different types on both sides ⇒ the statement is wrong.',
      'To disprove “≡ 0” one counter-example is enough (e.g. F = (0, x², 0) for curl curl).',
      'Write ∇ as a column, then do the product exactly like with numbers — derivatives instead of multiplications.',
      '! ∇²φ is NOT grad φ — it is div grad φ, a scalar (the Δ of slide 2.3).',
      'Check every curl with div curl = 0 — a quick self-test for sign errors (1.3 f).',
    ],
    think: [
      { h: 'What is asked?', b: 'Notation (1.1), identity (1.2) or a calculation (1.3)?' },
      { h: 'Write ∇ out', b: '∇ = (∂/∂x, ∂/∂y, ∂/∂z). Decide: on a scalar (grad), dot (div) or cross (curl).' },
      { h: 'Differentiate component by component', b: 'Treat the other coordinates as constants in each partial derivative.' },
      { h: 'Check', b: 'Type of the result, div curl = 0, curl grad = 0.' },
    ],
  };
  S.N1 = [
    { p: '1.3 b) grad(xyz)', l: [
      ['∇(xyz) = (∂(xyz)/∂x, ∂(xyz)/∂y, ∂(xyz)/∂z)', 'Nabla on a scalar (slide 1.55).'],
      ['= (yz, xz, xy)', 'Hold the other two variables constant.'] ] },
    { p: '1.3 d) div(xyz(1, 1, 1))', l: [
      ['∇•F = ∂(xyz)/∂x + ∂(xyz)/∂y + ∂(xyz)/∂z', 'Dot product of ∇ with F (slides 1.12, 1.55).'],
      ['= yz + xz + xy', 'A scalar, as div must be.'] ] },
    { p: '1.3 f) curl(xyz(1, 1, 1))', l: [
      ['x: ∂F<sub>z</sub>/∂y − ∂F<sub>y</sub>/∂z = xz − xy', 'First component of ∇ × F (slide 4.4 form).'],
      ['y: ∂F<sub>x</sub>/∂z − ∂F<sub>z</sub>/∂x = xy − yz', 'Second component.'],
      ['z: ∂F<sub>y</sub>/∂x − ∂F<sub>x</sub>/∂y = yz − xz', 'Third component.'],
      ['curl F = x(z − y) e<sub>x</sub> + y(x − z) e<sub>y</sub> + z(y − x) e<sub>z</sub>', 'Result.'],
      ['div curl F = (z − y) + (x − z) + (y − x) = 0 ✓', 'Self-check with 1.2.'] ] },
  ];

  D.N2 = {
    title: 'Maxwell’s equations — reading and using all four',
    theory: [
      { h: 'Gauß (electric) — slides 1.24, 1.35', f: '∯D·dS = Q<sub>enc</sub> · div D = ρ', b: 'Charges are sources/sinks of D. Field lines start at + and end at − (slide 1.26).' },
      { h: 'Gauß (magnetic) — slides 1.39, 1.40', f: '∯B·dS = 0 · div B = 0', b: 'Magnetic flux lines are always closed.' },
      { h: 'Faraday — slides 1.47, 1.48', f: 'curl E = −∂B/∂t · V = −∬∂B/∂t·dS', b: 'Only a changing B induces E. Static ⇒ curl E = 0 (slide 1.57).' },
      { h: 'Ampère — slides 1.50, 1.52, 1.54', f: 'curl H = J + ∂D/∂t · J = σE · J<sub>D</sub> = dD/dt', b: 'Currents and changing E create H.' },
      { h: 'Material — slides 1.31, 1.32', f: 'D = εE = ε<sub>0</sub>ε<sub>r</sub>E', b: 'D depends only on the charges, E is reduced by ε<sub>r</sub> (slide 1.34).' },
      { h: 'Conductor or insulator — slide 2.29', f: 'σ ≫ ωε: good conductor · σ = 0: lossless dielectric', b: 'Decides which current dominates in Ampère’s law.' },
    ],
    tips: [
      'For every true/false statement name the equation first, then argue with it.',
      '! “no charge ⇒ E = 0” is wrong: div D = 0 only means no net flux, not no field.',
      '! “in a magnetic field ⇒ current” is wrong: only ∂B/∂t (a changing flux) induces a voltage.',
      'Gauß with symmetry: choose the closed surface so that D is constant and perpendicular on it (sphere ⇒ D·4πr²).',
      'Swirl picture (closed E-lines) ⇒ curl E ≠ 0 ⇒ not electrostatic.',
      'Charge conservation: div of Ampère + Gauß — two lines.',
    ],
    think: [
      { h: 'Which law?', b: 'Charges → Gauß (el.). Closed flux → Gauß (mag.). Induction → Faraday. Currents → Ampère.' },
      { h: 'Static or time-varying?', b: 'Static: drop every ∂/∂t (slide 1.57).' },
      { h: 'Pictures', b: 'Sources/sinks → div. Closed loops → curl.' },
      { h: 'Gauß calculation', b: 'Symmetry → surface → enclosed charge → D → E = D/ε.' },
    ],
  };
  S.N2 = [
    { p: '2.7 Charge conservation', l: [
      ['curl H = J + ∂D/∂t', 'Ampère (slide 1.50).'],
      ['div curl H = div J + ∂(div D)/∂t', 'Take the divergence of both sides.'],
      ['0 = div J + ∂ρ/∂t', 'div curl ≡ 0 (New Ex. 1.2) and div D = ρ (slide 1.24).'] ] },
    { p: '2.8 Charged hollow sphere', l: [
      ['∯D·dS = D·4πr² = Q<sub>enc</sub>', 'Gauß (slides 1.24, 1.35) on a concentric sphere; D radial by symmetry.'],
      ['r &lt; R: Q<sub>enc</sub> = 0 ⇒ D = 0, E = 0', 'All charge sits on the shell.'],
      ['r &gt; R: D = Q/(4πr²) e<sub>r</sub>', 'Slide 1.36 (single charge).'],
      ['E = D/(ε<sub>0</sub>ε<sub>r</sub>) = Q/(4πε<sub>0</sub>ε<sub>r</sub>r²) e<sub>r</sub>', 'LHI material, D = εE (slide 1.31).'] ] },
    { p: '2.9 Ampère simplified', l: [
      ['curl H = σE + jωεE', 'General (slides 1.52, 2.23).'],
      ['good conductor σ ≫ ωε: curl H ≈ σE', 'Displacement current negligible (slide 2.29).'],
      ['insulator σ = 0: curl H = jωεE', 'Only displacement current (slides 1.54, 2.4).'] ] },
  ];
  X.N2 = [
    { s: '1.25', topic: 'Coulomb and Gauß', why: 'The field outside the charged shell (2.8) equals the Coulomb field of a point charge.' },
    { s: '1.36', topic: 'Coulomb and Gauß', why: 'Gauß’s law for a single charge: D = Q/(4πr²) — the outside field of 2.8.' },
    { s: '1.34', topic: 'Coulomb and Gauß', why: 'E decreases with εᵣ while D stays — why E outside is divided by εᵣ in 2.8.' },
  ];

  D.N3 = {
    title: 'Plane wave propagation — parameters, Maxwell, polarization, skin depth',
    theory: [
      { h: 'Wave parameters — slides 2.14–2.17', f: 'k = ω√(με) = 2π/λ · v<sub>p</sub> = ω/k = λf = c<sub>0</sub>/n · Z = √(μ/ε) · n = √(μ<sub>r</sub>ε<sub>r</sub>)', b: 'In a material replace μ<sub>0</sub>ε<sub>0</sub> by με. The frequency never changes.' },
      { h: 'Ampère / Faraday in phasor form — slide 2.4', f: 'curl H = jωεE · curl E = −jωμH', b: 'From a given H use Ampère, from a given E use Faraday.' },
      { h: 'Poynting check — slide 2.11', f: 'S = E × H points along k', b: 'Fixes the sign of the field you calculated.' },
      { h: 'Jones vectors — slides 2.18–2.21', f: '(1, 0) linear x · (1, j) left-hand circular · (1, −j) right-hand circular', b: 'Name the polarization from the Jones vector.' },
      { h: 'Real field — slide 2.30', f: 'E(z,t) = Re{E e<sup>jωt</sup>} · j = e<sup>jπ/2</sup>', b: 'A factor j adds +90° to the phase.' },
      { h: 'Skin depth — slides 2.29, 2.32', f: 'δ = 1/α = 1/√(πfμσ) (σ ≫ ωε)', b: 'Check the good-conductor condition first.' },
    ],
    tips: [
      'v<sub>p</sub> = λf is a quick cross-check of k and λ.',
      '! S/cm → S/m: multiply by 100 (5.8·10⁵ S/cm = 5.8·10⁷ S/m).',
      '! Sign of E from H: E × H must point in +z for a wave e<sup>−jkz</sup>.',
      'LHCP + RHCP: add the Jones vectors — (1, j) + (1, −j) = (2, 0).',
      'cos(φ + π/2) = −sin φ — the step that turns j into the sine of the y-component.',
    ],
    think: [
      { h: 'Material first', b: 'μ<sub>r</sub>, ε<sub>r</sub>, σ → n, Z, lossless or good conductor?' },
      { h: 'Which equation links the given to the wanted?', b: 'k, λ, v<sub>p</sub>, Z: slides 2.14–2.17. E from H: Ampère. δ: slide 2.32.' },
      { h: 'Phasor ↔ real', b: 'Write j as e<sup>jπ/2</sup>, take the real part.' },
      { h: 'Check', b: 'Units, Poynting direction, v<sub>p</sub> = λf, |E|/|H| = Z.' },
    ],
  };
  S.N3 = [
    { p: '3.1 20 MHz in εᵣ = 9', l: [
      ['n = √9 = 3', 'Slide 2.17, μᵣ = 1.'],
      ['k = ω√(μ₀ε₀)·n = (2π·20·10⁶/2.998·10⁸)·3 = 1.257 rad/m', 'Slide 2.14.'],
      ['λ = 2π/k = 5.00 m', 'Slide 2.14.'],
      ['Z = Z₀/3 = 125.6 Ω', 'Slide 2.15.'],
      ['v<sub>p</sub> = c₀/n = 1.0·10⁸ m/s', 'Slides 2.14, 2.17.'] ] },
    { p: 'V 3.2 E from H', l: [
      ['H = 2 e<sup>−jkz</sup> e<sub>x</sub>, k = ω√(5μ₀ε₀) = 46.86 rad/m', 'Phasor of the given field; slide 2.14.'],
      ['curl H = (0, ∂H<sub>x</sub>/∂z, 0) = (0, −2jk e<sup>−jkz</sup>, 0)', 'Only the y-component survives.'],
      ['E = curl H/(jωε) ⇒ E<sub>y</sub> = −(2k/ωε) e<sup>−jkz</sup> = −2Z e<sup>−jkz</sup>', 'Ampère, lossless (slide 2.4); k/(ωε) = Z (slide 2.15).'],
      ['E(z,t) = −337 e<sub>y</sub> cos(ωt − kz) V/m', 'Z = 168.5 Ω.'],
      ['(−e<sub>y</sub>) × e<sub>x</sub> = +e<sub>z</sub> ✓', 'Poynting check (slide 2.11).'] ] },
    { p: '3.5 Microwave oven wall', l: [
      ['σ = 5.8·10⁷ S/m; σ/(ωε₀) = 4.3·10⁸ ≫ 1', 'Good conductor (slide 2.29).'],
      ['δ = 1/√(π·2.45·10⁹·1.2566·10⁻⁶·5.8·10⁷) = 1.335 µm', 'Slide 2.32.'],
      ['d = 3δ = 4.0 µm', 'Requirement of the task.'] ] },
  ];
  X.N3 = [
    { s: '2.16', topic: 'Wave parameters', why: 'The same comparison gives v = 1/√(με) in the dielectric of 3.1.' },
    { s: '2.12', topic: 'Wave parameters', why: 'Poynting magnitude ½E₀²/Z — power check for the wave of 3.2.' },
    { s: '2.24', topic: 'Lossy media', why: 'α from ε″ — the general route behind the skin depth of 3.5.' },
  ];

  D.N4 = {
    title: 'Plane waves at interfaces — r, t, Brewster, PEC standing wave, field at a point',
    theory: [
      { h: 'Normal incidence — slide 3.4', f: 'r = (Z<sub>2</sub> − Z<sub>1</sub>)/(Z<sub>2</sub> + Z<sub>1</sub>) · t = 2Z<sub>2</sub>/(Z<sub>2</sub> + Z<sub>1</sub>)', b: 'Amplitude coefficients (slide 3.3). PEC: r = −1, t = 0 (slide 3.5).' },
      { h: 'Fields in region I — slide 3.3', f: 'E<sub>1</sub> = E<sub>0</sub>(e<sup>−jkz</sup> + r e<sup>+jkz</sup>) · H<sub>1</sub> = H<sub>0</sub>(e<sup>−jkz</sup> − r e<sup>+jkz</sup>)', b: 'The reflected H has the opposite sign.' },
      { h: 'Snell — slide 3.17', f: 'sin φ<sub>i</sub>/sin φ<sub>t</sub> = n<sub>2</sub>/n<sub>1</sub>', b: 'Always first: φ<sub>t</sub>, then the cosines.' },
      { h: 'Fresnel — slides 3.17–3.19', f: 'r<sub>TM</sub> = (Z<sub>2</sub>cosφ<sub>t</sub> − Z<sub>1</sub>cosφ<sub>i</sub>)/(…+…) · r<sub>TE</sub> = (Z<sub>2</sub>cosφ<sub>i</sub> − Z<sub>1</sub>cosφ<sub>t</sub>)/(…+…)', b: 't<sub>TM</sub> = t<sub>TE</sub> numerator 2Z<sub>2</sub>cosφ<sub>i</sub>. Checks: 1 + r<sub>TE</sub> = t<sub>TE</sub>, 1 + r<sub>TM</sub> = (cosφ<sub>t</sub>/cosφ<sub>i</sub>)t<sub>TM</sub>.' },
      { h: 'Brewster — slide 3.21', f: 'φ<sub>B</sub> = tan<sup>−1</sup>√(ε<sub>2</sub>/ε<sub>1</sub>)', b: 'Only TM has an angle with r = 0.' },
      { h: 'Wave vectors — slide 3.15', f: 'k<sub>i</sub> = k<sub>1</sub>(sin φ<sub>i</sub>, cos φ<sub>i</sub>) · k<sub>r</sub>: normal part flipped', b: 'Phase at a point: e<sup>−jk·r</sup>.' },
    ],
    tips: [
      'TE ⇔ E ⊥ plane of incidence; TM ⇔ H ⊥ plane of incidence (slides 3.12, 3.13).',
      '! Different axes in the exercise (4.4 has the normal along x) — swap the roles of x and z of the slides.',
      '! |H| = |E|/Z with the Z of the wave’s own medium: transmitted wave → Z<sub>2</sub>.',
      'A lossless dielectric: r and t do not depend on f.',
      'PEC standing wave: E has nodes at the wall and every λ/2; H is maximal there.',
    ],
    think: [
      { h: 'Normal or oblique?', b: 'Normal: slide 3.4. Oblique: Snell, then Fresnel TE or TM.' },
      { h: 'TE or TM?', b: 'Where does E point relative to the plane of incidence?' },
      { h: 'Field at a point', b: 'Which medium is the point in? Add incident + reflected (medium 1) or take the transmitted wave (medium 2) with e<sup>−jk·r</sup>.' },
      { h: 'Check', b: 'Fresnel checks of slide 3.19, Brewster sign change.' },
    ],
  };
  S.N4 = [
    { p: '4.2 TM on the dry wall (εᵣ = 5, 40°)', l: [
      ['n₂ = √5 = 2.236, Z₂ = Z₀/√5 = 168.48 Ω', 'Slides 2.15, 2.17.'],
      ['sin φ<sub>t</sub> = sin40°/2.236 = 0.2875 ⇒ φ<sub>t</sub> = 16.71°', 'Snell (slide 3.17).'],
      ['Z₂cosφ<sub>t</sub> = 161.37 Ω, Z₁cosφ<sub>i</sub> = 288.59 Ω', 'The two products.'],
      ['r<sub>TM</sub> = −127.22/449.96 = −0.283', 'Slide 3.17.'],
      ['t<sub>TM</sub> = 258.12/449.96 = 0.574', 'Slide 3.17.'],
      ['φ<sub>B</sub> = tan⁻¹√5 = 65.9°', 'Slide 3.21.'] ] },
    { p: 'V 4.3 H at z = −0.5 m', l: [
      ['k = 2π rad/m ⇒ λ = 1 m', 'Slide 2.14.'],
      ['r = −1 ⇒ H₁ = (E₀/Z₀)(e<sup>−jkz</sup> + e<sup>+jkz</sup>) = (2E₀/Z₀)cos(kz) e<sub>y</sub>', 'Slides 3.3, 3.5.'],
      ['H(z,t) = (2E₀/Z₀)cos(2πz)cos(ωt) e<sub>y</sub>', 'Real part (slide 2.30).'],
      ['z = −0.5 m: cos(−π) = −1 ⇒ H = −(2E₀/Z₀)cos(ωt) e<sub>y</sub>', '= −5.31·10⁻³E₀ cos(ωt) e<sub>y</sub> A/m.'] ] },
    { p: '4.4 TE at 45°, point P(1, 0, 1) m', l: [
      ['k₁ = 2.096 rad/m; φ<sub>t</sub> = 13.63°', 'Slides 2.14, 3.17.'],
      ['r<sub>TE</sub> = (88.80 − 366.11)/454.91 = −0.610, t<sub>TE</sub> = 0.390', 'Slide 3.18.'],
      ['k<sub>i</sub>·r = 0, k<sub>r</sub>·r = k₁√2 = 2.964 rad', 'Slide 3.15 in the sheet’s axes (normal = x).'],
      ['E<sub>y</sub>(P) = 100[1 − 0.610e<sup>−j2.964</sup>] = (160.0 + j10.8) V/m', 'Incident + reflected.'],
      ['|H<sub>i</sub>| = 0.265, |H<sub>r</sub>| = 0.162, |H<sub>t</sub>| = 0.311 A/m', '|H| = |E|/Z (slides 2.15, 3.16).'] ] },
  ];
  X.N4 = [
    { s: '3.5', topic: 'Reflection', why: 'PEC: r = −1 — the start of 4.3.' },
    { s: '3.10', topic: 'Reflection', why: 'H of a standing wave via Faraday — the same step as 4.3.' },
    { s: '3.22', topic: 'Special angles', why: 'Brewster and critical angle read off |r|² — compare with 4.2.' },
  ];

  D.N5 = {
    title: 'Parallel plate waveguides — cut-off, modes, TEM design, evanescent attenuation',
    theory: [
      { h: 'TE<sub>m</sub> field — slides 4.12, 4.16', f: 'E<sub>y</sub> = E<sub>0</sub> sin(mπx/b) e<sup>−jk<sub>z</sub>z</sup>, m = 1, 2, 3 …', b: 'TE<sub>0</sub> does not exist. Fundamental mode TE<sub>1</sub>.' },
      { h: 'Dispersion and cut-off — slide 4.19', f: 'k<sub>z</sub> = √(ω²με − (mπ/b)²) · f<sub>c,m</sub> = m/(2b√(με))', b: 'k<sub>z</sub> imaginary below cut-off — the mode is attenuated.' },
      { h: 'TM and TEM — slide 4.22', f: 'f<sub>c,m</sub> = m/(2b√(με)), TM<sub>0</sub> = TEM, f<sub>c</sub> = 0', b: 'TEM always propagates; TE<sub>1</sub>/TM<sub>1</sub> are the next modes.' },
      { h: 'Attenuation — slides 2.27, 5.26', f: 'k<sub>z</sub> = −jα ⇒ E ∝ e<sup>−αz</sup> · A[dB] = 8.686·α·l', b: '8.686 = 20 log<sub>10</sub>(e).' },
      { h: 'Filling — slide 2.17', f: '√(με) = n/c<sub>0</sub>, n = √(μ<sub>r</sub>ε<sub>r</sub>)', b: 'Every cut-off drops by n.' },
    ],
    tips: [
      'b = 5 cm in air ⇒ f<sub>c,m</sub> = m·3 GHz — remember c₀/(2b).',
      'Count modes: largest m with m·f<sub>c,1</sub> &lt; f.',
      '! TE starts at m = 1, TM at m = 0 (TEM).',
      '! dB of a field amplitude: 20·log₁₀ ⇒ 8.686·αl, not 4.343·αl.',
      'At the TM₃ cut-off: ω²με = (3π/b)² — insert this instead of numbers, the filling cancels.',
      'Sketch: arrows along y, length ∝ sin(mπx/b), zero at both plates.',
    ],
    think: [
      { h: 'Geometry and material', b: 'b, εᵣ (or n) ⇒ f<sub>c,1</sub> = c₀/(2b n).' },
      { h: 'Which modes?', b: 'f<sub>c,m</sub> = m·f<sub>c,1</sub>; compare with f.' },
      { h: 'Below cut-off?', b: 'k<sub>z</sub> = −jα, α = √((mπ/b)² − ω²με) ⇒ dB = 8.686αl.' },
      { h: 'Design', b: 'Turn the condition around: f<sub>c,1</sub> ≥ f<sub>max</sub> ⇒ b ≤ c₀/(2n f<sub>max</sub>).' },
    ],
  };
  S.N5 = [
    { p: 'V 5.1 a, b (b = 5 cm, air)', l: [
      ['f<sub>c,1</sub> = c₀/(2b) = 2.998·10⁸/0.1 = 3.0 GHz', 'Slide 4.19, TE₁ is the fundamental mode (slide 4.16).'],
      ['f<sub>c,m</sub> = 3, 6, 9, 12 GHz', 'm = 1 … 4.'],
      ['10 GHz ⇒ TE₁, TE₂, TE₃ propagate', 'k<sub>z</sub> real for f &gt; f<sub>c,m</sub> (slide 4.19).'] ] },
    { p: '5.1 d (εᵣ = 4)', l: [
      ['f<sub>c,1</sub> = 3.0 GHz/√4 = 1.5 GHz', 'Slide 4.19 with √(με) = 2/c₀.'],
      ['m·1.5 &lt; 10 ⇒ m ≤ 6', '6 TE modes.'] ] },
    { p: '5.2 TEM design, TM₃, TM₄', l: [
      ['only TEM below 5 GHz ⇒ c₀/(2b) ≥ 5 GHz ⇒ b ≤ 3.0 cm', 'TM₀ = TEM (slide 4.22), next modes at f<sub>c,1</sub>.'],
      ['f<sub>c,3</sub> = 3c₀/(2bn) = 9·10⁸/(0.06·3.2) = 4.69 GHz', 'n = 3.2, b = 3 cm (slides 2.17, 4.22).'],
      ['k<sub>z,4</sub> = √((3π/b)² − (4π/b)²) = −j√7·π/b', 'At f = f<sub>c,3</sub>: ω²με = (3π/b)² (slide 4.19).'],
      ['α = √7·π/0.03 = 277.1 1/m', 'k = β − jα (slide 2.27).'],
      ['A = 8.686·277.1·0.02 = 48.1 dB', 'Slide 5.26 factor.'] ] },
  ];
  X.N5 = [
    { s: '4.11', topic: 'Modes between the plates', why: 'Where k<sub>x</sub> = mπ/b comes from — the basis of every cut-off in 5.1.' },
    { s: '4.19', topic: 'Modes between the plates', why: 'Exactly 5.1 a/b: b = 5 cm ⇒ m·3 GHz.' },
    { s: '5.16', topic: 'Dielectric filling', why: 'The filling lowers the cut-off by √εᵣ — as in 5.1 d.' },
    { s: '5.26', topic: 'Attenuation in dB', why: 'The factor 8.686 for the TM₄ attenuation of 5.2.' },
  ];
})();
