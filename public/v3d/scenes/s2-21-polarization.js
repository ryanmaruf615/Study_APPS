// Slides 2.18–2.21: polarization from the Jones vector (ex, ey). Field along z at one instant (helix / line / ellipse)
// and the rotating E vector at z = 0. Real field at z = 0 from the slide form E0 (ex, ey) e^−jkz e^−jωt:
// Ex = |ex| cos(ωt), Ey = |ey| cos(ωt − δ)  with ey = |ey| e^jδ  (so the rotation sense is the slide's).
export const camera = { camera: [-6.5, 4.5, 10], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, C, physGroup, BASIS_WAVE, axes, textSprite, line, updateLine, fmt } = eng;
  const g = physGroup(BASIS_WAVE);
  api.scene.add(g);
  axes(g, 2.3, ['x', 'y', 'z'], [0, 0, -7.4]);
  g.add(line([new THREE.Vector3(0, 0, -7.2), new THREE.Vector3(0, 0, 7.4)], 0x56627a));

  const N = 110, Z0 = -6.5, Z1 = 6.5, R = 1.8, LAM = 6.5;
  const arrows = [];
  for (let i = 0; i < N; i++) { const a = new Arrow(C.E, 0.25, 0.022); g.add(a.obj); arrows.push(a); }
  const tip = line([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)], 0xff9a9a);
  g.add(tip);

  // z = 0 plane: disk, trajectory of the tip, big rotating arrow
  const disk = new THREE.Mesh(new THREE.CircleGeometry(2.3, 64), new THREE.MeshBasicMaterial({ color: 0x4da3ff, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false }));
  g.add(disk); // circle lies in x-y = the plane z = 0
  const traj = line([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)], 0xffd23f);
  g.add(traj);
  const big = new Arrow(0xffd23f, 0.22, 0.06);
  g.add(big.obj);
  const lab = textSprite('E(z = 0, t)', '#ffd23f', 0.36);
  lab.position.set(2.6, -0.8, 0);
  g.add(lab);

  const v = api.values;
  let A = 1, B = 0, dl = 0;
  const presets = {
    xlin: [1, 0, 0], ylin: [0, 1, 0], lin45: [1 / Math.SQRT2, 1 / Math.SQRT2, 0],
    rhc: [1 / Math.SQRT2, 1 / Math.SQRT2, -90], lhc: [1 / Math.SQRT2, 1 / Math.SQRT2, 90], ell: [1, 0.5, -90],
  };
  const sA = api.slider({ key: 'A', label: '|ex|', min: 0, max: 1, step: 0.01, value: 1 / Math.SQRT2 });
  const sB = api.slider({ key: 'B', label: '|ey|', min: 0, max: 1, step: 0.01, value: 1 / Math.SQRT2 });
  const sD = api.slider({ key: 'd', label: 'phase δ of ey', min: -180, max: 180, step: 1, value: -90, unit: '°' });
  api.slider({ key: 'spd', label: 'animation speed', min: 0.1, max: 1.5, step: 0.05, value: 0.4, unit: '×' });
  const use = (p) => { sA.set(p[0]); sB.set(p[1]); sD.set(p[2]); };
  api.buttons([
    ['x linear (1, 0)', () => use(presets.xlin)], ['y linear (0, 1)', () => use(presets.ylin)], ['linear 45°', () => use(presets.lin45)],
    ['right-hand circ. (1, −j)/√2', () => use(presets.rhc)], ['left-hand circ. (1, j)/√2', () => use(presets.lhc)], ['elliptical (1, −0.5j)', () => use(presets.ell)],
  ]);

  function classify() {
    const eps = 1e-3;
    const dd = ((v.d % 360) + 540) % 360 - 180;
    if (A < eps && B < eps) return 'no field';
    if (A < eps || B < eps || Math.abs(Math.sin(dd * Math.PI / 180)) < 0.01) return 'linear polarization (slide 2.19)';
    const hand = dd < 0 ? 'right-hand' : 'left-hand';
    if (Math.abs(A - B) < 0.01 && Math.abs(Math.abs(dd) - 90) < 0.6) return `${hand} circular polarization (slide 2.20)`;
    return `${hand} elliptical polarization (slide 2.21)`;
  }

  function recompute() {
    const n = Math.hypot(v.A, v.B) || 1;
    A = v.A / n; B = v.B / n; dl = (v.d * Math.PI) / 180;
    const pts = [];
    for (let i = 0; i <= 120; i++) { const w = (i / 120) * 2 * Math.PI; pts.push(new THREE.Vector3(R * A * Math.cos(w), R * B * Math.cos(w - dl), 0)); }
    updateLine(traj, pts);
    const ey = `${fmt(v.B / n)}·e^j${fmt(v.d)}°`;
    api.out(`<span class="k">Jones vector (normalised):</span> (ex, ey) = (<b>${fmt(v.A / n)}</b>, <b>${ey}</b>) <span class="k">— E(z,t) = E0 (ex, ey)ᵀ e^−jkz e^−jωt (slide 2.18)</span><br>
      ⇒ <b>${classify()}</b><br>
      <span class="k">Slide 2.20: (1, −j)/√2 = right-hand circular (clockwise), (1, j)/√2 = left-hand circular (counter-clockwise). Name it from the Jones vector — with e^+jωt (slide 2.30, the exercises) the real field turns the other way.</span><br>
      <span class="k">Red: E along z at one instant (tip = light red line). Yellow: E at z = 0 over time; the yellow curve is its path.</span>`);
  }
  api.onChange(recompute);

  const o = new THREE.Vector3(), d = new THREE.Vector3();
  let ph = 0;
  api.onFrame((t, dt) => {
    ph += dt * v.spd * 2 * Math.PI;
    const k = (2 * Math.PI) / LAM;
    const pts = [];
    for (let i = 0; i < N; i++) {
      const z = Z0 + (i / (N - 1)) * (Z1 - Z0);
      const ex = R * A * Math.cos(ph - k * z), ey = R * B * Math.cos(ph - k * z - dl);
      o.set(0, 0, z); d.set(ex, ey, 0);
      const len = d.length();
      arrows[i].set(o, len > 1e-6 ? d : o, len);
      pts.push(new THREE.Vector3(ex, ey, z));
    }
    updateLine(tip, pts);
    const ex0 = R * A * Math.cos(ph), ey0 = R * B * Math.cos(ph - dl);
    d.set(ex0, ey0, 0);
    o.set(0, 0, 0);
    big.set(o, d, d.length());
  });
}
