// 3D version of the sketches Fig. 5.6 and 5.13: rectangular waveguide a × b (X across a, Y across b, Z along the guide,
// as on slide 5.6) and the meaning of m and n: m half-waves of cos/sin across a (kx = mπ/a), n across b (ky = nπ/b).
// The cross-section shows Hz ∝ cos(mπx/a)·cos(nπy/b) (TE, slide 5.12) or Ez ∝ sin(mπx/a)·sin(nπy/b) (TM, slide 5.23)
// as a height surface; the two curves on the faces are the 1-D functions of Fig. 5.13.
export const camera = { camera: [6.5, 5.5, 8.5], target: [0, 0.5, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, textSprite, line, updateLine, fmt } = eng;
  const S = api.scene;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  let A = 4, B = 2;
  const LEN = 6;
  // guide walls (light grey like Fig. 5.6) — world: x = X (to the left on the slide is +X; we use +x to the right), y up, z toward the viewer = guide axis
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xd0d6de, metalness: 0.2, roughness: 0.6, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
  const guide = new THREE.Mesh(new THREE.BoxGeometry(1, 1, LEN), wallMat);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, LEN)), new THREE.LineBasicMaterial({ color: 0x9fb0c8 }));
  S.add(guide, edges);
  // cross-section surface at the front opening (z = LEN/2)
  const NX = 60, NY = 40;
  const geo = new THREE.PlaneGeometry(1, 1, NX, NY);
  const colors = new Float32Array(geo.attributes.position.count * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const surf = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.6, transparent: true, opacity: 0.92 }));
  S.add(surf);
  const curveA = line([V(), V(1, 0, 0)], 0xffd23f), curveB = line([V(), V(0, 1, 0)], 0xffd23f);
  S.add(curveA, curveB);
  const la = textSprite('a', '#8fb6ff', 0.55), lb = textSprite('b', '#8fb6ff', 0.55);
  S.add(la, lb);
  const ax = [[V(1, 0, 0), 'X'], [V(0, 1, 0), 'Y'], [V(0, 0, -1), 'Z']].map(([d, t]) => {
    const a = new Arrow(0x9aa7bd, 0.15, 0.02); S.add(a.obj);
    const s = textSprite(t, '#c9d2e0', 0.42); S.add(s);
    return { a, s, d };
  });
  let lm = textSprite(' ', '#ffd23f', 0.4), ln = textSprite(' ', '#ffd23f', 0.4);
  S.add(lm, ln);

  const v = api.values;
  api.choice({ key: 'type', label: 'show', options: [['TE', 'TE: Hz ∝ cos·cos'], ['TM', 'TM: Ez ∝ sin·sin']], value: 'TE' });
  api.slider({ key: 'm', label: 'm (across a)', min: 0, max: 4, step: 1, value: 4 });
  api.slider({ key: 'n', label: 'n (across b)', min: 0, max: 3, step: 1, value: 2 });
  api.slider({ key: 'ratio', label: 'a / b', min: 1, max: 3, step: 0.05, value: 2 });
  api.check({ key: 'osc', label: 'oscillate in time (cos ωt)', value: true });

  let amp = 1;
  function shape() {
    const m = Math.round(v.m), n = Math.round(v.n), TE = v.type === 'TE';
    const p = geo.attributes.position;
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const ix = i % (NX + 1), iy = Math.floor(i / (NX + 1));
      const X = ix / NX, Y = 1 - iy / NY; // 0..1 across a and b
      const f = TE ? Math.cos(m * Math.PI * X) * Math.cos(n * Math.PI * Y) : Math.sin(m * Math.PI * X) * Math.sin(n * Math.PI * Y);
      p.setXYZ(i, (X - 0.5) * A, (Y - 0.5) * B, LEN / 2 + 0.9 * f * amp);
      c.setHSL(f >= 0 ? 0.02 : 0.6, 0.8, 0.35 + 0.3 * Math.abs(f));
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    p.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    geo.computeVertexNormals();
  }
  function recompute() {
    A = 1.6 * v.ratio + 0.8; B = A / v.ratio;
    guide.scale.set(A, B, 1); edges.scale.set(A, B, 1);
    const m = Math.round(v.m), n = Math.round(v.n), TE = v.type === 'TE';
    const ok = TE ? m + n > 0 : m > 0 && n > 0;
    surf.visible = ok;
    // 1-D curves of Fig. 5.13 on the bottom face (along a) and on the left face (along b)
    const pa = [], pb = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const fa = TE ? Math.cos(m * Math.PI * u) : Math.sin(m * Math.PI * u);
      const fb = TE ? Math.cos(n * Math.PI * u) : Math.sin(n * Math.PI * u);
      pa.push(V((u - 0.5) * A, -B / 2 + 0.01, LEN / 2 - 0.6 - 0.5 * fa));
      pb.push(V(-A / 2 + 0.01, (u - 0.5) * B, LEN / 2 - 0.6 - 0.5 * fb));
    }
    updateLine(curveA, pa); updateLine(curveB, pb);
    la.position.set(0, -B / 2 - 0.45, LEN / 2 + 0.3);
    lb.position.set(-A / 2 - 0.45, 0, LEN / 2 + 0.3);
    for (const s of [lm, ln]) { S.remove(s); if (s.material.map) s.material.map.dispose(); s.material.dispose(); }
    lm = textSprite(`m = ${m} → kx = ${m}π/a`, '#ffd23f', 0.36);
    ln = textSprite(`n = ${n} → ky = ${n}π/b`, '#ffd23f', 0.36);
    lm.position.set(0, -B / 2 - 0.9, LEN / 2 - 0.6);
    ln.position.set(-A / 2 - 1.2, B / 2 + 0.35, LEN / 2 - 0.6);
    S.add(lm, ln);
    const o = V(A / 2 + 0.6, B / 2 + 0.2, -LEN / 2 + 0.5);
    ax.forEach(({ a, s, d }) => { a.set(o, d, 1.2); s.position.copy(o).addScaledVector(d, 1.5); });
    shape();
    api.out(`<span class="k">Fig. 5.6 / 5.13 in 3D:</span> guide a × b; m = number of half cos/sin waves across a, n across b <span class="k">(slide 5.13)</span><br>
      kx = mπ/a = <b>${m}π/a</b>, ky = nπ/b = <b>${n}π/b</b>, kc² = kx² + ky² <span class="k">(5.12)</span> · surface = ${TE ? 'Hz ∝ cos(mπx/a)·cos(nπy/b) (TEmn, slide 5.12)' : 'Ez ∝ sin(mπx/a)·sin(nπy/b) (TMmn, slide 5.23)'} — red &gt; 0, blue &lt; 0<br>
      ${ok ? '<span class="k">Yellow curves = the 1-D functions along a (bottom) and along b (side) — the pictures of Fig. 5.13.</span>' : `<span class="w">${TE ? 'TE00 does not exist' : 'TM needs m ≥ 1 and n ≥ 1'}.</span>`}`);
  }
  api.onChange(recompute);
  let ph = 0;
  api.onFrame((t, dt) => { if (v.osc) { ph += dt * 2 * Math.PI * 0.3; amp = Math.cos(ph); shape(); } else if (amp !== 1) { amp = 1; shape(); } });
}
