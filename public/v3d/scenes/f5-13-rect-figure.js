// 3D copy of the professor's own sketches of the rectangular waveguide, drawn the way the slides draw them:
//   Fig. 5.6  — the guide: white front face, grey top and side, a along the bottom, b up the left side,
//               axes X to the left, Y up, Z into the page (along the guide)
//   Fig. 5.14 — E-field patterns of TEmn (grey arrow glyphs on the cross-section, a = 2b)
//   Fig. 5.24 — H-field patterns of TMmn (closed loops)
//   Fig. 5.13 — the meaning of m and n: half cosine waves across a and b, alternate half-waves shaded
// Field formulas: TE (slide 5.12) Ex ∝ ky cos(mπx/a) sin(nπy/b), Ey ∝ −kx sin(mπx/a) cos(nπy/b);
//                 TM (slide 5.23) Hx ∝ ky sin(mπx/a) cos(nπy/b), Hy ∝ −kx cos(mπx/a) sin(nπy/b),
//                 Ex ∝ −kx cos(mπx/a) sin(nπy/b), Ey ∝ −ky sin(mπx/a) cos(nπy/b).
// x runs to the right and y up as seen on the front face. Each slide picture is a snapshot with its own overall sign;
// SIGN reproduces the arrow directions printed on slides 5.14 and 5.24 (other modes: +1).
export const camera = { camera: [4.5, 3.2, 7.0], target: [0.6, 0.15, -1.6] };

const SIGN = {
  'TE-E': { '1,0': -1, '2,0': 1, '0,1': 1, '0,2': -1, '1,1': -1, '1,2': 1, '2,1': -1, '2,2': 1 },
  'TM-H': { '1,1': -1, '1,2': 1, '2,1': 1, '2,2': -1 },
};

