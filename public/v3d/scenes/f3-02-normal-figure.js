// 3D version of the slide sketch Fig. 3.2 / 3.5 / 3.6: interface at z = 0, medium 1 (ε1, μ1, Z1) left, medium 2 right.
// Incident (E0, H0, ki), reflected (Er, Hr, kr) and transmitted (Et, Ht, kt) field vectors like on the slide
// (E blue, H red, k white). The ⊙ / ⊗ of the slide become real arrows along y. Arrow lengths follow r and t
// of slide 3.4: Er = r·E0, Et = t·E0, H = E/Z; a negative r turns Er around (PEC: r = −1, t = 0, slide 3.5).
export const camera = { camera: [4.2, 3.2, 9.5], target: [0, 0.4, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, physGroup, BASIS_WAVE, textSprite, line, fmt, Z0 } = eng;
  const g = physGroup(BASIS_WAVE); // physics x up, y toward the viewer, z to the right
  api.scene.add(g);
  const COL = { E: 0x4d8dff, H: 0xff4d4d, k: 0xf2f4f8 };
  const L = 1.6; // length of E0

  // media
  const m1 = new THREE.Mesh(new THREE.BoxGeometry(5, 0.02, 6), new THREE.MeshBasicMaterial({ color: 0xdfe5ee, transparent: true, opacity: 0.06, depthWrite: false }));
  const box1 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.6, 6), new THREE.MeshStandardMaterial({ color: 0xe8edf3, transparent: true, opacity: 0.06, depthWrite: false }));
  box1.position.set(0, 0, -3);
  const box2 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.6, 6), new THREE.MeshStandardMaterial({ color: 0x9aa6b6, transparent: true, opacity: 0.28, depthWrite: false }));
  box2.position.set(0, 0, 3);
  g.add(box1, box2);
  void m1;
  const ifc = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.6), new THREE.MeshBasicMaterial({ color: 0xcfd8e4, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
  g.add(ifc); // plane z = 0 (x–y plane)
  const ifcEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(5.6, 4.6)), new THREE.LineBasicMaterial({ color: 0xcfd8e4, transparent: true, opacity: 0.6 }));
  g.add(ifcEdge);

  // axes like the slide: x up, z along the propagation, y out of the page
  const ax = (dir, len, lab) => {
    const a = new Arrow(0x9aa7bd, 0.1, 0.014);
    a.set(new THREE.Vector3(), new THREE.Vector3(...dir), len);
    g.add(a.obj);
    const t = textSprite(lab, '#c9d2e0', 0.42);
    t.position.set(dir[0] * (len + 0.3), dir[1] * (len + 0.3), dir[2] * (len + 0.3));
    g.add(t);
  };
  ax([1, 0, 0], 2.8, 'x'); ax([0, 1, 0], 1.6, 'y'); ax([0, 0, 1], 6.3, 'z');
  g.add(line([new THREE.Vector3(0, 0, -6.2), new THREE.Vector3(0, 0, 0)], 0x9aa7bd, { opacity: 0.8 }));

  const lab = (txt, col, size, p) => { const s = textSprite(txt, col, size); s.position.set(...p); g.add(s); return s; };
  lab('ε1, μ1', '#e6ebf3', 0.48, [2.0, 0, -5.2]);
  lab('Z1 = √(μ1/ε1)', '#e6ebf3', 0.4, [0.9, 0, -5.2]);
  const lM2 = lab('ε2, μ2', '#e6ebf3', 0.48, [2.0, 0, 5.2]);
  const lZ2 = lab('Z2 = √(μ2/ε2)', '#e6ebf3', 0.4, [0.9, 0, 5.2]);
  const lNo = lab('no transmitted wave: t = 0', '#ffb4b4', 0.38, [1.2, 0, 3.2]);

  // one triad = E, H, k arrows + labels
  function triad(name, origin, kName = name) {
    const o = new THREE.Vector3(...origin);
    const E = new Arrow(COL.E, 0.18, 0.045), H = new Arrow(COL.H, 0.18, 0.045), K = new Arrow(COL.k, 0.2, 0.045);
    g.add(E.obj, H.obj, K.obj);
    const lE = lab('E' + name, '#8fb6ff', 0.46, [0, 0, 0]);
    const lH = lab('H' + name, '#ff8a8a', 0.46, [0, 0, 0]);
    const lK = lab('k' + kName, '#f2f4f8', 0.46, [0, 0, 0]);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshStandardMaterial({ color: COL.H }));
    g.add(dot);
    dot.position.copy(o);
    return {
      set(e, h, kdir, visible = true) {
        [E.obj, H.obj, K.obj, lE, lH, lK, dot].forEach((x) => { x.visible = visible; });
        if (!visible) return;
        const ue = new THREE.Vector3(Math.sign(e) || 1, 0, 0), uh = new THREE.Vector3(0, Math.sign(h) || 1, 0), uk = new THREE.Vector3(0, 0, kdir);
        E.set(o, ue, Math.abs(e)); H.set(o, uh, Math.abs(h)); K.set(o, uk, 1.3);
        if (Math.abs(e) < 1e-3) { E.obj.visible = lE.visible = false; }
        if (Math.abs(h) < 1e-3) { H.obj.visible = lH.visible = false; }
        lE.position.copy(o).add(ue.clone().multiplyScalar(Math.abs(e) + 0.3)).add(new THREE.Vector3(0, 0, -0.35));
        lH.position.copy(o).add(uh.clone().multiplyScalar(Math.abs(h) + 0.35)).add(new THREE.Vector3(-0.3, 0, 0));
        lK.position.copy(o).add(uk.clone().multiplyScalar(1.6)).add(new THREE.Vector3(0.3, 0, 0));
      },
    };
  }
  const inc = triad('0', [1.0, 0, -2.4], 'i'); // slide: E0, H0, ki
  const ref = triad('r', [-1.4, 0, -1.6]);
  const tra = triad('t', [1.0, 0, 2.4]);

  const v = api.values;
  api.choice({ key: 'm', label: 'medium 2', options: [['d', 'dielectric'], ['pec', 'perfect conductor (PEC)']], value: 'd' });
  api.slider({ key: 'er2', label: 'εr2', min: 1, max: 16, step: 0.1, value: 4 });
  api.check({ key: 'osc', label: 'let the vectors oscillate in time (cos ωt)', value: false });

  let r = 0, t = 1, z1 = Z0, z2 = Z0, pec = false;
  function recompute() {
    pec = v.m === 'pec';
    const n2 = Math.sqrt(v.er2);
    z1 = Z0; z2 = pec ? 0 : Z0 / n2;
    r = (z2 - z1) / (z2 + z1);
    t = (2 * z2) / (z2 + z1);
    box2.material.color.set(pec ? 0x8d97a6 : 0x9aa6b6);
    box2.material.opacity = pec ? 0.55 : 0.28;
    lM2.visible = lZ2.visible = !pec;
    lNo.visible = pec;
    draw(1);
    api.out(`<span class="k">The sketch of slides 3.2 / 3.5 / 3.6 in 3D — blue E, red H, white k (the slide's ⊙ / ⊗ are the red arrows along y).</span><br>
      Z1 = Z0 = <b>${fmt(z1)} Ω</b> · Z2 = ${pec ? '<b>0</b> (PEC)' : `Z0/√εr2 = <b>${fmt(z2)} Ω</b>`} · r = (Z2 − Z1)/(Z2 + Z1) = <b>${fmt(r)}</b> · t = 2Z2/(Z2 + Z1) = <b>${fmt(t)}</b> <span class="k">(slide 3.4)</span><br>
      Er = r·E0 ${r < 0 ? '<span class="w">(r &lt; 0: Er points down — the phase flip)</span>' : ''} · Et = t·E0 · H = E/Z for each wave; Hr reverses because kr reverses (slide 3.3: H1 = H0(e^−jkz − r e^+jkz)).<br>
      ${pec ? '<span class="w">PEC (slide 3.5): everything is reflected, Er = −E0, nothing enters medium 2.</span>' : `Bigger εr2 ⇒ smaller Z2 ⇒ larger |r|, smaller Et — but larger Ht = Et/Z2.`}`);
  }
  function draw(c) {
    const Hs = 0.75; // H drawn as E/Z1 · Hs (same scale for all three waves)
    inc.set(L * c, L * Hs * c, 1);
    ref.set(r * L * c, -r * L * Hs * c, -1, Math.abs(r) > 1e-4);
    tra.set(t * L * c, pec ? 0 : t * L * Hs * (z1 / z2) * c, 1, !pec);
  }
  api.onChange(recompute);
  let ph = 0;
  api.onFrame((tt, dt) => { if (v.osc) { ph += dt * 2 * Math.PI * 0.35; draw(Math.cos(ph)); } });
}
