// Field Theory Study Hub — small 3D engine for the lecture pages (three.js, offline copy in /assets/vendor/three).
// A scene file (public/v3d/scenes/*.js) exports  default function build(api)  and uses the helpers below.
// Only one 3D model runs at a time; it renders only while visible on screen.
import * as THREE from 'three';
import { OrbitControls } from '/assets/vendor/three/OrbitControls.js';

export { THREE };

export const C = { E: 0xff5c5c, H: 0x4da3ff, S: 0xffd23f, k: 0xffd23f, axis: 0x9aa7bd, grid: 0x2a3550, m2: 0x5fd0bd, I: 0xffa64d };

// physics (x, y, z) -> screen: x up, y toward viewer, z to the right (wave scenes, slides draw z to the right)
export const BASIS_WAVE = [[0, 1, 0], [0, 0, 1], [1, 0, 0]];
// physics (x, y, z) -> screen: z up (antenna scenes: dipole / array axis vertical)
export const BASIS_ANT = [[1, 0, 0], [0, 0, -1], [0, 1, 0]];

export function physGroup(basis) {
  const g = new THREE.Group();
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...basis[0]), new THREE.Vector3(...basis[1]), new THREE.Vector3(...basis[2]));
  g.quaternion.setFromRotationMatrix(m);
  return g;
}

export function textSprite(text, color = '#dfe6f2', size = 0.42) {
  const c = document.createElement('canvas');
  const fs = 64;
  const g = c.getContext('2d');
  g.font = `600 ${fs}px Inter, Segoe UI, sans-serif`;
  const w = Math.ceil(g.measureText(text).width) + 16;
  c.width = w; c.height = fs + 20;
  g.font = `600 ${fs}px Inter, Segoe UI, sans-serif`;
  g.fillStyle = color;
  g.textBaseline = 'middle';
  g.fillText(text, 8, c.height / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  s.scale.set(size * w / c.height, size, 1);
  s.renderOrder = 10;
  return s;
}

// Arrow whose direction and length can be changed every frame (length 0 hides it).
export class Arrow {
  constructor(color, headFrac = 0.28, radius = 0.035) {
    this.obj = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.1 });
    this.shaft = new THREE.Mesh(Arrow.shaftGeo, mat);
    this.head = new THREE.Mesh(Arrow.headGeo, mat);
    this.obj.add(this.shaft, this.head);
    this.headFrac = headFrac;
    this.radius = radius;
    this.mat = mat;
  }
  set(origin, dir, len) {
    if (!(len > 1e-4)) { this.obj.visible = false; return; }
    this.obj.visible = true;
    this.obj.position.copy(origin);
    Arrow.tmp.copy(dir).normalize();
    this.obj.quaternion.setFromUnitVectors(Arrow.up, Arrow.tmp);
    const hl = Math.min(len * 0.45, Math.max(0.12, len * this.headFrac));
    const sl = len - hl;
    const r = this.radius;
    this.shaft.scale.set(r, sl, r);
    this.shaft.position.y = sl / 2;
    this.head.scale.set(r * 2.6, hl, r * 2.6);
    this.head.position.y = sl + hl / 2;
  }
}
Arrow.shaftGeo = new THREE.CylinderGeometry(1, 1, 1, 8);
Arrow.headGeo = new THREE.ConeGeometry(1, 1, 12);
Arrow.up = new THREE.Vector3(0, 1, 0);
Arrow.tmp = new THREE.Vector3();

export function axes(parent, len = 3, labels = ['x', 'y', 'z'], origin = [0, 0, 0]) {
  const o = new THREE.Vector3(...origin);
  const dirs = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  dirs.forEach((d, i) => {
    const a = new Arrow(C.axis, 0.12, 0.012);
    a.set(o, new THREE.Vector3(...d), len);
    parent.add(a.obj);
    const t = textSprite(labels[i], '#b8c3d6', 0.36);
    t.position.copy(o).addScaledVector(new THREE.Vector3(...d), len + 0.3);
    parent.add(t);
  });
}

