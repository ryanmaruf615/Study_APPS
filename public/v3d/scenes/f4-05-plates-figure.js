// 3D version of the sketches Fig. 4.5, 4.9 and 4.11: parallel-plate waveguide, plates at x = 0 and x = b (X up, Z along
// the guide, Y across). Two views:
//   'tem'  — Fig. 4.5: E between the plates (blue sheet with arrows along x), travelling in z.
//   'zig'  — Fig. 4.9 / 4.11: a plane wave E0, H0, k bouncing between the plates; k = kx x̂ + kz ẑ with kx = mπ/b,
//            k² = kx² + kz² (slide 4.9). At cut-off kz = 0: the wave only bounces up and down.
export const camera = { camera: [5.5, 4.2, 9.5], target: [0, 1.2, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, physGroup, BASIS_WAVE, textSprite, line, updateLine, fmt } = eng;
  const g = physGroup(BASIS_WAVE); // physics x up, y toward the viewer, z to the right
  api.scene.add(g);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const B = 2.6, ZA = -5, ZB = 5, W = 4;
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xd9dde3, metalness: 0.3, roughness: 0.6, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
  for (const x of [0, B]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.05, W, ZB - ZA), plateMat);
    p.position.set(x, 0, 0);
    g.add(p);
  }
  // axes like the slide (X up, Y, Z)
  const axO = V(0, W / 2 + 0.6, ZA - 0.6);
  [[V(1, 0, 0), 'X', 2], [V(0, 1, 0), 'Y', 1.4], [V(0, 0, 1), 'Z', 2]].forEach(([d, t, len]) => {
    const a = new Arrow(0x9aa7bd, 0.15, 0.02); a.set(axO, d, len); g.add(a.obj);
    const s = textSprite(t, '#c9d2e0', 0.45); s.position.copy(axO).addScaledVector(d, len + 0.35); g.add(s);
  });
  // dimension b
  const bArr = new Arrow(0x4d8dff, 0.12, 0.025), bArr2 = new Arrow(0x4d8dff, 0.12, 0.025);
  bArr.set(V(B / 2, -W / 2 - 0.3, ZB + 0.3), V(1, 0, 0), B / 2); bArr2.set(V(B / 2, -W / 2 - 0.3, ZB + 0.3), V(-1, 0, 0), B / 2);
  g.add(bArr.obj, bArr2.obj);
  const lb = textSprite('b', '#8fb6ff', 0.6); lb.position.set(B / 2, -W / 2 - 0.3, ZB + 0.8); g.add(lb);

  // --- view 'tem': E sheet with arrows (Fig. 4.5)
  const NZ = 70, temArrows = [];
  for (let i = 0; i < NZ; i++) { const a = new Arrow(0x2f6fd6, 0.3, 0.022); g.add(a.obj); temArrows.push(a); }
  const sheetGeo = new THREE.BufferGeometry();
  const sheetPos = new Float32Array(NZ * 2 * 3);
  sheetGeo.setAttribute('position', new THREE.BufferAttribute(sheetPos, 3));
  const sIdx = [];
  for (let i = 0; i < NZ - 1; i++) { const a = 2 * i; sIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  sheetGeo.setIndex(sIdx);
  const sheet = new THREE.Mesh(sheetGeo, new THREE.MeshBasicMaterial({ color: 0x7fa8ee, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
  g.add(sheet);
  const edgeTop = line([V(), V(0, 0, 1)], 0x2f6fd6), edgeBot = line([V(), V(0, 0, 1)], 0x2f6fd6);
  g.add(edgeTop, edgeBot);
  const lE = textSprite('E', '#8fb6ff', 0.55); g.add(lE);

  // --- view 'zig': bouncing plane wave + E0, H0, k triad + k triangle (Fig. 4.9 / 4.11)
  const zig = line([V(), V(0, 0, 1)], 0xf2f4f8, { opacity: 0.7 });
  g.add(zig);
  const kA = new Arrow(0xf2f4f8, 0.18, 0.04), eA = new Arrow(0x4d8dff, 0.18, 0.04), hA = new Arrow(0xff4d4d, 0.18, 0.04);
  g.add(kA.obj, eA.obj, hA.obj);
  const lk = textSprite('k', '#f2f4f8', 0.46), lE0 = textSprite('E0', '#8fb6ff', 0.46), lH0 = textSprite('H0', '#ff8a8a', 0.46);
  g.add(lk, lE0, lH0);
  const tk = new Arrow(0xb8c0cc, 0.14, 0.035), tkx = new Arrow(0xb8c0cc, 0.14, 0.035), tkz = new Arrow(0xb8c0cc, 0.14, 0.035);
  g.add(tk.obj, tkx.obj, tkz.obj);
  const ltk = textSprite('k', '#dfe4ea', 0.42), ltkx = textSprite('kx', '#dfe4ea', 0.42), ltkz = textSprite('kz', '#dfe4ea', 0.42);
  g.add(ltk, ltkx, ltkz);
  const mover = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshStandardMaterial({ color: 0xdddddd }));
  g.add(mover);

  const v = api.values;
  api.choice({ key: 'view', label: 'sketch', options: [['tem', 'E between the plates (Fig. 4.5)'], ['zig', 'plane wave bouncing, k = kx + kz (Fig. 4.9 / 4.11)']], value: 'tem' });
  api.slider({ key: 'm', label: 'mode m', min: 1, max: 3, step: 1, value: 1 });
  api.slider({ key: 'ff', label: 'f / fc,m', min: 1.02, max: 4, step: 0.01, value: 1.6 });
  api.slider({ key: 'spd', label: 'animation speed', min: 0.1, max: 1.5, step: 0.05, value: 0.4, unit: '×' });

  let st = {};
  function recompute() {
    const tem = v.view === 'tem';
    temArrows.forEach((a) => { a.obj.visible = tem; });
    sheet.visible = edgeTop.visible = edgeBot.visible = lE.visible = tem;
    [zig, kA.obj, eA.obj, hA.obj, lk, lE0, lH0, tk.obj, tkx.obj, tkz.obj, ltk, ltkx, ltkz, mover].forEach((o) => { o.visible = !tem; });
    const m = Math.round(v.m);
    // in units: kx = mπ/B; k = kx·(f/fc); kz = √(k² − kx²)
    const kx = (m * Math.PI) / B, k = kx * v.ff, kz = Math.sqrt(Math.max(0, k * k - kx * kx));
    const th = Math.atan2(kx, kz); // angle of k against z
    st = { tem, m, kx, k, kz, th };
    if (!tem) {
      // zig-zag ray between the plates
      const pts = [];
      let x = 0, z = ZA, up = true;
      pts.push(V(x, 0, z));
      const dzPerB = B / Math.tan(th);
      while (z < ZB && pts.length < 60) {
        const nz = z + dzPerB, nx = up ? B : 0;
        if (nz > ZB) { const f = (ZB - z) / dzPerB; pts.push(V(x + (nx - x) * f, 0, ZB)); break; } // stop at the end of the plates
        z = nz; x = nx; up = !up; pts.push(V(x, 0, z));
      }
      updateLine(zig, pts);
      // k triangle at the right end, outside the guide (Fig. 4.9)
      const o = V(B + 0.8, 0, ZB - 3.2), K = 2.4;
      const kv = V(Math.sin(th) * K, 0, Math.cos(th) * K);
      tkz.set(o, V(0, 0, 1), kv.z); tkx.set(o.clone().add(V(0, 0, kv.z)), V(1, 0, 0), Math.max(0.01, kv.x)); tk.set(o, kv, K);
      ltk.position.copy(o).add(kv.clone().multiplyScalar(0.5)).add(V(0.4, 0, -0.4));
      ltkx.position.copy(o).add(V(kv.x / 2, 0, kv.z + 0.45));
      ltkz.position.copy(o).add(V(-0.35, 0, kv.z / 2));
    }
    api.out(tem
      ? `<span class="k">Fig. 4.5 in 3D:</span> two perfectly conducting plates, distance b; E points from plate to plate (along x) and the pattern travels along z.<br>
         <span class="k">This is the wave without cut-off between the plates (TM0 = TEM, slide 4.22: only Ex and Hy remain, kz = k).</span>`
      : `<span class="k">Fig. 4.9 / 4.11 in 3D:</span> the mode = a plane wave (E0 blue, H0 red, k white) reflected back and forth between the plates.<br>
         k = kx x̂ + kz ẑ, k² = kx² + kz² <span class="k">(4.9)</span> · kx = mπ/b <span class="k">(4.11–4.12, m = ${m})</span> · f/fc = <b>${fmt(v.ff)}</b> ⇒ kz/k = √(1 − (fc/f)²) = <b>${fmt(kz / k)}</b>, angle of k to the plates = <b>${fmt((th * 180) / Math.PI)}°</b><br>
         <span class="k">Lower the frequency towards fc and the wave bounces more steeply — at f = fc it only goes up and down (kz = 0), below fc nothing propagates (slide 4.19). E0 here is along y (TE, slide 4.6).</span>`);
  }
  api.onChange(recompute);

  const tmp = V(0, 0, 0);
  let ph = 0, s = 0;
  api.onFrame((t, dt) => {
    ph += dt * v.spd * 2 * Math.PI;
    if (st.tem) {
      const kU = (2 * Math.PI) / 3.4;
      for (let i = 0; i < NZ; i++) {
        const z = ZA + (i / (NZ - 1)) * (ZB - ZA);
        const c = Math.cos(ph - kU * z);
        const half = (B / 2) * Math.abs(c) * 0.95;
        tmp.set(B / 2 - (c >= 0 ? half : -half), 0, z);
        temArrows[i].set(tmp, V(c >= 0 ? 1 : -1, 0, 0), 2 * half);
        sheetPos[i * 6] = B / 2 - half; sheetPos[i * 6 + 1] = 0; sheetPos[i * 6 + 2] = z;
        sheetPos[i * 6 + 3] = B / 2 + half; sheetPos[i * 6 + 4] = 0; sheetPos[i * 6 + 5] = z;
      }
      sheetGeo.attributes.position.needsUpdate = true;
      sheetGeo.computeBoundingSphere();
      const top = [], bot = [];
      for (let i = 0; i < NZ; i++) { top.push(V(sheetPos[i * 6 + 3], 0, sheetPos[i * 6 + 5])); bot.push(V(sheetPos[i * 6], 0, sheetPos[i * 6 + 2])); }
      updateLine(edgeTop, top); updateLine(edgeBot, bot);
      lE.position.set(B + 0.3, 0, ZB - 0.6);
    } else {
      // a point moving along the zig-zag, carrying the E0, H0, k triad
      const speed = 1.4 * v.spd;
      s += dt * speed;
      const th = st.th, legLen = B / Math.sin(th);
      if (ZA + s * Math.cos(th) > ZB || s > legLen * 40) s = 0; // start again at the left end
      const leg = Math.floor(s / legLen), u = s - leg * legLen;
      const goingUp = leg % 2 === 0;
      const kdir = V(goingUp ? Math.sin(th) : -Math.sin(th), 0, Math.cos(th));
      const x = goingUp ? u * Math.sin(th) : B - u * Math.sin(th);
      const o = V(x, 0, ZA + s * Math.cos(th));
      mover.position.copy(o);
      kA.set(o, kdir, 1.2);
      eA.set(o, V(0, 1, 0), 1.0); // TE: E0 along y
      const h = V(0, 1, 0).cross(kdir).normalize(); // H0 ⊥ E0 and ⊥ k (E0 × H0 ∥ k)
      hA.set(o, h.negate(), 0.9);
      lk.position.copy(o).addScaledVector(kdir, 1.5);
      lE0.position.copy(o).add(V(0, 1.3, 0));
      lH0.position.copy(o).addScaledVector(h, 1.2);
    }
  });
}
