// Slides 9.16–9.24: ideal dipole at height d above a perfect ground plane = 2-dipole array with its image (spacing 2d).
// Slide 9.20: Eθ(P) = jZ0 (kΔz/4π) I1 sin(θ1) (e^−jkr/r) · 2 cos(kd cos θ)  → pattern sin θ · |cos(kd cos θ)| above ground.
export const camera = { camera: [7.5, 4.5, 8], target: [0, 1, 0] };

export default function build(api, eng) {
  const { THREE, physGroup, BASIS_ANT, axes, PatternSurface, patternStats, textSprite, fmt } = eng;
  const g = physGroup(BASIS_ANT);
  api.scene.add(g);
  axes(g, 4.2, ['x', 'y', 'z']);
  const surf = new PatternSurface(70, 120, Math.PI / 2);
  g.add(surf.obj);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshStandardMaterial({ color: 0x8a96a8, metalness: 0.7, roughness: 0.35, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
  g.add(ground);
  const wm = new THREE.MeshStandardMaterial({ color: 0xffa64d, metalness: 0.5, roughness: 0.3 });
  const real = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 12), wm);
  real.rotation.x = Math.PI / 2;
  g.add(real);
  const img = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 12), new THREE.MeshStandardMaterial({ color: 0xffa64d, transparent: true, opacity: 0.35 }));
  img.rotation.x = Math.PI / 2;
  g.add(img);
  const l1 = textSprite('dipole', '#ffa64d', 0.34); g.add(l1);
  const l2 = textSprite('image (below the ground)', '#b88a5c', 0.32); g.add(l2);
  const lg = textSprite('perfect ground plane', '#b8c3d6', 0.34); lg.position.set(3.2, 3.2, 0.1); g.add(lg);

  const v = api.values;
  const sh = api.slider({ key: 'h', label: 'height d', min: 0.02, max: 1.5, step: 0.01, value: 0.25, unit: 'λ' });
  api.check({ key: 'db', label: 'dB scale (floor −30 dB)', value: false });
  api.buttons([['d = λ/4', () => sh.set(0.25)], ['d = λ/2', () => sh.set(0.5)], ['d = λ', () => sh.set(1)], ['very low (d = 0.05λ)', () => sh.set(0.05)]]);

  function recompute() {
    const kd = 2 * Math.PI * v.h;
    const F0 = (th) => Math.abs(Math.sin(th) * Math.cos(kd * Math.cos(th)));
    let mx = 0;
    for (let i = 0; i <= 360; i++) mx = Math.max(mx, F0((i / 360) * (Math.PI / 2)));
    const F = (th) => F0(th) / (mx || 1);
    surf.update(F, 3.6, v.db ? -30 : null);
    const hU = Math.min(3, 0.3 + v.h * 2);
    real.position.set(0, 0, hU); img.position.set(0, 0, -hU);
    l1.position.set(0.9, 0, hU); l2.position.set(1.7, 0, -hU);
    const st = patternStats(F, { thetaMax: Math.PI / 2 });
    api.out(`<span class="k">slide 9.20 (I1 = −I2 image, r1 = r − d cos θ, r2 = r + d cos θ):</span> Eθ = jZ0 (kΔz/4π) I1 sin θ (e^−jkr/r) · <b>2 cos(kd cos θ)</b><br>
      d = <b>${fmt(v.h)} λ</b>, kd = <b>${fmt((kd * 180) / Math.PI)}°</b> ⇒ pattern ∝ sin θ · |cos(kd cos θ)| in the upper half space (no field below a perfect ground) <br>
      maximum at θ = <b>${fmt((st.thMax * 180) / Math.PI)}°</b> from the vertical · the higher the dipole, the more lobes <span class="k">— the antenna over ground behaves like a 2-element array with spacing 2d (slide 9.20, Lecture 8 slide 8.9)</span>`);
  }
  api.onChange(recompute);
}
