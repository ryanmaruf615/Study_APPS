# Start page of the cheat sheet: material analysis, syllabus map, exam-pattern analysis, exam-hall guide, roadmap.
# Every statement about the professor's habits is backed by the sheets listed in the tables (old WS 2025/26 sheets 2–15,
# new WS 2026/27 sheets #1–#7, supplementary exercises a–g of 07.01.2026). No past exam paper was available.

def body(download_bar, src, schedule_html):
    O, P_, B = src('official', 'official'), src('practice', 'practice'), src('bg', 'background')
    return f'''
<div class="kick">FTO master cheat sheet · start here</div>
<h1>Field Theory for Optical and Microwave Systems — exam master plan</h1>
<p class="lede">Read this page first. It shows what your material contains, how the professor builds his tasks (from evidence, not guesses),
which topics matter most, and how to work through the nine chapter sheets. Then go chapter by chapter: learn → mark ✓ / ⚑ → revise on day 2, 4, 7, 14, 30.</p>
{download_bar(PAGE)}
<nav class="toc"><a href="#mat">1 · Material</a><a href="#map">2 · Syllabus map</a><a href="#pattern">3 · Exam patterns</a><a href="#style">4 · His wording</a><a href="#prio">5 · Priorities</a><a href="#hall">6 · Exam-hall guide</a><a href="#road">7 · Roadmap</a><a href="#how">8 · How to use</a></nav>

<h2 id="mat">1 · What your material contains (and what is missing)</h2>
<div class="tw"><table class="t">
<tr><th>Material</th><th>Status</th><th>Used for</th></tr>
<tr><td>Professor’s slides, Lectures 1–9 (Parts 1–6 new WS 2026/27, antenna decks 7–9 from WS 2025/26)</td><td>{O}</td><td>every definition and formula (slide numbers given everywhere)</td></tr>
<tr><td>New exercise sheets #1–#7 (WS 2026/27)</td><td>{O}</td><td>question style, wording, typical numbers</td></tr>
<tr><td>Old exercise sheets 2–15 (WS 2025/26; sheet 13 not in the material)</td><td>{O}</td><td>which task types return year after year</td></tr>
<tr><td>Supplementary exercises a–g (07.01.2026 — just before last year’s exam)</td><td>{O}</td><td>the closest thing to an exam paper you have</td></tr>
<tr><td>“Antenna Array Exam Exercise”, “Exercise 2 Twisted Questions”</td><td>{P_} worked practice, not an official paper</td><td>they quote equations of the <b>WS 2025/26 exam equation sheet</b> — so an equation sheet is handed out in the exam</td></tr>
<tr><td>Textbooks Balanis, Collin, Pozar</td><td>{B}</td><td>only to deepen understanding; the exam uses the slide formulas</td></tr>
</table></div>
<div class="warn"><b>Missing — ask the professor or fellow students:</b> (1) previous exam papers (none uploaded, so no question can be called “a past exam question” here, and no frequencies of past exam questions exist); (2) the official exam equation sheet itself (only fragments are quoted in the practice files); (3) exam format: duration, points per task, allowed calculator; (4) the new Part 7 deck and the new exercise sheet you added on your PC — they are not uploaded yet. Everything below is built from the evidence that <i>is</i> there.</div>
<div class="ok"><b>What the equation sheet means for you:</b> you will not be tested on reciting long formulas. You are tested on <b>choosing</b> the right formula, <b>setting it up</b> (which Z, which angle, which mode index, which sign), <b>computing cleanly</b> and <b>explaining</b> (“Explain your choice briefly”). The cheat sheet therefore drills recognition, set-up and traps — and the short definitions you must still write yourself.</div>

<h2 id="map">2 · Syllabus map — nine chapters, one storyline</h2>
<div class="flow"><span class="n">1 Maxwell’s equations</span><span class="ar">→</span><span class="n a">2 Plane waves</span><span class="ar">→</span><span class="n a">3 Interfaces</span><span class="ar">→</span><span class="n g">4 Parallel-plate guide</span><span class="ar">→</span><span class="n g">5 Rectangular guide</span><span class="ar">→</span><span class="n g">6 Optical waveguides</span></div>
<div class="flow"><span class="n">1 Maxwell (currents radiate)</span><span class="ar">→</span><span class="n r">7 Antenna parameters &amp; ideal dipole</span><span class="ar">→</span><span class="n r">8 Impedance, arrays, link budget</span><span class="ar">→</span><span class="n r">9 Finite dipoles, image theory, apertures</span></div>
<p>One idea carries the whole course: <b>Maxwell’s equations → wave equation → k² = k<sub>x</sub>² + k<sub>y</sub>² + k<sub>z</sub>²</b>. A plane wave uses all of k along its direction; an interface splits k into a tangential part (kept, Snell) and a normal part; a waveguide fixes k<sub>x</sub> = mπ/b by its walls, and whatever is left becomes k<sub>z</sub> (real = propagates, imaginary = cut off); an optical fibre does the same with total reflection instead of metal. Antennas are the opposite problem: a current creates the fields, and you describe <i>where</i> the power goes.</p>
<div class="tw"><table class="t">
<tr><th>Ch.</th><th>Lecture (slides)</th><th>Main topics</th><th>Core formulas (all on the slides)</th></tr>
<tr><td>1</td><td>Maxwell’s equations (1.1–1.58)</td><td>fields, materials (ε, μ, χ), Gauß ×2, Faraday, Ampère, conduction &amp; displacement current, integral ↔ differential form, static &amp; free-space forms</td><td>div D = ρ, div B = 0, curl E = −∂B/∂t, curl H = J + ∂D/∂t; D = εE, B = μH, J = σE</td></tr>
<tr><td>2</td><td>Plane waves (2.1–2.32)</td><td>wave equation, phasors, TEM, Poynting vector, k, λ, Z, v, n, polarization (Jones), lossy media, α/β, skin depth</td><td>k = ω√(με), Z = √(μ/ε), n = √(μ<sub>r</sub>ε<sub>r</sub>), S = ½E×H*, k = β − jα, δ = √(2/(ωμσ))</td></tr>
<tr><td>3</td><td>Interfaces (3.1–3.22)</td><td>boundary conditions, normal incidence, PEC, wire grid, oblique TE/TM, Fresnel, Snell, critical &amp; Brewster angle</td><td>r = (Z<sub>2</sub>−Z<sub>1</sub>)/(Z<sub>2</sub>+Z<sub>1</sub>), t = 2Z<sub>2</sub>/(Z<sub>2</sub>+Z<sub>1</sub>), r<sub>TE</sub>, r<sub>TM</sub>, φ<sub>C</sub>, φ<sub>B</sub></td></tr>
<tr><td>4</td><td>Parallel-plate guide (4.1–4.23)</td><td>six Maxwell components, TE<sub>m</sub>/TM<sub>m</sub>, k<sub>x</sub> = mπ/b, dispersion, cut-off, TM<sub>0</sub> = TEM</td><td>k<sub>z</sub> = √(ω²με − (mπ/b)²), f<sub>c,m</sub> = m/(2b√(με))</td></tr>
<tr><td>5</td><td>Rectangular guide (5.1–5.30)</td><td>E<sub>z</sub>/H<sub>z</sub> method, TE<sub>mn</sub>/TM<sub>mn</sub>, m, n meaning, patterns, cut-off, losses, tan δ</td><td>f<sub>c</sub> = (c/2)√((m/a)² + (n/b)²), α<sub>c</sub>, α<sub>d</sub>, tan δ = ε″/ε′</td></tr>
<tr><td>6</td><td>Optical waveguides (6.1–6.62)</td><td>fibre system, attenuation, slab modes, NA, modal dispersion, bandwidth, single-mode fibre, chromatic dispersion, compensation, WDM</td><td>NA = √(n<sub>c</sub>² − n<sub>s</sub>²), Δt = (Ln<sub>c</sub>/c)(n<sub>c</sub>−n<sub>s</sub>)/n<sub>s</sub>, B ≈ 0.44/Δt, λ<sub>c</sub> ≈ 2πa·NA/2.405</td></tr>
<tr><td>7</td><td>Antenna design 1 (7.1–7.48)</td><td>antenna types, field regions, Poynting/power, pattern, HPBW/FNBW, directivity, efficiency, gain, ideal &amp; short dipole</td><td>r &gt; 2D²/λ, D = 4πr²S/P<sub>rad</sub>, D<sub>0</sub> = 4π/∫∫|F|²sinθ, G = ε<sub>rad</sub>D, dipole D<sub>0</sub> = 1.5</td></tr>
<tr><td>8</td><td>Antenna design 2 (8.1–8.44)</td><td>input impedance, R<sub>rad</sub>, R<sub>L</sub>, efficiency, double dipole, array factor, linear &amp; phased arrays, Friis, effective aperture</td><td>AF, ψ = kd cosθ + α, SLL, HPBW ≈ 0.886λ/(Nd), D<sub>0</sub> ≈ 2Nd/λ, P<sub>R</sub> = P<sub>T</sub>G<sub>T</sub>G<sub>R</sub>(λ/4πr)²</td></tr>
<tr><td>9</td><td>Finite dipoles &amp; apertures (9.1–9.41)</td><td>space factor, sinusoidal current, λ/2 dipole, line sources, image theory, monopole, rectangular aperture, TE<sub>10</sub> aperture, horns</td><td>F = cos((π/2)cosθ)/sinθ, AF ground = 2cos(kd cosθ), D<sub>0</sub> ≈ πD<sub>x</sub>D<sub>y</sub>, 38571/(HPBW<sub>x</sub>HPBW<sub>y</sub>)</td></tr>
</table></div>

<h2 id="pattern">3 · How the professor builds his tasks — evidence from every sheet task</h2>
<p>Every task of the old sheets 2–15, the new sheets #1–#7 and the supplementary exercises a–g was sorted by type. The count is how many sheet tasks (or sub-tasks) contain that type {O} — one task can count for two types — and it is <b>not</b> a count of past exam questions (none available).</p>
<div class="tw"><table class="t">
<tr><th>Task type</th><th>Where it appears</th><th>Count</th><th>What is really tested</th><th>Typical trap</th></tr>
<tr><td><b>Second field from the first via Maxwell</b> (H from E with Faraday, E from H with Ampère)</td><td>old 2b, 3a, 7b · new 3.2, 4.3, 6.3c · suppl. a, f, g</td><td><b>9</b></td><td>curl in components, −jωμ / jωε, direction of k, Z = E/H</td><td>sign of H; forgetting e<sup>−jkz</sup> (“do not forget the dependency on the direction of propagation”)</td></tr>
<tr><td><b>Mode from a field picture</b> + E or H? + cut-off</td><td>old 6, 7 · new 6.1, 6.2, 6.3 · suppl. f, g</td><td><b>7</b></td><td>counting half-waves m, n; boundary conditions decide E vs H; TM needs m, n ≥ 1</td><td>swapping m and n; calling a closed loop E; wrong a/b</td></tr>
<tr><td>Complex ↔ instantaneous field</td><td>old 2a · new 3.3, 4.3 · suppl. a, b</td><td><b>5</b></td><td>E(z,t) = Re{{E e<sup>jωt</sup>}}, j = e<sup>jπ/2</sup></td><td>losing the 90° shift; cos vs sin</td></tr>
<tr><td>Normal incidence: r, t, fields in both regions</td><td>old 2c, 3a · new 4.1, 4.3 · suppl. c</td><td><b>5</b></td><td>Z of each medium, standing wave, PEC r = −1</td><td>Z<sub>2</sub> vs Z<sub>1</sub> order; using n instead of Z</td></tr>
<tr><td>Oblique incidence TE/TM, Brewster, critical angle</td><td>old 3b, 5 · new 4.2, 4.4 · suppl. d</td><td><b>5</b></td><td>which formula is TE vs TM, Snell for φ<sub>t</sub>, tangential fields</td><td>TE/TM swapped; Brewster only for TM; critical only from dense → thin</td></tr>
<tr><td>Wave parameters k, λ, Z, v<sub>p</sub>, f</td><td>new 3.1, 3.2 · suppl. a, b</td><td>4</td><td>k = ω√(με), Z = √(μ/ε), n</td><td>Z from ε<sub>r</sub> (divide by √ε<sub>r</sub>, not ε<sub>r</sub>)</td></tr>
<tr><td>Parallel-plate guide: cut-off, number of modes, sketch, filling, evanescent loss</td><td>old 4 · new 5.1, 5.2 · suppl. e</td><td>4</td><td>f<sub>c,m</sub> = m/(2b√(με)), TE<sub>0</sub> does not exist, TM<sub>0</sub> = TEM</td><td>counting TE<sub>0</sub>; dB with 10 log instead of 20 log (8.686 dB per Np)</td></tr>
<tr><td>Lossy media, skin depth, loss tangent, waveguide losses</td><td>old 3b · new 3.5, 6.4, 6.5, 6.6</td><td>5</td><td>σ/(ωε) decides the formula; tan δ = ε″/ε′; α<sub>c</sub> + α<sub>d</sub></td><td>good-conductor δ used for a poor conductor</td></tr>
<tr><td>Polarization (Jones vector, circular)</td><td>old 2a · new 3.3, 3.4</td><td>3</td><td>(1, ±j), rotation sense</td><td>sign of j ↔ hand</td></tr>
<tr><td>Vector calculus / Maxwell true–false statements</td><td>new 1, 2</td><td>2</td><td>which Maxwell equation confirms or falsifies a statement</td><td>“static”, “always”, “zero everywhere”</td></tr>
<tr><td>Antenna parameters (HPBW, SLL, D, G, far field)</td><td>old 8, 10, 14a</td><td>3</td><td>read a pattern, D<sub>0</sub> by integration, r &gt; 2D²/λ</td><td>D in dB vs linear; HPBW full angle</td></tr>
<tr><td>Radiation resistance / efficiency</td><td>old 9</td><td>1</td><td>short dipole model, R<sub>s</sub>, R<sub>L</sub></td><td>ideal vs short dipole formulas</td></tr>
<tr><td>Arrays (AF, main lobe, SLL, HPBW, element factor)</td><td>old 11 (+ practice “array exam”)</td><td>1</td><td>ψ = kd cosθ + α, pattern multiplication</td><td>θ measured from the array axis</td></tr>
<tr><td>Link budget, Friis, effective aperture</td><td>old 12, 14</td><td>2</td><td>dB bookkeeping, a<sub>e</sub> = λ²G/4π</td><td>dBm + dB, free-space loss sign</td></tr>
<tr><td>Aperture antenna directivity / HPBW / FNBW</td><td>old 15</td><td>1</td><td>D<sub>0</sub> ≈ πD<sub>x</sub>D<sub>y</sub></td><td>l in wavelengths</td></tr>
<tr><td>Optical fibres (new Part 6): single-mode slab, NA from Δt, bit rate, chromatic dispersion → distance / linewidth, DCF span loss</td><td>new 7.1–7.5</td><td>5</td><td>V = hk₀NA ≤ π, Δt formulas of 6.34/6.38, B ≈ 0.44/Δt, C = 2B, L<sub>S</sub>D<sub>S</sub> + L<sub>D</sub>D<sub>D</sub> = 0</td><td>missing √ in V; t<sub>max</sub> factor n<sub>c</sub>/n<sub>s</sub></td></tr>
</table></div>
<h4>He reuses tasks — with a twist {O}</h4>
<div class="tw"><table class="t"><tr><th>Earlier task</th><th>Later task</th><th>What changed</th></tr>
<tr><td>old Ex 4 (parallel plate, b = 5 cm, 10 GHz, sketch, ε<sub>r</sub> = 4)</td><td>new 5.1</td><td>identical — plus a new part 5.2 (TEM-only design, evanescent TM<sub>4</sub> in dB)</td></tr>
<tr><td>old Ex 6 (assign 3 TE patterns, a = 1.07 cm, b = 0.43 cm)</td><td>new 6.1</td><td>same guide, two <i>different</i> patterns (TE<sub>20</sub>, TE<sub>02</sub>)</td></tr>
<tr><td>old Ex 7 (E or H? E<sub>y</sub>, Faraday, which mode)</td><td>new 6.3 · suppl. f</td><td>other dimensions / other mode (TE<sub>01</sub>), “explain your choice briefly” added</td></tr>
<tr><td>old Ex 3b (soil, 40°, TE and TM)</td><td>new 4.2</td><td>dry wall ε<sub>r</sub> = 5, 40°, TM + Brewster angle</td></tr>
<tr><td>new 5.2 (TM<sub>4</sub> below cut-off, dB over 2 cm)</td><td>suppl. e</td><td>TE<sub>1</sub>, b = 3 cm, 2.5 GHz, 1 cm</td></tr>
</table></div>
<div class="note"><b>Conclusion (evidence-based, not certain):</b> expect the same task types with changed numbers, a different mode or polarization, or “the other case” (TE ↔ TM, E ↔ H, air ↔ filled, propagating ↔ cut off). Practising the twists is therefore the best preparation — every chapter sheet ends with them.</div>

<h2 id="style">4 · His wording — what each phrase really asks</h2>
<div class="tw"><table class="t"><tr><th>Phrase on the sheets</th><th>What he wants</th><th>How not to lose points</th></tr>
<tr><td>“derive … using Maxwell’s equations” / “via Faraday’s law”</td><td>the curl written out, not a memorised result</td><td>write curl E = −jωμH, compute every component, then simplify</td></tr>
<tr><td>“Does the figure show the electric or the magnetic field? Explain your choice briefly.”</td><td>a boundary-condition argument</td><td>“tangential E = 0 at the PEC wall; the arrows parallel to the wall vanish there ⇒ E” (or closed loops ⇒ H)</td></tr>
<tr><td>“Do not forget the dependency on the direction of propagation.”</td><td>the factor e<sup>−jk<sub>z</sub>z</sup> (or e<sup>+jk<sub>z</sub>z</sup> for −z)</td><td>every field component carries it</td></tr>
<tr><td>“Which mode is it?”</td><td>TE<sub>mn</sub>/TM<sub>mn</sub> with both indices</td><td>count half-waves along a (m) and along b (n); TE or TM from E<sub>z</sub>/H<sub>z</sub></td></tr>
<tr><td>“How many modes are propagating?”</td><td>a list of f<sub>c</sub> and a count</td><td>state whether TE only (the sheet says “a TE wave”) — TE<sub>0</sub> does not exist</td></tr>
<tr><td>“instantaneous” / “real valued description”</td><td>E(z,t) = Re{{… e<sup>jωt</sup>}}</td><td>convert j into a +90° phase shift: cos → −sin</td></tr>
<tr><td>“How much (in dB)”</td><td>amplitude ratio in dB</td><td>20 log<sub>10</sub>, or 8.686·α·l</td></tr>
<tr><td>“Are the following statements correct or wrong? Which of Maxwell’s equations confirms or falsifies…”</td><td>a verdict <i>and</i> the equation</td><td>a bare “wrong” is not enough</td></tr>
<tr><td>“What happens if …” / “Recalculate a) and b)”</td><td>the trend and the new numbers</td><td>give both: “f<sub>c</sub> drops by √ε<sub>r</sub> ⇒ more modes”</td></tr>
<tr><td>“Hint: …”</td><td>the step he expects</td><td>use it — the hint is usually the solution path</td></tr>
</table></div>

<h2 id="prio">5 · Priorities — most important and most difficult</h2>
<div class="tw"><table class="t"><tr><th>Priority</th><th>Topic</th><th>Why</th></tr>
<tr><td>★★★</td><td>Maxwell in components (curl), field from field (Ch. 1, 2, 4, 5)</td><td>most frequent task type (9×); needed in every chapter</td></tr>
<tr><td>★★★</td><td>Waveguide modes: patterns, cut-off, propagating vs evanescent (Ch. 4, 5)</td><td>7 + 4 tasks; reused every year</td></tr>
<tr><td>★★★</td><td>Interfaces: r, t, TE/TM, Brewster, critical angle (Ch. 3)</td><td>5 + 5 tasks; many sign/order traps</td></tr>
<tr><td>★★</td><td>Plane-wave parameters, instantaneous field, polarization (Ch. 2)</td><td>quick points, frequent</td></tr>
<tr><td>★★</td><td>Losses: skin depth, tan δ, α<sub>c</sub>, α<sub>d</sub> (Ch. 2, 5)</td><td>new sheet #6 has three loss tasks</td></tr>
<tr><td>★★</td><td>Antennas: D, G, HPBW, far field, arrays, Friis (Ch. 7–9)</td><td>8 old sheets; exam equation sheet contains these formulas</td></tr>
<tr><td>★★ (new)</td><td>Optical fibres: NA, modal dispersion, bit rate, single-mode cut-off (Ch. 6)</td><td>new this semester — sheet #7 has five calculation tasks; easy points with the formulas</td></tr>
<tr><td>difficult</td><td>signs and conventions (e<sup>−jkz</sup>, j ↔ 90°, H direction, TE/TM)</td><td>the main cause of lost points under time pressure</td></tr>
</table></div>

<h2 id="hall">6 · Exam-hall survival guide</h2>
<h4>A · Read every task with this protocol (30 seconds)</h4>
<div class="flow"><span class="n">1 Underline the verb (calculate / derive / explain / sketch)</span><span class="ar">→</span><span class="n">2 Circle given values + units</span><span class="ar">→</span><span class="n">3 Name the situation (TE? TM? lossless? PEC? which medium first?)</span><span class="ar">→</span><span class="n">4 Pick the equation-sheet formula</span><span class="ar">→</span><span class="n">5 Estimate the result before computing</span></div>
<h4>B · Signal words</h4>
<div class="tw"><table class="t"><tr><th>Word</th><th>Meaning in a statement</th><th>Physics example</th></tr>
<tr><td>always / never / only</td><td>one counter-example makes it false</td><td>“a coil <i>always</i> gets a current in a magnetic field” — false: only a <i>changing</i> flux induces (Faraday)</td></tr>
<tr><td>must / may</td><td>necessary vs possible</td><td>“a symmetric slab <i>must</i> guide at least one mode” — true (6.26)</td></tr>
<tr><td>except / incorrect / not</td><td>you search the wrong one</td><td>read twice; mark the negation</td></tr>
<tr><td>static / time-varying</td><td>which terms of Maxwell survive</td><td>static: curl E = 0, no displacement current</td></tr>
<tr><td>lossless / lossy / good conductor / PEC</td><td>which Z and which α formula</td><td>check σ/(ωε) first</td></tr>
<tr><td>amplitude / power</td><td>20 log vs 10 log</td><td>|r| vs |r|²</td></tr>
<tr><td>normalized</td><td>divide by the maximum</td><td>F(θ) = E(θ)/E<sub>max</sub></td></tr>
<tr><td>fundamental mode</td><td>lowest cut-off</td><td>TE<sub>10</sub> (a &gt; b), TE<sub>1</sub> parallel plate, TM<sub>0</sub> = TEM if TM allowed</td></tr>
</table></div>
<h4>C · Calculation checklist (do it before you write the final number)</h4>
<ul><li>ω = 2πf, never f; c<sub>0</sub> = 3·10<sup>8</sup> m/s; λ in the medium = λ<sub>0</sub>/n.</li><li>Z = Z<sub>0</sub>√(μ<sub>r</sub>/ε<sub>r</sub>) — the root!</li><li>Calculator in DEG or RAD? kd cosθ is in radians.</li><li>dB: power 10 log, field 20 log; dBm + dB = dBm.</li><li>Sign of k: e<sup>−jkz</sup> = wave along +z (time factor e<sup>jωt</sup>).</li><li>Is the answer physical? |r| ≤ 1 for lossless media, f<sub>c</sub> grows with m, D ≥ 1.</li></ul>
<h4>D · When you are not sure</h4>
<ul><li>Write the general formula and the set-up — method points are given even if the number is wrong.</li><li>Use a limiting case: ε<sub>r</sub> = 1 must give r = 0; f → ∞ must give k<sub>z</sub> → k; θ = 90° gives the dipole maximum.</li><li>Recall by chain: forgot TE<sub>mn</sub> f<sub>c</sub>? → k<sub>x</sub> = mπ/a, k<sub>y</sub> = nπ/b → k<sub>z</sub> = 0 at cut-off → f<sub>c</sub>.</li><li>Two answers look identical? Compare their limiting cases or units.</li></ul>
<h4>E · Time</h4><p>Skim all tasks first (2 min). Do the familiar task types from section 3 first. Leave 10 % at the end for units, signs and “explain briefly”.</p>

<h2 id="road">7 · Study roadmap</h2>
<div class="tw"><table class="t"><tr><th>Phase</th><th>Chapters</th><th>Goal</th></tr>
<tr><td>Week 1</td><td>1, 2</td><td>Maxwell in components without notes; plane-wave parameters; instantaneous fields; polarization</td></tr>
<tr><td>Week 2</td><td>3, 4</td><td>all interface formulas from the equation sheet applied correctly; parallel-plate modes and cut-off</td></tr>
<tr><td>Week 3</td><td>5, 6</td><td>read any mode picture; losses; fibre NA / dispersion / bit rate</td></tr>
<tr><td>Week 4</td><td>7, 8, 9</td><td>antenna parameters, arrays, link budget, finite dipoles, apertures</td></tr>
<tr><td>Week 5</td><td>all</td><td>re-solve every sheet task under time; twists; weak topics (⚑) first</td></tr>
</table></div>
<p>Spaced repetition per chapter page: <b>Day 1</b> learn · <b>Day 2</b> first revision · <b>Day 4</b> · <b>Day 7</b> · <b>Day 14</b> · <b>Day 30</b> long-term test. Each chapter page has the tick boxes and saves them in your browser.</p>

<h2 id="how">8 · How to use the chapter pages</h2>
<ul><li>Every topic card follows <b>A–L</b>: in simple words → exam definition → main concept → key points → example → visual → memory hook → exam question (answer folded away) → common mistake → professor’s trick.</li>
<li>Cover the answer, say it aloud or write it, then open it. Mark the topic <b>✓ mastered</b> or <b>⚑ weak</b>; the page lists your weak topics at the top.</li>
<li>The <b>daily revision sheet</b> and <b>rapid fire</b> at the end of each page take 5–10 minutes.</li>
<li>For a real tutor session (questions, your answers checked strictly, mock exams), ask in the chat: “Train me on chapter 3” — and keep the page open next to it.</li>
<li>The PDF buttons download this page or the complete cheat sheet with all answers unfolded.</li></ul>
'''


PAGE = {
    'n': 0, 'file': 'cheatsheet_0_start.html', 'slug': 'cheat-sheet-start', 'pdf': 'FTO-cheat-sheet-0-start.pdf',
    'title': 'Start here — exam master plan', 'menu_title': 'Start here — exam patterns, syllabus map, exam-hall guide',
    'doc_title': 'FTO Cheat Sheet — Start here', 'lecture': None,
    'description': 'What your material contains, the professor’s task patterns counted over all sheet tasks, reused tasks, his wording decoded, priorities, exam-hall survival guide and the study roadmap.',
    'tags': ['Cheat sheet', 'Exam strategy', 'Roadmap'], 'body': body,
}
