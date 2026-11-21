// Slides 3.11–3.22: oblique incidence. Interface = horizontal plane, medium 1 above, plane of incidence = the
// vertical plane shown. Snell (3.17), r/t for TM (3.17) and TE (3.18), critical angle (3.20), Brewster angle (3.21).
// TE: E perpendicular to the plane of incidence; TM: E in the plane of incidence (slides 3.12–3.14).
export const camera = { camera: [6.5, 3.5, 13.5], target: [0, 0.6, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, C, textSprite, line, updateLine, fmt, Z0 } = eng;
  const S = api.scene;
  const L = 6.5, N = 46;
  // interface and media
  const ifc = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ color: 0x9fe8dc, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
  ifc.rotation.x = -Math.PI / 2;
  S.add(ifc);
  const m2 = new THREE.Mesh(new THREE.BoxGeometry(14, 4.5, 7), new THREE.MeshBasicMaterial({ color: 0x5fd0bd, transparent: true, opacity: 0.07, depthWrite: false }));
  m2.position.y = -2.25;
  S.add(m2);
  const poi = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.025, side: THREE.DoubleSide, depthWrite: false }));
  S.add(poi); // plane of incidence = x–y plane of the scene (z = 0)
  S.add(line([new THREE.Vector3(0, -4.4, 0), new THREE.Vector3(0, 4.4, 0)], 0x56627a, { dashed: true })); // normal
  const lP = textSprite('plane of incidence', '#8796ad', 0.32); lP.position.set(-5.2, 3.9, 0); S.add(lP);
  const l1 = textSprite('n1', '#b8c3d6', 0.45); l1.position.set(5.6, 1.2, 2.6); S.add(l1);
  const l2 = textSprite('n2', '#9fe8dc', 0.45); l2.position.set(5.6, -1.2, 2.6); S.add(l2);

  const mk = (color) => { const arr = []; for (let i = 0; i < N; i++) { const a = new Arrow(color, 0.28, 0.026); S.add(a.obj); arr.push(a); } return arr; };
  const waves = { i: mk(C.E), r: mk(0xc890ff), t: mk(0xff9a5c) };
  const rays = { i: line([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)], 0xffd23f), r: line([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)], 0xffd23f), t: line([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)], 0xffd23f) };
  Object.values(rays).forEach((l) => S.add(l));
  const labs = { i: textSprite('incident', '#ff8a8a', 0.36), r: textSprite('reflected', '#d8b0ff', 0.36), t: textSprite('transmitted', '#ffb48a', 0.36) };
  Object.values(labs).forEach((l) => S.add(l));
  const arcI = line([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)], 0xffffff, { opacity: 0.6 });
  const arcT = line([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)], 0xffffff, { opacity: 0.6 });
  S.add(arcI, arcT);
  const lI = textSprite('φi', '#ffffff', 0.4); const lT = textSprite('φt', '#ffffff', 0.4); S.add(lI, lT);
  const tir = textSprite('total reflection — no transmitted wave (evanescent field only)', '#ffb4b4', 0.34); tir.position.set(0, -2.4, 0); S.add(tir);

  const v = api.values;
  const sA = api.slider({ key: 'ai', label: 'angle φi', min: 0, max: 89, step: 0.5, value: 40, unit: '°' });
  const sN1 = api.slider({ key: 'n1', label: 'n1', min: 1, max: 3, step: 0.01, value: 1 });
  const sN2 = api.slider({ key: 'n2', label: 'n2', min: 1, max: 3, step: 0.01, value: Math.sqrt(5) });
  api.choice({ key: 'pol', label: 'polarization', options: [['TE', 'TE (E ⊥ plane)'], ['TM', 'TM (E in plane)']], value: 'TM' });
  api.slider({ key: 'spd', label: 'animation speed', min: 0.1, max: 1.5, step: 0.05, value: 0.4, unit: '×' });
  api.buttons([
    ['→ Brewster angle', () => sA.set(Math.min(89, Math.atan(v.n2 / v.n1) * 180 / Math.PI))],
    ['→ critical angle', () => { if (v.n1 > v.n2) sA.set(Math.asin(v.n2 / v.n1) * 180 / Math.PI); }],
    ['air → dry wall (εr 5)', () => { sN1.set(1); sN2.set(Math.sqrt(5)); }],
    ['glass → air', () => { sN1.set(1.5); sN2.set(1); }],
  ]);

  let st = {};
  function recompute() {
    const pi = (v.ai * Math.PI) / 180;
    const s = (v.n1 / v.n2) * Math.sin(pi);
    const total = s > 1;
    const pt = total ? Math.PI / 2 : Math.asin(s);
    const Z1 = Z0 / v.n1, Z2 = Z0 / v.n2; // μ = μ0
    const ci = Math.cos(pi), ct = Math.cos(pt);
    const rTM = total ? 1 : (Z2 * ct - Z1 * ci) / (Z2 * ct + Z1 * ci);
    const tTM = total ? 0 : (2 * Z2 * ci) / (Z2 * ct + Z1 * ci);
    const rTE = total ? 1 : (Z2 * ci - Z1 * ct) / (Z2 * ci + Z1 * ct);
    const tTE = total ? 0 : (2 * Z2 * ci) / (Z2 * ci + Z1 * ct);
    const TM = v.pol === 'TM';
    st = { pi, pt, total, r: TM ? rTM : rTE, t: TM ? tTM : tTE, k1: (2 * Math.PI) / 2.6, k2: ((2 * Math.PI) / 2.6) * (v.n2 / v.n1) };
    st.di = new THREE.Vector3(Math.sin(pi), -Math.cos(pi), 0);
    st.dr = new THREE.Vector3(Math.sin(pi), Math.cos(pi), 0);
    st.dt = new THREE.Vector3(Math.sin(pt), -Math.cos(pt), 0);
    updateLine(rays.i, [st.di.clone().multiplyScalar(-L), new THREE.Vector3()]);
    updateLine(rays.r, [new THREE.Vector3(), st.dr.clone().multiplyScalar(L)]);
    updateLine(rays.t, [new THREE.Vector3(), st.dt.clone().multiplyScalar(L * 0.7)]);
    rays.t.visible = labs.t.visible = !total;
    tir.visible = total;
    labs.i.position.copy(st.di.clone().multiplyScalar(-L - 0.6));
    labs.r.position.copy(st.dr.clone().multiplyScalar(L + 0.6));
    labs.t.position.copy(st.dt.clone().multiplyScalar(L * 0.7 + 0.6));
    const arc = (a, up) => { const p = []; for (let j = 0; j <= 24; j++) { const w = (j / 24) * a; p.push(new THREE.Vector3(-Math.sin(w) * 1.3 * (up ? 1 : -1), (up ? 1 : -1) * Math.cos(w) * 1.3, 0)); } return p; };
    updateLine(arcI, arc(pi, true));
    updateLine(arcT, arc(pt, false));
    arcT.visible = lT.visible = !total;
    lI.position.set(-Math.sin(pi / 2) * 1.75, Math.cos(pi / 2) * 1.75, 0);
    lT.position.set(Math.sin(pt / 2) * 1.75, -Math.cos(pt / 2) * 1.75, 0);
    const phiB = (Math.atan(v.n2 / v.n1) * 180) / Math.PI;
    const phiC = v.n1 > v.n2 ? (Math.asin(v.n2 / v.n1) * 180) / Math.PI : null;
    const hl = (x, on) => (on ? `<b>${x}</b>` : x);
    api.out(`<span class="k">Snell (slide 3.17):</span> n1 sin φi = n2 sin φt ⇒ φt = ${total ? '<span class="w">— (n1 sin φi / n2 > 1)</span>' : `<b>${fmt((pt * 180) / Math.PI)}°</b>`} · φr = φi · Z1 = Z0/n1 = ${fmt(Z1)} Ω, Z2 = Z0/n2 = ${fmt(Z2)} Ω (μ = μ0)<br>
      TM (3.17): rTM = (Z2 cos φt − Z1 cos φi)/(Z2 cos φt + Z1 cos φi) = ${hl(fmt(rTM), TM)}, tTM = 2Z2 cos φi/(Z2 cos φt + Z1 cos φi) = ${hl(fmt(tTM), TM)}<br>
      TE (3.18): rTE = (Z2 cos φi − Z1 cos φt)/(Z2 cos φi + Z1 cos φt) = ${hl(fmt(rTE), !TM)}, tTE = 2Z2 cos φi/(Z2 cos φi + Z1 cos φt) = ${hl(fmt(tTE), !TM)}<br>
      Brewster angle φB = tan⁻¹√(ε2/ε1) = tan⁻¹(n2/n1) = <b>${fmt(phiB)}°</b> <span class="k">(3.21, only TM: rTM = 0)</span> · critical angle φc = ${phiC == null ? '<span class="k">none (n1 < n2)</span>' : `sin⁻¹(n2/n1) = <b>${fmt(phiC)}°</b> <span class="k">(3.20)</span>`}<br>
      <span class="k">Arrow lengths: incident 1, reflected |r|, transmitted |t|; ${TM ? 'TM: E lies in the plane of incidence, ⊥ k' : 'TE: E points out of the plane of incidence'}.${total ? ' Total reflection: |r| = 1.' : ''}</span>`);
  }
  api.onChange(recompute);

  const o = new THREE.Vector3(), d = new THREE.Vector3(), zU = new THREE.Vector3(0, 0, 1);
  let ph = 0;
  function draw(arr, dir, k, amp, sFrom, sTo) {
    const eDir = v.pol === 'TE' ? zU : d.copy(dir).cross(zU).normalize();
    const eD = eDir.clone();
    for (let i = 0; i < N; i++) {
      const s = sFrom + (i / (N - 1)) * (sTo - sFrom);
      const c = amp * Math.cos(ph - k * s);
      o.copy(dir).multiplyScalar(s);
      arr[i].set(o, c >= 0 ? eD : eD.clone().negate(), Math.abs(c) * 0.9);
    }
  }
  api.onFrame((t, dt) => {
    ph += dt * v.spd * 2 * Math.PI;
    if (!st.di) return;
    draw(waves.i, st.di, st.k1, 1, -L, 0);
    draw(waves.r, st.dr, st.k1, st.r, 0, L);
    if (st.total) waves.t.forEach((a) => { a.obj.visible = false; });
    else draw(waves.t, st.dt, st.k2, st.t, 0, L * 0.7);
  });
}
