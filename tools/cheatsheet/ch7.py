# ---- Antenna-type diagrams (inline SVG) and the difference charts, used in PAGE below
import math as _m

_INK, _BLUE, _GRN, _CU, _SUB, _RED = '#1d2433', '#2f5597', '#0f7b6c', '#c9822b', '#e9e4d6', '#a2401a'


def _svg(inner, w=170, h=104):
    return (f'<svg class="adia" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" '
            f'style="max-width:100%;height:auto;background:#fff;border:1px solid #d9dde6;border-radius:8px">{inner}</svg>')


def _t(x, y, s, size=9, color=_INK, anchor='middle'):
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-family="Inter,Segoe UI,sans-serif">{s}</text>'


def _spiral_arm(phase, turns=2.2, a=0.17, r0=3.0, cx=85, cy=50):
    pts = []
    for i in range(0, 161):
        phi = i / 160 * turns * 2 * _m.pi
        r = r0 * _m.exp(a * phi)
        pts.append(f'{cx + r * _m.cos(phi + phase):.1f},{cy + r * _m.sin(phi + phase):.1f}')
    return 'M' + ' L'.join(pts)


D = {}
# 1 wire: dipole, loop, helix
_helix = 'M140 88 ' + ' '.join(f'Q{134 if k % 2 == 0 else 146} {84 - 6 * k - 3} 140 {84 - 6 * (k + 1)}' for k in range(10))
D['wire'] = _svg(
    f'<line x1="28" y1="12" x2="28" y2="45" stroke="{_BLUE}" stroke-width="3"/><line x1="28" y1="55" x2="28" y2="88" stroke="{_BLUE}" stroke-width="3"/>'
    f'<circle cx="28" cy="50" r="2.5" fill="{_RED}"/>{_t(28, 100, "dipole")}'
    f'<path d="M80 72 A22 22 0 1 1 90 72" fill="none" stroke="{_BLUE}" stroke-width="3"/><circle cx="85" cy="73" r="2.5" fill="{_RED}"/>{_t(85, 100, "loop")}'
    f'<line x1="122" y1="90" x2="158" y2="90" stroke="{_INK}" stroke-width="2"/><path d="{_helix}" fill="none" stroke="{_BLUE}" stroke-width="2"/>{_t(140, 100, "helix")}')
# 2 aperture: pyramidal horn on a waveguide
D['aperture'] = _svg(
    f'<rect x="8" y="40" width="42" height="20" fill="{_SUB}" stroke="{_INK}" stroke-width="1.5"/>'
    f'<path d="M50 40 L128 10 L128 90 L50 60 Z" fill="#eef1f7" stroke="{_INK}" stroke-width="1.8"/>'
    f'<line x1="128" y1="10" x2="128" y2="90" stroke="{_GRN}" stroke-width="3" stroke-dasharray="4 3"/>'
    f'<path d="M136 50 L160 50 M152 44 L160 50 L152 56" fill="none" stroke="{_RED}" stroke-width="2"/>'
    f'{_t(29, 33, "waveguide", 8)}{_t(100, 98, "aperture (opening)", 8, _GRN)}')
# 3 reflector: parabolic dish, feed at the focus, parallel rays
_rays = ''.join(f'<path d="M56 50 L{x} {y} L166 {y}" fill="none" stroke="{_RED}" stroke-width="1" stroke-dasharray="3 2"/>'
                for x, y in ((40, 26), (34, 42), (34, 58), (40, 74)))
D['reflector'] = _svg(
    f'<path d="M66 6 Q 6 50 66 94" fill="none" stroke="{_INK}" stroke-width="4"/>{_rays}'
    f'<path d="M50 50 L62 44 L62 56 Z" fill="{_BLUE}"/><line x1="62" y1="50" x2="78" y2="62" stroke="{_INK}" stroke-width="1.2"/>'
    f'{_t(84, 72, "feed at focus", 8, _BLUE, "start")}{_t(30, 100, "dish", 8)}{_t(140, 100, "plane wave", 8, _RED)}')
