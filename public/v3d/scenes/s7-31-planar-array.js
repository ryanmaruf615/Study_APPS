// Slide 7.31: 2D phased array in the x–y plane, N × N isotropic elements, spacing d. Each direction uses the
// normalized AF of slide 7.28: AF = AFx(ψx) · AFy(ψy), ψx = kd sin θ cos φ + αx, ψy = kd sin θ sin φ + αy.
// Steering to (θ0, φ0): αx = −kd sin θ0 cos φ0, αy = −kd sin θ0 sin φ0 (main lobe where ψx = ψy = 0, as on slide 7.28).
export const camera = { camera: [7, 6, 7], target: [0, 0.8, 0] };

export default function build(api, eng) {
  const { THREE, physGroup, BASIS_ANT, axes, PatternSurface, patternStats, fmt } = eng;
  const g = physGroup(BASIS_ANT);
  api.scene.add(g);
  axes(g, 4.2, ['x', 'y', 'z']);
  const surf = new PatternSurface(70, 160, Math.PI / 2);
  g.add(surf.obj);
  const elMat = new THREE.MeshStandardMaterial({ color: 0xffa64d, metalness: 0.5, roughness: 0.3 });
  const elems = [];
  for (let i = 0; i < 144; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.04), elMat); g.add(s); elems.push(s); }
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x1d6b4f, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
  g.add(board);

  const v = api.values;
  api.slider({ key: 'N', label: 'elements N × N', min: 2, max: 12, step: 1, value: 8 });
  api.slider({ key: 'd', label: 'spacing d', min: 0.2, max: 1.2, step: 0.01, value: 0.5, unit: 'λ' });
  const sT = api.slider({ key: 't0', label: 'steer θ0', min: 0, max: 70, step: 1, value: 30, unit: '°' });
  const sP = api.slider({ key: 'p0', label: 'steer φ0', min: 0, max: 360, step: 1, value: 45, unit: '°' });
  api.check({ key: 'db', label: 'dB scale (floor −30 dB)', value: true });
  api.buttons([['beam straight up (θ0 = 0)', () => sT.set(0)], ['θ0 = 45°, φ0 = 0°', () => { sT.set(45); sP.set(0); }]]);

  function recompute() {
    const N = Math.round(v.N), kd = 2 * Math.PI * v.d;
    const t0 = (v.t0 * Math.PI) / 180, p0 = (v.p0 * Math.PI) / 180;
    const ax = -kd * Math.sin(t0) * Math.cos(p0), ay = -kd * Math.sin(t0) * Math.sin(p0);
    const af = (psi) => { const den = Math.sin(psi / 2); return Math.abs(den) < 1e-9 ? 1 : Math.sin((N / 2) * psi) / (N * den); };
    const F = (th, ph) => Math.abs(af(kd * Math.sin(th) * Math.cos(ph) + ax) * af(kd * Math.sin(th) * Math.sin(ph) + ay));
    surf.update(F, 3.6, v.db ? -30 : null);
    const sp = Math.min(0.35, 3.2 / N);
    elems.forEach((s, i) => {
      const ix = i % 12, iy = Math.floor(i / 12);
      s.visible = ix < N && iy < N;
      s.position.set((ix - (N - 1) / 2) * sp, (iy - (N - 1) / 2) * sp, 0);
    });
    board.scale.set(N * sp + 0.2, N * sp + 0.2, 1);
    const st = patternStats(F, { thetaMax: Math.PI / 2, phiCut: p0 });
    api.out(`<span class="k">slide 7.31 (2D beam steering) with the AF of slide 7.28 in x and in y:</span> AF = AFx(ψx)·AFy(ψy), ψx = kd sin θ cos φ + αx, ψy = kd sin θ sin φ + αy<br>
      steering to θ0 = <b>${fmt(v.t0)}°</b>, φ0 = <b>${fmt(v.p0)}°</b> ⇒ αx = −kd sin θ0 cos φ0 = <b>${fmt((ax * 180) / Math.PI)}°</b>, αy = −kd sin θ0 sin φ0 = <b>${fmt((ay * 180) / Math.PI)}°</b> per element<br>
      ${N}×${N} = <b>${N * N}</b> elements · HPBW (plane φ = φ0) ≈ <b>${st.hpbw ? fmt(st.hpbw) + '°' : '—'}</b> · D0 ≈ <b>${fmt(st.D0 / 2)}</b> (${fmt(10 * Math.log10(st.D0 / 2))} dBi) <span class="k">— numerically over the half space above the array (isotropic elements radiate the mirror image below too, so the full-space D0 is half the half-space value)</span><br>
      <span class="k">The power is confined in θ and φ — a beam (slide 7.31). Only the upper half space is drawn. With d &gt; λ/2 and large steering angles grating lobes appear.</span>`);
  }
  api.onChange(recompute);
}
