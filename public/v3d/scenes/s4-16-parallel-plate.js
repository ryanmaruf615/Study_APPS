// Slides 4.5–4.23: parallel-plate waveguide, plates at x = 0 and x = b, propagation in z.
// TEm (slide 4.16): Ey = E0 sin(mπx/b) e^−jkz z; Hx = −E0 (kz/ωμ) sin(mπx/b) e^−jkz z; Hz = jE0 (kx/ωμ) cos(mπx/b) e^−jkz z.
// TMm (slide 4.22): Hy = H0 cos(mπx/b) e^−jkz z; Ex = H0 (kz/ωε) cos(mπx/b) e^−jkz z.  kz = √(k² − (mπ/b)²), fc,m = m/(2b√(με)) (4.19).
export const camera = { camera: [4, 5, 12.5], target: [0, 1.2, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, C, physGroup, BASIS_WAVE, axes, textSprite, fmt, C0, MU0, EPS0 } = eng;
  const g = physGroup(BASIS_WAVE);
  api.scene.add(g);
  const BU = 3, ZA = -6, ZB = 6, NX = 8, NZ = 26, YS = [-1.4, 1.4];
  axes(g, 1.6, ['x', 'y', 'z'], [0, -3, ZA - 0.8]);
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xc8d0dc, metalness: 0.6, roughness: 0.35, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false });
  for (const x of [0, BU]) {
    // thin metal plate at x = const, spanning y (width) and z (length)
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.06, 6, ZB - ZA + 1), plateMat);
    box.position.set(x, 0, (ZA + ZB) / 2);
    g.add(box);
  }
  const lb = textSprite('b', '#b8c3d6', 0.42); lb.position.set(BU / 2, 3.3, ZA - 0.3); g.add(lb);

  const arrE = [], arrH = [], pos = [];
  for (const y of YS) for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    const x = ((i + 0.5) / NX) * BU, z = ZA + (j / (NZ - 1)) * (ZB - ZA);
    pos.push(new THREE.Vector3(x, y, z));
    const e = new Arrow(C.E, 0.3, 0.02); g.add(e.obj); arrE.push(e);
    const h = new Arrow(C.H, 0.3, 0.016); g.add(h.obj); arrH.push(h);
  }

  const v = api.values;
  api.choice({ key: 'type', label: 'wave type', options: [['TE', 'TE'], ['TM', 'TM']], value: 'TE' });
  api.slider({ key: 'm', label: 'mode m', min: 0, max: 4, step: 1, value: 1 });
  api.slider({ key: 'b', label: 'plate distance b', min: 1, max: 6, step: 0.1, value: 3, unit: 'cm' });
  api.slider({ key: 'f', label: 'frequency f', min: 1, max: 30, step: 0.1, value: 8, unit: 'GHz' });
  api.slider({ key: 'er', label: 'εr (filling)', min: 1, max: 4, step: 0.1, value: 1 });
  api.slider({ key: 'spd', label: 'animation speed', min: 0.1, max: 1.5, step: 0.05, value: 0.4, unit: '×' });
  api.check({ key: 'showH', label: 'show H', value: false });

  let st = { ok: true, prop: true, kzU: 1, aU: 0, m: 1 };
  function recompute() {
    const m = Math.round(v.m), TE = v.type === 'TE';
    const b = v.b / 100, w = 2 * Math.PI * v.f * 1e9, mu = MU0, eps = EPS0 * v.er;
    const k = w * Math.sqrt(mu * eps), kx = (m * Math.PI) / b;
    const fc = m / (2 * b * Math.sqrt(mu * eps));
    const ok = !(TE && m === 0);
    const kz2 = k * k - kx * kx, prop = kz2 > 0;
    const kz = Math.sqrt(Math.abs(kz2));
    const L = prop ? Math.min(3 * (2 * Math.PI) / kz, 0.6) : 3 / kz; // physical length shown
    const s = (ZB - ZA) / L;
    st = { ok, prop, m, TE, kzU: kz / s, aU: kz / s, kx, kz, k, w, mu, eps };
    const lg = prop ? (2 * Math.PI) / kz : Infinity;
    api.out(`${!ok ? '<span class="w">TE0 does not exist (E would vanish) — slide 4.16. The fundamental TE mode is TE1.</span><br>' : ''}
      <span class="k">${TE ? 'TEm (slide 4.16): Ey = E0 sin(mπx/b) e^−jkz z' : 'TMm (slide 4.22): Hy = H0 cos(mπx/b) e^−jkz z, Ex = H0 (kz/ωε) cos(mπx/b) e^−jkz z'}</span><br>
      kx = mπ/b = <b>${fmt(kx)} rad/m</b> · k = ω√(με) = <b>${fmt(k)} rad/m</b> · kz = √(k² − kx²) = ${prop ? `<b>${fmt(kz)} rad/m</b>` : `<span class="w">−j${fmt(kz)} 1/m (imaginary)</span>`} <span class="k">(4.9)</span><br>
      fc,${m} = m/(2b√(με)) = <b>${fmt(fc / 1e9)} GHz</b> <span class="k">(4.19)</span> → ${m === 0 ? '<b>TM0 = TEM, always propagates</b>' : prop ? `<b>propagates</b>, guide wavelength λg = 2π/kz = <b>${fmt(lg * 100)} cm</b>` : '<span class="w">below cut-off: the mode does not propagate, it decays as e^−αz</span>'}<br>
      <span class="k">Red: E (${TE ? 'along y, parallel to the plates' : 'along x, normal to the plates'}); blue: H. m = number of half-waves across the gap (slide 4.12). Shown: two planes y = const, z length ${fmt(L * 100)} cm.${TE ? '' : ' Ez (slide 4.22) is not drawn.'}</span>`);
  }
  api.onChange(recompute);

  const o = new THREE.Vector3(), d = new THREE.Vector3();
  let ph = 0;
  api.onFrame((t, dt) => {
    ph += dt * v.spd * 2 * Math.PI;
    const { ok, prop, m, TE, kzU, aU } = st;
    for (let n = 0; n < pos.length; n++) {
      const p = pos[n];
      const xs = (p.x / BU) * Math.PI * m, u = p.z - ZA;
      const c = prop ? Math.cos(ph - kzU * u) : Math.exp(-aU * u) * Math.cos(ph);
      const s90 = prop ? -Math.sin(ph - kzU * u) : -Math.exp(-aU * u) * Math.sin(ph);
      let e = 0, ed, hx = 0, hz = 0, hy = 0;
      if (!ok) { arrE[n].obj.visible = arrH[n].obj.visible = false; continue; }
      if (TE) {
        e = Math.sin(xs) * c; ed = d.set(0, e >= 0 ? 1 : -1, 0);
        const r = st.kx / (st.kz || 1);
        hx = -Math.sin(xs) * c; hz = r * Math.cos(xs) * s90;
      } else {
        e = Math.cos(xs) * c; ed = d.set(e >= 0 ? 1 : -1, 0, 0);
        hy = Math.cos(xs) * c;
      }
      arrE[n].set(p, ed, Math.abs(e) * 1.45);
      if (v.showH) {
        o.set(hx, hy, hz);
        const len = o.length();
        arrH[n].set(p, o, len * 0.8);
      } else arrH[n].obj.visible = false;
    }
  });
}