export function line(points, color, opts = {}) {
  const geo = new THREE.BufferGeometry().setFromPoints(points);
  const mat = opts.dashed
    ? new THREE.LineDashedMaterial({ color, dashSize: 0.18, gapSize: 0.12, transparent: true, opacity: opts.opacity ?? 1 })
    : new THREE.LineBasicMaterial({ color, transparent: true, opacity: opts.opacity ?? 1 });
  const l = new THREE.Line(geo, mat);
  if (opts.dashed) l.computeLineDistances();
  return l;
}

export function updateLine(l, points) {
  l.geometry.setFromPoints(points);
  if (l.material.isLineDashedMaterial) l.computeLineDistances();
}

// Radiation-pattern surface r = F(theta, phi) in physics coordinates (z = polar axis).
// F returns the normalised field |F| in 0..1. opts.thetaMax limits to a half space (pi/2 = upper half).
export class PatternSurface {
  constructor(nTheta = 90, nPhi = 120, thetaMax = Math.PI) {
    this.nT = nTheta; this.nP = nPhi; this.thetaMax = thetaMax;
    const n = (nTheta + 1) * (nPhi + 1);
    this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 3);
    this.col = new Float32Array(n * 3);
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    const idx = [];
    for (let i = 0; i < nTheta; i++) for (let j = 0; j < nPhi; j++) {
      const a = i * (nPhi + 1) + j, b = a + nPhi + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    this.geo.setIndex(idx);
    this.mesh = new THREE.Mesh(this.geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide, transparent: true, opacity: 0.93 }));
    this.wire = new THREE.LineSegments(new THREE.WireframeGeometry(this.geo), new THREE.LineBasicMaterial({ color: 0x0b1020, transparent: true, opacity: 0.18 }));
    this.obj = new THREE.Group();
    this.obj.add(this.mesh);
  }
  // scale: size of a pattern value 1; db: show in dB with a floor (e.g. -30)
  update(F, scale = 3, db = null) {
    const { nT, nP } = this;
    const c = new THREE.Color();
    let k = 0;
    for (let i = 0; i <= nT; i++) {
      const th = (i / nT) * this.thetaMax;
      const st = Math.sin(th), ct = Math.cos(th);
      for (let j = 0; j <= nP; j++) {
        const ph = (j / nP) * 2 * Math.PI;
        let v = Math.abs(F(th, ph));
        if (!isFinite(v)) v = 0;
        let r = v;
        if (db != null) r = v > 0 ? Math.max(0, (20 * Math.log10(v) - db) / -db) : 0;
        r = Math.min(r, 1.0001);
        this.pos[k * 3] = scale * r * st * Math.cos(ph);
        this.pos[k * 3 + 1] = scale * r * st * Math.sin(ph);
        this.pos[k * 3 + 2] = scale * r * ct;
        c.setHSL(0.66 - 0.66 * r, 0.85, 0.32 + 0.28 * r);
        this.col[k * 3] = c.r; this.col[k * 3 + 1] = c.g; this.col[k * 3 + 2] = c.b;
        k++;
      }
    }
    this.geo.attributes.position.needsUpdate = true;
    this.geo.attributes.color.needsUpdate = true;
    this.geo.computeVertexNormals();
    this.geo.computeBoundingSphere();
  }
}

