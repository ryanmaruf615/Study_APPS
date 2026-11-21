// 3D version of Fig. 1.26 / 1.27: electric field of a + and a − charge — field lines (left picture) or field arrows
// (right picture). E(r) = (1/4πε) Q/r² e_r (slide 1.25), superposed for both charges. Slide 1.27: more lines for a
// larger charge (a drawing convention, no physical relation).
export const camera = { camera: [0.5, 4.5, 9.5], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, textSprite, fmt } = eng;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const S = api.scene;
  const P1 = V(-1.8, 0, 0), P2 = V(1.8, 0, 0);
  const mkCharge = (col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 })); S.add(m); return m; };
  const c1 = mkCharge(0x7f9fdc), c2 = mkCharge(0xd6d9de);
  c1.position.copy(P1); c2.position.copy(P2);
  const l1 = textSprite('+', '#0b1530', 0.6);
  let l2 = textSprite('−', '#0b1530', 0.6);
  S.add(l1, l2);
  const lines = new THREE.Group(), arrows = new THREE.Group();
  S.add(lines, arrows);

  const v = api.values;
  api.choice({ key: 'view', label: 'picture', options: [['lines', 'field lines (Fig. 1.26 left)'], ['arrows', 'field arrows (Fig. 1.26 right)']], value: 'lines' });
  api.choice({ key: 'sign', label: 'second charge', options: [[-1, 'negative (−)'], [1, 'positive (+)']], value: -1 });
  api.slider({ key: 'q', label: 'Q1 / |Q2|', min: 0.3, max: 3, step: 0.05, value: 1 });
  api.choice({ key: 'planes', label: 'lines in', options: [['3d', 'all directions (3D)'], ['plane', 'one plane (like the slide)']], value: 'plane' });

  function clear(gr) { while (gr.children.length) { const c = gr.children.pop(); c.traverse((o) => { if (o.geometry && o.geometry !== Arrow.shaftGeo && o.geometry !== Arrow.headGeo) o.geometry.dispose(); if (o.material) o.material.dispose(); }); } }

  function recompute() {
    const q1 = v.q, q2 = v.sign * 1;
    c2.material.color.set(q2 > 0 ? 0x7f9fdc : 0xd6d9de);
    S.remove(l2); l2.material.map.dispose(); l2.material.dispose();
    l2 = textSprite(q2 > 0 ? '+' : '−', '#0b1530', 0.6);
    S.add(l2);
    l1.position.copy(P1).add(V(0, 0, 0.32)); l2.position.copy(P2).add(V(0, 0, 0.32));
    c1.scale.setScalar(0.8 + 0.25 * Math.sqrt(q1));
    const E = (p) => {
      const a = p.clone().sub(P1), b = p.clone().sub(P2);
      const ra = Math.max(0.05, a.length()), rb = Math.max(0.05, b.length());
      return a.multiplyScalar(q1 / (ra * ra * ra)).add(b.multiplyScalar(q2 / (rb * rb * rb)));
    };
    clear(lines); clear(arrows);
    if (v.view === 'lines') {
      // start directions around Q1 (and around Q2 if it is positive too); number of lines ∝ charge (slide 1.27)
      const starts = [];
      const addAround = (P, q) => {
        const n = Math.round(14 * q);
        if (v.planes === 'plane') { for (let i = 0; i < n; i++) { const a = (2 * Math.PI * (i + 0.5)) / n; starts.push([P, V(Math.cos(a), Math.sin(a), 0)]); } }
        else { const m = Math.round(n * 2.2); for (let i = 0; i < m; i++) { const y = 1 - (2 * (i + 0.5)) / m, r = Math.sqrt(1 - y * y), ph = i * 2.39996; starts.push([P, V(Math.cos(ph) * r, y, Math.sin(ph) * r)]); } }
      };
      addAround(P1, q1);
      if (q2 > 0) addAround(P2, 1);
      for (const [P, d] of starts) {
        const pts = [];
        let p = P.clone().addScaledVector(d, 0.32);
        for (let k = 0; k < 500; k++) {
          pts.push(p.clone());
          const e1 = E(p).normalize();
          const mid = p.clone().addScaledVector(e1, 0.03);
          const e2 = E(mid).normalize();
          p = p.addScaledVector(e2, 0.06);
          if (q2 < 0 && p.distanceTo(P2) < 0.3) { pts.push(P2.clone().addScaledVector(p.clone().sub(P2).normalize(), 0.28)); break; }
          if (p.length() > 7.5) break;
        }
        if (pts.length < 2) continue;
        const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xe6ebf3, transparent: true, opacity: 0.85 }));
        lines.add(ln);
        // arrowhead in the middle of the line
        const i = Math.floor(pts.length * 0.45), a = pts[i], b = pts[Math.min(pts.length - 1, i + 1)];
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 10), new THREE.MeshBasicMaterial({ color: 0xe6ebf3 }));
        cone.position.copy(a); cone.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
        lines.add(cone);
      }
    } else {
      const zs = v.planes === 'plane' ? [0] : [-1.4, 0, 1.4];
      for (const z of zs) for (let x = -5; x <= 5.01; x += 0.7) for (let y = -3.5; y <= 3.51; y += 0.7) {
        const p = V(x, y, z);
        if (p.distanceTo(P1) < 0.6 || p.distanceTo(P2) < 0.6) continue;
        const e = E(p), m = e.length();
        const a = new Arrow(0xe6ebf3, 0.35, 0.02);
        a.set(p.clone().addScaledVector(e.clone().normalize(), -0.22), e, Math.min(0.55, 0.18 + 0.35 * Math.pow(m, 0.35)));
        arrows.add(a.obj);
      }
    }
    api.out(`<span class="k">Fig. 1.26 / 1.27 in 3D:</span> E = (1/4πε)·Q/r² · e_r for each charge (slide 1.25), both fields added. Field lines start at + and end at −; the arrows show the direction (and roughly the size) of E.<br>
      Q1/|Q2| = <b>${fmt(v.q)}</b> — slide 1.27: a larger charge is drawn with more lines (a convention, not a law). ${q2 > 0 ? 'Two positive charges: the lines push apart and go to infinity.' : ''}`);
  }
  api.onChange(recompute);
}