# 4 patch: top view, substrate, copper patch, microstrip feed
D['patch'] = _svg(
    f'<rect x="22" y="8" width="126" height="84" fill="{_SUB}" stroke="{_INK}" stroke-width="1.2"/>'
    f'<rect x="58" y="22" width="54" height="40" fill="{_CU}" stroke="#8a5a1c"/><rect x="82" y="62" width="6" height="30" fill="{_CU}" stroke="#8a5a1c"/>'
    f'{_t(85, 46, "patch", 9, "#fff")}{_t(110, 84, "feed line", 8, "#8a5a1c", "start")}{_t(85, 102, "substrate on ground plane", 8)}', h=106)
# 5 lens: horn + dielectric lens, rays become parallel
D['lens'] = _svg(
    f'<path d="M8 44 L28 44 L48 30 L48 70 L28 56 L8 56 Z" fill="#eef1f7" stroke="{_INK}" stroke-width="1.5"/>'
    f'<ellipse cx="98" cy="50" rx="11" ry="40" fill="#dbe9f7" stroke="{_BLUE}" stroke-width="2"/>'
    + ''.join(f'<path d="M48 50 L98 {y} L166 {y}" fill="none" stroke="{_RED}" stroke-width="1" stroke-dasharray="3 2"/>' for y in (22, 38, 62, 78))
    + f'{_t(28, 92, "horn feed", 8)}{_t(98, 100, "lens (n &gt; 1)", 8, _BLUE)}')
# 6 log-periodic: two-arm logarithmic spiral (log-spiral of slide 7.11)
D['logp'] = _svg(
    f'<path d="{_spiral_arm(0)}" fill="none" stroke="{_BLUE}" stroke-width="2.2"/><path d="{_spiral_arm(_m.pi)}" fill="none" stroke="{_GRN}" stroke-width="2.2"/>'
    f'<circle cx="85" cy="50" r="2.5" fill="{_RED}"/>{_t(85, 101, "log-spiral: same shape at every scale", 8)}')
# 7 array: elements, phase shifters, steered beam
_els = ''.join(f'<rect x="{x}" y="40" width="14" height="10" fill="{_CU}" stroke="#8a5a1c"/>'
               f'<line x1="{x + 7}" y1="50" x2="{x + 7}" y2="62" stroke="{_INK}"/><rect x="{x}" y="62" width="14" height="11" fill="#fff" stroke="{_INK}"/>'
               f'{_t(x + 7, 70.5, "φ", 8)}<line x1="{x + 7}" y1="73" x2="{x + 7}" y2="84" stroke="{_INK}"/>' for x in range(14, 154, 24))
D['array'] = _svg(
    f'<ellipse cx="0" cy="0" rx="34" ry="9" transform="translate(112 18) rotate(-35)" fill="#fde4d8" stroke="{_RED}" stroke-width="1.5"/>'
    f'{_els}<line x1="21" y1="84" x2="141" y2="84" stroke="{_INK}" stroke-width="1.5"/>{_t(81, 98, "feed + phase shifters → steered beam", 8)}', h=104)
# size classes
D['short'] = _svg(
    f'<line x1="10" y1="72" x2="160" y2="72" stroke="{_INK}" stroke-width="1"/><line x1="10" y1="66" x2="10" y2="78" stroke="{_INK}"/><line x1="160" y1="66" x2="160" y2="78" stroke="{_INK}"/>'
    f'{_t(85, 88, "λ", 10)}<line x1="85" y1="30" x2="85" y2="38" stroke="{_BLUE}" stroke-width="3"/><line x1="85" y1="42" x2="85" y2="50" stroke="{_BLUE}" stroke-width="3"/>'
    f'{_t(100, 44, "l ≪ λ", 9, _BLUE, "start")}{_t(85, 100, "tiny next to the wavelength", 8)}')