// Numbers from a field pattern F(θ, φ) (normalised or not):
//  D0 = 4π·Umax / ∫∫ U sinθ dθ dφ with U = |F|² (slides 7.34–7.36), direction of the maximum,
//  HPBW in the plane φ = phiCut through the maximum (slide 7.32).
export function patternStats(F, { thetaMax = Math.PI, phiCut = 0, nT = 360, nP = 180 } = {}) {
  let tot = 0, umax = 0, thMax = 0, phMax = 0;
  const dT = thetaMax / nT, dP = (2 * Math.PI) / nP;
  for (let i = 0; i < nT; i++) {
    const th = (i + 0.5) * dT, s = Math.sin(th);
    for (let j = 0; j < nP; j++) {
      const ph = (j + 0.5) * dP;
      const f = F(th, ph), u = f * f;
      if (!isFinite(u)) continue;
      tot += u * s * dT * dP;
      if (u > umax) { umax = u; thMax = th; phMax = ph; }
    }
  }
  const D0 = tot > 0 ? (4 * Math.PI * umax) / tot : 0;
  // HPBW: walk away from the maximum in θ inside the cut plane through the maximum direction
  const ph0 = phiCut ?? phMax;
  const fmax = Math.sqrt(umax);
  const half = fmax / Math.SQRT2;
  const g = (th) => { let t = th, p = ph0; if (t < 0) { t = -t; p += Math.PI; } return Math.abs(F(t, p)); };
  const step = Math.PI / 3600;
  let a = thMax, b = thMax;
  while (a > thMax - Math.PI && g(a) >= half) a -= step;
  while (b < thMax + Math.PI && g(b) >= half) b += step;
  const hpbw = ((b - a) * 180) / Math.PI;
  return { D0, thMax, phMax, hpbw: hpbw >= 359 ? null : hpbw };
}

export const fmt = (x, d = 3) => {
  if (!isFinite(x)) return '∞';
  const a = Math.abs(x);
  if (a !== 0 && (a >= 1e5 || a < 1e-3)) return x.toExponential(2).replace('e', '·10^');
  return Number(x.toPrecision(d)).toString();
};

export const C0 = 299792458, Z0 = 376.73, MU0 = 4e-7 * Math.PI, EPS0 = 8.8541878e-12;

// ------------------------------------------------------------------ stage (renderer + controls + UI)

