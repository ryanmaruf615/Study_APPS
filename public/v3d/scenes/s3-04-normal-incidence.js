// Slides 3.2–3.5: normal incidence on an interface at z = 0. Region I: E1 = E0 (e^−jk1z + r e^+jk1z),
// region II: E2 = E0 t e^−jk2z, r = (Z2 − Z1)/(Z2 + Z1), t = 2Z2/(Z2 + Z1) (slide 3.4); PEC: r = −1, t = 0 (slide 3.5).
export const camera = { camera: [3, 4.5, 12.5], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, C, physGroup, BASIS_WAVE, axes, textSprite, line, updateLine, fmt, Z0 } = eng;
  const g = physGroup(BASIS_WAVE);
  api.scene.add(g);
  const ZA = -7, ZB = 7, N = 150, AMP = 1.2, LAM1 = 4;
  axes(g, 1.8, ['x', 'y', 'z'], [0, 0, ZA - 0.6]);
  g.add(line([new THREE.Vector3(0, 0, ZA), new THREE.Vector3(0, 0, ZB + 0.5)], 0x56627a));
  const E = [], H = [];
  for (let i = 0; i < N; i++) {
    const e = new Arrow(C.E, 0.25, 0.028); g.add(e.obj); E.push(e);
    const h = new Arrow(C.H, 0.25, 0.024); g.add(h.obj); H.push(h);
  }
  const m2 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.2, ZB), new THREE.MeshStandardMaterial({ color: 0x5fd0bd, transparent: true, opacity: 0.1, depthWrite: false }));
  m2.position.set(0, 0, ZB / 2);
  g.add(m2);
  const iface = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.2), new THREE.MeshBasicMaterial({ color: 0x9fe8dc, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  g.add(iface);
  const env = line([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)], 0xffd23f, { dashed: true });
  const envN = line([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)], 0xffd23f, { dashed: true });
  const inc = line([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)], 0xffb070, { opacity: 0.85 });
  const ref = line([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)], 0xc890ff, { opacity: 0.85 });
  g.add(env, envN, inc, ref);
  const l1 = textSprite('medium 1 (air): Z1', '#b8c3d6', 0.36); l1.position.set(2.6, 0, -3.5); g.add(l1);
  const l2 = textSprite('medium 2: Z2', '#9fe8dc', 0.36); l2.position.set(2.6, 0, 3.5); g.add(l2);

  const v = api.values;
  api.choice({ key: 'm', label: 'medium 2', options: [['d', 'dielectric'], ['pec', 'perfect conductor (PEC)']], value: 'd' });
  api.slider({ key: 'er2', label: 'εr2', min: 1, max: 16, step: 0.1, value: 4 });
  api.slider({ key: 'spd', label: 'animation speed', min: 0.1, max: 1.5, step: 0.05, value: 0.4, unit: '×' });
  api.check({ key: 'parts', label: 'show incident (orange) and reflected (purple) wave separately', value: false });
  api.check({ key: 'showH', label: 'show H', value: false });

  let r = 0, t = 1, k1 = (2 * Math.PI) / LAM1, k2 = k1, z1 = Z0, z2 = Z0, pec = false;
  function recompute() {
    pec = v.m === 'pec';
    const n2 = Math.sqrt(v.er2);
    z1 = Z0; z2 = pec ? 0 : Z0 / n2;
    r = (z2 - z1) / (z2 + z1);
    t = (2 * z2) / (z2 + z1);
    k2 = k1 * n2;
    m2.material.color.set(pec ? 0xb0b8c8 : 0x5fd0bd);
    m2.material.opacity = pec ? 0.35 : 0.1;
    const pts = [], ptn = [];
    for (let i = 0; i <= 200; i++) {
      const z = ZA + (i / 200) * (ZB - ZA);
      const a = z < 0 ? Math.sqrt(1 + r * r + 2 * r * Math.cos(2 * k1 * z)) : Math.abs(t);
      pts.push(new THREE.Vector3(AMP * a, 0, z)); ptn.push(new THREE.Vector3(-AMP * a, 0, z));
    }
    updateLine(env, pts); updateLine(envN, ptn);
    api.out(`<span class="k">slide 3.4:</span> Z1 = Z0 = <b>${fmt(z1)} Ω</b> · Z2 = ${pec ? '<b>0</b> (PEC)' : `Z0/√εr2 = <b>${fmt(z2)} Ω</b>`}<br>
      r = (Z2 − Z1)/(Z2 + Z1) = <b>${fmt(r)}</b> · t = 2Z2/(Z2 + Z1) = <b>${fmt(t)}</b> · check 1 + r = t: ${fmt(1 + r)} = ${fmt(t)} ✓ <span class="k">(amplitudes, not power)</span><br>
      ${pec ? '<span class="w">PEC (slide 3.5): total reflection with a phase flip, r = −1, t = 0 — incident and reflected wave form a standing wave; E = 0 at the wall and every λ/2 in front of it.</span>'
        : `|r|² = <b>${fmt(r * r)}</b> of the power is reflected <span class="k">(slide 3.3: E1 = E0(e^−jk1z + r e^+jk1z), E2 = E0 t e^−jk2z)</span>`}<br>
      <span class="k">Yellow dashed = envelope |E1(z)| = E0|1 + r e^j2k1z| in medium 1 (partly standing wave), |E2| = t E0 in medium 2. λ2 = λ1/√εr2.</span>`);
  }
  api.onChange(recompute);

  const o = new THREE.Vector3(), ex = new THREE.Vector3(1, 0, 0), nx = new THREE.Vector3(-1, 0, 0), ey = new THREE.Vector3(0, 1, 0), ny = new THREE.Vector3(0, -1, 0);
  let ph = 0;
  api.onFrame((tt, dt) => {
    ph += dt * v.spd * 2 * Math.PI;
    const pI = [], pR = [];
    for (let i = 0; i < N; i++) {
      const z = ZA + (i / (N - 1)) * (ZB - ZA);
      let e, h;
      if (z < 0) {
        const ci = Math.cos(ph - k1 * z), cr = Math.cos(ph + k1 * z);
        e = ci + r * cr; h = (ci - r * cr); // H in units of E0/Z1
        if (v.parts) { pI.push(new THREE.Vector3(AMP * ci, 0.04, z)); pR.push(new THREE.Vector3(AMP * r * cr, -0.04, z)); }
      } else {
        e = pec ? 0 : t * Math.cos(ph - k2 * z);
        h = pec ? 0 : (t * Math.cos(ph - k2 * z)) * (z1 / z2);
      }
      o.set(0, 0, z);
      E[i].set(o, e >= 0 ? ex : nx, Math.abs(e) * AMP);
      if (v.showH) H[i].set(o, h >= 0 ? ey : ny, Math.abs(h) * AMP * 0.6); else H[i].obj.visible = false;
    }
    inc.visible = ref.visible = !!v.parts;
    if (v.parts) { updateLine(inc, pI); updateLine(ref, pR); }
  });
}