D['resonant'] = _svg(
    f'<line x1="30" y1="12" x2="30" y2="45" stroke="{_BLUE}" stroke-width="3"/><line x1="30" y1="55" x2="30" y2="88" stroke="{_BLUE}" stroke-width="3"/>'
    f'<path d="M30 12 Q 52 50 30 88" fill="none" stroke="{_RED}" stroke-width="1.5" stroke-dasharray="3 2"/>{_t(48, 22, "I(z)", 8, _RED, "start")}{_t(30, 100, "λ/2", 9)}'
    f'<line x1="80" y1="84" x2="162" y2="84" stroke="{_INK}"/><line x1="80" y1="84" x2="80" y2="20" stroke="{_INK}"/>'
    f'<path d="M82 80 L112 78 Q 121 22 130 78 L160 80" fill="none" stroke="{_GRN}" stroke-width="2"/>{_t(121, 96, "f₀  (narrow band)", 8, _GRN)}')
D['broadband'] = _svg(
    f'<g transform="translate(-50 0) scale(0.72) translate(20 20)"><path d="{_spiral_arm(0, turns=1.8)}" fill="none" stroke="{_BLUE}" stroke-width="2.5"/><path d="{_spiral_arm(_m.pi, turns=1.8)}" fill="none" stroke="{_GRN}" stroke-width="2.5"/></g>'
    f'<line x1="82" y1="84" x2="164" y2="84" stroke="{_INK}"/><line x1="82" y1="84" x2="82" y2="20" stroke="{_INK}"/>'
    f'<path d="M84 80 Q 92 32 102 32 L150 32 Q 158 32 162 80" fill="none" stroke="{_GRN}" stroke-width="2"/>{_t(122, 96, "wide, flat band", 8, _GRN)}')

_BG = '<span class="src bg">background</span>'
_OF = '<span class="src official">slide</span>'
TYPES_CHART = f'''<h3 style="margin:8px 0 6px">Antenna types by construction — difference chart (slides 7.6–7.12)</h3>
<div class="tw"><table class="t antchart">
<tr><th style="width:178px">Diagram</th><th>Type &amp; examples (slide)</th><th>How it radiates</th><th>Typical gain</th><th>Bandwidth</th><th>Typical use</th></tr>
<tr><td>{D['wire']}</td><td><b>1 · Wire</b><br>dipole, loop, helix (7.6)</td><td>current on a wire; pattern from the current distribution (Ch. 7–9)</td><td>ideal dipole 1.76 dBi, λ/2 dipole 2.15 dBi {_OF}</td><td>narrow–moderate (helix: wide)</td><td>FM/TV, phones, RFID, car antennas</td></tr>
<tr><td>{D['aperture']}</td><td><b>2 · Aperture</b><br>pyramidal / circular horn, open waveguide (7.7)</td><td>field across an opening radiates (D₀ ≈ πD_x·D_y, 9.31)</td><td>horns 15–25 dB (9.39) {_OF}</td><td>wide (whole waveguide band)</td><td>reflector feeds, measurements, radar</td></tr>
<tr><td>{D['reflector']}</td><td><b>3 · Reflector</b><br>parabolic dish, offset, Cassegrain, Gregorian (7.8)</td><td>a feed at the focus illuminates a dish that turns the spherical wave into a plane wave</td><td>very high, ≈ 30–60 dBi {_BG}</td><td>set by the feed (wide)</td><td>satellite TV, links, radio astronomy (old Ex. 8)</td></tr>
<tr><td>{D['patch']}</td><td><b>4 · Patch (microstrip)</b><br>rectangle, circle, ring … (7.9)</td><td>resonant metal patch over a ground plane radiates from its edges</td><td>≈ 5–8 dBi {_BG}</td><td>narrow (resonant)</td><td>GPS, phones, Wi-Fi, array elements</td></tr>
<tr><td>{D['lens']}</td><td><b>5 · Lens</b><br>lens horns, n &gt; 1 and n &lt; 1 (7.10)</td><td>a dielectric lens equalises path lengths — like an optical lens</td><td>high, ≈ 15–35 dBi {_BG}</td><td>wide</td><td>mm-wave radar (77 GHz car radar), 5G mm-wave</td></tr>
<tr><td>{D['logp']}</td><td><b>6 · Log-periodic</b><br>log-spiral, log-tooth, bow-tie (7.11)</td><td>shape repeats at every scale ⇒ different parts radiate at different frequencies</td><td>low–moderate, but constant (7.15) {_OF}</td><td>very wide (broadband)</td><td>EMC measurement, wideband reception</td></tr>
<tr><td>{D['array']}</td><td><b>7 · Array</b><br>phased array, patch array, slot array (7.12)</td><td>many elements; pattern = element factor × array factor; phase steers the beam (8.10, 8.28)</td><td>grows with N: D₀ ≈ 2Nd/λ (8.24) {_OF}</td><td>that of the element</td><td>5G massive MIMO, radar, satellites</td></tr>
</table></div>
<h3 style="margin:16px 0 6px">Antenna types by electrical size — difference chart (slides 7.13–7.15)</h3>
<div class="tw"><table class="t antchart">
<tr><th style="width:178px">Diagram</th><th>Class</th><th>Size vs λ</th><th>Directivity</th><th>Input impedance</th><th>Efficiency / bandwidth</th><th>Examples</th></tr>
<tr><td>{D['short']}</td><td><b>Short</b> (7.13)</td><td>l ≪ λ</td><td>very low (≈ 1.5)</td><td>very low resistance R_rad ∝ (l/λ)²</td><td>low radiation efficiency</td><td>short dipole, short loop, car antenna at 1 MHz (old Ex. 9)</td></tr>
<tr><td>{D['resonant']}</td><td><b>Resonant</b> (7.14)</td><td>≈ λ/2 (dipole), ≈ λ/2 patch</td><td>low–moderate</td><td>real (reactance zero at resonance, ≈ 73 Ω for λ/2)</td><td>one frequency or a narrow band</td><td>λ/2 dipole, microstrip patch</td></tr>
<tr><td>{D['broadband']}</td><td><b>Broadband</b> (7.15)</td><td>several λ at the low end, self-scaling</td><td>low–moderate, nearly constant</td><td>nearly constant over the band</td><td>very wide band</td><td>log-spiral, log-tooth, Vivaldi</td></tr>
</table></div>
<div class="note"><b>How to tell them apart in 5 seconds:</b> a <b>rod or loop</b> → wire · an <b>opening</b> → aperture · a <b>curved mirror with a feed</b> → reflector · a <b>flat copper square on a board</b> → patch · a <b>dielectric “glass” in front</b> → lens · a <b>spiral or toothed shape</b> → log-periodic · <b>many identical elements in a row/grid</b> → array. Size class answers a different question: small vs λ (short), tuned to λ (resonant), or self-scaling (broadband). {_BG} = typical values from general antenna practice, not on the slides.</div>'''