export function createStage(panel, { camera = [7, 4.5, 9], target = [0, 0, 0], fov = 45 } = {}) {
  const host = panel.querySelector('.v3d-stage');
  const ctl = panel.querySelector('.v3d-ctl');
  const out = panel.querySelector('.v3d-out');
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setClearColor(0x0c1220);
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(fov, 16 / 9, 0.05, 500);
  cam.position.set(...camera);
  const controls = new OrbitControls(cam, renderer.domElement);
  controls.target.set(...target);
  controls.enableDamping = true;
  controls.update();
  const home = { pos: cam.position.clone(), target: controls.target.clone() };
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const dl = new THREE.DirectionalLight(0xffffff, 1.6);
  dl.position.set(6, 10, 8);
  scene.add(dl);
  const dl2 = new THREE.DirectionalLight(0x8899ff, 0.5);
  dl2.position.set(-6, -4, -8);
  scene.add(dl2);

  const frameCbs = [];
  let playing = true;
  let t = 0;
  let last = performance.now();
  let visible = true;
  let alive = true;
  let rerender = true;

  let lastW = 0;
  function resize() {
    const w = host.clientWidth || 600;
    lastW = w;
    const h = Math.round(Math.min(w * 9 / 16, 480));
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = h + 'px';
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    rerender = true;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
  io.observe(host);
  controls.addEventListener('change', () => { rerender = true; });

  function loop(now) {
    if (!alive) return;
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    if (host.clientWidth && host.clientWidth !== lastW) resize(); // layout changed without a ResizeObserver callback
    if (playing) { t += dt; for (const f of frameCbs) f(t, dt); rerender = true; }
    controls.update();
    if (rerender) { renderer.render(scene, cam); rerender = playing; }
  }
  requestAnimationFrame(loop);

  // ---- UI helpers
  const values = {};
  const handles = {}; // key -> { set(v) } so a slide can open a model with its own settings
  let onChange = () => {};
  const changed = () => { onChange(values); rerender = true; };

  function row(labelHtml) {
    const r = document.createElement('label');
    r.className = 'v3d-row';
    r.innerHTML = `<span class="v3d-l">${labelHtml}</span>`;
    ctl.appendChild(r);
    return r;
  }

  const api = {
    THREE, scene, camera: cam, controls, renderer,
    get t() { return t; },
    onFrame(cb) { frameCbs.push(cb); },
    onChange(cb) { onChange = cb; },
    values,
    // slider: {key, label, min, max, step, value, unit, log, fmt}
    slider(o) {
      const r = row(o.label);
      const inp = document.createElement('input');
      inp.type = 'range';
      const toV = (s) => (o.log ? Math.pow(10, +s) : +s);
      const toS = (v) => (o.log ? Math.log10(v) : v);
      inp.min = toS(o.min); inp.max = toS(o.max);
      inp.step = o.log ? (toS(o.max) - toS(o.min)) / 200 : (o.step ?? (o.max - o.min) / 100);
      inp.value = toS(o.value);
      const val = document.createElement('span');
      val.className = 'v3d-v';
      const show = () => { val.textContent = (o.fmt ? o.fmt(values[o.key]) : fmt(values[o.key])) + (o.unit ? ' ' + o.unit : ''); };
      values[o.key] = o.value;
      show();
      inp.addEventListener('input', () => { values[o.key] = toV(inp.value); show(); changed(); });
      r.append(inp, val);
      const h = { set(v) { values[o.key] = v; inp.value = toS(v); show(); } };
      handles[o.key] = h;
      return h;
    },
    // choice: {key, label, options:[[value, text], ...], value}
    choice(o) {
      const r = row(o.label);
      const box = document.createElement('span');
      box.className = 'v3d-seg';
      values[o.key] = o.value;
      const btns = o.options.map(([v, txt]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = txt;
        b.addEventListener('click', (e) => { e.preventDefault(); values[o.key] = v; btns.forEach((x) => x.classList.toggle('on', x === b)); changed(); });
        if (v === o.value) b.classList.add('on');
        box.appendChild(b);
        return b;
      });
      r.appendChild(box);
      const h = { set(v) { values[o.key] = v; btns.forEach((x, i) => x.classList.toggle('on', o.options[i][0] === v)); } };
      handles[o.key] = h;
      return h;
    },
    check(o) {
      const r = row('');
      r.classList.add('v3d-chk');
      const inp = document.createElement('input');
      inp.type = 'checkbox';
      inp.checked = !!o.value;
      values[o.key] = !!o.value;
      inp.addEventListener('change', () => { values[o.key] = inp.checked; changed(); });
      r.prepend(inp);
      r.querySelector('.v3d-l').textContent = o.label;
      handles[o.key] = { set(v) { inp.checked = !!v; values[o.key] = !!v; } };
      return inp;
    },
    // open the model with the settings of a particular slide (see PRESETS in index.js)
    setValue(key, val) { if (handles[key]) handles[key].set(val); else values[key] = val; },
    buttons(list) { // [[text, fn], ...]
      const r = document.createElement('div');
      r.className = 'v3d-btns';
      for (const [txt, fn] of list) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = txt;
        b.addEventListener('click', (e) => { e.preventDefault(); fn(); changed(); });
        r.appendChild(b);
      }
      ctl.appendChild(r);
    },
    out(html) { out.innerHTML = html; },
    refresh() { changed(); },
    render() { rerender = true; },
  };

  // standard buttons: play/pause + reset view
  const bar = panel.querySelector('.v3d-bar');
  const pp = document.createElement('button');
  pp.type = 'button';
  pp.textContent = '❚❚ Pause';
  pp.addEventListener('click', () => { playing = !playing; pp.textContent = playing ? '❚❚ Pause' : '▶ Play'; rerender = true; });
  const rv = document.createElement('button');
  rv.type = 'button';
  rv.textContent = '⟲ Reset view';
  rv.addEventListener('click', () => { cam.position.copy(home.pos); controls.target.copy(home.target); controls.update(); rerender = true; });
  bar.append(pp, rv);

  api.dispose = () => {
    alive = false;
    ro.disconnect();
    io.disconnect();
    controls.dispose();
    scene.traverse((o) => {
      if (o.geometry && o.geometry !== Arrow.shaftGeo && o.geometry !== Arrow.headGeo) o.geometry.dispose();
      for (const mat of [].concat(o.material || [])) { if (mat.map) mat.map.dispose(); mat.dispose(); }   // one material or an array of them
    });
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    ctl.innerHTML = '';
    out.innerHTML = '';
    bar.innerHTML = '';
  };
  return api;
}
