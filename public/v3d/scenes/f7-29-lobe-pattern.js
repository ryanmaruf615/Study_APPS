// 3D copy of the professor's pattern figures, slides 7.29–7.31 (Balanis): a directional pattern with its major lobe along +z,
// rings of side lobes and minor lobes, a back lobe along −z, the ± sign of every lobe, HPBW and FNBW — drawn as the
// normalized field pattern in linear scale with the colour scale of slide 7.29 (blue = 0 … red = 1).
// The pattern is the illustrative one of the slide (Balanis Fig. 2.1): lobes between nulls — main lobe cos-shaped up to the first
// null θ₁ (FNBW = 2θ₁, HPBW = θ₁ ⇒ HPBW ≈ FNBW/2 as on slide 7.32), then a side lobe at the chosen SLL, two minor lobes and the back lobe.
// The linear plot of slide 7.30 (F over θ from −π to π) is drawn in the output panel.
export const camera = { camera: [9.2, 4.6, -2.6], target: [0, 1.0, 0] };

export default function build(api, eng) {
  const { THREE, physGroup, BASIS_ANT, PatternSurface, textSprite, line, updateLine } = eng;
  api.scene.background = new THREE.Color(0xffffff);              // the slide page
  const g = physGroup(BASIS_ANT);                                 // physics x, y, z (z up) → world
  api.scene.add(g);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const INK = '#1d2433', SC = 3.0;

  // axes like the slide: z up, y to the right, x towards the viewer
  const axMat = new THREE.MeshBasicMaterial({ color: 0x1d2433 });
  [[V(1, 0, 0), 'x', 3.9], [V(0, 1, 0), 'y', 4.2], [V(0, 0, 1), 'z', 4.0]].forEach(([d, t, len]) => {
    g.add(line([V(0, 0, 0), d.clone().multiplyScalar(len)], 0x1d2433));
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 12), axMat);
    head.position.copy(d.clone().multiplyScalar(len)); head.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.add(head);
    const s = textSprite(t, INK, 0.42); s.position.copy(d.clone().multiplyScalar(len + 0.32)); g.add(s);
  });

  const surf = new PatternSurface(180, 96);
  g.add(surf.obj);
  const cut = new THREE.Group(); g.add(cut);                       // circular 2-D pattern in the y–z plane
  const cones = new THREE.Group(); g.add(cones);                   // HPBW / FNBW
  const labels = new THREE.Group(); g.add(labels);

  const v = api.values;
  api.choice({ key: 'view', label: 'picture', options: [['3d', '3D pattern (slide 7.29 left)'], ['2d', 'circular 2-D cut (7.29 right)'], ['both', 'both']], value: 'both' });
  api.choice({ key: 'pat', label: 'pattern', options: [['field', 'field |F| (linear)'], ['power', 'power |F|²']], value: 'field' });
  api.slider({ key: 'th1', label: 'first null θ₁ (sets FNBW = 2θ₁)', min: 15, max: 60, step: 1, value: 38, unit: '°' });
  api.slider({ key: 'sll', label: 'side lobe level SLL', min: -20, max: -4, step: 0.5, value: -8, unit: 'dB' });
  api.check({ key: 'marks', label: 'HPBW, FNBW and lobe names', value: true });

  // lobes between nulls: [start, end, peak amplitude, half (back lobe peaks at θ = π)]
  function lobeTable() {
    const t1 = v.th1 * Math.PI / 180, rest = Math.PI - t1, sl = Math.pow(10, v.sll / 20);
    const e1 = t1 + 0.30 * rest, e2 = e1 + 0.24 * rest, e3 = e2 + 0.24 * rest;
    return [[0, t1, 1, 'main'], [t1, e1, sl, 'side'], [e1, e2, 0.62 * sl, 'minor'], [e2, e3, 0.5 * sl, 'minor'], [e3, Math.PI, 0.72 * sl, 'back']];
  }
  const Fs = (th) => {   // signed field pattern: the sign alternates from lobe to lobe (slide 7.29, right)
    const T = lobeTable();
    for (let i = 0; i < T.length; i++) {
      const [a, b, amp, kind] = T[i];
      if (th <= b + 1e-12) {
        const sgn = i % 2 === 0 ? 1 : -1;
        if (kind === 'main') return Math.cos((Math.PI / 2) * th / b);
        if (kind === 'back') return sgn * amp * Math.sin((Math.PI / 2) * (th - a) / (b - a));
        return sgn * amp * Math.sin(Math.PI * (th - a) / (b - a));
      }
    }
    return 0;
  };
  const Fv = (th) => (v.pat === 'power' ? Fs(th) ** 2 : Math.abs(Fs(th)));
  const jet = (t) => new THREE.Color().setHSL(0.66 - 0.66 * Math.min(1, Math.max(0, t)), 0.85, 0.32 + 0.28 * Math.min(1, t));

  function clear(grp) { while (grp.children.length) { const o = grp.children.pop(); o.traverse((c) => { if (c.geometry) c.geometry.dispose(); for (const m of [].concat(c.material || [])) { if (m.map) m.map.dispose(); m.dispose(); } }); } }

  function stats() {   // HPBW from |F|² = ½ (slide 7.32), FNBW from the first null, SLL = highest side lobe (slide 7.31)
    const N = 20000; let thH = null;
    for (let i = 1; i <= N && thH === null; i++) { const th = (i / N) * Math.PI; if (Fs(th) ** 2 < 0.5) thH = th; }
    return { thH, thN: v.th1 * Math.PI / 180, sll: Math.pow(10, v.sll / 20) };
  }

  function lobes() {   // centre angle, sign and peak of every lobe
    return lobeTable().map(([a, b, amp, kind], n) => ({ n, kind, th: kind === 'main' ? 0 : kind === 'back' ? Math.PI : (a + b) / 2, sign: n % 2 === 0 ? '+' : '−', mag: amp }));
  }

  function arc(th, rad, color) {   // arc from −th to +th through the z axis in the y–z plane
    const pts = [];
    for (let i = 0; i <= 40; i++) { const a = -th + (2 * th * i) / 40; pts.push(V(0, rad * Math.sin(a), rad * Math.cos(a))); }
    return line(pts, color);
  }

  function draw() {
    const scale = SC;
    surf.update((th) => Fv(th), scale);
    surf.obj.visible = v.view !== '2d';
    surf.mesh.material.opacity = v.view === 'both' ? 0.55 : 0.93;
    clear(cut); clear(cones); clear(labels);
    if (v.view !== '3d') {      // circular 2-D pattern: the curve in the y–z plane, coloured by amplitude, filled lobes
      for (let i = 0; i < 720; i++) {
        const a1 = (i / 720) * 2 * Math.PI - Math.PI, a2 = ((i + 1) / 720) * 2 * Math.PI - Math.PI;
        const r1 = Fv(Math.abs(a1)) * scale, r2 = Fv(Math.abs(a2)) * scale;
        const geo = new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, r1 * Math.sin(a1), r1 * Math.cos(a1)), V(0, r2 * Math.sin(a2), r2 * Math.cos(a2))]);
        cut.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: jet(Fv(Math.abs(a1))), side: THREE.DoubleSide })));
      }
    }
    const st = stats();
    if (v.marks) {
      const thH = st.thH, thN = st.thN;
      for (const s of [-1, 1]) {
        if (thH) cones.add(line([V(0, 0, 0), V(0, s * 3.9 * Math.sin(thH), 3.9 * Math.cos(thH))], 0x1d2433));
        if (thN) cones.add(line([V(0, 0, 0), V(0, s * 4.2 * Math.sin(thN), 4.2 * Math.cos(thN))], 0x555555));
      }
      if (thH) { cones.add(arc(thH, 2.6, 0x1d2433)); const t = textSprite('HPBW', INK, 0.34); t.position.set(0, -2.6 * Math.sin(thH) - 0.9, 2.6 * Math.cos(thH) + 0.2); labels.add(t); }
      if (thN) { cones.add(arc(thN, 3.4, 0x555555)); const t = textSprite('FNBW', '#555555', 0.34); t.position.set(0, -3.4 * Math.sin(thN) - 0.9, 3.4 * Math.cos(thN) + 0.35); labels.add(t); }
      const L = lobes();
      L.forEach(({ n, kind, th, sign, mag }) => {
        const r = (v.pat === 'power' ? mag * mag : mag) * scale;
        for (const s of [-1, 1]) {   // ± sign of the field in the lobe (slide 7.29 right)
          const sp = textSprite(sign, sign === '+' ? '#b0281a' : '#1d4fa0', 0.34);
          sp.position.set(0, s * (r * 0.55 + 0.12) * Math.sin(th), (r * 0.55 + 0.12) * Math.cos(th)); labels.add(sp);
        }
        const name = { main: 'Major lobe', side: 'Side lobe', minor: 'Minor lobe', back: 'Back lobe' }[kind];
        if (kind !== 'minor' || n === 2) {
          const t = textSprite(kind === 'minor' ? 'Minor lobes' : name, INK, 0.32);
          const rr = r + (kind === 'main' ? 0.45 : 0.7);
          t.position.set(0, rr * Math.sin(th) + (kind === 'main' ? 1.0 : kind === 'back' ? 0.9 : 0.6), rr * Math.cos(th) + (kind === 'back' ? -0.2 : 0));
          labels.add(t);
        }
      });
    }
    const pw = v.pat === 'power';
    api.out(`<span class="k">Slides 7.29–7.31 in 3D:</span> normalized ${pw ? 'power pattern P = |F|²' : 'field pattern F = E(θ,φ)/E₀ (linear scale)'} with its major lobe along +z, side lobes, minor lobes and a back lobe; the colour scale is that of slide 7.29 (blue 0 … red 1). The sign ± of each lobe alternates (slide 7.29, right).<br>
      HPBW = <b>${st.thH ? (2 * st.thH * 180 / Math.PI).toFixed(1) : '—'}°</b> (−3 dB points, slide 7.32) · FNBW = <b>${st.thN ? (2 * st.thN * 180 / Math.PI).toFixed(1) : '—'}°</b> (first nulls) · HPBW/FNBW = ${st.thH && st.thN ? (st.thH / st.thN).toFixed(2) : '—'} (slide 7.32: ≈ ½) · SLL = <b>${st.sll ? (20 * Math.log10(st.sll)).toFixed(1) : '—'} dB</b> (highest side lobe vs main lobe, slide 7.31)<br>
      ${plot(st)}<span class="k">Illustrative pattern drawn like the slide figure (Balanis): lobes between nulls, main lobe up to the first null θ₁. Move θ₁ to see HPBW ≈ FNBW/2 (slide 7.32), move SLL to see the side-lobe level of slide 7.31.</span>`);
  }

  function plot(st) {   // slide 7.30: the same pattern over θ from −π to π (linear plot)
    const W = 420, H = 150, x = (th) => 20 + ((th + Math.PI) / (2 * Math.PI)) * (W - 40), y = (f) => H - 22 - f * (H - 40);
    let d = '';
    for (let i = 0; i <= 600; i++) { const th = -Math.PI + (2 * Math.PI * i) / 600; d += (i ? 'L' : 'M') + x(th).toFixed(1) + ' ' + y(Fv(Math.abs(th))).toFixed(1); }
    const mk = (th, lab, col) => th ? `<line x1="${x(-th)}" y1="${H - 22}" x2="${x(-th)}" y2="18" stroke="${col}" stroke-dasharray="3 3"/><line x1="${x(th)}" y1="${H - 22}" x2="${x(th)}" y2="18" stroke="${col}" stroke-dasharray="3 3"/><text x="${x(th) + 3}" y="${lab === 'HPBW' ? 28 : 40}" font-size="10" fill="${col}">${lab}</text>` : '';
    const tick = (th, t) => `<text x="${x(th)}" y="${H - 6}" font-size="10" text-anchor="middle" fill="#8796ad">${t}</text>`;
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:520px;background:#fff;border-radius:8px;margin:6px 0">
      <defs><linearGradient id="jetg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1e3aa8"/><stop offset="0.3" stop-color="#18b6d6"/><stop offset="0.55" stop-color="#9be02c"/><stop offset="0.75" stop-color="#ffd21f"/><stop offset="1" stop-color="#e2231a"/></linearGradient></defs>
      <path d="${d} L${x(Math.PI)} ${H - 22} L${x(-Math.PI)} ${H - 22} Z" fill="url(#jetg)" opacity="0.9"/><path d="${d}" fill="none" stroke="#1d2433" stroke-width="1"/>
      <line x1="20" y1="${H - 22}" x2="${W - 20}" y2="${H - 22}" stroke="#1d2433"/>${mk(st.thH, 'HPBW', '#1d2433')}${mk(st.thN, 'FNBW', '#666')}
      ${tick(-Math.PI, '−π')}${tick(-Math.PI / 2, '−π/2')}${tick(0, '0')}${tick(Math.PI / 2, 'π/2')}${tick(Math.PI, 'π')}<text x="${W - 14}" y="${H - 8}" font-size="11" fill="#1d2433">θ</text></svg>`;
  }

  api.onChange(draw);
}