TYPES_TOPIC = {'short': 'Antenna types', 'name': 'Antenna types: 7 by construction, 3 by electrical size', 'slides': 'slides 7.3, 7.6–7.15',
   'simple': 'Antennas can be sorted by what they look like (wire, opening, dish, patch, lens, spiral, array) and by how big they are compared with the wavelength (short, resonant, broadband).',
   'definition': 'Antenna: a (usually metallic) device for radiating or receiving radio waves (slide 7.3). By construction: wire, aperture, reflector, patch, lens, log-periodic, array (7.6–7.12). By electrical size: short (l ≪ λ), resonant (narrow band, e.g. λ/2), broadband (nearly constant over a wide band) (7.13–7.15).',
   'concept': 'The two classifications answer different questions: construction says HOW it radiates, size class says how its directivity, impedance, efficiency and bandwidth behave.',
   'keys': ['horn = aperture antenna (not a reflector, it may FEED one)', 'short antennas: low R_rad, low efficiency', 'resonant: real input impedance at one frequency', 'broadband: constant directivity over a wide band'],
   'example': 'A satellite-TV dish is a reflector antenna fed by a small horn (aperture antenna); a 5G base station uses a phased array of patch antennas.',
   'visual': '<div class="flow"><span class="n">antenna</span><span class="ar">→ construction:</span><span class="n a">wire · aperture · reflector · patch · lens · log-periodic · array</span></div><div class="flow"><span class="n">antenna</span><span class="ar">→ size vs λ:</span><span class="n g">short · resonant · broadband</span></div><p>Full difference chart with diagrams: section “Side by side” below.</p>',
   'memory': '“<b>W</b>ise <b>A</b>nts <b>R</b>ide <b>P</b>urple <b>L</b>ions, <b>L</b>aughing <b>A</b>loud” = Wire, Aperture, Reflector, Patch, Lens, Log-periodic, Array.',
   'q': 'Classify: (a) pyramidal horn, (b) satellite dish, (c) λ/2 dipole, (d) 1.575 m car antenna at 1 MHz, (e) 5G base-station panel. Give the construction type and, where it fits, the size class.',
   'a': '<p>(a) aperture · (b) reflector · (c) wire, resonant · (d) wire, short (l/λ = 0.005 ⇒ efficiency only 3.6 %, old Ex. 9) · (e) array (of patches), phased.</p>',
   'mistake': 'Calling a horn a reflector antenna, or calling every dipole “short”.',
   'trick': '“A broadband antenna has a high directivity” — false: slide 7.15 says low to moderate but nearly constant directivity.'}


