// Slides 8.16–8.30: linear (phased) array of N elements along z, spacing d, progressive phase α.
// Normalized AF (slide 8.28): AF = (1/N) · sin((N/2)[kd cos θ + α]) / sin((1/2)[kd cos θ + α]);
// total field with ideal dipoles = element factor (sin θ) × AF (pattern multiplication, slide 8.10).
export const camera = { camera: [8, 4.5, 8], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, physGroup, BASIS_ANT, axes, PatternSurface, patternStats, fmt } = eng;
  const g = physGroup(BASIS_ANT);
  api.scene.add(g);
  axes(g, 4.2, ['x', 'y', 'z']);
  const surf = new PatternSurface(140, 100);
  g.add(surf.obj);
  const elMat = new THREE.MeshStandardMaterial({ color: 0xffa64d, metalness: 0.5, roughness: 0.3 });
  const elems = [];
  for (let i = 0; i < 32; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), elMat); g.add(s); elems.push(s); }
  const axisLine = eng.line([new THREE.Vector3(0, 0, -4.5), new THREE.Vector3(0, 0, 4.5)], 0xffa64d, { dashed: true, opacity: 0.5 });
  g.add(axisLine);

  const v = api.values;
  api.slider({ key: 'N', label: 'elements N', min: 2, max: 16, step: 1, value: 6 });
  const sd = api.slider({ key: 'd', label: 'spacing d', min: 0.1, max: 1.5, step: 0.01, value: 0.5, unit: 'λ' });
  const sa = api.slider({ key: 'a', label: 'phase step α', min: -360, max: 360, step: 1, value: 0, unit: '°' });
  api.choice({ key: 'el', label: 'elements', options: [['iso', 'isotropic'], ['dip', 'ideal dipoles (× sin θ)']], value: 'iso' });
  api.check({ key: 'db', label: 'dB scale (floor −30 dB) — shows the side lobes', value: true });
  api.buttons([
    ['broadside (α = 0)', () => sa.set(0)],
    ['end-fire (α = −kd)', () => sa.set(-360 * v.d)],
    ['steer to 60°', () => sa.set(-360 * v.d * Math.cos(Math.PI / 3))],
    ['d = λ (grating lobes)', () => sd.set(1)],
  ]);

  function recompute() {
    const N = Math.round(v.N), kd = 2 * Math.PI * v.d, al = (v.a * Math.PI) / 180;
    const AF = (th) => {
      const psi = kd * Math.cos(th) + al;
      const den = Math.sin(psi / 2);
      return Math.abs(den) < 1e-9 ? 1 : Math.abs(Math.sin((N / 2) * psi) / (N * den));
    };
    const F = v.el === 'dip' ? (th) => Math.sin(th) * AF(th) : AF;
    surf.update(F, 3.6, v.db ? -30 : null);
    elems.forEach((s, i) => { s.visible = i < N; s.position.set(0, 0, (i - (N - 1) / 2) * Math.min(0.5, 7 / N) ); });
    const st = patternStats(F);
    const c0 = -al / kd;
    const steer = Math.abs(c0) <= 1 ? `<b>${fmt((Math.acos(c0) * 180) / Math.PI)}°</b>` : '<span class="w">none (|α| > kd)</span>';
    // grating lobes: count separate maxima with AF ≈ 1 over 0..180°
    let g1 = 0, inLobe = false;
    for (let i = 0; i <= 3600; i++) { const th = (i / 3600) * Math.PI; const on = AF(th) > 0.97; if (on && !inLobe) g1++; inLobe = on; }
    api.out(`<span class="k">slide 8.28:</span> AF = (1/N)·sin((N/2)[kd cos θ + α]) / sin((1/2)[kd cos θ + α]) · N = <b>${N}</b>, kd = <b>${fmt((kd * 180) / Math.PI)}°</b>, α = <b>${fmt(v.a)}°</b><br>
      main lobe where kd cos θ + α = 0 ⇒ θ0 = cos⁻¹(−α/kd) = ${steer} <span class="k">(slide 8.28)</span> · ${g1 > 1 ? `<span class="w">${g1} full-size maxima — grating lobes (d too large)</span>` : 'one main lobe (no grating lobes)'}<br>
      from this pattern: HPBW = <b>${st.hpbw ? fmt(st.hpbw) + '°' : '—'}</b> · D0 = <b>${fmt(st.D0)}</b> (${fmt(10 * Math.log10(st.D0))} dBi) <span class="k">(computed numerically, slides 7.32, 7.35)</span><br>
      <span class="k">Elements (orange) lie on the z axis. ${v.el === 'dip' ? 'Total = element factor sin θ × AF (pattern multiplication, slide 8.10).' : 'Isotropic elements: the pattern is the array factor alone.'} Change α to steer the beam (phased array, slides 8.26–8.30).</span>`);
  }
  api.onChange(recompute);
}
