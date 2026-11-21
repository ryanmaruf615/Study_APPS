// Slide 2.10 (+ 2.11, 2.12, 2.14–2.17): TEM plane wave travelling in +z. E along x, H along y, S = E × H along z.
// Planes of constant phase move with the wave; each carries the same E arrows (slide 2.10).
export const camera = { camera: [3.5, 4.2, 12.5], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, C, physGroup, BASIS_WAVE, axes, textSprite, fmt, C0, Z0 } = eng;
  const g = physGroup(BASIS_WAVE);
  api.scene.add(g);
  axes(g, 2.2, ['x', 'y', 'z'], [0, 0, -7.6]);

  const Z_MIN = -7, Z_MAX = 7, N = 130, AMP = 1.6;
  const E = [], H = [];
  for (let i = 0; i < N; i++) {
    const e = new Arrow(C.E, 0.25, 0.03); g.add(e.obj); E.push(e);
    const h = new Arrow(C.H, 0.25, 0.03); g.add(h.obj); H.push(h);
  }
  // z axis line
  g.add(eng.line([new THREE.Vector3(0, 0, Z_MIN - 0.4), new THREE.Vector3(0, 0, Z_MAX + 0.6)], 0x56627a));

  // planes of constant phase (crests), each with a 3x3 grid of equal E arrows
  const planes = [];
  for (let p = 0; p < 8; p++) {
    const grp = new THREE.Group();
    const sq = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ color: 0xff5c5c, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
    grp.add(sq);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(sq.geometry), new THREE.LineBasicMaterial({ color: 0xff8080, transparent: true, opacity: 0.35 }));
    grp.add(edge);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      if (a === 0 && b === 0) continue; // the centre is on the z axis, where the wave's own arrows are
      const ar = new Arrow(C.E, 0.3, 0.02);
      ar.set(new THREE.Vector3(b * 1.05 - 0.45, a * 1.05, 0), new THREE.Vector3(1, 0, 0), 0.9);
      grp.add(ar.obj);
    }
    // plane lies in x-y (z = const)
    g.add(grp);
    planes.push(grp);
  }

  const sArrow = new Arrow(C.S, 0.3, 0.06);
  sArrow.set(new THREE.Vector3(0, -2.6, 2.5), new THREE.Vector3(0, 0, 1), 2.2);
  g.add(sArrow.obj);
  const lS = textSprite('S = E × H', '#ffd23f', 0.42); lS.position.set(0, -2.6, 5.3); g.add(lS);
  const lE = textSprite('E', '#ff8a8a', 0.5); g.add(lE);
  const lH = textSprite('H', '#7cb8ff', 0.5); g.add(lH);
  const lk = textSprite('k', '#ffd23f', 0.45); lk.position.set(0, 0.4, Z_MAX + 0.9); g.add(lk);

  api.slider({ key: 'f', label: 'frequency f', min: 0.5, max: 3, step: 0.05, value: 1, unit: 'GHz' });
  api.slider({ key: 'er', label: 'εr (medium)', min: 1, max: 9, step: 0.1, value: 1 });
  api.slider({ key: 'spd', label: 'animation speed', min: 0.1, max: 1.5, step: 0.05, value: 0.5, unit: '×' });
  api.check({ key: 'planes', label: 'show planes of constant phase (slide 2.10)', value: true });
  api.check({ key: 'showH', label: 'show H', value: true });

  let lamU = 6, kU = 1, hLen = 0.7, phase = 0;
  const v = api.values;

  function recompute() {
    const n = Math.sqrt(v.er);
    const lam0 = C0 / (v.f * 1e9); // m
    const lam = lam0 / n;
    const Z = Z0 / n;
    const k = (2 * Math.PI) / lam;
    lamU = lam * 100 * 0.2; // 0.2 scene units per cm
    kU = (2 * Math.PI) / lamU;
    hLen = AMP * (Z0 / Z) / 2.2;
    const S = 0.5 * 1 / Z;
    api.out(`<span class="k">TEM wave in +z, μr = 1:</span> E = x̂ E0 cos(ωt − kz), H = ŷ (E0/Z) cos(ωt − kz) <span class="k">— E ⊥ H ⊥ k (slides 2.8–2.10)</span><br>
      n = √εr = <b>${fmt(n)}</b> <span class="k">(2.17)</span> · λ0 = c0/f = <b>${fmt(lam0 * 100)} cm</b> · λ = λ0/n = <b>${fmt(lam * 100)} cm</b> · k = 2π/λ = <b>${fmt(k)} rad/m</b> <span class="k">(2.14)</span><br>
      v = c0/n = <b>${fmt((C0 / n) / 1e8)}·10⁸ m/s</b> · Z = √(μ/ε) = Z0/n = <b>${fmt(Z)} Ω</b> <span class="k">(2.15)</span> · |S| = ½|E0|²/Z = <b>${fmt(S * 1000)} mW/m²</b> for E0 = 1 V/m <span class="k">(2.12)</span><br>
      <span class="k">The frequency never changes in the medium; λ and v shrink by n, and H = E/Z grows when Z drops (blue arrows).</span>`);
  }
  api.onChange(recompute);

  const tmp = new THREE.Vector3(), ex = new THREE.Vector3(1, 0, 0), ey = new THREE.Vector3(0, 1, 0);
  const nx = new THREE.Vector3(-1, 0, 0), ny = new THREE.Vector3(0, -1, 0);
  api.onFrame((t, dt) => {
    phase += dt * v.spd * 2 * Math.PI;
    for (let i = 0; i < N; i++) {
      const z = Z_MIN + (i / (N - 1)) * (Z_MAX - Z_MIN);
      const c = Math.cos(phase - kU * z);
      tmp.set(0, 0, z);
      E[i].set(tmp, c >= 0 ? ex : nx, Math.abs(c) * AMP);
      if (v.showH) H[i].set(tmp, c >= 0 ? ey : ny, Math.abs(c) * hLen); else H[i].obj.visible = false;
    }
    lE.position.set(AMP + 0.35, 0, 0);
    lH.position.set(0, hLen + 0.35, 0.2);
    // crests: phase − k z = 2π m  ->  z = (phase − 2π m)/k
    const first = Math.ceil((phase - kU * Z_MAX) / (2 * Math.PI));
    planes.forEach((p, idx) => {
      const m = first + idx;
      const z = (phase - 2 * Math.PI * m) / kU;
      p.visible = v.planes && z >= Z_MIN && z <= Z_MAX;
      p.position.set(0, 0, z);
    });
  });
}
