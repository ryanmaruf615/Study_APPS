// Slides 6.41–6.48: ideal (Hertzian) dipole along z. Far field (slide 6.44):
// Eff = (j/2) I0 (Δl/λ) √(μ/ε) (e^−jkr/r) sin θ θ̂  → field pattern sin θ, power pattern sin²θ (slide 6.45).
export const camera = { camera: [7, 4.5, 8.5], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, C, physGroup, BASIS_ANT, axes, PatternSurface, patternStats, textSprite, fmt } = eng;
  const g = physGroup(BASIS_ANT);
  api.scene.add(g);
  axes(g, 4.2, ['x', 'y', 'z']);
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 16), new THREE.MeshStandardMaterial({ color: 0xffa64d, metalness: 0.6, roughness: 0.3 }));
  wire.rotation.x = Math.PI / 2; // cylinder axis y -> group z
  g.add(wire);
  const cur = new Arrow(C.I, 0.35, 0.05);
  cur.set(new THREE.Vector3(0.25, 0, -0.45), new THREE.Vector3(0, 0, 1), 0.9);
  g.add(cur.obj);
  const lI = textSprite('I0 Δl', '#ffa64d', 0.36); lI.position.set(0.6, 0, 0.7); g.add(lI);

  const surf = new PatternSurface(90, 120);
  g.add(surf.obj);

  // E field (θ-direction) in the vertical plane φ = 0 / π
  const RS = [], arr = [];
  for (let ir = 0; ir < 16; ir++) for (let it = 1; it < 12; it++) for (const side of [0, Math.PI]) {
    const r = 1.2 + ir * 0.26, th = (it / 12) * Math.PI;
    RS.push({ r, th, ph: side });
    const a = new Arrow(C.E, 0.3, 0.02); g.add(a.obj); arr.push(a);
  }

  const v = api.values;
  api.choice({ key: 'pat', label: 'pattern', options: [['field', 'field |E| ∝ sin θ'], ['power', 'power ∝ sin²θ']], value: 'field' });
  api.check({ key: 'db', label: 'dB scale (floor −30 dB)', value: false });
  api.check({ key: 'showP', label: 'show 3D radiation pattern', value: true });
  api.check({ key: 'showE', label: 'show the radiated E-field (far-field form, plane φ = 0)', value: true });
  api.slider({ key: 'spd', label: 'animation speed', min: 0.1, max: 1.5, step: 0.05, value: 0.4, unit: '×' });

  function recompute() {
    const pw = v.pat === 'power';
    const F = (th) => (pw ? Math.sin(th) ** 2 : Math.sin(th));
    surf.update(F, 3, v.db ? -30 : null);
    surf.obj.visible = v.showP;
    const s = patternStats((th) => Math.sin(th));
    api.out(`<span class="k">slide 6.44:</span> Eff = (j/2) I0 (Δl/λ) √(μ/ε) (e^−jkr/r) sin θ θ̂ · Hff = (j/2) I0 (Δl/λ) (e^−jkr/r) sin θ φ̂ · Eθ = √(μ/ε) Hφ<br>
      ${pw ? 'power pattern P(θ) = sin²θ' : 'field pattern F(θ) = sin θ'} <span class="k">(slide 6.45)</span> — no radiation along the dipole axis (θ = 0, 180°), maximum at θ = 90°<br>
      from this pattern: HPBW = <b>${fmt(s.hpbw)}°</b> <span class="k">(slide 6.32)</span> · D0 = 4π Umax / ∫∫U dΩ = <b>${fmt(s.D0)}</b> = <b>${fmt(10 * Math.log10(s.D0))} dBi</b> <span class="k">(slides 6.35–6.36, computed numerically)</span><br>
      <span class="k">Doughnut = |E| in every direction (distance from the centre = pattern value). Red arrows = Eθ ∝ sin θ cos(ωt − kr)/r: θ-polarized, travelling outward (TEM wave far away).</span>`);
  }
  api.onChange(recompute);

  const o = new THREE.Vector3(), d = new THREE.Vector3();
  let ph = 0;
  const kU = (2 * Math.PI) / 1.6;
  api.onFrame((t, dt) => {
    ph += dt * v.spd * 2 * Math.PI;
    for (let i = 0; i < RS.length; i++) {
      const { r, th, ph: pp } = RS[i];
      if (!v.showE) { arr[i].obj.visible = false; continue; }
      const cp = Math.cos(pp), sp = Math.sin(pp), st = Math.sin(th), ct = Math.cos(th);
      o.set(r * st * cp, r * st * sp, r * ct);
      const e = (st * Math.cos(ph - kU * r) * 1.6) / Math.sqrt(r);
      d.set(ct * cp, ct * sp, -st).multiplyScalar(e >= 0 ? 1 : -1);
      arr[i].set(o, d, Math.abs(e) * 0.35);
    }
  });
}
