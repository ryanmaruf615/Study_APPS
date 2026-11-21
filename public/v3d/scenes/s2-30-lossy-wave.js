// Slides 2.27–2.32: wave in a lossy medium, E = E0 e^−αz cos(ωt − βz) with α, β from slide 2.28; skin depth δ = 1/α.
export const camera = { camera: [2.5, 4.5, 12.5], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, C, physGroup, BASIS_WAVE, axes, textSprite, line, updateLine, fmt, MU0, EPS0 } = eng;
  const g = physGroup(BASIS_WAVE);
  api.scene.add(g);
  const Z_A = -7, Z_B = 7, N = 140, AMP = 2;
  axes(g, 2, ['x', 'y', 'z'], [0, 0, Z_A - 0.6]);
  g.add(line([new THREE.Vector3(0, 0, Z_A), new THREE.Vector3(0, 0, Z_B + 0.5)], 0x56627a));
  const arrows = [];
  for (let i = 0; i < N; i++) { const a = new Arrow(C.E, 0.25, 0.028); g.add(a.obj); arrows.push(a); }
  const envP = line([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)], 0xffd23f, { dashed: true });
  const envM = line([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)], 0xffd23f, { dashed: true });
  g.add(envP, envM);
  // block = the lossy medium
  const box = new THREE.Mesh(new THREE.BoxGeometry(5, 3.6, Z_B - Z_A), new THREE.MeshBasicMaterial({ color: 0x5fd0bd, transparent: true, opacity: 0.05, depthWrite: false }));
  box.position.set(0, 0, (Z_A + Z_B) / 2);
  g.add(box);
  // skin-depth plane (z = δ)
  const dPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.4), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  g.add(dPlane);
  const dLab = textSprite('z = δ: E0/e', '#ffd23f', 0.36);
  g.add(dLab);
  const zLab = textSprite('', '#b8c3d6', 0.32);
  g.add(zLab);

  const v = api.values;
  api.slider({ key: 'f', label: 'frequency f', min: 1e6, max: 1e10, log: true, value: 1e8, fmt: (x) => (x >= 1e9 ? fmt(x / 1e9) + ' GHz' : fmt(x / 1e6) + ' MHz') });
  const sE = api.slider({ key: 'er', label: 'εr', min: 1, max: 81, step: 0.5, value: 4 });
  const sS = api.slider({ key: 'sig', label: 'σ', min: 1e-6, max: 1e8, log: true, value: 1e-2, unit: 'S/m' });
  api.slider({ key: 'spd', label: 'animation speed', min: 0.1, max: 1.5, step: 0.05, value: 0.4, unit: '×' });
  api.buttons([
    ['glass (εr 4, σ ≈ 0)', () => { sE.set(4); sS.set(1e-6); }],
    ['dry soil (εr 4, σ 10⁻³)', () => { sE.set(4); sS.set(1e-3); }],
    ['sea water (εr 81, σ 4)', () => { sE.set(81); sS.set(4); }],
    ['copper (σ 5.8·10⁷)', () => { sE.set(1); sS.set(5.8e7); }],
  ]);

  let alphaU = 0, betaU = 1, deltaU = 1e9;
  function recompute() {
    const w = 2 * Math.PI * v.f, eps = v.er * EPS0, mu = MU0;
    const q = v.sig / (w * eps);
    const root = Math.sqrt(1 + q * q);
    const pre = w * Math.sqrt((mu * eps) / 2);
    const alpha = pre * Math.sqrt(root - 1), beta = pre * Math.sqrt(root + 1);
    const lam = (2 * Math.PI) / beta, delta = alpha > 0 ? 1 / alpha : Infinity;
    const L = Math.min(4 * lam, isFinite(delta) ? 5 * delta : Infinity); // physical length shown (m)
    const s = (Z_B - Z_A) / L; // units per metre
    alphaU = alpha / s; betaU = beta / s; deltaU = isFinite(delta) ? delta * s : 1e9;
    const pts1 = [], pts2 = [];
    for (let i = 0; i <= 120; i++) {
      const z = Z_A + (i / 120) * (Z_B - Z_A), e = AMP * Math.exp(-alphaU * (z - Z_A));
      pts1.push(new THREE.Vector3(e, 0, z)); pts2.push(new THREE.Vector3(-e, 0, z));
    }
    updateLine(envP, pts1); updateLine(envM, pts2);
    const zd = Z_A + deltaU;
    dPlane.visible = dLab.visible = zd < Z_B;
    dPlane.position.set(0, 0, zd);
    dLab.position.set(2.6, 0, zd);
    zLab.visible = false;
    const regime = q < 0.01 ? 'σ ≪ ωε: practically a lossless dielectric (α ≈ 0, β ≈ ω√(με)) — slide 2.29'
      : q > 100 ? 'σ ≫ ωε: good conductor, α ≈ β ≈ √(ωμσ/2) — slide 2.29' : 'between the limits — use the general formulas of slide 2.28';
    const fmtLen = (m) => (m >= 1 ? fmt(m) + ' m' : m >= 1e-3 ? fmt(m * 1e3) + ' mm' : fmt(m * 1e6) + ' µm');
    api.out(`<span class="k">slide 2.28:</span> α = ω√(με/2)·√(√(1+(σ/ωε)²) − 1) = <b>${fmt(alpha)} 1/m</b> · β = ω√(με/2)·√(√(1+(σ/ωε)²) + 1) = <b>${fmt(beta)} rad/m</b><br>
      σ/ωε = <b>${fmt(q)}</b> → ${regime}<br>
      λ = 2π/β = <b>${fmtLen(lam)}</b> · skin depth δ = 1/α = <b>${isFinite(delta) ? fmtLen(delta) : '∞'}</b> <span class="k">(slide 2.32)</span> · shown: z from 0 to <b>${fmtLen(L)}</b><br>
      <span class="k">E(z,t) = E0 e^−αz cos(ωt − βz) (slides 2.27, 2.30): yellow dashed = envelope e^−αz; the yellow plane marks z = δ, where E has dropped to E0/e.</span>`);
  }
  api.onChange(recompute);

  const o = new THREE.Vector3(), ex = new THREE.Vector3(1, 0, 0), nx = new THREE.Vector3(-1, 0, 0);
  let ph = 0;
  api.onFrame((t, dt) => {
    ph += dt * v.spd * 2 * Math.PI;
    for (let i = 0; i < N; i++) {
      const z = Z_A + (i / (N - 1)) * (Z_B - Z_A), u = z - Z_A;
      const e = AMP * Math.exp(-alphaU * u) * Math.cos(ph - betaU * u);
      o.set(0, 0, z);
      arrows[i].set(o, e >= 0 ? ex : nx, Math.abs(e));
    }
  });
}
