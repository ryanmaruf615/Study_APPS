// Slides 5.1–5.24: rectangular waveguide a × b, propagation in z. E-field of TEmn (slide 5.12) and TMmn (slide 5.23),
// cut-off frequencies fc,mn = (1/(2π√(με)))·√((mπ/a)² + (nπ/b)²) (slide 5.18).
//   TEmn: Ex = (jky/kc²) ωμ H0 cos(mπx/a) sin(nπy/b) e^−jkz z,  Ey = −(jkx/kc²) ωμ H0 sin(mπx/a) cos(nπy/b) e^−jkz z
//   TMmn: Ex = −j(kx/kc²) kz E0 cos(mπx/a) sin(nπy/b) e^−jkz z, Ey = −j(ky/kc²) kz E0 sin(mπx/a) cos(nπy/b) e^−jkz z,
//         Ez = E0 sin(kx x) sin(ky y) e^−jkz z
export const camera = { camera: [6.5, 4.2, 10.5], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, C, physGroup, axes, textSprite, fmt, MU0, EPS0, C0 } = eng;
  // physics x (side a) -> toward the viewer, y (side b) -> up, z (propagation) -> right
  const g = physGroup([[0, 0, 1], [0, 1, 0], [1, 0, 0]]);
  api.scene.add(g);
  const AU = 4, BU = 2, ZA = -6, ZB = 6, NX = 7, NY = 4, NZ = 15;
  g.position.set(0, -BU / 2, 0);
  const off = new THREE.Group();
  off.position.set(-AU / 2, 0, 0);
  g.add(off);
  axes(off, 1.3, ['x', 'y', 'z'], [0, 0, ZA - 0.9]);
  // walls
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xb8c2d2, metalness: 0.5, roughness: 0.4, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
  const len = ZB - ZA;
  const mkWall = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), wallMat); m.position.set(x, y, (ZA + ZB) / 2); off.add(m); };
  mkWall(AU, 0.04, AU / 2, 0); mkWall(AU, 0.04, AU / 2, BU); mkWall(0.04, BU, 0, BU / 2); mkWall(0.04, BU, AU, BU / 2);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(AU, BU, len)), new THREE.LineBasicMaterial({ color: 0x8fa0ba, transparent: true, opacity: 0.6 }));
  edges.position.set(AU / 2, BU / 2, (ZA + ZB) / 2);
  off.add(edges);
  const la = textSprite('a', '#b8c3d6', 0.42); la.position.set(AU / 2, -0.35, ZA - 0.2); off.add(la);
  const lb = textSprite('b', '#b8c3d6', 0.42); lb.position.set(-0.35, BU / 2, ZA - 0.2); off.add(lb);

  const pos = [], arr = [];
  for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
    pos.push(new THREE.Vector3(((i + 0.5) / NX) * AU, ((j + 0.5) / NY) * BU, ZA + ((k + 0.5) / NZ) * len));
    const a = new Arrow(C.E, 0.32, 0.018); off.add(a.obj); arr.push(a);
  }

  const v = api.values;
  api.choice({ key: 'type', label: 'wave type', options: [['TE', 'TE'], ['TM', 'TM']], value: 'TE' });
  api.slider({ key: 'm', label: 'm (half-waves along a)', min: 0, max: 3, step: 1, value: 1 });
  api.slider({ key: 'n', label: 'n (half-waves along b)', min: 0, max: 3, step: 1, value: 0 });
  api.slider({ key: 'a', label: 'width a', min: 1, max: 10, step: 0.1, value: 6, unit: 'cm' });
  api.slider({ key: 'b', label: 'height b', min: 0.5, max: 6, step: 0.1, value: 3, unit: 'cm' });
  api.slider({ key: 'f', label: 'frequency f', min: 1, max: 20, step: 0.1, value: 4, unit: 'GHz' });
  api.slider({ key: 'spd', label: 'animation speed', min: 0.1, max: 1.5, step: 0.05, value: 0.4, unit: '×' });

  let st = {};
  function recompute() {
    const m = Math.round(v.m), n = Math.round(v.n), TE = v.type === 'TE';
    const a = v.a / 100, b = v.b / 100, w = 2 * Math.PI * v.f * 1e9;
    const kx = (m * Math.PI) / a, ky = (n * Math.PI) / b, kc2 = kx * kx + ky * ky, k = w / C0;
    const fcOf = (mm, nn) => (C0 / 2) * Math.sqrt((mm / a) ** 2 + (nn / b) ** 2);
    const ok = TE ? m + n > 0 : m > 0 && n > 0;
    const kz2 = k * k - kc2, prop = kz2 > 0, kz = Math.sqrt(Math.abs(kz2));
    const L = prop ? Math.min(2.5 * (2 * Math.PI) / kz, 0.5) : 3 / kz;
    const s = len / L;
    st = { ok, TE, m, n, kx, ky, kc2, kz, prop, kzU: kz / s };
    // mode table (first modes by cut-off)
    const modes = [];
    for (let mm = 0; mm <= 3; mm++) for (let nn = 0; nn <= 3; nn++) {
      if (mm + nn === 0) continue;
      modes.push({ name: `${mm}${nn}`, fc: fcOf(mm, nn), te: true, tm: mm > 0 && nn > 0 });
    }
    modes.sort((x, y) => x.fc - y.fc);
    const list = modes.slice(0, 7).map((md) => `${md.te ? 'TE' : ''}${md.te && md.tm ? '/' : ''}${md.tm ? 'TM' : ''}${md.name} ${fmt(md.fc / 1e9)} GHz${md.fc < v.f * 1e9 ? ' ✓' : ''}`).join(' · ');
    api.out(`${!ok ? `<span class="w">${TE ? 'TE00 does not exist' : 'TMmn needs m ≥ 1 and n ≥ 1 (Ez = E0 sin(kx x) sin(ky y) would vanish)'} — choose another mode.</span><br>` : ''}
      kx = mπ/a = <b>${fmt(kx)}</b> · ky = nπ/b = <b>${fmt(ky)}</b> · kc² = kx² + ky² <span class="k">(5.12)</span> · k = ω/c0 = <b>${fmt(k)} rad/m</b><br>
      fc,${m}${n} = (c0/2)·√((m/a)² + (n/b)²) = <b>${fmt(fcOf(m, n) / 1e9)} GHz</b> <span class="k">(5.18, air)</span> → ${prop ? `<b>propagates</b>, kz = √(k² − kc²) = <b>${fmt(kz)} rad/m</b>, λg = <b>${fmt((2 * Math.PI) / kz * 100)} cm</b>` : '<span class="w">below cut-off — evanescent, decays as e^−αz (slide 5.17)</span>'}<br>
      <span class="k">Modes for a = ${fmt(v.a)} cm, b = ${fmt(v.b)} cm (✓ = propagates at ${fmt(v.f)} GHz):</span> ${list}<br>
      <span class="k">Red arrows: E${TE ? ' (TE: only Ex, Ey — slide 5.12)' : ' (TM: Ex, Ey and Ez — slide 5.23)'} in ${NZ} cross-sections along z; shown length ${fmt(L * 100)} cm. m, n = number of half sine/cosine waves along a and b (slide 5.13).</span>`);
  }
  api.onChange(recompute);

  const d = new THREE.Vector3();
  let ph = 0;
  api.onFrame((t, dt) => {
    ph += dt * v.spd * 2 * Math.PI;
    const { ok, TE, m, n, kx, ky, kc2, kz, prop, kzU } = st;
    if (!ok) { arr.forEach((a) => { a.obj.visible = false; }); return; }
    for (let q = 0; q < pos.length; q++) {
      const p = pos[q];
      const X = (p.x / AU) * Math.PI * m, Y = (p.y / BU) * Math.PI * n, u = p.z - ZA;
      const th = prop ? ph - kzU * u : ph;
      const amp = prop ? 1 : Math.exp(-kzU * u);
      const sj = -Math.sin(th) * amp; // Re{ j e^{jθ} }
      const c0 = Math.cos(th) * amp;
      let ex, ey, ez = 0;
      if (TE) {
        ex = (ky / kc2) * Math.cos(X) * Math.sin(Y) * sj;
        ey = -(kx / kc2) * Math.sin(X) * Math.cos(Y) * sj;
        const nn = Math.max(kx, ky) / kc2; ex /= nn; ey /= nn;
      } else {
        ex = -(kx / kc2) * kz * Math.cos(X) * Math.sin(Y) * sj;
        ey = -(ky / kc2) * kz * Math.sin(X) * Math.cos(Y) * sj;
        ez = Math.sin(X) * Math.sin(Y) * c0;
        const nn = Math.max(1, (Math.max(kx, ky) / kc2) * kz); ex /= nn; ey /= nn; ez /= nn;
      }
      d.set(ex, ey, ez);
      const l = d.length();
      arr[q].set(p, d, l * 0.55);
    }
  });
}
