// 3D version of the slide sketches Fig. 3.11–3.16: oblique incidence on the interface z = 0 (x up, z to the right,
// y out of the page — as on the slides). Incident (E0, H0, ki), reflected (Er, Hr, kr), transmitted (Et, Ht, kt)
// with the angles φi, φr, φt measured from the normal (z axis).
//   TM (Fig. 3.14 top / 3.15 / 3.16): E in the plane of incidence, H along y (⊙ / ⊗ on the slide)
//   TE (Fig. 3.14 bottom): E along y, H in the plane of incidence
// Directions are the slide's reference directions; the lengths are scaled with r and t of slides 3.17 (TM) / 3.18 (TE)
// (a negative r or t turns the arrow around). Snell: n1 sin φi = n2 sin φt.
export const camera = { camera: [3.8, 2.6, 10.5], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, physGroup, BASIS_WAVE, textSprite, line, updateLine, fmt, Z0 } = eng;
  const g = physGroup(BASIS_WAVE); // physics x up, y toward the viewer, z to the right
  api.scene.add(g);
  const COL = { E: 0x4d8dff, H: 0xff4d4d, k: 0xf2f4f8 };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // media and interface
  const box1 = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 6), new THREE.MeshStandardMaterial({ color: 0xe8edf3, transparent: true, opacity: 0.05, depthWrite: false }));
  box1.position.set(0, 0, -3);
  const box2 = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 6), new THREE.MeshStandardMaterial({ color: 0x9aa6b6, transparent: true, opacity: 0.22, depthWrite: false }));
  box2.position.set(0, 0, 3);
  g.add(box1, box2);
  const ifc = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), new THREE.MeshBasicMaterial({ color: 0xcfd8e4, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
  g.add(ifc);
  // plane of incidence (x–z plane, y = 0) like Fig. 3.11
  const poi = new THREE.Mesh(new THREE.PlaneGeometry(6, 12), new THREE.MeshBasicMaterial({ color: 0xffb070, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  poi.rotation.x = Math.PI / 2; // PlaneGeometry lies in x–y; rotate into x–z
  g.add(poi);
  const poiLab = textSprite('plane of incidence', '#ffc590', 0.36); poiLab.position.set(-2.6, 0, -4.6); g.add(poiLab);

  const ax = (dir, len, lab, col = 0x9aa7bd) => {
    const a = new Arrow(col, 0.1, 0.014);
    a.set(V(0, 0, 0), V(...dir), len);
    g.add(a.obj);
    const t = textSprite(lab, '#c9d2e0', 0.42);
    t.position.set(dir[0] * (len + 0.3), dir[1] * (len + 0.3), dir[2] * (len + 0.3));
    g.add(t);
  };
  ax([1, 0, 0], 3.2, 'x'); ax([0, 1, 0], 1.4, 'y'); ax([0, 0, 1], 6.2, 'z');
  g.add(line([V(0, 0, -6.2), V(0, 0, 0)], 0x9aa7bd, { opacity: 0.7 }));
  const nArrow = new Arrow(0xc9d2e0, 0.15, 0.03); nArrow.set(V(0, 0, 0), V(0, 0, -1), 1.6); g.add(nArrow.obj);
  const nLab = textSprite('n (normal)', '#c9d2e0', 0.34); nLab.position.set(-0.3, 0, -2); g.add(nLab);

  const lab = (txt, col, size, p) => { const s = textSprite(txt, col, size); s.position.set(...p); g.add(s); return s; };
  lab('Medium 1: ε1, μ1', '#9cc0ff', 0.4, [2.3, 0, -4.4]);
  lab('Medium 2: ε2, μ2', '#9cc0ff', 0.4, [2.3, 0, 4.4]);
  const tir = lab('total reflection: no transmitted wave', '#ffb4b4', 0.36, [-1.4, 0, 3.2]);

  // rays (thin lines) and angle arcs
  const rayI = line([V(), V(0, 0, 1)], 0x6d8fd0), rayR = line([V(), V(0, 0, 1)], 0x6d8fd0), rayT = line([V(), V(0, 0, 1)], 0x6d8fd0);
  const arcI = line([V(), V(0, 0, 1)], 0xffffff), arcR = line([V(), V(0, 0, 1)], 0xffffff), arcT = line([V(), V(0, 0, 1)], 0xffffff);
  g.add(rayI, rayR, rayT, arcI, arcR, arcT);
  const lI = lab('φi', '#ffffff', 0.42, [0, 0, 0]), lR = lab('φr', '#ffffff', 0.42, [0, 0, 0]), lT = lab('φt', '#ffffff', 0.42, [0, 0, 0]);

  function triad(names) {
    const E = new Arrow(COL.E, 0.2, 0.04), H = new Arrow(COL.H, 0.2, 0.04), K = new Arrow(COL.k, 0.22, 0.04);
    g.add(E.obj, H.obj, K.obj);
    const lE = lab(names[0], '#8fb6ff', 0.44, [0, 0, 0]), lH = lab(names[1], '#ff8a8a', 0.44, [0, 0, 0]), lK = lab(names[2], '#f2f4f8', 0.44, [0, 0, 0]);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshStandardMaterial({ color: 0xdddddd }));
    g.add(dot);
    const put = (arrow, label, o, dir, len) => {
      const l = Math.abs(len);
      if (l < 1e-3) { arrow.obj.visible = label.visible = false; return; }
      arrow.obj.visible = label.visible = true;
      const d = dir.clone().multiplyScalar(Math.sign(len));
      arrow.set(o, d, l);
      label.position.copy(o).addScaledVector(d, l + 0.35);
    };
    return {
      set(o, e, eDir, h, hDir, kDir, visible = true) {
        [E.obj, H.obj, K.obj, lE, lH, lK, dot].forEach((x) => { x.visible = visible; });
        if (!visible) return;
        dot.position.copy(o);
        put(E, lE, o, eDir, e); put(H, lH, o, hDir, h); put(K, lK, o, kDir, 1.25);
      },
    };
  }
  const inc = triad(['E0', 'H0', 'ki']), ref = triad(['Er', 'Hr', 'kr']), tra = triad(['Et', 'Ht', 'kt']);

  const v = api.values;
  api.choice({ key: 'pol', label: 'polarization', options: [['TM', 'TM (E in the plane)'], ['TE', 'TE (E ⊥ plane)']], value: 'TM' });
  const sA = api.slider({ key: 'ai', label: 'angle φi', min: 0, max: 89, step: 0.5, value: 40, unit: '°' });
  const sN1 = api.slider({ key: 'n1', label: 'n1', min: 1, max: 3, step: 0.01, value: 1 });
  const sN2 = api.slider({ key: 'n2', label: 'n2', min: 1, max: 3, step: 0.01, value: Math.sqrt(5) });
  api.check({ key: 'pl', label: 'show the plane of incidence and the normal n (Fig. 3.11)', value: true });
  api.check({ key: 'osc', label: 'let the vectors oscillate in time (cos ωt)', value: false });
  api.buttons([
    ['→ Brewster angle', () => sA.set(Math.min(89, (Math.atan(v.n2 / v.n1) * 180) / Math.PI))],
    ['→ critical angle', () => { if (v.n1 > v.n2) sA.set((Math.asin(v.n2 / v.n1) * 180) / Math.PI); }],
    ['air → dry wall (εr 5)', () => { sN1.set(1); sN2.set(Math.sqrt(5)); }],
    ['glass → air', () => { sN1.set(1.5); sN2.set(1); }],
  ]);

  const L = 1.5, S = 2.3; // E0 length, distance of the triads from the origin
  let st = null;
  function recompute() {
    const pi = (v.ai * Math.PI) / 180;
    const sn = (v.n1 / v.n2) * Math.sin(pi);
    const total = sn > 1;
    const pt = total ? Math.PI / 2 : Math.asin(sn);
    const Z1 = Z0 / v.n1, Z2 = Z0 / v.n2, ci = Math.cos(pi), ct = Math.cos(pt);
    const TM = v.pol === 'TM';
    const rTM = total ? 1 : (Z2 * ct - Z1 * ci) / (Z2 * ct + Z1 * ci), tTM = total ? 0 : (2 * Z2 * ci) / (Z2 * ct + Z1 * ci);
    const rTE = total ? 1 : (Z2 * ci - Z1 * ct) / (Z2 * ci + Z1 * ct), tTE = total ? 0 : (2 * Z2 * ci) / (Z2 * ci + Z1 * ct);
    const r = TM ? rTM : rTE, t = TM ? tTM : tTE;
    // directions (physics x, y, z): incident comes from the upper left towards the origin
    const si = Math.sin(pi), stt = Math.sin(pt);
    const ki = V(-si, 0, ci), kr = V(-si, 0, -ci), kt = V(-stt, 0, ct);
    st = { pi, pt, total, r, t, TM, ki, kr, kt, Z1, Z2, si, ci, stt, ct };
    updateLine(rayI, [ki.clone().multiplyScalar(-5.5), V()]);
    updateLine(rayR, [V(), kr.clone().multiplyScalar(5.5)]);
    updateLine(rayT, [V(), kt.clone().multiplyScalar(5.5)]);
    rayT.visible = !total;
    tir.visible = total;
    const arc = (a0, a1, rad) => { const p = []; for (let j = 0; j <= 24; j++) { const a = a0 + ((a1 - a0) * j) / 24; p.push(V(rad * Math.sin(a), 0, rad * Math.cos(a))); } return p; };
    // angles measured from the normal (z axis): incident ray lies at angle π − φi seen from the origin … use explicit points
    updateLine(arcI, arc(Math.PI, Math.PI - pi, 1.2).map((p) => V(p.x, 0, p.z)));
    updateLine(arcR, arc(Math.PI, Math.PI + pi, 1.2).map((p) => V(p.x, 0, p.z)));
    updateLine(arcT, arc(0, -pt, 1.2).map((p) => V(p.x, 0, p.z)));
    arcT.visible = lT.visible = !total;
    lI.position.set(1.6 * Math.sin(Math.PI - pi / 2), 0, 1.6 * Math.cos(Math.PI - pi / 2));
    lR.position.set(1.6 * Math.sin(Math.PI + pi / 2), 0, 1.6 * Math.cos(Math.PI + pi / 2));
    lT.position.set(1.6 * Math.sin(-pt / 2), 0, 1.6 * Math.cos(-pt / 2));
    poi.visible = poiLab.visible = nArrow.obj.visible = nLab.visible = !!v.pl;
    draw(1);
    const phiB = (Math.atan(v.n2 / v.n1) * 180) / Math.PI;
    api.out(`<span class="k">The sketches of slides 3.11–3.16 in 3D — blue E, red H, white k; the slide's ⊙ / ⊗ are the arrows along y.</span><br>
      ${TM ? '<b>TM</b>: E in the plane of incidence, H ⊥ plane (along y) — slides 3.13, 3.15, 3.16' : '<b>TE</b>: E ⊥ plane of incidence (along y), H in the plane — slide 3.12'}<br>
      Snell n1 sin φi = n2 sin φt ⇒ φt = ${total ? '<span class="w">— (total reflection)</span>' : `<b>${fmt((pt * 180) / Math.PI)}°</b>`} · φr = φi · Z1 = ${fmt(Z1)} Ω, Z2 = ${fmt(Z2)} Ω<br>
      r${TM ? 'TM' : 'TE'} = <b>${fmt(r)}</b>, t${TM ? 'TM' : 'TE'} = <b>${fmt(t)}</b> <span class="k">(slide ${TM ? '3.17' : '3.18'})</span> — the arrows are E0·(1, r, t) and H = E/Z; a negative value turns the arrow around.
      ${TM && Math.abs(v.ai - phiB) < 0.6 ? '<br><span class="w">Brewster angle: rTM = 0 — no reflected wave (slide 3.21).</span>' : ''}`);
  }
  function draw(c) {
    if (!st) return;
    const { TM, ki, kr, kt, r, t, total, Z1, Z2, si, ci, stt, ct } = st;
    const y = V(0, 1, 0);
    const Hs = 0.8, ratio = Z1 / Z2;
    // reference directions of the slide (Fig. 3.14)
    const eI = TM ? V(ci, 0, si) : y, hI = TM ? y : V(-ci, 0, -si);
    const eR = TM ? V(ci, 0, -si) : y, hR = TM ? V(0, -1, 0) : V(ci, 0, -si);
    const eT = TM ? V(ct, 0, stt) : y, hT = TM ? y : V(-ct, 0, -stt);
    inc.set(ki.clone().multiplyScalar(-S), L * c, eI, L * Hs * c, hI, ki);
    ref.set(kr.clone().multiplyScalar(S), r * L * c, eR, r * L * Hs * c, hR, kr, Math.abs(r) > 1e-3);
    tra.set(kt.clone().multiplyScalar(S), t * L * c, eT, t * L * Hs * ratio * c, hT, kt, !total);
  }
  api.onChange(recompute);
  let ph = 0;
  api.onFrame((tt, dt) => { if (v.osc) { ph += dt * 2 * Math.PI * 0.35; draw(Math.cos(ph)); } });
}
