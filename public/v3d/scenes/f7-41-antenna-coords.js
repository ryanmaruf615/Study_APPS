// 3D versions of the antenna geometry sketches (dotted X/Y/Z axes, grey x–y disc, brown dipoles, point P, r, θ, φ):
//   'sph'   Fig. 7.16 — spherical coordinates and the surface element dA = r² sin θ dθ dφ
//   'dip'   Fig. 7.41 / 8.8 top — Hertzian dipole Δl at the origin, point P, and the far field there:
//           E ∥ θ̂, H ∥ φ̂, k ∥ r̂ (slide 7.44)
//   'two'   Fig. 8.8 bottom / 7.9 — two dipoles at ±d/2 on the z axis, R1, R2 and r; far field: R1,2 ≈ r ∓ (d/2) cos θ
//   'array' Fig. 8.17 — N dipoles with spacing d on the z axis; phase ψn = n kd cos θ (+ α) (slides 8.16–8.18)
export const camera = { camera: [6.2, 2.4, 6.8], target: [0.6, 1.5, 0.4] };

export default function build(api, eng) {
  const { THREE, Arrow, textSprite, line, updateLine, fmt } = eng;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // physics x -> toward the viewer, y -> right, z -> up (as drawn on the slides)
  const g = eng.physGroup([[0, 0, 1], [1, 0, 0], [0, 1, 0]]);
  api.scene.add(g);
  const BROWN = 0xb5651d, BLUE = 0x2f8fe0;

  // dotted axes
  for (const [d, t] of [[V(1, 0, 0), 'X'], [V(0, 1, 0), 'Y'], [V(0, 0, 1), 'Z']]) {
    g.add(line([d.clone().multiplyScalar(t === 'Z' ? -0.2 : 0), d.clone().multiplyScalar(t === 'Z' ? 5.2 : 4.6)], 0x9aa7bd, { dashed: true }));
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 10), new THREE.MeshBasicMaterial({ color: 0x9aa7bd }));
    head.position.copy(d.clone().multiplyScalar(t === 'Z' ? 5.2 : 4.6));
    head.quaternion.setFromUnitVectors(V(0, 1, 0), d);
    g.add(head);
    const s = textSprite(t, '#c9d2e0', 0.45); s.position.copy(d.clone().multiplyScalar(t === 'Z' ? 5.6 : 5.0)); g.add(s);
  }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), new THREE.MeshBasicMaterial({ color: 0xc8ced8, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
  g.add(disc);

  // a dipole: two thin bars with a feed gap and the two small feed stubs (as on the slides)
  function dipole(color) {
    const grp = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, metalness: 0.4, roughness: 0.5 });
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 10), mat);
    const dn = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 10), mat);
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.05), mat), f2 = f1.clone();
    up.rotation.x = dn.rotation.x = Math.PI / 2; // cylinder axis -> phys z
    grp.add(up, dn, f1, f2);
    grp.userData.set = (len) => {
      const h = Math.max(0.1, len / 2 - 0.06);
      up.scale.set(1, h, 1); dn.scale.set(1, h, 1);
      up.position.set(0, 0, 0.06 + h / 2); dn.position.set(0, 0, -0.06 - h / 2);
      f1.position.set(-0.1, 0, 0.06); f2.position.set(-0.1, 0, -0.06); // feed stubs pointing to −y side like on the slide
      f1.position.set(0, -0.1, 0.06); f2.position.set(0, -0.1, -0.06);
    };
    grp.userData.set(1.2);
    g.add(grp);
    return grp;
  }
  const dips = [];
  for (let i = 0; i < 9; i++) dips.push(dipole(i === 1 ? BLUE : BROWN));
  const dots = [];
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: 0xdfe4ea })); g.add(d); dots.push(d); }

  // point P, r, projections, θ and φ arcs
  const P = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf2f4f8 }));
  g.add(P);
  const rA = new Arrow(0xf2f4f8, 0.08, 0.03); g.add(rA.obj);
  const R1 = line([V(), V(0, 0, 1)], 0xf2f4f8), R2 = line([V(), V(0, 0, 1)], 0xf2f4f8);
  g.add(R1, R2);
  const proj1 = line([V(), V(0, 0, 1)], 0x9aa7bd), proj2 = line([V(), V(0, 0, 1)], 0x9aa7bd);
  g.add(proj1, proj2);
  const arcT = line([V(), V(0, 0, 1)], 0x6f9fe0), arcP = line([V(), V(0, 0, 1)], 0x6f9fe0);
  g.add(arcT, arcP);
  const lt = textSprite('θ', '#ffffff', 0.5), lp = textSprite('φ', '#ffffff', 0.5), lr = textSprite('r', '#ffffff', 0.5);
  const lR1 = textSprite('R1', '#ffffff', 0.42), lR2 = textSprite('R2', '#ffffff', 0.42), ld = textSprite('d', '#ffffff', 0.5), lDl = textSprite('Δl', '#ffb070', 0.5);
  g.add(lt, lp, lr, lR1, lR2, ld, lDl);
  const dArr = new Arrow(0x9ab0d0, 0.15, 0.02), dArr2 = new Arrow(0x9ab0d0, 0.15, 0.02);
  g.add(dArr.obj, dArr2.obj);
  // far field at P
  const fE = new Arrow(0x4d8dff, 0.2, 0.035), fH = new Arrow(0xff4d4d, 0.2, 0.035), fK = new Arrow(0xf2f4f8, 0.2, 0.035);
  g.add(fE.obj, fH.obj, fK.obj);
  const lfE = textSprite('E (θ̂)', '#8fb6ff', 0.38), lfH = textSprite('H (φ̂)', '#ff8a8a', 0.38), lfK = textSprite('k (r̂)', '#f2f4f8', 0.38);
  g.add(lfE, lfH, lfK);
  // spherical surface element (Fig. 7.16)
  const sphWire = new THREE.Group(); g.add(sphWire);
  const dAgeo = new THREE.BufferGeometry();
  const dA = new THREE.Mesh(dAgeo, new THREE.MeshStandardMaterial({ color: 0x7fd1e0, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  g.add(dA);
  const ldA = textSprite('dA', '#06303a', 0.45), lrdt = textSprite('r dθ', '#ff9a8a', 0.4), lrdp = textSprite('r sinθ dφ', '#ff9a8a', 0.4), lrs = textSprite('r sinθ', '#ffffff', 0.4);
  g.add(ldA, lrdt, lrdp, lrs);

  const v = api.values;
  api.choice({ key: 'view', label: 'sketch', options: [['sph', 'Fig. 7.16 dA'], ['dip', 'Fig. 7.41 dipole'], ['two', 'Fig. 8.8 two dipoles'], ['array', 'Fig. 8.17 array']], value: 'dip' });
  api.slider({ key: 'th', label: 'θ', min: 5, max: 175, step: 1, value: 50, unit: '°' });
  api.slider({ key: 'ph', label: 'φ', min: 0, max: 90, step: 1, value: 60, unit: '°' });
  api.slider({ key: 'dth', label: 'dθ / dφ (Fig. 7.16)', min: 3, max: 25, step: 1, value: 12, unit: '°' });
  api.slider({ key: 'd', label: 'spacing d', min: 0.1, max: 1.5, step: 0.01, value: 0.5, unit: 'λ' });
  api.slider({ key: 'N', label: 'elements N (Fig. 8.17)', min: 2, max: 7, step: 1, value: 3 });

  const sph = (r, t, p) => V(r * Math.sin(t) * Math.cos(p), r * Math.sin(t) * Math.sin(p), r * Math.cos(t));
  function recompute() {
    const view = v.view, th = (v.th * Math.PI) / 180, ph = (v.ph * Math.PI) / 180, R = 4;
    const pPos = sph(R, th, ph);
    const show = (o, on) => { (o.obj || o).visible = on; };
    // dipoles
    const dU = 1.2 * v.d; // spacing in scene units (1 λ = 1.2)
    dips.forEach((dp) => { dp.visible = false; });
    dots.forEach((d) => { d.visible = false; });
    let cites = '';
    if (view === 'dip') { dips[0].visible = true; dips[0].position.set(0, 0, 0); dips[0].userData.set(1.0); }
    if (view === 'two') {
      dips[1].visible = true; dips[1].position.set(0, 0, dU / 2 + 0.7); dips[1].userData.set(1.0);
      dips[0].visible = true; dips[0].position.set(0, 0, -dU / 2 - 0.7); dips[0].userData.set(1.0);
    }
    if (view === 'array') {
      const N = Math.round(v.N), sp = Math.max(0.9, dU + 0.6);
      const brown = dips.filter((_, k) => k !== 1); // dips[1] is the blue one of Fig. 8.8
      for (let i = 0; i < N; i++) { const dp = brown[i]; dp.visible = true; dp.position.set(0, 0, (i - Math.floor(N / 2)) * sp); dp.userData.set(sp * 0.75); }
      const top = (N - 1 - Math.floor(N / 2)) * sp, bot = -Math.floor(N / 2) * sp;
      [0, 1, 2].forEach((k) => { dots[k].visible = true; dots[k].position.set(0, 0, top + 0.7 + k * 0.25); dots[k + 3].visible = true; dots[k + 3].position.set(0, 0, bot - 0.7 - k * 0.25); });
    }
    // P, r, projections, arcs (not for Fig. 7.16)
    const geo = view !== 'sph';
    [P, rA, proj1, proj2, arcT, arcP, lt, lp, lr].forEach((o) => show(o, true));
    P.position.copy(pPos);
    rA.set(V(), pPos, R - 0.12);
    const foot = V(pPos.x, pPos.y, 0);
    updateLine(proj1, [pPos, foot]); updateLine(proj2, [V(), foot]);
    const aT = [], aP = [];
    for (let i = 0; i <= 30; i++) { aT.push(sph(1.5, (th * i) / 30, ph)); aP.push(V(1.3 * Math.cos((ph * i) / 30), 1.3 * Math.sin((ph * i) / 30), 0)); }
    updateLine(arcT, aT); updateLine(arcP, aP);
    lt.position.copy(sph(1.85, th / 2, ph)); lp.position.set(1.7 * Math.cos(ph / 2), 1.7 * Math.sin(ph / 2), 0); lr.position.copy(pPos.clone().multiplyScalar(0.55)).add(V(0, 0, 0.3));
    // two-dipole rays and d
    const two = view === 'two';
    [R1, R2, lR1, lR2].forEach((o) => show(o, two));
    show(dArr, two || view === 'array'); show(dArr2, two || view === 'array'); show(ld, two || view === 'array');
    if (two) {
      const z1 = dU / 2 + 0.7, z2 = -dU / 2 - 0.7;
      updateLine(R1, [V(0, 0, z1), pPos]); updateLine(R2, [V(0, 0, z2), pPos]);
      lR1.position.copy(V(0, 0, z1).lerp(pPos, 0.45)).add(V(0, 0, 0.3)); lR2.position.copy(V(0, 0, z2).lerp(pPos, 0.45)).add(V(0, 0, -0.3));
      dArr.set(V(0, -0.7, 0), V(0, 0, 1), z1); dArr2.set(V(0, -0.7, 0), V(0, 0, -1), -z2); ld.position.set(0, -1.1, 0);
    }
    if (view === 'array') {
      const sp = Math.max(0.9, dU + 0.6);
      dArr.set(V(0, -0.7, sp / 2), V(0, 0, 1), sp / 2); dArr2.set(V(0, -0.7, sp / 2), V(0, 0, -1), sp / 2); ld.position.set(0, -1.1, sp / 2);
    }
    show(lDl, view === 'dip'); lDl.position.set(0, -0.6, 0);
    // far field triad at P (dipole only)
    const ff = view === 'dip';
    [fE, fH, fK, lfE, lfH, lfK].forEach((o) => show(o, ff));
    if (ff) {
      const rh = pPos.clone().normalize();
      const thH = V(Math.cos(th) * Math.cos(ph), Math.cos(th) * Math.sin(ph), -Math.sin(th));
      const phH = V(-Math.sin(ph), Math.cos(ph), 0);
      const amp = Math.sin(th);
      fE.set(pPos, thH, 1.3 * amp + 0.05); fH.set(pPos, phH, 1.0 * amp + 0.05); fK.set(pPos, rh, 1.1);
      lfE.position.copy(pPos).addScaledVector(thH, 1.3 * amp + 0.4); lfH.position.copy(pPos).addScaledVector(phH, amp + 0.45); lfK.position.copy(pPos).addScaledVector(rh, 1.45);
    }
    // Fig. 7.16: octant of the sphere + dA
    const s16 = view === 'sph';
    sphWire.visible = dA.visible = ldA.visible = lrdt.visible = lrdp.visible = lrs.visible = s16;
    if (s16) {
      while (sphWire.children.length) { const c = sphWire.children.pop(); c.geometry.dispose(); c.material.dispose(); }
      const outline = [];
      for (let i = 0; i <= 40; i++) outline.push(sph(R, Math.PI / 2, (Math.PI / 2) * (i / 40)));
      sphWire.add(line(outline, 0x4d8dff));
      for (const pp of [0, Math.PI / 2, ph, ph + (v.dth * Math.PI) / 180]) {
        const mer = []; for (let i = 0; i <= 40; i++) mer.push(sph(R, (Math.PI / 2) * (i / 40), pp));
        sphWire.add(line(mer, pp === 0 || pp === Math.PI / 2 ? 0x4d8dff : 0x9aa7bd, { dashed: pp !== 0 && pp !== Math.PI / 2 }));
      }
      const dth = (v.dth * Math.PI) / 180, n = 10, pos = [], idx = [];
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const q = sph(R + 0.01, th + (dth * i) / n, ph + (dth * j) / n); pos.push(q.x, q.y, q.z); }
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
      dAgeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); dAgeo.setIndex(idx); dAgeo.computeVertexNormals();
      const mid = sph(R + 0.3, th + dth / 2, ph + dth / 2);
      ldA.position.copy(mid); ldA.material.color.set(0xffffff);
      lrdt.position.copy(sph(R + 0.9, th + dth / 2, ph + dth + 0.1));
      lrdp.position.copy(sph(R + 0.9, th + dth + 0.15, ph + dth / 2));
      lrs.position.copy(V(0, 0, R * Math.cos(th))).lerp(sph(R, th, ph), 0.5).add(V(0, 0, 0.25));
      P.position.copy(sph(R, th, ph));
      cites = `<span class="k">Fig. 7.16 (slide 7.16):</span> the patch on the sphere has the sides r dθ and r sin θ dφ ⇒ <b>dA = r² sin θ dθ dφ</b> — used for every ∯ over a sphere (radiated power 7.20, directivity 7.35).<br>
        θ = ${fmt(v.th)}°: sin θ = <b>${fmt(Math.sin(th))}</b> — near the poles (θ → 0) the same dθ dφ gives a much smaller patch.`;
    }
    if (view === 'dip') cites = `<span class="k">Fig. 7.41 (slides 7.41–7.44):</span> ideal dipole of length Δl at the origin along z; P at (r, θ, φ).<br>
      Far field at P: E ∥ θ̂, H ∥ φ̂, k ∥ r̂, |E| ∝ sin θ = <b>${fmt(Math.sin(th))}</b> (slide 7.44) — the arrows at P shrink when P moves towards the z axis.`;
    if (two) {
      const kd = 2 * Math.PI * v.d;
      cites = `<span class="k">Fig. 8.8 / 8.9:</span> two dipoles at z = ±d/2. Far away R1 ≈ r − (d/2) cos θ and R2 ≈ r + (d/2) cos θ (slide 8.9) — R2 − R1 = d cos θ = <b>${fmt(v.d * Math.cos(th))} λ</b><br>
        phase difference kd cos θ = <b>${fmt((kd * Math.cos(th) * 180) / Math.PI)}°</b> → this is what the array factor of slide 8.10/8.13 adds up.`;
    }
    if (view === 'array') {
      const kd = 2 * Math.PI * v.d;
      cites = `<span class="k">Fig. 8.17 (slides 8.16–8.18):</span> ${Math.round(v.N)} dipoles with spacing d = <b>${fmt(v.d)} λ</b> on the z axis; element n has the extra path n·d cos θ ⇒ ψn = n·kd cos θ (+ α for a phased array).<br>
        at θ = ${fmt(v.th)}°: kd cos θ = <b>${fmt((kd * Math.cos(th) * 180) / Math.PI)}°</b> per element.`;
    }
    if (!geo) { [rA, proj1, proj2].forEach((o) => show(o, true)); }
    api.out(cites);
  }
  api.onChange(recompute);
}
