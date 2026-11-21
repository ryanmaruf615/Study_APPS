// Slide 1.53: a conductor with current I is surrounded by a magnetic field H; I = ∮ H · ds.
// On a circle of radius r around a straight wire H is tangential and constant: H · 2πr = I  ⇒  H = I/(2πr).
export const camera = { camera: [6, 5, 8], target: [0, 0, 0] };

export default function build(api, eng) {
  const { THREE, Arrow, C, textSprite, line, fmt } = eng;
  const S = api.scene;
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 8, 20), new THREE.MeshStandardMaterial({ color: 0xc87533, metalness: 0.8, roughness: 0.3 }));
  S.add(wire);
  const iArrow = new Arrow(C.I, 0.3, 0.07);
  S.add(iArrow.obj);
  const lI = textSprite('I', '#ffa64d', 0.6); S.add(lI);
  const RADII = [0.8, 1.6, 2.4, 3.2], LEVELS = [-2.2, 0, 2.2], NA = 14;
  const items = [];
  for (const y of LEVELS) for (const r of RADII) {
    const ring = [];
    for (let j = 0; j <= 64; j++) { const a = (j / 64) * 2 * Math.PI; ring.push(new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a))); }
    S.add(line(ring, 0x4da3ff, { opacity: 0.35 }));
    for (let j = 0; j < NA; j++) { const ar = new Arrow(C.H, 0.4, 0.025); S.add(ar.obj); items.push({ ar, r, y, a0: (j / NA) * 2 * Math.PI }); }
  }
  RADII.forEach((r, i) => { const a = 0.35 + i * 0.75; const t = textSprite(`r = ${fmt(r * 1.25)} cm`, '#7cb8ff', 0.3); t.position.set(r * Math.cos(a), LEVELS[2] + 0.3, r * Math.sin(a)); S.add(t); });

  const v = api.values;
  api.slider({ key: 'I', label: 'current I', min: 0.5, max: 20, step: 0.5, value: 5, unit: 'A' });
  api.choice({ key: 'dir', label: 'current direction', options: [[1, 'up'], [-1, 'down']], value: 1 });
  api.check({ key: 'move', label: 'animate the circulation of H', value: true });

  function recompute() {
    const up = v.dir > 0;
    iArrow.set(new THREE.Vector3(0.35, up ? -1.2 : 1.2, 0), new THREE.Vector3(0, up ? 1 : -1, 0), 2.4);
    lI.position.set(0.75, 0, 0);
    const rows = RADII.map((r) => { const rc = r * 1.25 / 100; return `r = ${fmt(r * 1.25)} cm: H = <b>${fmt(v.I / (2 * Math.PI * rc))} A/m</b>`; }).join(' · ');
    api.out(`<span class="k">slide 1.53:</span> I = ∮ H · ds — around a straight wire H is tangential and the same on a circle, so H · 2πr = I ⇒ <b>H = I/(2πr)</b><br>
      I = <b>${fmt(v.I)} A</b> → ${rows}<br>
      <span class="k">Blue arrows: H (length ∝ 1/r). Right-hand rule: thumb along I, fingers show H. Flip the current and H turns the other way; double I and every H doubles.</span>`);
  }
  api.onChange(recompute);

  const o = new THREE.Vector3(), d = new THREE.Vector3();
  let ph = 0;
  api.onFrame((t, dt) => {
    if (v.move) ph -= dt * 0.25 * v.dir; // arrows move along H (= ŷ × r̂ for current up, i.e. decreasing angle a)
    const k = Math.min(1.2, 0.35 + v.I / 20);
    for (const it of items) {
      const a = it.a0 + ph / it.r;
      o.set(it.r * Math.cos(a), it.y, it.r * Math.sin(a));
      // H direction = ŷ × r̂ for current along +y (counter-clockwise seen from above)
      d.set(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(v.dir > 0 ? -1 : 1);
      it.ar.set(o, d, (k * 0.9) / it.r);
    }
  });
}
