// 3D version of Fig. 9.27 / 9.28: rectangular aperture a × b in the x–y plane with a separable current
// I(x, y) = I(x) · I(y) (slide 9.28): I(x) drawn over the side a, I(y) over the side b, and — optionally —
// the whole distribution as a surface over the aperture. Uniform (slide 9.29) or TE10 cosine in x (slides 9.33–9.34).
export const camera = { camera: [3.2, 2.8, 7.5], target: [0, 0.3, 0.4] };

export default function build(api, eng) {
  const { THREE, Arrow, textSprite, line, updateLine, fmt } = eng;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const S = api.scene;
  const rect = line([V(), V(1, 0, 0)], 0xf2f4f8); S.add(rect);
  for (const [d, t, len] of [[V(1, 0, 0), 'x', 3.6], [V(0, 1, 0), 'y', 2.6], [V(0, 0, 1), 'z', 2.5]]) {
    S.add(line([d.clone().multiplyScalar(-len), d.clone().multiplyScalar(len)], 0x9aa7bd, { opacity: 0.8 }));
    const a = new Arrow(0x9aa7bd, 0.3, 0.012); a.set(d.clone().multiplyScalar(len - 0.3), d, 0.3); S.add(a.obj);
    const s = textSprite(t, '#c9d2e0', 0.45); s.position.copy(d.clone().multiplyScalar(len + 0.3)); S.add(s);
  }
  const cx = line([V(), V(1, 0, 0)], 0xe0702a, { dashed: true }), cy = line([V(), V(0, 1, 0)], 0x2f8fe0);
  S.add(cx, cy);
  const lx = textSprite('I(x)', '#7fc06a', 0.45), ly = textSprite('I(y)', '#4da3ff', 0.45), la = textSprite('a', '#f2f4f8', 0.5), lb = textSprite('b', '#f2f4f8', 0.5);
  S.add(lx, ly, la, lb);
  const N = 40;
  const geo = new THREE.PlaneGeometry(1, 1, N, N);
  const surf = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffb070, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
  S.add(surf);

  const v = api.values;
  api.slider({ key: 'a', label: 'a', min: 1, max: 6, step: 0.1, value: 4.4 });
  api.slider({ key: 'b', label: 'b', min: 0.5, max: 4, step: 0.1, value: 2.2 });
  api.choice({ key: 'dist', label: 'current', options: [['uni', 'uniform (9.29)'], ['te10', 'TE10: cos(πx/a) (9.33–9.34)']], value: 'te10' });
  api.check({ key: 'surf', label: 'show I(x)·I(y) as a surface over the aperture', value: false });

  function recompute() {
    const A = v.a, B = v.b, te = v.dist === 'te10', H = 1.4;
    const Ix = (x) => (te ? Math.cos((Math.PI * x) / A) : 1), Iy = () => 1;
    updateLine(rect, [V(-A / 2, -B / 2, 0), V(A / 2, -B / 2, 0), V(A / 2, B / 2, 0), V(-A / 2, B / 2, 0), V(-A / 2, -B / 2, 0)]);
    const px = [], py = [];
    for (let i = 0; i <= 60; i++) { const x = -A / 2 + (A * i) / 60, y = -B / 2 + (B * i) / 60; px.push(V(x, B / 2, H * Ix(x))); py.push(V(-A / 2, y, H * 0.6 * Iy(y))); }
    updateLine(cx, px); updateLine(cy, py);
    lx.position.set(-A / 4, B / 2 + 0.3, H + 0.3); ly.position.set(-A / 2 - 0.5, 0, H * 0.6 + 0.3);
    la.position.set(0, -B / 2 - 0.4, 0); lb.position.set(A / 2 + 0.35, 0, 0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = (i % (N + 1)) / N, w = Math.floor(i / (N + 1)) / N;
      const x = -A / 2 + A * u, y = B / 2 - B * w;
      p.setXYZ(i, x, y, H * 0.6 * Ix(x) * Iy(y));
    }
    p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    surf.visible = !!v.surf;
    api.out(`<span class="k">Fig. 9.27 / 9.28 in 3D:</span> aperture a × b in the x–y plane, radiating in +z. Separable current I(x, y) = I(x)·I(y) (slide 9.28) ⇒ the space factor splits: SF = SFx · SFy.<br>
      ${te ? 'TE10 (slides 9.33–9.34): I(x) = cos(πx/a) — zero at the side walls x = ±a/2, maximum in the middle; I(y) = const.' : 'uniform (slide 9.29): I(x) = I(y) = 1 over the whole aperture.'}<br>
      <span class="k">Directivity estimate (slide 9.31): D0 ≈ π·Dx·Dy, with the factor c = ${te ? '0.81 for the cosine taper' : '1 for uniform'} in x. See the 3D pattern model below for the radiation.</span>`);
  }
  api.onChange(recompute);
}
