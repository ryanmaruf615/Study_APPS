// 3D versions of Fig. 1.40 and Fig. 1.48.
//   'closed'  Fig. 1.40 — magnetic flux lines are always closed; a closed surface: every line that goes out comes back in,
//             ∯ B · dS = 0 (slide 1.39). Shown with the closed field lines of a small current loop / magnet.
//   'faraday' Fig. 1.48 — a loop in a time-varying B; induced voltage V = −∬ ∂B/∂t · dS (slide 1.48), V = ∮ E · ds.
export const camera = { camera: [6, 4.5, 8], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, textSprite, line, updateLine, fmt } = eng;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const S = api.scene;
  const BL = 0x5f86d8;
  const gClosed = new THREE.Group(), gFar = new THREE.Group();
  S.add(gClosed, gFar);

  // ---- closed flux lines: dipole field lines r = L sin²θ (closed through the source), in several planes
  const loops = [];
  for (const L of [1.6, 2.6, 3.8]) for (let k = 0; k < 6; k++) {
    const ph = (k / 6) * Math.PI;
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const th = (i / 120) * 2 * Math.PI; // full loop: r = L sin²θ in the plane φ
      const r = L * Math.sin(th) ** 2;
      pts.push(V(r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph)));
    }
    const ln = line(pts, BL);
    gClosed.add(ln);
    loops.push(pts);
    // arrowheads: up through the middle, down outside
    for (const idx of [15, 45]) {
      const a = pts[idx], b = pts[idx + 1];
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 8), new THREE.MeshBasicMaterial({ color: BL }));
      // along increasing θ = from the top (north) around the outside to the bottom: B outside points "down"
      cone.position.copy(a); cone.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
      gClosed.add(cone);
    }
  }
  const src = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 8, 24), new THREE.MeshStandardMaterial({ color: 0xffa64d }));
  src.rotation.x = Math.PI / 2;
  gClosed.add(src);
  const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xe8edf3, transparent: true, opacity: 0.16, depthWrite: false }));
  const boxE = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xc9d2e0 }));
  gClosed.add(box, boxE);
  const lB = textSprite('B', '#8fb6ff', 0.6); lB.position.set(2.4, 2.2, 0); gClosed.add(lB);

  // ---- Faraday loop with voltmeter
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2, 0.05, 10, 80), new THREE.MeshStandardMaterial({ color: 0x2f5fb0 }));
  ring.rotation.x = Math.PI / 2;
  const disk = new THREE.Mesh(new THREE.CircleGeometry(2, 64), new THREE.MeshBasicMaterial({ color: 0xbfd0ee, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
  disk.rotation.x = -Math.PI / 2;
  gFar.add(ring, disk);
  const meter = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 32), new THREE.MeshStandardMaterial({ color: 0xe6ebf3 }));
  meter.position.set(0, 0, 2.05);
  gFar.add(meter);
  const needle = new Arrow(0xffd23f, 0.25, 0.03);
  gFar.add(needle.obj);
  const lV = textSprite('V', '#e6ebf3', 0.6); lV.position.set(0.6, -0.5, 2.3); gFar.add(lV);
  const blines = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 2 * Math.PI, rr = 0.6 + (i % 3) * 0.55;
    const ln = line([V(), V(0, 1, 0)], BL);
    gFar.add(ln);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 8), new THREE.MeshBasicMaterial({ color: BL }));
    gFar.add(cone);
    blines.push({ ln, cone, x: rr * Math.cos(a), z: rr * Math.sin(a) });
  }
  const lB2 = textSprite('B(t)', '#8fb6ff', 0.55); lB2.position.set(1.6, 2.8, -1); gFar.add(lB2);

  const v = api.values;
  api.choice({ key: 'view', label: 'picture', options: [['closed', 'Fig. 1.40 closed flux lines'], ['faraday', 'Fig. 1.48 induced voltage']], value: 'closed' });
  api.slider({ key: 'box', label: 'closed surface (box) size', min: 0.6, max: 5, step: 0.05, value: 2.2 });
  api.slider({ key: 'bx', label: 'box position x', min: -3, max: 3, step: 0.05, value: 1.2 });
  api.slider({ key: 'spd', label: 'speed of the B change (ω)', min: 0.1, max: 2, step: 0.05, value: 0.6 });

  let crossIn = 0, crossOut = 0;
  function count() {
    // count crossings of the closed field lines through the box surface (in / out)
    const s = v.box / 2, cx = v.bx;
    const inside = (p) => Math.abs(p.x - cx) < s && Math.abs(p.y) < s && Math.abs(p.z) < s;
    crossIn = 0; crossOut = 0;
    for (const pts of loops) for (let i = 1; i < pts.length; i++) {
      const a = inside(pts[i - 1]), b = inside(pts[i]);
      if (!a && b) crossIn++; else if (a && !b) crossOut++;
    }
  }
  function recompute() {
    const closed = v.view === 'closed';
    gClosed.visible = closed; gFar.visible = !closed;
    box.scale.setScalar(v.box); boxE.scale.setScalar(v.box);
    box.position.set(v.bx, 0, 0); boxE.position.set(v.bx, 0, 0);
    count();
    api.out(closed
      ? `<span class="k">Fig. 1.40 in 3D:</span> magnetic flux lines are always closed (slide 1.40). Move the closed surface (box) around:<br>
         lines going <b>in: ${crossIn}</b> · lines going <b>out: ${crossOut}</b> ⇒ net flux ∯ B · dS = <b>0</b> (slide 1.39, div B = 0) — there are no magnetic monopoles.`
      : `<span class="k">Fig. 1.48 in 3D:</span> a loop in a magnetic field that changes in time, B(t) = B0 cos ωt. The voltmeter shows V = −∬ ∂B/∂t · dS = B0 A ω sin ωt (slide 1.48), V = ∮ E · ds.<br>
         <span class="k">The needle is largest when B passes through zero (fastest change) and zero when B is at its maximum — V depends on the change of B, not on B itself (Faraday, slide 1.47).</span>`);
  }
  api.onChange(recompute);

  let ph = 0;
  api.onFrame((t, dt) => {
    if (v.view !== 'faraday') return;
    ph += dt * v.spd * 2 * Math.PI * 0.5;
    const b = Math.cos(ph), volt = Math.sin(ph); // B(t) and V(t) = −dΦ/dt ∝ sin ωt
    for (const bl of blines) {
      const len = 2.6 * Math.abs(b) + 0.05, dir = b >= 0 ? 1 : -1;
      const bow = 0.25 * Math.sign(bl.x || 1);
      const pts = [];
      for (let i = 0; i <= 20; i++) { const u = i / 20 - 0.5; pts.push(V(bl.x + bow * (1 - 4 * u * u) * 0.0 + bow * u * u, u * 2 * len, bl.z)); }
      updateLine(bl.ln, pts);
      bl.ln.material.opacity = 0.35 + 0.65 * Math.abs(b);
      bl.ln.material.transparent = true;
      const tip = pts[dir > 0 ? 20 : 0], pre = pts[dir > 0 ? 19 : 1];
      bl.cone.position.copy(tip); bl.cone.quaternion.setFromUnitVectors(V(0, 1, 0), tip.clone().sub(pre).normalize());
      bl.cone.visible = Math.abs(b) > 0.08;
    }
    const ang = (volt * Math.PI) / 3;
    needle.set(V(-0.25 * Math.sin(ang), -0.25 * Math.cos(ang), 2.1), V(Math.sin(ang), Math.cos(ang), 0), 0.55);
  });
}