export default function build(api, eng) {
  const { THREE, textSprite, line, updateLine } = eng;
  const S = api.scene;
  S.background = new THREE.Color(0xffffff);           // the slide page
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const INK = 0x3b4a63, GREY = 0xd9d9d9, BLUE = '#2f5597';
  let A = 4, B = 2, LEN = 4.4;

  // ---- the guide of Fig. 5.6 (front face at z = 0, the guide runs into the page along −z)
  const flat = (color) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const walls = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [flat(GREY), flat(GREY), flat(GREY), flat(GREY), flat(0xffffff), flat(GREY)]);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: INK }));
  S.add(walls, edges);
  const frame = line([V(), V(), V(), V(), V()], 0x111111);   // black frame of the pattern pictures (Fig. 5.14 / 5.24)
  S.add(frame);

  // ---- dimension marks a, b and the axes of Fig. 5.6
  const dimA = [line([V(), V()], INK), line([V(), V()], INK)], dimB = [line([V(), V()], INK), line([V(), V()], INK)];
  dimA.concat(dimB).forEach((l) => S.add(l));
  const la = textSprite('a', BLUE, 0.62), lb = textSprite('b', BLUE, 0.62);
  S.add(la, lb);
  const axLines = [line([V(), V()], 0x7f7f7f), line([V(), V()], 0x7f7f7f), line([V(), V()], 0x7f7f7f)];
  const axHeads = [0, 1, 2].map(() => new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 12), new THREE.MeshBasicMaterial({ color: 0x7f7f7f })));
  const axText = ['X', 'Y', 'Z'].map((t) => textSprite(t, '#7f7f7f', 0.36));
  // drawn on top of the grey wall, as on the slide
  axLines.concat(axHeads).forEach((o) => { o.material.depthTest = false; o.renderOrder = 9; S.add(o); });
  axText.forEach((t) => S.add(t));

  // ---- arrow glyphs of Fig. 5.14 / 5.24: flat grey triangles on the front face
  const tri = new THREE.Shape();
  tri.moveTo(0.5, 0); tri.lineTo(-0.5, 0.5); tri.lineTo(-0.5, -0.5); tri.lineTo(0.5, 0);
  const MAXN = 40 * 14;
  const glyphs = new THREE.InstancedMesh(new THREE.ShapeGeometry(tri), new THREE.MeshBasicMaterial({ color: 0xffffff }), MAXN);
  glyphs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  glyphs.setColorAt(0, new THREE.Color());
  S.add(glyphs);
  const zeroText = textSprite('(E,H = 0)', '#9a9a9a', 0.34);
  S.add(zeroText);

  // ---- Fig. 5.13: shaded half-waves, band lines and the cosine curves
  const bandMat = new THREE.MeshBasicMaterial({ color: 0xdcdcdc, side: THREE.DoubleSide });
  const bands = [];
  const bandLines = [];
  const curveM = line([V(), V()], 0x8c8c8c), curveN = line([V(), V()], 0x8c8c8c);
  const midM = line([V(), V()], 0x555555, { dashed: true }), midN = line([V(), V()], 0x555555, { dashed: true });
  S.add(curveM, curveN, midM, midN);
  let lm = textSprite(' ', BLUE, 0.4), ln = textSprite(' ', BLUE, 0.4);
  S.add(lm, ln);

  const v = api.values;
  api.choice({ key: 'view', label: 'picture', options: [['E', 'E-field (Fig. 5.14)'], ['H', 'H-field (Fig. 5.24)'], ['waves', 'half waves m, n (Fig. 5.13)']], value: 'E' });
  api.choice({ key: 'type', label: 'mode', options: [['TE', 'TEmn'], ['TM', 'TMmn']], value: 'TE' });
  api.slider({ key: 'm', label: 'm (across a)', min: 0, max: 4, step: 1, value: 1 });
  api.slider({ key: 'n', label: 'n (across b)', min: 0, max: 3, step: 1, value: 0 });
  api.slider({ key: 'ratio', label: 'a / b', min: 1, max: 3, step: 0.05, value: 2 });
  api.check({ key: 'osc', label: 'oscillate in time (cos ωt)', value: false });

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), zAx = V(0, 0, 1), sc = new THREE.Vector3(), pos = new THREE.Vector3(), col = new THREE.Color();
  let amp = 1;

  function field(u, w, m, n, TE, view) {
    // u, w in 0…1 across a (to the right) and b (up); returns [Fx, Fy] in units of the wave numbers
    const kx = m / A, ky = n / B, cx = Math.cos(m * Math.PI * u), sx = Math.sin(m * Math.PI * u), cy = Math.cos(n * Math.PI * w), sy = Math.sin(n * Math.PI * w);
    if (TE && view === 'E') return [ky * cx * sy, -kx * sx * cy];
    if (TE) return [kx * sx * cy, ky * cx * sy];               // TE transverse H (slide 5.12, without the common factor)
    if (view === 'H') return [ky * sx * cy, -kx * cx * sy];
    return [-kx * cx * sy, -ky * sx * cy];                     // TM transverse E
  }

  function drawGlyphs() {
    const m = Math.round(v.m), n = Math.round(v.n), TE = v.type === 'TE', view = v.view;
    const exists = TE ? m + n > 0 : m > 0 && n > 0;
    const show = view !== 'waves' && exists;
    glyphs.visible = show;
    zeroText.visible = view !== 'waves' && !exists;
    if (!show) return;
    const NY = 11, NX = Math.max(8, Math.round(NY * (A / B) * 1.05));
    const cw = A / NX, ch = B / NY, cell = Math.min(cw, ch);
    const key = `${TE ? 'TE' : 'TM'}-${view}`, sgn = ((SIGN[key] || {})[`${m},${n}`] ?? 1) * amp;
    const vals = [];
    let mx = 1e-12;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const u = (i + 0.5) / NX, w = (j + 0.5) / NY, [fx, fy] = field(u, w, m, n, TE, view);
      const mag = Math.hypot(fx, fy); mx = Math.max(mx, mag); vals.push([u, w, fx * sgn, fy * sgn, mag]);
    }
    vals.forEach(([u, w, fx, fy, mag], k) => {
      const r = mag / mx, L = Math.max(0.12, r) * cell * 1.0;
      pos.set((u - 0.5) * A, (w - 0.5) * B, 0.004);
      q.setFromAxisAngle(zAx, Math.atan2(fy, fx));
      sc.set(L, L * 0.7, 1);
      glyphs.setMatrixAt(k, m4.compose(pos, q, sc));
      col.setRGB(0.66 - 0.4 * r, 0.66 - 0.4 * r, 0.66 - 0.4 * r);
      glyphs.setColorAt(k, col);
    });
    glyphs.count = vals.length;
    glyphs.instanceMatrix.needsUpdate = true;
    glyphs.instanceColor.needsUpdate = true;
  }

  function drawWaves() {
    bands.forEach((b) => { S.remove(b); b.geometry.dispose(); });
    bandLines.forEach((l) => { S.remove(l); l.geometry.dispose(); });
    bands.length = 0; bandLines.length = 0;
    const on = v.view === 'waves';
    [curveM, curveN, midM, midN, lm, ln].forEach((o) => { o.visible = on; });
    if (!on) return;
    const m = Math.round(v.m), n = Math.round(v.n), z = 0.003;
    // shaded half-waves across a (every second one, starting at x = 0 like the left picture of Fig. 5.13)
    for (let i = 0; i < m; i += 2) {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(A / m, B), bandMat);
      g.position.set(-A / 2 + (i + 0.5) * A / m, 0, z / 2); S.add(g); bands.push(g);
    }
    for (let i = 1; i < m; i++) { const x = -A / 2 + i * A / m; const l = line([V(x, -B / 2, z), V(x, B / 2, z)], 0x111111); S.add(l); bandLines.push(l); }
    for (let j = 1; j < n; j++) { const y = B / 2 - j * B / n; const l = line([V(-A / 2, y, z), V(A / 2, y, z)], 0x111111); S.add(l); bandLines.push(l); }
    // the curves: cos(mπx/a) across a (around the dashed middle line), −cos(nπy′/b) across b with y′ measured from the top
    const pm = [], pn = [];
    for (let k = 0; k <= 160; k++) {
      const t = k / 160;
      pm.push(V((t - 0.5) * A, 0.28 * B * Math.cos(m * Math.PI * t) * amp, z * 2));
      pn.push(V(-0.18 * A * Math.cos(n * Math.PI * t) * amp, B / 2 - t * B, z * 2));
    }
    updateLine(curveM, pm); updateLine(curveN, pn);
    updateLine(midM, [V(-A / 2, 0, z), V(A / 2, 0, z)]); updateLine(midN, [V(0, -B / 2, z), V(0, B / 2, z)]);
    [lm, ln].forEach((s) => { S.remove(s); if (s.material.map) s.material.map.dispose(); s.material.dispose(); });
    lm = textSprite(`m = ${m}  →  kx = ${m}π/a      n = ${n}  →  ky = ${n}π/b`, BLUE, 0.3); ln = textSprite(' ', BLUE, 0.1);
    lm.position.set(0, -B / 2 - 1.15, 0); ln.position.set(0, -B / 2 - 1.15, 0);
    S.add(lm, ln);
  }

  function layout() {
    A = 1.55 * v.ratio + 0.9; B = A / v.ratio; LEN = 1.1 * A;
    walls.scale.set(A, B, LEN); walls.position.set(0, 0, -LEN / 2);
    edges.scale.set(A, B, LEN); edges.position.set(0, 0, -LEN / 2);
    const z = 0.006;
    updateLine(frame, [V(-A / 2, -B / 2, z), V(A / 2, -B / 2, z), V(A / 2, B / 2, z), V(-A / 2, B / 2, z), V(-A / 2, -B / 2, z)]);
    // dimension ticks: a under the bottom edge, b left of the front face (as in Fig. 5.6)
    updateLine(dimA[0], [V(-A / 2, -B / 2 - 0.12, 0), V(-A / 2, -B / 2 - 0.42, 0)]);
    updateLine(dimA[1], [V(A / 2, -B / 2 - 0.12, 0), V(A / 2, -B / 2 - 0.42, 0)]);
    updateLine(dimB[0], [V(-A / 2 - 0.1, B / 2, 0), V(-A / 2 - 0.5, B / 2, 0)]);
    updateLine(dimB[1], [V(-A / 2 - 0.1, -B / 2, 0), V(-A / 2 - 0.5, -B / 2, 0)]);
    la.position.set(0, -B / 2 - 0.5, 0); lb.position.set(-A / 2 - 0.55, 0, 0);
    // axes at the far end, above the right side wall: X to the left, Y up, Z into the page
    const o = V(A / 2 + 0.02, 0.28 * B, -0.55 * LEN);            // on the right side wall, like Fig. 5.6
    [[V(-1, 0, 0), 0.7], [V(0, 1, 0), 0.6], [V(0, 0, -1), 1.1]].forEach(([d, len], i) => {
      const tip = o.clone().addScaledVector(d, len);
      updateLine(axLines[i], [o, tip]);
      axHeads[i].position.copy(tip); axHeads[i].quaternion.setFromUnitVectors(V(0, 1, 0), d);
      axText[i].position.copy(tip).addScaledVector(d, 0.28).add(V(0, i === 1 ? 0 : 0.14, 0));
    });
    zeroText.position.set(0, 0, 0.02);
  }

  function recompute() {
    layout();
    drawGlyphs();
    drawWaves();
    const m = Math.round(v.m), n = Math.round(v.n), TE = v.type === 'TE', name = `${TE ? 'TE' : 'TM'}<sub>${m}${n}</sub>`;
    const exists = TE ? m + n > 0 : m > 0 && n > 0;
    const what = v.view === 'waves'
      ? `m = ${m} half cosine/sine waves across a ⇒ k<sub>x</sub> = ${m}π/a · n = ${n} across b ⇒ k<sub>y</sub> = ${n}π/b <span class="k">(slide 5.13)</span>`
      : !exists ? `<span class="w">${name}: (E, H = 0) — ${TE ? 'TE00 does not exist (slide 5.14)' : 'TM needs m ≥ 1 and n ≥ 1 (slide 5.24)'}</span>`
      : v.view === 'E'
        ? `${name}: transverse E-field — ${TE ? 'E<sub>x</sub> ∝ k<sub>y</sub> cos(mπx/a) sin(nπy/b), E<sub>y</sub> ∝ −k<sub>x</sub> sin(mπx/a) cos(nπy/b) <span class="k">(slide 5.12; picture as on slide 5.14)</span>' : 'E<sub>x</sub> ∝ −k<sub>x</sub> cos sin, E<sub>y</sub> ∝ −k<sub>y</sub> sin cos <span class="k">(slide 5.23)</span>'}`
        : `${name}: transverse H-field — ${TE ? 'H<sub>x</sub> ∝ k<sub>x</sub> sin(mπx/a) cos(nπy/b), H<sub>y</sub> ∝ k<sub>y</sub> cos(mπx/a) sin(nπy/b) <span class="k">(slide 5.12)</span>' : 'H<sub>x</sub> ∝ k<sub>y</sub> sin(mπx/a) cos(nπy/b), H<sub>y</sub> ∝ −k<sub>x</sub> cos(mπx/a) sin(nπy/b) <span class="k">(slide 5.23; closed loops as on slide 5.24)</span>'}`;
    api.out(`<span class="k">The slide sketch in 3D (Fig. 5.6):</span> guide a × b, a = ${fmtR(v.ratio)}·b, X to the left, Y up, Z along the guide into the page.<br>${what}<br><span class="k">Arrow length and darkness = field strength, as in the slide pictures (snapshot at t = 0${v.osc ? ', now oscillating with cos ωt' : ''}).</span>`);
  }
  const fmtR = (x) => (+x.toFixed(2)).toString();

  api.onChange(recompute);
  let ph = 0;
  api.onFrame((t, dt) => {
    if (v.osc) { ph += dt * 2 * Math.PI * 0.3; amp = Math.cos(ph); drawGlyphs(); if (v.view === 'waves') drawWaves(); }
    else if (amp !== 1) { amp = 1; ph = 0; drawGlyphs(); drawWaves(); }
  });
}
