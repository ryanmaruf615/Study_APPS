// Slides 8.6–8.13: finite-length dipole (length l) with sinusoidal current I(z) = I0 sin(k(l/2 − |z|)) (slide 8.7).
// Far field (slide 8.7): Eθ = jZ0 (I0 e^−jkr/(2πr)) · [cos(k(l/2) cos θ) − cos(kl/2)] / sin θ.
export const camera = { camera: [7.5, 4.5, 8], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, C, physGroup, BASIS_ANT, axes, PatternSurface, patternStats, fmt } = eng;
  const g = physGroup(BASIS_ANT);
  api.scene.add(g);
  axes(g, 4.2, ['x', 'y', 'z']);
  const surf = new PatternSurface(140, 100);
  g.add(surf.obj);
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 12), new THREE.MeshStandardMaterial({ color: 0xd0d6e0, metalness: 0.7, roughness: 0.3 }));
  wire.rotation.x = Math.PI / 2;
  g.add(wire);
  const NI = 25, cur = [];
  for (let i = 0; i < NI; i++) { const a = new Arrow(C.I, 0.3, 0.025); g.add(a.obj); cur.push(a); }

  const v = api.values;
  const sl = api.slider({ key: 'l', label: 'length l', min: 0.05, max: 2, step: 0.01, value: 0.5, unit: 'λ' });
  api.check({ key: 'db', label: 'dB scale (floor −30 dB)', value: false });
  api.check({ key: 'showI', label: 'show the current I(z) on the wire (slide 8.6)', value: true });
  api.buttons([['l = λ/2', () => sl.set(0.5)], ['l = λ', () => sl.set(1)], ['l = 1.25λ', () => sl.set(1.25)], ['l = 1.5λ', () => sl.set(1.5)], ['short (λ/20)', () => sl.set(0.05)]]);

  let LU = 2, kl2 = Math.PI / 2;
  function recompute() {
    kl2 = Math.PI * v.l; // k l / 2
    const F0 = (th) => { const s = Math.sin(th); return Math.abs(s) < 1e-6 ? 0 : (Math.cos(kl2 * Math.cos(th)) - Math.cos(kl2)) / s; };
    // normalise to the maximum
    let mx = 0;
    for (let i = 1; i < 720; i++) mx = Math.max(mx, Math.abs(F0((i / 720) * Math.PI)));
    const F = (th) => Math.abs(F0(th)) / (mx || 1);
    surf.update(F, 3.6, v.db ? -30 : null);
    LU = Math.min(4.2, 0.4 + 2.4 * v.l);
    wire.scale.set(1, LU, 1);
    const st = patternStats(F);
    api.out(`<span class="k">slide 8.7:</span> Eθ = jZ0 (I0 e^−jkr/(2πr)) · [cos(k(l/2) cos θ) − cos(kl/2)] / sin θ · l = <b>${fmt(v.l)} λ</b>, kl/2 = <b>${fmt((kl2 * 180) / Math.PI)}°</b><br>
      from this pattern: HPBW = <b>${st.hpbw ? fmt(st.hpbw) + '°' : '—'}</b> · D0 = <b>${fmt(st.D0)}</b> (${fmt(10 * Math.log10(st.D0))} dBi) <span class="k">(computed numerically — compare slide 8.10: λ/2 ≈ 78°, D0 ≈ 1.64)</span><br>
      <span class="k">Short dipole → sin θ like the Hertzian dipole; l = λ/2 → slightly narrower; l = λ → narrower still; l &gt; λ → the current reverses on parts of the wire and side lobes appear (l = 1.5λ: main lobes tilt, slides 8.8–8.9). Orange arrows: I(z) = I0 sin(k(l/2 − |z|)).</span>`);
  }
  api.onChange(recompute);

  const o = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1), dn = new THREE.Vector3(0, 0, -1);
  let ph = 0;
  api.onFrame((t, dt) => {
    ph += dt * 0.4 * 2 * Math.PI;
    for (let i = 0; i < NI; i++) {
      if (!v.showI) { cur[i].obj.visible = false; continue; }
      const zr = (i / (NI - 1) - 0.5); // −0.5..0.5 of the length
      const z = zr * v.l; // in λ
      const I = Math.sin(2 * Math.PI * (v.l / 2 - Math.abs(z))) * Math.cos(ph);
      o.set(0.18, 0, zr * LU - (I >= 0 ? 0.08 : -0.08));
      cur[i].set(o, I >= 0 ? up : dn, Math.min(0.5, Math.abs(I) * 0.5));
    }
  });
}