PAGE = {
 'n': 7, 'file': 'cheatsheet_7_antenna_basics.html', 'lecture': 'lecture-7', 'lecture_label': 'Lecture 7 · slides 7.1–7.48',
 'title': 'Antenna parameters and the ideal dipole',
 'lede': 'How an antenna is described: field regions and the far-field distance, radiated power density, the radiation pattern with HPBW, FNBW and side lobes, directivity (and how to integrate it), efficiency and gain, and the ideal (Hertzian) and short dipole.',
 'description': 'Field regions and 2D²/λ, Poynting vector and radiated power, pattern, HPBW/FNBW/SLL, directivity D₀ = 4π/∫∫|F|²sinθ, beam solid angle (cone exercise), efficiency and gain in dB, Hertzian and short dipole (D₀ = 1.5).',
 'tags': ['Cheat sheet', 'Antennas', 'Chapter 7'],
 'sources': 'Lecture 7 (slides 7.1–7.48), old sheets 8, 10, 12a and 14a (WS 2025/26 numbering).',
 'mindmap': '''<div class="mind"><div class="hub">Antenna = converts guided power into radiated power</div>
<div class="br"><b>Where am I?</b>reactive near field · Fresnel · far field r &gt; 2D²/λ (7.22–7.24)</div>
<div class="br"><b>Power</b>S_av = |E_θ|²/(2Z₀) · P_rad = ∯S_av dA (7.19, 7.20)</div>
<div class="br"><b>Shape</b>F(θ,φ) normalized, P = |F|², HPBW, FNBW, SLL (7.31, 7.32)</div>
<div class="br"><b>Focus</b>D = 4πr²S/P_rad, D₀ = 4π/∫∫|F|²sinθ dθdφ (7.34, 7.36)</div>
<div class="br"><b>Losses</b>G = ε_rad·D, dB = 10 log (7.37, 7.38)</div>
<div class="br"><b>Ideal dipole</b>F = sinθ, D₀ = 1.5 = 1.76 dBi (7.45, 7.46)</div></div>''',
 'topics': [
  TYPES_TOPIC,
  {'short': 'Field regions', 'name': 'Field regions and the far-field distance', 'slides': 'slides 7.21–7.24',
   'simple': 'Close to an antenna the field is complicated and stores energy. Far away it becomes a simple outgoing spherical wave — that is where the pattern and gain are defined.',
   'definition': 'Reactive near field r &lt; 0.62√(D³/λ); radiating near field (Fresnel) 0.62√(D³/λ) &lt; r &lt; 2D²/λ; far field r &gt; 2D²/λ (D = largest antenna dimension) (7.22–7.24).',
   'concept': 'Patterns, directivity and Friis are far-field quantities; a measurement must be done beyond 2D²/λ (old sheet 14a).',
   'keys': ['D = largest dimension (for an array: total length)', 'far field: E ⊥ H ⊥ r, E/H = Z₀, ∝ 1/r', 'all three regions depend on λ'],
   'example': 'Old sheet 8d (official): reflector D = 0.25 m at 10 GHz (λ = 3 cm): r_ff = 2·0.25²/0.03 = 4.17 m.',
   'visual': '<div class="flow"><span class="n r">reactive</span><span class="ar">0.62√(D³/λ)</span><span class="n a">Fresnel</span><span class="ar">2D²/λ</span><span class="n g">far field</span></div>',
   'memory': '“<b>Two D squared over lambda</b> — then you are far.”',
   'q': 'Old sheet 14a (official): receiver diameter 250 mm, 10 GHz, distance 5 m. Is the measurement in the far field?',
   'a': '<p>2D²/λ = 2·0.25²/0.03 = 4.17 m &lt; 5 m ⇒ yes, far-field condition fulfilled.</p>',
   'mistake': 'Using the radius instead of the largest dimension.',
   'trick': 'For an array he asks the far field of the whole array: D = (N − 1)d, not d.'},
  {'short': 'Pattern, HPBW, SLL', 'name': 'Radiation pattern, HPBW, FNBW, side-lobe level', 'slides': 'slides 7.26–7.33',
   'simple': 'The pattern is a map of where the antenna sends its power. The beamwidth between the two half-power points (−3 dB) is the HPBW; the side lobes are unwanted smaller beams.',
   'definition': 'Normalized field pattern F(θ,φ) = E(θ,φ)/E₀, power pattern P = |F|² (7.31). HPBW = full angle between the −3 dB points; FNBW = full angle between the first nulls; θ_HPBW ≈ θ_FNBW/2 (7.32). SLL = level of the largest side lobe relative to the main lobe (dB).',
   'concept': 'From a measured dB plot (old sheet 8a): find the peak, go down 3 dB for HPBW, read the highest side lobe for SLL.',
   'keys': ['−3 dB = half power = field × 0.707', 'HPBW is a FULL angle (both sides)', 'resolution ≈ FNBW/2 (7.33)'],
   'example': 'A torch beam: the bright core is the main lobe, the faint rings around it are side lobes.',
   'visual': '<div class="flow"><span class="n g">main lobe (0 dB)</span><span class="ar">−3 dB edges → HPBW</span><span class="n">first nulls → FNBW</span><span class="ar">|</span><span class="n r">side lobes → SLL</span></div>',
   'memory': '“<b>Half power, full angle.</b>”',
   'q': 'Practice numbers in the style of old sheet 8a: a measured pattern peaks at −14 dBm; the −3 dB points are at ±7.5°, the highest side lobe is −28 dBm. HPBW and SLL?',
   'a': '<p>HPBW = 15°; SLL = −28 − (−14) = −14 dB.</p>',
   'mistake': 'Giving the half angle (7.5°) as HPBW, or SLL as an absolute power.',
   'trick': 'Old sheet 8 plots P_rad in dBm — SLL is the difference to the peak, not the dBm value.'},
  {'short': 'Directivity', 'name': 'Directivity, maximum directivity and beam solid angle', 'slides': 'slides 7.34–7.37',
   'simple': 'Directivity says how much stronger the antenna radiates in its best direction than an isotropic antenna with the same total power.',
   'definition': 'D(θ,φ) = S_av(θ,φ)/S_i = 4πr²S_av/P_rad (7.34); D₀ = 4π/∫₀^{2π}∫₀^{π}|F(θ,φ)|² sinθ dθ dφ (7.36) = 4π/Ω_A; D(dB) = 10 log D (7.37).',
   'concept': 'The integral in the denominator is the beam solid angle Ω_A: the narrower the beam, the larger D₀.',
   'keys': ['isotropic: D = 1 = 0 dBi', 'dA = r² sinθ dθ dφ (7.16), sphere 4πr² (7.17)', 'cone 0 … θ₀ with F = 1: Ω = 2π(1 − cosθ₀)'],
   'example': 'Old sheet 10 (official): F = 1 for θ ≤ 45°, else 0: Ω = 2π(1 − cos45°) = 1.840 sr ⇒ D₀ = 4π/1.840 = 6.83 = 8.34 dBi.',
   'visual': '<div class="flow"><span class="n">|F|² over the sphere</span><span class="ar">∫∫ sinθ →</span><span class="n a">Ω_A</span><span class="ar">4π/Ω_A →</span><span class="n g">D₀</span></div>',
   'memory': '“<b>4π over the beam’s solid angle</b>.”',
   'q': 'Method of old sheet 8b, practice numbers: approximate F = 1 for θ ≤ θ_3dB, 0 else, with HPBW = 15° (θ_3dB = 7.5°). Directivity in dB?',
   'a': '<p>Ω = 2π(1 − cos7.5°) = 2π·0.00856 = 0.0538 sr ⇒ D₀ = 4π/0.0538 = 234 ⇒ 23.7 dBi. (With the sheet’s own plot, read as HPBW = 10° in the hub’s worked solution: Ω = 2π(1 − cos5°) = 0.0239 sr ⇒ D₀ ≈ 525 = 27.2 dBi.)</p>',
   'mistake': 'Forgetting sinθ in the integral, or integrating θ to HPBW instead of HPBW/2.',
   'trick': 'He defines the cone by HPBW — the integration limit is θ_3dB = HPBW/2 (measured from the axis).'},
  {'short': 'Efficiency &amp; gain', 'name': 'Radiation efficiency and gain', 'slides': 'slide 7.38',
   'simple': 'Gain is directivity minus the losses inside the antenna. A lossless antenna has gain = directivity.',
   'definition': 'G = ε_rad·D (7.38); in dB: G(dBi) = D(dBi) + 10 log ε_rad. Total efficiency = product of mismatch and radiation efficiency (slide 7.38 prints a “+” — it is a product).',
   'concept': 'Directivity is about shape only; gain also counts losses — Friis and link budgets use gain.',
   'keys': ['ε_rad ≤ 1 ⇒ G ≤ D', 'ε = 62 % ⇒ −2.08 dB', 'lossless short dipole: G = D = 1.5 = 1.76 dBi (old sheet 12a)'],
   'example': 'Old sheet 8c asks the gain for ε_rad = 62 %: 10 log 0.62 = −2.08 dB ⇒ G = D₀(dBi) − 2.08 dB (e.g. 27.2 − 2.08 = 25.1 dBi with the sheet’s D₀).',
   'visual': '<div class="flow"><span class="n">D (shape)</span><span class="ar">× ε_rad (losses) →</span><span class="n g">G</span></div>',
   'memory': '“<b>Gain = Directivity that paid its losses.</b>”',
   'q': 'D₀ = 6.83, ε_rad = 0.8. Gain linear and in dBi?',
   'a': '<p>G = 0.8·6.83 = 5.46 ⇒ 10 log 5.46 = 7.37 dBi (= 8.34 − 0.97).</p>',
   'mistake': 'Adding efficiency in % to dB.',
   'trick': 'He gives efficiency in percent and D in dB — convert one of them first.'},
  {'short': 'Ideal &amp; short dipole', 'name': 'Ideal (Hertzian) dipole and short dipole', 'slides': 'slides 7.41–7.48',
   'simple': 'A tiny current element radiates most to the side and nothing along its own axis — a doughnut-shaped pattern.',
   'definition': 'Ideal dipole far field: E_θ = (j/2)I₀(Δl/λ)Z (e^{−jkr}/r) sinθ, H_φ = E_θ/Z (7.44); F = sinθ, P = sin²θ (7.45); D₀ = 3/2 = 1.76 dBi, P_rad = (π/3)Z₀I₀²(Δl/λ)² (7.46). Short dipole (triangular current): same pattern, half the field (7.47).',
   'concept': 'Every wire antenna is built from such elements (Ch. 9); every array multiplies its pattern (Ch. 8).',
   'keys': ['nulls along the axis (θ = 0°, 180°)', 'HPBW = 90° (sin²θ = ½ at 45°, 135°)', 'ideal dipole: uniform current; short: triangular (l &lt; λ/10 … λ/50)'],
   'example': 'A car antenna at AM frequencies is electrically short — a short-dipole model (old sheet 9).',
   'visual': '<div class="flow"><span class="n">θ = 0°: 0</span><span class="ar">→</span><span class="n g">θ = 90°: max</span><span class="ar">→</span><span class="n">θ = 180°: 0</span></div><p>3-D: doughnut around the wire.</p>',
   'memory': '“<b>Sine θ, one and a half</b>” — F = sinθ, D₀ = 1.5.”',
   'q': 'Show HPBW = 90° for the ideal dipole.',
   'a': '<p>Power pattern sin²θ = ½ ⇒ sinθ = 0.707 ⇒ θ = 45° and 135° ⇒ HPBW = 135° − 45° = 90°.</p>',
   'mistake': 'Putting the maximum along the wire.',
   'trick': 'An x-oriented dipole (old sheet 11b) has its nulls along x — the angle to the wire is not θ any more.'},
 ],
 'compare': TYPES_CHART + '''<h3 style="margin:16px 0 6px">Directivity vs gain, HPBW vs FNBW</h3><div class="tw"><table class="t"><tr><th></th><th>directivity D</th><th>gain G</th></tr><tr><td>depends on</td><td>shape of the pattern</td><td>shape and losses</td></tr><tr><td>formula</td><td>4πr²S/P_rad</td><td>ε_rad·D</td></tr><tr><td>reference</td><td>radiated power</td><td>input power</td></tr></table></div>
<div class="tw"><table class="t"><tr><th>HPBW</th><th>FNBW</th></tr><tr><td>between −3 dB points</td><td>between first nulls</td></tr><tr><td>≈ FNBW/2 (7.32)</td><td>defines resolution FNBW/2 (7.33)</td></tr></table></div>''',
 'sheets': '''<div class="tw"><table class="t"><tr><th>Sheet task (old WS 2025/26)</th><th>Pattern</th></tr>
<tr><td>8 (official)</td><td>read HPBW and SLL from a measured dB plot; D with a cone approximation; G with ε = 62 %; far field of a 0.25 m reflector</td></tr>
<tr><td>10 (official)</td><td>directivity of a conical pattern (45°)</td></tr>
<tr><td>12a (official)</td><td>gain of a lossless short/ideal dipole</td></tr>
<tr><td>14a (official)</td><td>prove the far-field condition of a measurement set-up</td></tr></table></div>''',
 'daily': {
  'defs': ['far field: beyond 2D²/λ', 'HPBW: full angle between −3 dB points', 'directivity: radiation intensity vs isotropic', 'gain = efficiency × directivity'],
  'formulas': ['r_ff = 2D²/λ (7.24)', 'S_av = |E_θ|²/(2Z₀) (7.19)', 'D₀ = 4π/∫∫|F|² sinθ dθdφ (7.36)', 'G = ε_rad D (7.38)', 'ideal dipole: F = sinθ, D₀ = 1.5 (7.45, 7.46)'],
  'facts': ['isotropic = 0 dBi', 'ideal dipole 1.76 dBi, HPBW 90°', 'cone 45°: D₀ = 6.83', 'dB = 10 log for D and G'],
  'traps': ['HPBW full vs half angle', 'SLL relative to the peak', 'sinθ in the solid-angle integral', 'D = largest dimension'],
 },
 'rapid': [
  ('Far-field distance of a 1 m dish at 3 GHz?', 'λ = 0.1 m ⇒ 2·1/0.1 = 20 m.'),
  ('D₀ of the ideal dipole in dBi?', '1.76 dBi (D₀ = 1.5).'),
  ('HPBW of the ideal dipole?', '90°.'),
  ('G for D = 10 dBi and ε_rad = 50 %?', '7 dBi.'),
  ('Solid angle of a cone with half-angle 60°?', '2π(1 − 0.5) = π sr ⇒ D₀ = 4.'),
  ('Power pattern from field pattern?', 'P = |F|².'),
  ('Where does the ideal dipole not radiate?', 'Along its axis (θ = 0°, 180°).'),
  ('Isotropic power density at r?', 'S_i = P_rad/(4πr²).'),
 ],
}
