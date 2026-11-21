// 3D version of Fig. 2.9 / 2.10: "most textbooks" TEM wave — E (blue sheet with arrows) along x and H (red sheet) along y,
// both ⊥ z; and "but E and H may have x- and y-components": the E sheet turned by an angle about z (dashed projection).
export const camera = { camera: [0.5, 4.2, 10.5], target: [4.2, 0.2, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, textSprite, line, updateLine } = eng;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // physics x up, y toward the viewer (lower left in the view), z to the right — as drawn on slide 2.9
  const g = eng.physGroup(eng.BASIS_WAVE);
  api.scene.add(g);
  for (const [d, t, len] of [[V(1, 0, 0), 'X', 2.8], [V(0, 1, 0), 'Y', 2.6], [V(0, 0, 1), 'Z', 9.5]]) {
    const a = new Arrow(0x9aa7bd, 0.06, 0.03); a.set(V(), d, len); g.add(a.obj);
    const s = textSprite(t, '#c9d2e0', 0.5); s.position.copy(d.clone().multiplyScalar(len + 0.4)); g.add(s);
  }
  const N = 90, L = 8.5, AMP = 1.9;
  function sheet(color, fill) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(N * 2 * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const idx = [];
    for (let i = 0; i < N - 1; i++) { const a = 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    geo.setIndex(idx);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: fill, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
    const edge = line([V(), V(0, 0, 1)], color);
    const arrows = [];
    for (let i = 0; i < N; i += 3) { const a = new Arrow(color, 0.3, 0.016); g.add(a.obj); arrows.push([i, a]); }
    g.add(mesh, edge);
    return { pos, geo, edge, arrows, mesh };
  }
  const E = sheet(0x2f6fd6, 0x7fa8ee), H = sheet(0xc0392b, 0xf0a090);
  const lE = textSprite('E', '#8fb6ff', 0.6), lH = textSprite('H', '#ff8a8a', 0.6);
  g.add(lE, lH);
  const proj = line([V(), V(0, 1, 0)], 0x9aa7bd, { dashed: true }), proj2 = line([V(), V(0, 1, 0)], 0x9aa7bd, { dashed: true });
  g.add(proj, proj2);

  const v = api.values;
  api.slider({ key: 'tilt', label: 'direction of E in the x–y plane', min: 0, max: 90, step: 1, value: 0, unit: '°' });
  api.check({ key: 'showH', label: 'show H (most textbooks: H along y)', value: true });
  api.check({ key: 'move', label: 'let the wave travel', value: false });

  let ph = 0;
  function draw() {
    const tl = (v.tilt * Math.PI) / 180;
    const eDir = V(Math.cos(tl), Math.sin(tl), 0), hDir = V(-Math.sin(tl), Math.cos(tl), 0); // E × H ∥ z
    const k = (2 * Math.PI) / (L / 2.6);
    for (const [S, dir, amp] of [[E, eDir, AMP], [H, hDir, AMP * 0.75]]) {
      const top = [];
      for (let i = 0; i < N; i++) {
        const z = (i / (N - 1)) * L, c = Math.cos(k * z - ph) * Math.min(1, z * 1.5);
        const p = dir.clone().multiplyScalar(amp * c).add(V(0, 0, z));
        S.pos.set([0, 0, z, p.x, p.y, p.z], i * 6);
        top.push(p);
      }
      S.geo.attributes.position.needsUpdate = true; S.geo.computeBoundingSphere();
      updateLine(S.edge, top);
      for (const [i, a] of S.arrows) {
        const z = (i / (N - 1)) * L, c = Math.cos(k * z - ph) * Math.min(1, z * 1.5);
        a.set(V(0, 0, z), c >= 0 ? dir : dir.clone().negate(), Math.abs(amp * c));
      }
    }
    lE.position.copy(eDir.clone().multiplyScalar(AMP + 0.4)).add(V(0, 0, 0.9));
    lH.position.copy(hDir.clone().multiplyScalar(AMP * 0.75 + 0.4)).add(V(0, 0, 0.9));
    const showH = !!v.showH;
    H.mesh.visible = H.edge.visible = lH.visible = showH;
    H.arrows.forEach(([, a]) => { if (!showH) a.obj.visible = false; });
    // dashed projection of the E direction onto the axes (right picture of the slide)
    const tip = eDir.clone().multiplyScalar(AMP);
    proj.visible = proj2.visible = v.tilt > 1 && v.tilt < 89;
    updateLine(proj, [tip, V(tip.x, 0, 0)]); updateLine(proj2, [tip, V(0, tip.y, 0)]);
  }
  function recompute() {
    draw();
    api.out(`<span class="k">Fig. 2.9 / 2.10 in 3D:</span> TEM wave travelling in z — no field component in the propagation direction (Ez = Hz = 0), E ⊥ H ⊥ z (slides 2.8–2.9).<br>
      direction of E: <b>${v.tilt}°</b> from x — ${v.tilt === 0 ? '“most textbooks”: E along x, H along y.' : 'E (and H) have x- and y-components (right picture of slide 2.9) — still a TEM wave; this is linear polarization at an angle (slide 2.19).'}`);
  }
  api.onChange(recompute);
  api.onFrame((t, dt) => { if (v.move) { ph += dt * 2 * Math.PI * 0.3; draw(); } });
}
