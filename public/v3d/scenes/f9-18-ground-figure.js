// 3D version of Fig. 9.18 / 9.19: dipole at height d above a perfect ground (σ = ∞). Direct ray to P, and the ray
// reflected at the ground (θi = θr) with E0, H0 and rE0, rH0 (r = −1 at the perfect conductor: H keeps, E flips, as on
// the slide: H0 ⊙ before, rH0 ⊗ after). Optional: the image dipole at −d (slide 9.19) — the reflected ray seems to come
// from it. Axes as on the slide: x up (normal of the ground), z along the ground, y out of the page.
export const camera = { camera: [3.5, 3.8, 12], target: [0, 1.6, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, physGroup, BASIS_WAVE, textSprite, line, updateLine, fmt } = eng;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const g = physGroup(BASIS_WAVE); // x up, y toward the viewer, z to the right
  g.position.set(-3.5, 0, 0);
  api.scene.add(g);
  const ground = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4, 11), new THREE.MeshStandardMaterial({ color: 0xb0b8c4, metalness: 0.5, roughness: 0.5, transparent: true, opacity: 0.55 }));
  ground.position.set(-0.6, 0, 4.5);
  g.add(ground);
  const lg = textSprite('σ = ∞', '#e6ebf3', 0.5); lg.position.set(-0.6, 2.2, 9.2); g.add(lg);
  for (const [d, t, len] of [[V(1, 0, 0), 'x', 5], [V(0, 1, 0), 'y', 1.2], [V(0, 0, 1), 'z', 10.5]]) {
    const a = new Arrow(0x9aa7bd, 0.08, 0.015); a.set(V(), d, len); g.add(a.obj);
    const s = textSprite(t, '#c9d2e0', 0.45); s.position.copy(d.clone().multiplyScalar(len + 0.35)); g.add(s);
  }
  const mkDip = (color, opacity = 1) => {
    const grp = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, transparent: opacity < 1, opacity });
    for (const s of [1, -1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 10), mat); c.rotation.z = Math.PI / 2; c.rotation.set(0, 0, 0); c.position.set(s * 0.27, 0, 0); c.rotation.z = Math.PI / 2; grp.add(c); }
    grp.children.forEach((c) => { c.rotation.set(0, 0, Math.PI / 2); }); // along x (vertical)
    g.add(grp);
    return grp;
  };
  const dip = mkDip(0xb5651d), img = mkDip(0xb5651d, 0.35);
  const P = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), new THREE.MeshStandardMaterial({ color: 0x4d8dff }));
  g.add(P);
  const lP = textSprite('P', '#c9d2e0', 0.5); g.add(lP);
  const Q = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshStandardMaterial({ color: 0x4d8dff }));
  g.add(Q);
  const direct = line([V(), V(0, 0, 1)], 0xf2f4f8, { dashed: true }), down = line([V(), V(0, 0, 1)], 0xf2f4f8, { dashed: true }), up = line([V(), V(0, 0, 1)], 0xf2f4f8, { dashed: true });
  const imgRay = line([V(), V(0, 0, 1)], 0x9aa7bd, { dashed: true, opacity: 0.6 }), normal = line([V(), V(1, 0, 0)], 0x9aa7bd);
  g.add(direct, down, up, imgRay, normal);
  const dimA = new Arrow(0x9ab0d0, 0.12, 0.02), dimB = new Arrow(0x9ab0d0, 0.12, 0.02);
  g.add(dimA.obj, dimB.obj);
  const ld = textSprite('d', '#c9d2e0', 0.55); g.add(ld);
  const lth = textSprite('θi = θr', '#ffffff', 0.38); g.add(lth);
  const tri = (en, hn) => {
    const E = new Arrow(0x4d8dff, 0.22, 0.035), H = new Arrow(0xff4d4d, 0.22, 0.035), K = new Arrow(0xf2f4f8, 0.25, 0.03);
    g.add(E.obj, H.obj, K.obj);
    const lE = textSprite(en, '#8fb6ff', 0.4), lH = textSprite(hn, '#ff8a8a', 0.4), lK = textSprite('k', '#f2f4f8', 0.4);
    g.add(lE, lH, lK);
    return (o, k, hSign) => {
      const h = V(0, hSign, 0), e = V(0, 1, 0).multiplyScalar(hSign).cross(k).normalize(); // E × H ∥ k
      E.set(o, e, 0.9); H.set(o, h, 0.7); K.set(o, k, 0.9);
      lE.position.copy(o).addScaledVector(e, 1.2); lH.position.copy(o).addScaledVector(h, 1.0); lK.position.copy(o).addScaledVector(k, 1.2);
    };
  };
  const tD = tri('E0', 'H0'), tI = tri('E0', 'H0'), tR = tri('rE0', 'rH0');

  const v = api.values;
  api.slider({ key: 'h', label: 'height d', min: 0.3, max: 3, step: 0.05, value: 2 });
  api.slider({ key: 'th', label: 'direction θ to P', min: 20, max: 88, step: 1, value: 80, unit: '°' });
  api.check({ key: 'img', label: 'show the image dipole at −d (slide 9.19)', value: false });

  function recompute() {
    const d = v.h, th = (v.th * Math.PI) / 180, Rp = 9;
    const D = V(d, 0, 0), Pp = V(d + Rp * Math.cos(th), 0, Rp * Math.sin(th));
    dip.position.copy(D); img.position.set(-d, 0, 0); img.visible = imgRay.visible = !!v.img;
    P.position.copy(Pp); lP.position.copy(Pp).add(V(0.45, 0, 0.2));
    const t = d / (2 * d + Rp * Math.cos(th));
    const Qp = V(0, 0, t * Rp * Math.sin(th));
    Q.position.copy(Qp);
    updateLine(direct, [D, Pp]); updateLine(down, [D, Qp]); updateLine(up, [Qp, Pp]); updateLine(imgRay, [V(-d, 0, 0), Qp]);
    updateLine(normal, [V(0, 0, Qp.z), V(2.2, 0, Qp.z)]);
    dimA.set(V(d / 2, 0, -0.6), V(1, 0, 0), d / 2); dimB.set(V(d / 2, 0, -0.6), V(-1, 0, 0), d / 2); ld.position.set(d / 2, 0, -1.0);
    lth.position.set(1.3, 0, Qp.z + 0.1);
    const kD = Pp.clone().sub(D).normalize(), kI = Qp.clone().sub(D).normalize(), kR = Pp.clone().sub(Qp).normalize();
    tD(D.clone().lerp(Pp, 0.5), kD, 1);
    tI(D.clone().lerp(Qp, 0.5), kI, 1);
    tR(Qp.clone().lerp(Pp, 0.4), kR, -1);
    api.out(`<span class="k">Fig. 9.18 / 9.19 in 3D:</span> dipole at height d above a perfect ground — P gets a direct wave and a wave reflected at the ground (θi = θr, r = −1: rH0 is the slide's ⊗, rE0 turns around).<br>
      With the image (slide 9.19): the reflected wave looks as if it came from a second dipole at −d with the opposite current (I2 = −I1) ⇒ a 2-dipole array with spacing 2d.<br>
      slide 9.20: r1 = r − d cos θ, r2 = r + d cos θ ⇒ Eθ ∝ sin θ · 2 cos(kd cos θ) · path difference 2d cos θ = <b>${fmt(2 * d * Math.cos(th))}</b> (units of the sketch)`);
  }
  api.onChange(recompute);
}
