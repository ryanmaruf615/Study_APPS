// 3D version of Fig. 1.30 / 1.34: parallel-plate capacitor with a dielectric. E = 0: the molecules are round, randomly
// oriented, charges centred. E ≠ 0: the molecules stretch and turn into the field (bound charges); free charges Q sit
// on the plates. Slides 1.31–1.34: D = ε0 E + P = ε0 εr E (εr = 1 + χ), D = Q/A (free charges), E = Q/(εA).
export const camera = { camera: [7.5, 3.2, 11.5], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, textSprite, fmt, EPS0 } = eng;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const S = api.scene;
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xd3d8df, roughness: 0.6 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(7, 0.25, 4), plateMat), bot = top.clone();
  top.position.y = 2.1; bot.position.y = -2.1;
  S.add(top, bot);
  for (const y of [2.6, -2.6]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), new THREE.MeshStandardMaterial({ color: 0x222831 })); w.position.y = y + Math.sign(y) * 0.1; S.add(w); }
  // free charges on the plates
  const plus = [], minus = [];
  const mkQ = (col) => new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: col }));
  for (let i = 0; i < 40; i++) {
    const p = mkQ(0x4d8dff), m = mkQ(0xff5c5c);
    const x = -3.2 + (i % 10) * 0.7, z = -1.5 + Math.floor(i / 10) * 1.0;
    p.position.set(x, 1.9, z); m.position.set(x, -1.9, z);
    S.add(p, m); plus.push(p); minus.push(m);
  }
  // molecules: ellipsoid shell + a + and a − charge inside
  const mols = [];
  const shellMat = new THREE.MeshStandardMaterial({ color: 0x9fb8e8, transparent: true, opacity: 0.28, roughness: 0.4, depthWrite: false });
  const rnd = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
    const n = mols.length;
    const g = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), shellMat);
    const qp = mkQ(0x4d8dff), qm = mkQ(0xff5c5c);
    qp.scale.setScalar(1.3); qm.scale.setScalar(1.3);
    g.add(shell, qp, qm);
    g.position.set(-2.8 + i * 1.12 + (j % 2) * 0.3, -1.1 + j * 1.1, -1.3 + k * 1.3);
    const rq = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(n) * 6.28, rnd(n + 7) * 6.28, rnd(n + 13) * 6.28));
    S.add(g);
    mols.push({ g, shell, qp, qm, rq, tilt: (rnd(n + 3) - 0.5) * 0.5 });
  }
  const eArr = new Arrow(0x2f6fd6, 0.12, 0.04);
  S.add(eArr.obj);
  const lE = textSprite('E, U', '#8fb6ff', 0.45); lE.position.set(-4.3, 0, 0); S.add(lE);
  const lF = textSprite('free charges (Q)', '#c9d2e0', 0.36); lF.position.set(2.2, 2.75, 2.2); S.add(lF);
  const lB = textSprite('bound charges', '#c9d2e0', 0.36); lB.position.set(3.6, 0, 2.2); S.add(lB);

  const v = api.values;
  api.slider({ key: 'U', label: 'voltage U (field E)', min: 0, max: 1, step: 0.01, value: 0.8 });
  api.slider({ key: 'er', label: 'εr of the material', min: 1, max: 10, step: 0.1, value: 4 });

  const up = V(0, 1, 0), q = new THREE.Quaternion(), al = new THREE.Quaternion();
  function recompute() {
    const e = v.U; // field strength set by U (E = U/d)
    const pol = Math.min(1, ((v.er - 1) / 9) * 1.4) * e; // how strongly the molecules polarise (χ = εr − 1)
    // free charge needed: D = Q/A = ε0 εr E  ->  more free charges for larger εr at the same U
    const nQ = Math.round(40 * Math.min(1, e * (0.25 + 0.075 * v.er)));
    plus.forEach((p, i) => { p.visible = i < nQ; }); minus.forEach((m, i) => { m.visible = i < nQ; });
    eArr.obj.visible = lE.visible = e > 0.01;
    eArr.set(V(-3.9, 1.7, 0), V(0, -1, 0), 3.4); // E from + (top) to − (bottom)
    for (const m of mols) {
      // E = 0: random orientation, round, charges centred; E ≠ 0: stretched along E, turned into the field
      al.setFromAxisAngle(V(0, 0, 1), m.tilt * (1 - pol));
      q.copy(m.rq).slerp(al, Math.min(1, pol * 1.3));
      m.g.quaternion.copy(q);
      m.shell.scale.set(1 - 0.25 * pol, 1 + 0.9 * pol, 1 - 0.25 * pol);
      const sep = 0.04 + 0.26 * pol;
      m.qp.position.set(0, -sep, 0); // + toward the − plate (bottom), − toward the + plate (top)
      m.qm.position.set(0, sep, 0);
    }
    const E0 = 1e5 * e; // V/m, for the numbers
    const D = EPS0 * v.er * E0, P = EPS0 * (v.er - 1) * E0;
    api.out(`<span class="k">Fig. 1.30 / 1.34 in 3D:</span> ${e < 0.01 ? 'E = 0: molecules round and randomly oriented — no polarization.' : 'E ≠ 0: the molecules stretch and line up (bound charges: − toward the + plate, + toward the − plate).'}<br>
      D = ε0E + P, P = ε0χE, D = ε0εrE, εr = 1 + χ <span class="k">(slide 1.31)</span> · for E = ${fmt(E0)} V/m, εr = ${fmt(v.er)}: P = <b>${fmt(P)} As/m²</b>, D = <b>${fmt(D)} As/m²</b><br>
      <span class="k">Slide 1.34: D = Q/A belongs to the free charges; at the same voltage a larger εr needs more free charge Q on the plates (more dots) — the capacitor stores more charge.</span>`);
  }
  api.onChange(recompute);
}
