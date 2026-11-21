// Slides 8.26–8.36: rectangular aperture a × b in the x–y plane, radiating into z > 0. Pattern = |SFx · SFy|:
//  uniform (slide 8.29): SFx ∝ si(½ka sin θ cos φ), SFy ∝ si(½kb sin θ sin φ)
//  TE10 (slides 8.34, 8.35): SFx ∝ cos(π(a/λ) sin θ cos φ) / [(π/2)² − (π(a/λ) sin θ cos φ)²], SFy as uniform.
export const camera = { camera: [7, 5.5, 7], target: [0, 1, 0] };

export default function build(api, eng) {
  const { THREE, physGroup, BASIS_ANT, axes, PatternSurface, patternStats, fmt } = eng;
  const g = physGroup(BASIS_ANT);
  api.scene.add(g);
  axes(g, 4.2, ['x', 'y', 'z']);
  const surf = new PatternSurface(90, 160, Math.PI / 2);
  g.add(surf.obj);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x6f7a8c, metalness: 0.6, roughness: 0.4, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
  g.add(screen);
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  ap.position.z = 0.01;
  g.add(ap);

  const v = api.values;
  const sa = api.slider({ key: 'a', label: 'a (along x)', min: 0.5, max: 8, step: 0.05, value: 4, unit: 'λ' });
  const sb = api.slider({ key: 'b', label: 'b (along y)', min: 0.5, max: 8, step: 0.05, value: 4, unit: 'λ' });
  api.choice({ key: 'dist', label: 'aperture field', options: [['uni', 'uniform (8.29)'], ['te10', 'TE10 cosine in x (8.34)']], value: 'uni' });
  api.check({ key: 'db', label: 'dB scale (floor −40 dB) — shows the side lobes', value: true });
  api.buttons([['Exercise 15: 4λ × 4λ uniform', () => { sa.set(4); sb.set(4); }], ['wide in x (6λ × 1λ)', () => { sa.set(6); sb.set(1); }]]);

  function recompute() {
    const A = v.a, B = v.b, te = v.dist === 'te10';
    const si = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x);
    const sfx = te
      ? (th, ph) => { const X = Math.PI * A * Math.sin(th) * Math.cos(ph); const den = (Math.PI / 2) ** 2 - X * X; return Math.abs(den) < 1e-6 ? Math.PI / 4 : Math.cos(X) / den / (4 / (Math.PI * Math.PI)); } // limit at X = π/2: (1/π)/(4/π²) = π/4
      : (th, ph) => si(Math.PI * A * Math.sin(th) * Math.cos(ph));
    const sfy = (th, ph) => si(Math.PI * B * Math.sin(th) * Math.sin(ph));
    const F = (th, ph) => Math.abs(sfx(th, ph) * sfy(th, ph));
    surf.update(F, 3.6, v.db ? -40 : null);
    const sc = 0.35;
    ap.scale.set(Math.max(0.2, A * sc), Math.max(0.2, B * sc), 1);
    screen.scale.set(Math.max(3, A * sc + 2), Math.max(3, B * sc + 2), 1);
    const sx = patternStats(F, { thetaMax: Math.PI / 2, phiCut: 0, nT: 240, nP: 160 });
    const sy = patternStats(F, { thetaMax: Math.PI / 2, phiCut: Math.PI / 2, nT: 240, nP: 160 });
    const c = te ? 0.81 : 1;
    const D031 = Math.PI * (c * 2 * A) * (2 * B); // slide 8.31: D0 ≈ π Dx Dy, Dx = cx·2lx/λ (its example: 4λ × 4λ → π·8·8 = 201)
    api.out(`<span class="k">${te ? 'TE10 aperture (slides 8.34–8.35)' : 'uniform aperture (slide 8.29)'}:</span> pattern ∝ |SFx · SFy| · a = <b>${fmt(A)}λ</b>, b = <b>${fmt(B)}λ</b><br>
      HPBW: xz-plane (φ = 0) ≈ <b>${sx.hpbw ? fmt(sx.hpbw) + '°' : '—'}</b> · yz-plane (φ = 90°) ≈ <b>${sy.hpbw ? fmt(sy.hpbw) + '°' : '—'}</b> <span class="k">(numerical)</span><br>
      D0 ≈ π Dx Dy with Dx = cx·2lx/λ, Dy = 2ly/λ (lx = a, ly = b, cx = ${c}) = <b>${fmt(D031)}</b> (${fmt(10 * Math.log10(D031))} dBi) <span class="k">(slide 8.31)</span> · check D0 ≈ 38571/(HPBWx·HPBWy) = <b>${sx.hpbw && sy.hpbw ? fmt(38571 / (sx.hpbw * sy.hpbw)) : '—'}</b><br>
      <span class="k">Larger aperture ⇒ narrower beam. The TE10 cosine taper (x) widens the beam in the xz-plane but lowers the side lobes there. Yellow: the aperture; grey: the conducting screen.</span>`);
  }
  api.onChange(recompute);
}
