/* Interactive visuals for the lecture pages. Each entry is inserted under the slide card with that number.
   All formulas used here are the professor's slide formulas (slide number in each widget's note). */
(() => {
  const C = { bg: '#0b0f15', grid: '#243044', ink: '#e6ebf3', mute: '#7c889a', E: '#ff7b86', H: '#7aa2ff', S: '#f5c451', ok: '#5fd0bd', vio: '#c49bff' };
  const PI = Math.PI, D2R = PI / 180;

  // ---------- small UI helpers
  function card(host, title, note) {
    const box = document.createElement('div');
    box.className = 'viz';
    box.innerHTML = `<div class="viz-h"><span class="viz-ic">▶</span><b>${title}</b></div><div class="viz-c"></div><canvas></canvas><div class="viz-o"></div>${note ? `<div class="viz-n">${note}</div>` : ''}`;
    host.after(box);
    return { box, ctl: box.querySelector('.viz-c'), cv: box.querySelector('canvas'), out: box.querySelector('.viz-o') };
  }
  function slider(ctl, label, min, max, step, val, fmt, cb) {
    const w = document.createElement('label');
    w.innerHTML = `<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}"><b></b>`;
    const inp = w.querySelector('input'), b = w.querySelector('b');
    const upd = () => { b.textContent = fmt(+inp.value); cb && cb(); };
    inp.addEventListener('input', upd); ctl.appendChild(w); b.textContent = fmt(+val);
    return () => +inp.value;
  }
  function select(ctl, label, opts, cb, def = 0) {
    const w = document.createElement('label');
    w.innerHTML = `<span>${label}</span><select>${opts.map((o, i) => `<option value="${i}"${i === def ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
    const s = w.querySelector('select'); s.addEventListener('change', () => cb && cb()); ctl.appendChild(w);
    return () => +s.value;
  }
  function setup(cv, h) {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(280, cv.parentElement.clientWidth - 2);
    cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = C.bg; g.fillRect(0, 0, w, h);
    return { g, w, h };
  }
  function arrow(g, x1, y1, x2, y2, col, lw = 2, head = 7) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 1) return;
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    const hh = Math.min(head, L * 0.6);
    g.beginPath(); g.moveTo(x2, y2);
    g.lineTo(x2 - hh * Math.cos(a - 0.45), y2 - hh * Math.sin(a - 0.45));
    g.lineTo(x2 - hh * Math.cos(a + 0.45), y2 - hh * Math.sin(a + 0.45)); g.closePath(); g.fill();
  }
  function text(g, s, x, y, col = C.mute, size = 12, align = 'left') {
    g.fillStyle = col; g.font = `${size}px Consolas, monospace`; g.textAlign = align; g.fillText(s, x, y);
  }
  // polar plot: f(theta) in [0,1], theta measured from the vertical (z) axis, full circle
  function polar(g, cx, cy, R, f, col, label, half = false) {
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (const r of [0.25, 0.5, 0.75, 1]) { g.beginPath(); g.arc(cx, cy, R * r, 0, 2 * PI); g.stroke(); }
    for (let a = 0; a < 180; a += 30) { const t = a * D2R; g.beginPath(); g.moveTo(cx - R * Math.sin(t), cy + R * Math.cos(t)); g.lineTo(cx + R * Math.sin(t), cy - R * Math.cos(t)); g.stroke(); }
    if (half) { g.fillStyle = 'rgba(160,170,190,.18)'; g.fillRect(cx - R - 6, cy, 2 * R + 12, R + 6); }
    g.strokeStyle = col; g.lineWidth = 2.2; g.beginPath();
    for (let i = 0; i <= 720; i++) {
      const t = i / 720 * 2 * PI; let r = Math.max(0, Math.min(1, f(t)));
      if (half && Math.cos(t) < 0) r = 0;
      const x = cx + R * r * Math.sin(t), y = cy - R * r * Math.cos(t);
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    if (label) text(g, label, cx, cy - R - 8, C.ink, 12, 'center');
    text(g, '0°', cx, cy - R + 12, C.mute, 10, 'center'); text(g, '90°', cx + R - 4, cy - 3, C.mute, 10, 'right');
  }
  function norm(fn, n = 1440) { let m = 0; for (let i = 0; i <= n; i++) m = Math.max(m, Math.abs(fn(i / n * PI))); return (t) => Math.abs(fn(t)) / (m || 1); }
  const db = (x) => 10 * Math.log10(x);

  // ---------- animation scheduler: only animate visible widgets
  const live = new Set();
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { e.target.__vis = e.isIntersecting; }), { rootMargin: '100px' }) : null;
  function animate(box, draw) { box.__draw = draw; box.__vis = !io; io && io.observe(box); live.add(box); }
  let t0 = performance.now();
  (function loop(now) { const t = (now - t0) / 1000; live.forEach((b) => { if (b.__vis) b.__draw(t); }); requestAnimationFrame(loop); })(t0);

  // ======================================================================= widgets
  const W = {};

  W['1.31'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Polarization of a dielectric — dipoles line up with E', 'Slides 1.30–1.31: P = ε₀χE, D = ε₀E + P = εE. Bigger εᵣ → the dipoles stretch more and store more energy.');
    const E = slider(ctl, 'applied field E', 0, 1, 0.01, 0.6, (v) => v.toFixed(2));
    const er = slider(ctl, 'εᵣ', 1, 10, 0.1, 4, (v) => v.toFixed(1));
    const dip = Array.from({ length: 42 }, () => ({ x: Math.random(), y: Math.random(), a: Math.random() * 2 * PI }));
    animate(box, (t) => {
      const { g, w, h } = setup(cv, 220); const e = E(), chi = er() - 1;
      for (let x = 30; x < w; x += 60) arrow(g, x, h - 12, x, 12, 'rgba(255,123,134,' + (0.15 + 0.6 * e) + ')', 1.5, 8);
      dip.forEach((d) => {
        const target = -PI / 2; const k = Math.min(1, e * (0.45 + 0.55 * Math.min(1, chi / 5)));
        const ang = d.a + Math.sin(t * 2 + d.x * 9) * 0.6 * (1 - k);
        const a = ang * (1 - k) + target * k; const L = 10 + 8 * k * Math.min(1, chi / 4);
        const cx = 20 + d.x * (w - 40), cy = 20 + d.y * (h - 40);
        g.strokeStyle = '#3d4b63'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - L * Math.cos(a), cy - L * Math.sin(a)); g.lineTo(cx + L * Math.cos(a), cy + L * Math.sin(a)); g.stroke();
        g.fillStyle = C.H; g.beginPath(); g.arc(cx - L * Math.cos(a), cy - L * Math.sin(a), 3, 0, 2 * PI); g.fill();
        g.fillStyle = C.E; g.beginPath(); g.arc(cx + L * Math.cos(a), cy + L * Math.sin(a), 3, 0, 2 * PI); g.fill();
      });
      text(g, 'E', 14, 22, C.E, 13);
      out.innerHTML = `χ = εᵣ − 1 = <b>${(er() - 1).toFixed(1)}</b> · P = ε₀χE grows with both · D = εE`;
    });
  };

  W['1.34'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Plate capacitor — fill it with a dielectric', 'Slide 1.34: E = Q/(εA) gets smaller with εᵣ (bound charges cancel part of the field); D = Q/A stays the same (only free charges). εᵣ values from slide 1.33.');
    const mats = [['air', 1], ['Teflon', 2.1], ['PCB RO4700', 3], ['SiO₂', 3.9], ['GaAs', 12.9], ['water', 80]];
    const m = select(ctl, 'material between the plates', mats.map((x) => `${x[0]} (εᵣ = ${x[1]})`), null, 1);
    const q = slider(ctl, 'charge Q on the plates', 0.2, 1, 0.01, 0.8, (v) => (v * 1).toFixed(2) + ' nC');
    const dip = Array.from({ length: 30 }, (_, i) => ({ x: (i % 10 + 0.5) / 10, y: (Math.floor(i / 10) + 0.5) / 3 }));
    animate(box, (t) => {
      const { g, w, h } = setup(cv, 240); const er = mats[m()][1], Q = q();
      const top = 40, bot = h - 40, x0 = 40, x1 = w * 0.62;
      g.fillStyle = '#3a4560'; g.fillRect(x0, top - 10, x1 - x0, 8); g.fillRect(x0, bot + 2, x1 - x0, 8);
      const nq = Math.round(6 + 10 * Q);
      for (let i = 0; i < nq; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / nq; text(g, '+', x, top - 14, C.E, 13, 'center'); text(g, '−', x, bot + 24, C.H, 14, 'center'); }
      if (er > 1) { g.fillStyle = 'rgba(196,155,255,.10)'; g.fillRect(x0, top, x1 - x0, bot - top); }
      const s = Math.min(1, (er - 1) / 3);
      dip.forEach((d) => {
        const cx = x0 + d.x * (x1 - x0), cy = top + 10 + d.y * (bot - top - 20), L = 3 + 7 * s * Q + Math.sin(t * 3 + d.x * 7) * 0.6;
        if (er === 1) return;
        g.fillStyle = C.H; g.beginPath(); g.arc(cx, cy - L, 2.6, 0, 2 * PI); g.fill();
        g.fillStyle = C.E; g.beginPath(); g.arc(cx, cy + L, 2.6, 0, 2 * PI); g.fill();
      });
      const E = Q / er, D = Q;
      const bx = x1 + 30, mid = (top + bot) / 2;
      text(g, 'E', bx + 10, top + 4, C.E, 13, 'center'); text(g, 'D', bx + 70, top + 4, C.S, 13, 'center');
      arrow(g, bx + 10, mid - 80 * E / 2, bx + 10, mid + 80 * E / 2 + 1, C.E, 3, 9);
      arrow(g, bx + 70, mid - 80 * D / 2, bx + 70, mid + 80 * D / 2 + 1, C.S, 3, 9);
      text(g, 'arrow length = size', bx + 40, bot + 24, C.mute, 10, 'center');
      const A = 1e-3, Dv = Q * 1e-9 / A, Ev = Dv / (8.8541e-12 * er);
      out.innerHTML = `A = 10 cm² · D = Q/A = <b>${Dv.toExponential(2)} C/m²</b> (same for every material) · E = Q/(εA) = <b>${Ev.toExponential(2)} V/m</b> (εᵣ = ${er})`;
    });
  };

  W['1.47'] = (host) => {
    const { box, ctl, cv } = card(host, 'Faraday’s law — a changing B makes E circulate', 'Slide 1.47: ∮E·ds = −∬∂B/∂t·dA. Watch: when B grows the induced E circulates one way, when B shrinks the other way (Lenz).');
    const sp = slider(ctl, 'speed of change', 0.2, 2, 0.1, 1, (v) => v.toFixed(1) + '×');
    animate(box, (t) => {
      const { g, w, h } = setup(cv, 230); const cx = w / 2, cy = h / 2, R = 70;
      const B = Math.sin(t * sp()), dB = Math.cos(t * sp());
      const n = Math.round(Math.abs(B) * 12);
      for (let i = 0; i < n; i++) { const a = i / Math.max(n, 1) * 2 * PI, r = (i % 3 + 1) * 18; const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        g.fillStyle = C.H; g.font = '16px sans-serif'; g.textAlign = 'center'; g.fillText(B > 0 ? '⊙' : '⊗', x, y + 6); }
      g.strokeStyle = '#3d4b63'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R + 18, 0, 2 * PI); g.stroke();
      const dir = -Math.sign(dB), mag = Math.abs(dB);
      for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + t * dir * 0.8; const r = R + 18;
        const x1 = cx + r * Math.cos(a), y1 = cy + r * Math.sin(a), a2 = a + dir * 0.35 * mag;
        arrow(g, x1, y1, cx + r * Math.cos(a2), cy + r * Math.sin(a2), C.E, 2.5, 8); }
      text(g, `B ${B > 0 ? 'out of page (⊙)' : 'into page (⊗)'}  |B| = ${Math.abs(B).toFixed(2)}`, 12, 20, C.H);
      text(g, `dB/dt ${dB > 0 ? '> 0 (growing)' : '< 0 (shrinking)'} → E circulates ${dir < 0 ? 'clockwise' : 'counter-clockwise'}`, 12, h - 12, C.E);
    });
  };

  W['2.11'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Plane wave: E × H = S (Poynting vector)', 'Slides 2.8 & 2.11: E (red, along x) and H (blue, along y) are perpendicular to each other and to k. S = E × H points in the direction the energy travels.');
    const dir = select(ctl, 'travel direction', ['+z (e^{−jkz})', '−z (e^{+jkz}) — reflected wave'], null);
    animate(box, (t) => {
      const { g, w, h } = setup(cv, 250); const y0 = h / 2 + 10, x0 = 40, L = w - 80;
      const s = dir() === 0 ? 1 : -1; const ox = 0.55, oy = -0.35; // oblique projection of y
      arrow(g, x0 - 10, y0, x0 + L + 20, y0, C.mute, 1.2, 8); text(g, 'z', x0 + L + 24, y0 + 4, C.mute);
      arrow(g, x0, y0, x0, y0 - 90, C.mute, 1.2, 7); text(g, 'x', x0 - 12, y0 - 90, C.mute);
      arrow(g, x0, y0, x0 + 70 * ox, y0 - 70 * oy, C.mute, 1.2, 7); text(g, 'y', x0 + 70 * ox + 4, y0 - 70 * oy + 12, C.mute);
      for (let i = 0; i <= 60; i++) {
        const z = i / 60, ph = 2 * PI * (2.5 * z) - s * t * 3;
        const x = x0 + z * L, e = Math.cos(ph) * 70, hm = s * Math.cos(ph) * 70;
        if (i % 2 === 0) {
          g.strokeStyle = C.E; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 - e); g.stroke();
          g.strokeStyle = C.H; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + hm * ox, y0 - hm * oy); g.stroke();
        }
      }
      const ph = -s * t * 3, e = Math.cos(ph), xs = x0 + L * 0.03;
      arrow(g, w - 150, 40, w - 150 + s * 90, 40, C.S, 3.5, 11);
      text(g, 'S = E × H', w - 150 + s * 45, 30, C.S, 13, 'center');
      text(g, 'E', 14, 30, C.E, 14); text(g, 'H', 30, 30, C.H, 14);
      out.innerHTML = s > 0 ? 'E along x, H along +y → x × y = +z: energy flows towards <b>+z</b>.' : 'Reflected wave: H flips sign (−y) → x × (−y) = −z: energy flows back towards <b>−z</b>. This is why the reflected H gets a minus sign (slide 3.3).';
      void xs; void e;
    });
  };

  W['2.20'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Polarization: watch the tip of E (looking at the wave coming towards you)', 'Slides 2.18–2.21: Jones vector (eₓ, e_y). The red dot is the tip of E at a fixed point; the trace shows the shape.');
    const opts = [['x-linear (1, 0)', 1, 0, 0, 0], ['y-linear (0, 1)', 0, 0, 1, 0], ['45° linear (1, 1)/√2', 0.71, 0, 0.71, 0], ['left-hand circular (1, j)/√2', 0.71, 0, 0, 0.71], ['right-hand circular (1, −j)/√2', 0.71, 0, 0, -0.71], ['elliptical (1, 0.5j)', 1, 0, 0, 0.5]];
    const sel = select(ctl, 'Jones vector', opts.map((o) => o[0]), null, 3);
    animate(box, (t) => {
      const { g, w, h } = setup(cv, 250); const cx = w / 2, cy = h / 2, R = 95; const [, ar, ai, br, bi] = opts[sel()];
      g.strokeStyle = C.grid; g.beginPath(); g.moveTo(cx - R - 20, cy); g.lineTo(cx + R + 20, cy); g.moveTo(cx, cy - R - 20); g.lineTo(cx, cy + R + 20); g.stroke();
      text(g, 'x', cx + R + 24, cy + 4); text(g, 'y', cx + 4, cy - R - 22);
      // E(t) = Re{(ex, ey) e^{-jωt}} as written on slide 2.20 (time factor e^{-jωt})
      const pt = (wt) => [ar * Math.cos(wt) + ai * Math.sin(wt), br * Math.cos(wt) + bi * Math.sin(wt)];
      g.strokeStyle = 'rgba(245,196,81,.55)'; g.lineWidth = 1.6; g.beginPath();
      for (let i = 0; i <= 100; i++) { const [x, y] = pt(i / 100 * 2 * PI); i ? g.lineTo(cx + x * R, cy - y * R) : g.moveTo(cx + x * R, cy - y * R); } g.stroke();
      const [x, y] = pt(t * 2); arrow(g, cx, cy, cx + x * R, cy - y * R, C.E, 3, 10);
      const [x2, y2] = pt(t * 2 + 0.25); const cross = x * y2 - y * x2;
      out.innerHTML = Math.abs(cross) < 1e-3 ? 'The tip moves back and forth on a <b>line</b> → linear polarization.' : `The tip turns <b>${cross > 0 ? 'counter-clockwise' : 'clockwise'}</b> → ${opts[sel()][0].includes('circular') ? 'circular' : 'elliptical'} polarization (slide 2.20 uses the time factor e<sup>−jωt</sup>).`;
    });
  };

  W['2.30'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Wave in a lossy material: decay e^{−αz} and skin depth δ', 'Slides 2.27–2.32 with the general α of slide 2.28. The dashed line marks δ = 1/α (amplitude down to 1/e ≈ 37 %).');
    const f = slider(ctl, 'frequency f', 6, 10, 0.05, 8, (v) => (10 ** v / 1e6 >= 1000 ? (10 ** v / 1e9).toFixed(2) + ' GHz' : (10 ** v / 1e6).toFixed(1) + ' MHz'));
    const sg = slider(ctl, 'conductivity σ', -4, 1, 0.05, -2, (v) => (10 ** v).toExponential(1) + ' S/m');
    const er = slider(ctl, 'εᵣ', 1, 20, 0.5, 3, (v) => v.toFixed(1));
    animate(box, (t) => {
      const { g, w, h } = setup(cv, 230); const om = 2 * PI * 10 ** f(), eps = er() * 8.854e-12, mu = 4e-7 * PI, s = 10 ** sg();
      const q = s / (om * eps), base = om * Math.sqrt(mu * eps / 2);
      const al = base * Math.sqrt(Math.sqrt(1 + q * q) - 1), be = base * Math.sqrt(Math.sqrt(1 + q * q) + 1);
      const del = 1 / al, zmax = Math.min(4 * del, 6 * 2 * PI / be * 1.5) || 1, y0 = h / 2;
      g.strokeStyle = C.grid; g.beginPath(); g.moveTo(20, y0); g.lineTo(w - 10, y0); g.stroke();
      g.strokeStyle = 'rgba(245,196,81,.6)'; g.setLineDash([5, 4]); g.beginPath();
      for (let i = 0; i <= 300; i++) { const z = i / 300 * zmax, x = 20 + i / 300 * (w - 40), a = Math.exp(-al * z); i ? g.lineTo(x, y0 - 85 * a) : g.moveTo(x, y0 - 85 * a); } g.stroke();
      g.beginPath(); for (let i = 0; i <= 300; i++) { const z = i / 300 * zmax, x = 20 + i / 300 * (w - 40), a = Math.exp(-al * z); i ? g.lineTo(x, y0 + 85 * a) : g.moveTo(x, y0 + 85 * a); } g.stroke(); g.setLineDash([]);
      g.strokeStyle = C.E; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i <= 600; i++) { const z = i / 600 * zmax, x = 20 + i / 600 * (w - 40); const v = Math.exp(-al * z) * Math.cos(be * z - t * 3) * 85; i ? g.lineTo(x, y0 - v) : g.moveTo(x, y0 - v); } g.stroke();
      if (del < zmax) { const xd = 20 + del / zmax * (w - 40); g.strokeStyle = C.ok; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(xd, 15); g.lineTo(xd, h - 15); g.stroke(); g.setLineDash([]); text(g, 'δ', xd + 4, 26, C.ok, 13); }
      const fmt = (x) => x >= 1 ? x.toFixed(2) + ' m' : x >= 1e-3 ? (x * 1e3).toFixed(2) + ' mm' : (x * 1e6).toFixed(1) + ' µm';
      const reg = q > 10 ? 'good conductor (σ ≫ ωε) — α ≈ √(ωμσ/2)' : q < 0.1 ? 'low loss: little attenuation per wavelength' : 'in between — only the general formula works';
      out.innerHTML = `σ/(ωε) = <b>${q.toExponential(2)}</b> → ${reg} · α = ${al.toExponential(2)} Np/m · <b>δ = ${fmt(del)}</b> · λ = ${fmt(2 * PI / be)}`;
    });
  };

  W['3.4'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Normal incidence: incident + reflected = standing wave', 'Slides 3.3–3.5: r = (Z₂ − Z₁)/(Z₂ + Z₁), t = 1 + r. Thin lines: incident (blue) and reflected (orange); thick: total field. Choose PEC to see r = −1.');
    const er2 = slider(ctl, 'εᵣ of medium 2', 1, 16, 0.25, 4, (v) => v.toFixed(2));
    const pec = select(ctl, 'medium 2', ['dielectric', 'perfect conductor (PEC)'], null);
    animate(box, (t) => {
      const { g, w, h } = setup(cv, 230); const xb = w * 0.6, y0 = h / 2, A = 50;
      const isP = pec() === 1, n2 = Math.sqrt(er2()), r = isP ? -1 : (1 / n2 - 1) / (1 / n2 + 1), tt = isP ? 0 : 1 + r;
      g.fillStyle = isP ? '#3a3f4a' : 'rgba(122,162,255,.08)'; g.fillRect(xb, 0, w - xb, h);
      g.strokeStyle = C.grid; g.beginPath(); g.moveTo(0, y0); g.lineTo(w, y0); g.stroke();
      const k1 = 2 * PI / 120, wt = t * 3;
      const draw = (f, x0, x1, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let x = x0; x <= x1; x += 2) { const v = f(x - xb); x === x0 ? g.moveTo(x, y0 - v) : g.lineTo(x, y0 - v); } g.stroke(); };
      draw((z) => A * Math.cos(wt - k1 * z), 0, xb, 'rgba(122,162,255,.55)', 1.3);
      draw((z) => A * r * Math.cos(wt + k1 * z), 0, xb, 'rgba(240,160,96,.6)', 1.3);
      draw((z) => A * (Math.cos(wt - k1 * z) + r * Math.cos(wt + k1 * z)), 0, xb, C.E, 2.6);
      if (!isP) draw((z) => A * tt * Math.cos(wt - k1 * n2 * z), xb, w, C.E, 2.6);
      text(g, 'medium 1 (air)', 10, 18); text(g, isP ? 'PEC: no field inside' : `medium 2, n = ${n2.toFixed(2)}`, xb + 8, 18, C.ink);
      out.innerHTML = `Z₂/Z₁ = ${isP ? 0 : (1 / n2).toFixed(3)} → <b>r = ${r.toFixed(3)}</b>, <b>t = ${tt.toFixed(3)}</b>. ${isP ? 'Total reflection with sign flip: zeros of E every λ/2 in front of the wall.' : r < 0 ? 'Denser medium → r < 0 (reflected E flipped).' : ''}`;
    });
  };

  W['3.19'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Oblique incidence: Snell, Fresnel r_TE / r_TM, Brewster and critical angle', 'Slides 3.17–3.21. Left: rays. Right: |r_TE| (red) and |r_TM| (blue) over the angle of incidence; the yellow line is your angle.');
    const n1 = slider(ctl, 'n₁', 1, 3, 0.01, 1, (v) => v.toFixed(2), () => draw());
    const n2 = slider(ctl, 'n₂', 1, 3, 0.01, 1.73, (v) => v.toFixed(2), () => draw());
    const th = slider(ctl, 'angle φᵢ', 0, 89, 0.5, 40, (v) => v.toFixed(1) + '°', () => draw());
    const coef = (a, N1, N2) => { const s = N1 / N2 * Math.sin(a); if (s >= 1) return [1, 1, null]; const at = Math.asin(s), Z1 = 1 / N1, Z2 = 1 / N2, ci = Math.cos(a), ct = Math.cos(at);
      return [(Z2 * ci - Z1 * ct) / (Z2 * ci + Z1 * ct), (Z2 * ct - Z1 * ci) / (Z2 * ct + Z1 * ci), at]; };
    function draw() {
      const { g, w, h } = setup(cv, 260); const N1 = n1(), N2 = n2(), a = th() * D2R, [rte, rtm, at] = coef(a, N1, N2);
      const half = w * 0.45, cx = half / 2, cy = h / 2, R = Math.min(half / 2 - 10, 110);
      g.fillStyle = 'rgba(122,162,255,' + (0.04 * N2) + ')'; g.fillRect(0, cy, half, h - cy);
      g.strokeStyle = '#c9d2de'; g.beginPath(); g.moveTo(5, cy); g.lineTo(half - 5, cy); g.stroke();
      g.strokeStyle = C.grid; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(cx, 10); g.lineTo(cx, h - 10); g.stroke(); g.setLineDash([]);
      arrow(g, cx - R * Math.sin(a), cy - R * Math.cos(a), cx, cy, C.H, 2.5, 9);
      arrow(g, cx, cy, cx + R * Math.sin(a), cy - R * Math.cos(a), C.S, 1 + 2 * Math.abs(rte), 9);
      if (at !== null) arrow(g, cx, cy, cx + R * Math.sin(at), cy + R * Math.cos(at), C.ok, 2.5, 9); else text(g, 'total reflection', cx + 10, cy + 40, C.ok, 12);
      text(g, `n₁ = ${N1.toFixed(2)}`, 8, 18); text(g, `n₂ = ${N2.toFixed(2)}`, 8, h - 8);
      const x0 = half + 30, x1 = w - 15, y0 = h - 30, y1 = 20;
      g.strokeStyle = C.grid; g.strokeRect(x0, y1, x1 - x0, y0 - y1);
      [[0, 'rte'], [1, 'rtm']].forEach(([k]) => { g.strokeStyle = k ? C.H : C.E; g.lineWidth = 2; g.beginPath();
        for (let i = 0; i <= 180; i++) { const aa = i / 180 * 89.9 * D2R, v = Math.abs(coef(aa, N1, N2)[k]); const x = x0 + i / 180 * (x1 - x0), y = y0 - v * (y0 - y1); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
      const xa = x0 + th() / 89.9 * (x1 - x0); g.strokeStyle = C.S; g.beginPath(); g.moveTo(xa, y0); g.lineTo(xa, y1); g.stroke();
      const thB = Math.atan(N2 / N1) / D2R, thC = N1 > N2 ? Math.asin(N2 / N1) / D2R : null;
      text(g, '0°', x0, y0 + 14); text(g, '90°', x1, y0 + 14, C.mute, 12, 'right'); text(g, '|r| = 1', x0 + 4, y1 + 12);
      if (thB < 89.9) { const xb = x0 + thB / 89.9 * (x1 - x0); text(g, 'B', xb, y0 - 4, C.H, 12, 'center'); }
      if (thC) { const xc = x0 + thC / 89.9 * (x1 - x0); text(g, 'C', xc, y1 + 26, C.ok, 12, 'center'); }
      out.innerHTML = `${at !== null ? `φₜ = <b>${(at / D2R).toFixed(2)}°</b> · ` : '<b>total reflection</b> · '}r<sub>TE</sub> = <b>${rte.toFixed(3)}</b> · r<sub>TM</sub> = <b>${rtm.toFixed(3)}</b> · Brewster φ<sub>B</sub> = ${thB.toFixed(1)}°${thC ? ` · critical φ<sub>C</sub> = ${thC.toFixed(1)}°` : ''}`;
    }
    draw(); new ResizeObserver(draw).observe(box);
  };

  W['4.11'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Parallel-plate guide: zig-zag rays and the TE_m field across the gap', 'Slides 4.9–4.19: k_x = mπ/b, k_z = √(k² − k_x²). Below f_c,m = m·c/(2b) the mode cannot travel.');
    const m = slider(ctl, 'mode m', 1, 5, 1, 1, (v) => 'TE' + v);
    const f = slider(ctl, 'frequency (b = 5 cm)', 1, 20, 0.1, 10, (v) => v.toFixed(1) + ' GHz');
    animate(box, (t) => {
      const { g, w, h } = setup(cv, 220); const b = 0.05, k = 2 * PI * f() * 1e9 / 3e8, kx = m() * PI / b, fc = m() * 3e8 / (2 * b) / 1e9;
      const top = 30, bot = h - 30, gap = bot - top, xs = 170;
      g.fillStyle = '#c9d2de'; g.fillRect(0, top - 6, w, 6); g.fillRect(0, bot, w, 6);
      for (let i = 0; i <= 40; i++) { const y = top + i / 40 * gap, v = Math.sin(m() * PI * i / 40) * 60; g.strokeStyle = v >= 0 ? C.E : C.H; g.lineWidth = 2; g.beginPath(); g.moveTo(80, y); g.lineTo(80 + v, y); g.stroke(); }
      text(g, 'E_y(x)', 60, top - 12, C.ink);
      if (k > kx) {
        const kz = Math.sqrt(k * k - kx * kx), ang = Math.atan2(kx, kz); const step = gap / Math.tan(ang);
        g.strokeStyle = C.S; g.lineWidth = 2; g.beginPath(); let x = xs - ((t * 60) % (2 * step)), y = bot, up = true; g.moveTo(x, y);
        while (x < w) { x += step; y = up ? top : bot; up = !up; g.lineTo(x, y); } g.stroke();
        out.innerHTML = `f<sub>c,${m()}</sub> = ${fc.toFixed(2)} GHz &lt; f → <b>propagates</b>. Bounce angle ${(90 - ang / D2R).toFixed(1)}° from the plates · k_z = ${kz.toFixed(1)} 1/m`;
      } else {
        g.fillStyle = 'rgba(255,123,134,.12)'; g.fillRect(xs, top, w - xs, gap); text(g, 'cut off — the field only decays', xs + 20, h / 2, C.E, 13);
        out.innerHTML = `f<sub>c,${m()}</sub> = <b>${fc.toFixed(2)} GHz</b> &gt; f → k_z is imaginary: <b>no propagation</b>.`;
      }
    });
  };

  W['5.14'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Rectangular waveguide TE_mn: transverse E-field pattern', 'Slide 5.12: Eₓ ∝ cos(mπx/a)·sin(nπy/b), E_y ∝ −sin(mπx/a)·cos(nπy/b). Count the half waves: m along a, n along b (slide 5.13).');
    const m = slider(ctl, 'm (along a)', 0, 3, 1, 1, (v) => v, null);
    const n = slider(ctl, 'n (along b)', 0, 3, 1, 0, (v) => v, null);
    animate(box, (t) => {
      const { g, w, h } = setup(cv, 240); const a = Math.min(w - 60, 420), bb = a / 2, x0 = (w - a) / 2, y0 = (h - bb) / 2;
      g.strokeStyle = '#c9d2de'; g.lineWidth = 3; g.strokeRect(x0, y0, a, bb);
      text(g, 'a', x0 + a / 2, y0 + bb + 18, C.ink, 13, 'center'); text(g, 'b', x0 - 14, y0 + bb / 2, C.ink, 13);
      const M = m(), N = n(), amp = Math.cos(t * 2.5);
      if (M === 0 && N === 0) { text(g, 'TE₀₀ does not exist (E = H = 0)', w / 2, h / 2, C.E, 14, 'center'); out.textContent = ''; return; }
      const kx = M * PI / a, ky = N * PI / bb, kc = Math.hypot(kx, ky);
      for (let i = 0; i < 18; i++) for (let j = 0; j < 9; j++) {
        const x = (i + 0.5) / 18 * a, y = (j + 0.5) / 9 * bb;
        const ex = ky / kc * Math.cos(kx * x) * Math.sin(ky * y), ey = -kx / kc * Math.sin(kx * x) * Math.cos(ky * y);
        const L = 13 * amp; arrow(g, x0 + x - ex * L, y0 + bb - y + ey * L, x0 + x + ex * L, y0 + bb - y - ey * L, C.E, 1.6, 5);
      }
      const fc = 3e8 / 2 * Math.hypot(M / 0.06, N / 0.03) / 1e9;
      out.innerHTML = `TE<sub>${M}${N}</sub>: ${M} half wave(s) across a, ${N} across b · for a = 6 cm, b = 3 cm: f<sub>c</sub> = <b>${fc.toFixed(2)} GHz</b> (slide 5.18)`;
    });
  };

  W['5.15'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Dispersion diagram: k_z(f) of the first modes', 'Slide 5.18: k_z = √(ω²με − (mπ/a)² − (nπ/b)²). Every curve starts at its cut-off; the shaded band is single-mode operation.');
    const a = slider(ctl, 'a', 1, 10, 0.1, 6, (v) => v.toFixed(1) + ' cm', () => draw());
    const b = slider(ctl, 'b', 0.5, 6, 0.1, 3, (v) => v.toFixed(1) + ' cm', () => draw());
    const er = slider(ctl, 'εᵣ', 1, 8, 0.5, 1, (v) => v.toFixed(1), () => draw());
    const fm = slider(ctl, 'your frequency', 0.5, 10, 0.05, 4, (v) => v.toFixed(2) + ' GHz', () => draw());
    function draw() {
      const { g, w, h } = setup(cv, 260); const A = a() / 100, B = b() / 100, v = 3e8 / Math.sqrt(er());
      const modes = []; for (let mm = 0; mm <= 3; mm++) for (let nn = 0; nn <= 2; nn++) if (mm + nn) modes.push([mm, nn, v / 2 * Math.hypot(mm / A, nn / B) / 1e9]);
      modes.sort((p, q) => p[2] - q[2]); const sh = modes.slice(0, 5), fmax = 10, kmax = 2 * PI * fmax * 1e9 / v;
      const x0 = 40, y0 = h - 28, x1 = w - 15, y1 = 15, X = (f) => x0 + f / fmax * (x1 - x0), Y = (k) => y0 - k / kmax * (y0 - y1);
      g.fillStyle = 'rgba(95,208,189,.12)'; g.fillRect(X(sh[0][2]), y1, Math.max(0, X(Math.min(sh[1][2], fmax)) - X(sh[0][2])), y0 - y1);
      g.strokeStyle = C.grid; g.strokeRect(x0, y1, x1 - x0, y0 - y1);
      g.strokeStyle = C.mute; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(fmax), Y(kmax)); g.stroke(); g.setLineDash([]);
      const cols = [C.E, C.ok, C.vio, C.H, C.S];
      sh.forEach(([mm, nn, fc], i) => { g.strokeStyle = cols[i]; g.lineWidth = 2; g.beginPath(); let st = false;
        for (let k = 0; k <= 300; k++) { const f = fc + k / 300 * (fmax - fc); if (f > fmax) break; const kk = 2 * PI * f * 1e9 / v, kz = Math.sqrt(Math.max(0, kk * kk - (2 * PI * fc * 1e9 / v) ** 2));
          st ? g.lineTo(X(f), Y(kz)) : (g.moveTo(X(f), Y(kz)), st = true); } g.stroke();
        const same = sh.filter((q) => Math.abs(q[2] - fc) < 1e-6); if (fc < fmax && same[0][0] === mm && same[0][1] === nn) text(g, same.map((q) => `TE${q[0]}${q[1]}`).join(' = '), X(fc) + 3, y0 - 6 - i * 13, cols[i], 11); });
      g.strokeStyle = C.S; g.beginPath(); g.moveTo(X(fm()), y0); g.lineTo(X(fm()), y1); g.stroke();
      text(g, '0', x0, y0 + 14); text(g, '10 GHz', x1, y0 + 14, C.mute, 11, 'right'); text(g, 'k_z', 6, y1 + 10); text(g, 'plane wave', X(fmax * 0.8), Y(kmax * 0.8) - 6, C.mute, 11, 'right');
      const prop = modes.filter((q) => q[2] < fm()).map((q) => `TE${q[0]}${q[1]}`);
      out.innerHTML = `Single-mode band: <b>${sh[0][2].toFixed(2)} – ${sh[1][2].toFixed(2)} GHz</b> · at ${fm().toFixed(2)} GHz propagating: <b>${prop.join(', ') || 'none'}</b>`;
    }
    draw(); new ResizeObserver(draw).observe(box);
  };

  W['6.24'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Field regions around an antenna', 'Slides 6.22–6.24: reactive near field r < 0.62√(D³/λ), radiative near field up to 2D²/λ, far field beyond (drawn to a log scale).');
    const D = slider(ctl, 'antenna size D', 0.1, 50, 0.1, 8.3, (v) => v.toFixed(1) + ' λ', () => draw());
    function draw() {
      const { g, w, h } = setup(cv, 170); const d = D(), r1 = 0.62 * Math.sqrt(d ** 3), r2 = 2 * d * d;
      const lmin = Math.log10(0.05), lmax = Math.log10(Math.max(r2 * 6, 10)), X = (r) => 30 + (Math.log10(Math.max(r, 0.05)) - lmin) / (lmax - lmin) * (w - 60);
      g.fillStyle = 'rgba(255,123,134,.25)'; g.fillRect(30, 40, X(r1) - 30, 80);
      g.fillStyle = 'rgba(245,196,81,.25)'; g.fillRect(X(r1), 40, X(r2) - X(r1), 80);
      g.fillStyle = 'rgba(95,208,189,.25)'; g.fillRect(X(r2), 40, w - 30 - X(r2), 80);
      text(g, 'reactive', 34, 58, C.E); text(g, 'E ∝ 1/r³', 34, 74, C.E, 11);
      if (X(r2) - X(r1) > 80) { text(g, 'radiative near', X(r1) + 4, 58, C.S); text(g, 'E ∝ 1/r²', X(r1) + 4, 74, C.S, 11); }
      text(g, 'far field', X(r2) + 4, 58, C.ok); text(g, 'E ∝ 1/r', X(r2) + 4, 74, C.ok, 11);
      [[r1, '0.62√(D³/λ)'], [r2, '2D²/λ']].forEach(([r, l]) => { g.strokeStyle = C.ink; g.beginPath(); g.moveTo(X(r), 34); g.lineTo(X(r), 126); g.stroke(); text(g, l, X(r), 146, C.ink, 11, 'center'); text(g, r.toFixed(2) + ' λ', X(r), 160, C.mute, 11, 'center'); });
      out.innerHTML = `D = ${d.toFixed(1)} λ → far field from <b>${r2.toFixed(2)} λ</b>. Example Exercise 14: D = 250 mm = 8.33 λ at 10 GHz → 2D²/λ = 4.17 m.`;
    }
    draw(); new ResizeObserver(draw).observe(box);
  };

  W['6.32'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Reading a pattern: main lobe, HPBW, FNBW, side lobe level', 'Slides 6.29–6.32, example pattern = a uniform array (slide 7.18). Left: polar plot; right: the same pattern in dB over θ.');
    const N = slider(ctl, 'pattern sharpness (N)', 2, 16, 1, 6, (v) => 'N = ' + v, () => draw());
    function draw() {
      const { g, w, h } = setup(cv, 260); const n = N(), psi = (t) => PI * Math.cos(t);
      const Fn = (t) => { const p = psi(t), s = Math.sin(p / 2); return Math.abs(s) < 1e-9 ? 1 : Math.abs(Math.sin(n * p / 2) / (n * s)); };
      polar(g, w * 0.22, h / 2 + 5, Math.min(w * 0.2, 110), (t) => Fn(t) ** 2, C.E, 'power pattern |F|²');
      const x0 = w * 0.48, x1 = w - 15, y0 = h - 30, y1 = 20, X = (deg) => x0 + (deg + 90) / 180 * (x1 - x0), Y = (d) => y1 + Math.min(40, -d) / 40 * (y0 - y1);
      g.strokeStyle = C.grid; g.strokeRect(x0, y1, x1 - x0, y0 - y1);
      [-3, -10, -20, -30].forEach((d) => { g.strokeStyle = C.grid; g.beginPath(); g.moveTo(x0, Y(d)); g.lineTo(x1, Y(d)); g.stroke(); text(g, d + ' dB', x0 - 4, Y(d) + 4, C.mute, 10, 'right'); });
      g.strokeStyle = C.E; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i <= 720; i++) { const deg = -90 + i / 4, t = (90 - deg) * D2R, v = Math.max(-40, db(Math.max(1e-6, Fn(t) ** 2))); i ? g.lineTo(X(deg), Y(v)) : g.moveTo(X(deg), Y(v)); } g.stroke();
      // HPBW / FNBW / SLL (broadside, angle from the main beam)
      let hp = 0, fn = 90, prev = 2; for (let i = 0; i <= 9000; i++) { const dg = i / 100, v = Fn((90 - dg) * D2R) ** 2; if (!hp && v < 0.5) hp = dg; if (hp && v > prev) { fn = dg - 0.01; break; } prev = v; }
      let sl = 0; for (let i = Math.round(fn * 100); i < 9000; i++) sl = Math.max(sl, Fn((90 - i / 100) * D2R) ** 2);
      g.strokeStyle = C.S; g.setLineDash([4, 3]); [hp, -hp].forEach((d) => { g.beginPath(); g.moveTo(X(d), y0); g.lineTo(X(d), Y(-3)); g.stroke(); }); g.setLineDash([]);
      g.strokeStyle = C.ok; [fn, -fn].forEach((d) => { g.beginPath(); g.moveTo(X(d), y0); g.lineTo(X(d), y0 - 12); g.stroke(); });
      text(g, '−90°', x0, y0 + 14, C.mute, 10); text(g, '+90° (from the beam)', x1, y0 + 14, C.mute, 10, 'right');
      out.innerHTML = `HPBW = <b>${(2 * hp).toFixed(1)}°</b> (yellow, −3 dB points) · FNBW = <b>${(2 * fn).toFixed(1)}°</b> (green, first nulls) · SLL = <b>${db(sl).toFixed(1)} dB</b> · more elements → narrower beam`;
    }
    draw(); new ResizeObserver(draw).observe(box);
  };

  W['6.36'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Directivity of a cone pattern (F = 1 inside θ₀, 0 outside)', 'Slide 6.36: D₀ = 4π / ∫∫|F|² sin θ dθ dφ = 2/(1 − cos θ₀). The narrower the cone, the larger D₀ (Exercise 10: θ₀ = 45° → 6.83).');
    const th = slider(ctl, 'cone half-angle θ₀', 2, 180, 1, 45, (v) => v + '°', () => draw());
    function draw() {
      const { g, w, h } = setup(cv, 230); const t0 = th() * D2R, cx = w * 0.28, cy = h / 2 + 10, R = Math.min(95, w * 0.22);
      g.strokeStyle = C.grid; g.beginPath(); g.arc(cx, cy, R, 0, 2 * PI); g.stroke();
      g.fillStyle = 'rgba(245,196,81,.35)'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, -PI / 2 - t0, -PI / 2 + t0); g.closePath(); g.fill();
      arrow(g, cx, cy, cx, cy - R - 16, C.mute, 1.2, 7); text(g, 'z', cx + 5, cy - R - 12);
      text(g, 'isotropic: D = 1', cx, cy + R + 18, C.mute, 11, 'center');
      const D0 = 2 / (1 - Math.cos(t0)), frac = (1 - Math.cos(t0)) / 2;
      const bx = w * 0.55, bw = w * 0.38;
      text(g, 'share of the sphere filled', bx, 50, C.ink); g.strokeStyle = C.grid; g.strokeRect(bx, 58, bw, 18); g.fillStyle = C.S; g.fillRect(bx, 58, bw * frac, 18);
      text(g, (frac * 100).toFixed(1) + ' %', bx + bw + 4, 72, C.S, 12);
      text(g, 'D₀ = 1 / share = 2/(1 − cos θ₀)', bx, 110, C.ink); text(g, D0.toFixed(2), bx, 145, C.S, 28); text(g, '= ' + db(D0).toFixed(2) + ' dBi', bx + 90, 145, C.ink, 15);
      out.innerHTML = `Same total power squeezed into ${(frac * 100).toFixed(1)} % of all directions → ${D0.toFixed(2)}× the isotropic power density.`;
    }
    draw(); new ResizeObserver(draw).observe(box);
  };

  W['7.15'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Double dipole: element × array factor = total pattern', 'Slides 7.9–7.15: F = sin θ · cos(k(d/2) cos θ). Nulls of the array: θ_N = cos⁻¹(±[n + ½]λ/d).');
    const d = slider(ctl, 'spacing d', 0.1, 3, 0.05, 1, (v) => v.toFixed(2) + ' λ', () => draw());
    function draw() {
      const { g, w, h } = setup(cv, 220); const dd = d(), R = Math.min(w / 6 - 12, 80), cy = h / 2 + 12;
      const el = (t) => Math.abs(Math.sin(t)), af = (t) => Math.abs(Math.cos(PI * dd * Math.cos(t)));
      polar(g, w / 6, cy, R, el, C.H, 'dipole sin θ'); text(g, '×', w / 3, cy, C.ink, 20, 'center');
      polar(g, w / 2, cy, R, af, C.vio, 'array factor'); text(g, '=', 2 * w / 3, cy, C.ink, 20, 'center');
      polar(g, 5 * w / 6, cy, R, (t) => el(t) * af(t), C.E, 'double dipole');
      const nulls = []; for (let n = 0; n < 6; n++) { const c = (n + 0.5) / dd; if (c <= 1) nulls.push((Math.acos(c) / D2R).toFixed(1) + '°'); }
      out.innerHTML = `array nulls at θ = ${nulls.length ? nulls.join(', ') + ' (and mirror 180° − θ)' : 'none (d < λ/2)'} · dipole nulls at 0°, 180° ${dd >= 1 ? '· d ≥ λ: extra maxima along the axis are killed by the dipole' : ''}`;
    }
    draw(); new ResizeObserver(draw).observe(box);
  };

  W['7.29'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Phased array: steer the beam with the phase shift α', 'Slide 7.28: AF = (1/N)·sin(N/2·[kd cos θ + α]) / sin(1/2·[kd cos θ + α]). Main lobe where kd cos θ + α = 0. Array axis = z (vertical).');
    const N = slider(ctl, 'elements N', 2, 16, 1, 5, (v) => v, () => draw());
    const d = slider(ctl, 'spacing d', 0.1, 2, 0.05, 0.5, (v) => v.toFixed(2) + ' λ', () => draw());
    const a = slider(ctl, 'phase shift α', -180, 180, 5, 0, (v) => v + '°', () => draw());
    function draw() {
      const { g, w, h } = setup(cv, 260); const n = N(), kd = 2 * PI * d(), al = a() * D2R;
      const AF = (t) => { const p = kd * Math.cos(t) + al, s = Math.sin(p / 2); return Math.abs(s) < 1e-7 ? 1 : Math.abs(Math.sin(n * p / 2) / (n * s)); };
      polar(g, w * 0.3, h / 2 + 8, Math.min(w * 0.26, 110), AF, C.E, '|AF|');
      for (let i = 0; i < n; i++) { const y = h / 2 + 8 + (i - (n - 1) / 2) * Math.min(12, 120 / n); g.fillStyle = C.S; g.fillRect(w * 0.3 - 2, y - 2, 4, 4); }
      const c = -al / kd; const th0 = Math.abs(c) <= 1 ? Math.acos(c) / D2R : null;
      const x0 = w * 0.62; text(g, 'main lobe θ₀', x0, 60, C.ink); text(g, th0 === null ? 'none (|α| > kd)' : th0.toFixed(1) + '°', x0, 92, C.S, 26);
      text(g, 'cos θ₀ = −α/(kd)', x0, 120, C.mute); text(g, d() >= 1 ? 'd ≥ λ → grating lobes!' : '', x0, 150, C.E, 13);
      out.innerHTML = `α = 0 → broadside (θ₀ = 90°). Changing α turns the beam without moving the antenna. kd = ${(kd / D2R).toFixed(0)}°.`;
    }
    draw(); new ResizeObserver(draw).observe(box);
  };

  W['7.43'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Link budget in dB: what reaches the receiver', 'Slides 7.39–7.43: P_R(dBm) = P_T + G_T + G_R − α_f, α_f = 20 log(4πr/λ). Defaults = the professor’s satellite example.');
    const pt = slider(ctl, 'P_T', 0, 60, 1, 50, (v) => v + ' dBm', () => draw());
    const gt = slider(ctl, 'G_T', 0, 50, 1, 34, (v) => v + ' dBi', () => draw());
    const gr = slider(ctl, 'G_R', 0, 50, 1, 36, (v) => v + ' dBi', () => draw());
    const r = slider(ctl, 'distance r', 0, 8, 0.01, Math.log10(3.6e7), (v) => { const m = 10 ** v; return m >= 1000 ? (m / 1000).toFixed(m >= 1e5 ? 0 : 1) + ' km' : m.toFixed(1) + ' m'; }, () => draw());
    const f = slider(ctl, 'frequency', 8, 11.5, 0.01, Math.log10(12e9), (v) => (10 ** v / 1e9).toFixed(2) + ' GHz', () => draw());
    function draw() {
      const { g, w, h } = setup(cv, 230); const lam = 3e8 / 10 ** f(), af = 20 * Math.log10(4 * PI * 10 ** r() / lam), PR = pt() + gt() + gr() - af;
      const steps = [['P_T', pt(), C.H], ['+ G_T', gt(), C.ok], ['+ G_R', gr(), C.ok], ['− α_f', -af, C.E]];
      const vmax = Math.max(pt() + gt() + gr(), 10), vmin = Math.min(PR, -10), Y = (v) => 20 + (vmax - v) / (vmax - vmin) * (h - 50), bw = (w - 60) / 5;
      g.strokeStyle = C.grid; g.beginPath(); g.moveTo(30, Y(0)); g.lineTo(w - 10, Y(0)); g.stroke(); text(g, '0 dBm', 30, Y(0) - 3, C.mute, 10);
      let acc = 0; steps.forEach(([l, v, col], i) => { const a0 = i ? acc : 0, a1 = acc + v; g.fillStyle = col; const x = 40 + i * bw;
        g.fillRect(x, Math.min(Y(a0), Y(a1)), bw * 0.7, Math.max(2, Math.abs(Y(a1) - Y(a0)))); text(g, l, x + bw * 0.35, h - 12, C.ink, 11, 'center'); text(g, (v >= 0 ? '+' : '') + v.toFixed(1), x + bw * 0.35, Math.min(Y(a0), Y(a1)) - 4, col, 11, 'center'); acc = a1; });
      const x = 40 + 4 * bw; g.fillStyle = C.S; g.fillRect(x, Math.min(Y(0), Y(PR)), bw * 0.7, Math.abs(Y(PR) - Y(0))); text(g, 'P_R', x + bw * 0.35, h - 12, C.S, 11, 'center');
      const mw = 10 ** (PR / 10); const pw = mw * 1e-3; const fmtW = pw >= 1e-3 ? (pw * 1e3).toFixed(2) + ' mW' : pw >= 1e-9 ? (pw * 1e9).toFixed(2) + ' nW' : (pw * 1e12).toFixed(2) + ' pW';
      out.innerHTML = `α<sub>f</sub> = <b>${af.toFixed(1)} dB</b> · P<sub>R</sub> = <b>${PR.toFixed(1)} dBm</b> = ${fmtW}. Double r (or f) → +6.02 dB loss.`;
    }
    draw(); new ResizeObserver(draw).observe(box);
  };

  W['8.9'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Finite dipole: current on the wire and the radiation pattern', 'Slides 8.6–8.10: I(z) = I₀ sin[k(l/2 − |z|)], F ∝ [cos(k(l/2)cos θ) − cos(kl/2)]/sin θ. D₀ computed with slide 6.36.');
    const l = slider(ctl, 'length l', 0.05, 2, 0.01, 0.5, (v) => v.toFixed(2) + ' λ', () => draw());
    function draw() {
      const { g, w, h } = setup(cv, 250); const L = l(), kl2 = PI * L;
      const raw = (t) => { const s = Math.sin(t); return Math.abs(s) < 1e-6 ? 0 : (Math.cos(kl2 * Math.cos(t)) - Math.cos(kl2)) / s; };
      const F = norm(raw);
      // current sketch
      const cx = w * 0.15, top = 30, bot = h - 30;
      g.strokeStyle = '#c9d2de'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, bot); g.stroke();
      let im = 0; for (let i = 0; i <= 100; i++) { const z = (i / 100 - 0.5) * L; im = Math.max(im, Math.abs(Math.sin(2 * PI * (L / 2 - Math.abs(z))))); }
      g.strokeStyle = C.S; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i <= 100; i++) { const z = (i / 100 - 0.5) * L, I = Math.sin(2 * PI * (L / 2 - Math.abs(z))) / (im || 1); const y = bot - i / 100 * (bot - top); i ? g.lineTo(cx + I * 45, y) : g.moveTo(cx + I * 45, y); } g.stroke();
      text(g, 'I(z)', cx + 10, top - 8, C.S);
      polar(g, w * 0.55, h / 2 + 8, Math.min(w * 0.22, 105), (t) => F(t) ** 2, C.E, 'power pattern');
      let num = 0; for (let i = 1; i < 2000; i++) { const t = i / 2000 * PI; num += F(t) ** 2 * Math.sin(t) * PI / 2000; } const D0 = 4 * PI / (2 * PI * num);
      text(g, 'D₀', w * 0.82, 80, C.ink); text(g, D0.toFixed(2), w * 0.82, 112, C.S, 26); text(g, db(D0).toFixed(2) + ' dBi', w * 0.82, 136, C.ink, 13);
      out.innerHTML = `Slide 8.10 table: l/λ = 0.5 → 1.64, 1 → 2.41, 1.25 → 3.28. Beyond l = λ the pattern splits into several lobes (slide 8.9).`;
    }
    draw(); new ResizeObserver(draw).observe(box);
  };

  W['8.20'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Image theory: dipole above a perfect ground plane', 'Slide 8.20: antenna + image = 2-element array → E ∝ sin θ · 2cos(kd cos θ). Only the upper half space exists.');
    const d = slider(ctl, 'height d above the plane', 0, 1.5, 0.01, 0.25, (v) => v.toFixed(2) + ' λ', () => draw());
    function draw() {
      const { g, w, h } = setup(cv, 240); const dd = d(), cx = w / 2, cy = h * 0.72, R = Math.min(w * 0.3, 150);
      const F = norm((t) => Math.sin(t) * Math.cos(2 * PI * dd * Math.cos(t)));
      polar(g, cx, cy, R, (t) => F(t) ** 2, C.E, '', true);
      g.fillStyle = '#5a6272'; g.fillRect(cx - R - 20, cy, 2 * R + 40, 5); text(g, 'σ = ∞ ground plane', cx + R + 18, cy + 18, C.mute, 11, 'right');
      const s = Math.min(60, dd * 120); g.fillStyle = C.S; g.fillRect(cx - 2, cy - s - 10, 4, 20); g.fillStyle = 'rgba(245,196,81,.35)'; g.fillRect(cx - 2, cy + s - 10, 4, 20);
      text(g, 'image', cx + 8, cy + s + 4, C.S, 11);
      out.innerHTML = `Total field = dipole × 2cos(kd cos θ) — a 2-element array with spacing 2d = ${(2 * dd).toFixed(2)} λ. Change d and the lobes in the upper half space change.`;
    }
    draw(); new ResizeObserver(draw).observe(box);
  };

  W['8.29'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Aperture / line source: pattern of a uniform vs a cosine distribution', 'Slides 8.14, 8.29, 8.31: uniform → si pattern, SLL −13.2 dB, HPBW ≈ 50.8°·λ/l; cosine → SLL −23.2 dB, HPBW ≈ 68.1°·λ/l, c = 0.81.');
    const L = slider(ctl, 'size l', 1, 12, 0.5, 4, (v) => v.toFixed(1) + ' λ', () => draw());
    const dist = select(ctl, 'distribution', ['uniform', 'cosine'], () => draw());
    function draw() {
      const { g, w, h } = setup(cv, 240); const l = L(), cos = dist() === 1;
      const pat = (deg) => { const u = PI * l * Math.sin(deg * D2R); if (!cos) return Math.abs(u) < 1e-9 ? 1 : Math.abs(Math.sin(u) / u); const den = (PI / 2) ** 2 - u * u; return Math.abs(den) < 1e-9 ? PI / 4 : Math.abs((PI / 2) * Math.cos(u) / den) / (2 / PI); };
      const x0 = 50, x1 = w - 15, y0 = h - 30, y1 = 15, X = (dg) => x0 + (dg + 90) / 180 * (x1 - x0), Y = (d) => y1 + Math.min(40, -d) / 40 * (y0 - y1);
      g.strokeStyle = C.grid; g.strokeRect(x0, y1, x1 - x0, y0 - y1);
      [-3, -13.2, -23.2, -30].forEach((d) => { g.beginPath(); g.moveTo(x0, Y(d)); g.lineTo(x1, Y(d)); g.stroke(); text(g, d + ' dB', x0 - 4, Y(d) + 4, C.mute, 10, 'right'); });
      g.strokeStyle = cos ? C.ok : C.E; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i <= 900; i++) { const dg = -90 + i / 5, v = Math.max(-40, 20 * Math.log10(Math.max(1e-6, pat(dg)))); i ? g.lineTo(X(dg), Y(v)) : g.moveTo(X(dg), Y(v)); } g.stroke();
      let hp = 0; for (let i = 0; i < 9000; i++) if (pat(i / 100) < 0.7071) { hp = i / 100; break; }
      text(g, '−90°', x0, y0 + 14, C.mute, 10); text(g, '+90°', x1, y0 + 14, C.mute, 10, 'right');
      const tab = (cos ? 68.1 : 50.8) / l;
      out.innerHTML = `HPBW from the pattern = <b>${(2 * hp).toFixed(1)}°</b>, slide 8.14 formula ${(cos ? '68.1' : '50.8')}°·λ/l = <b>${tab.toFixed(1)}°</b> · D ≈ ${(cos ? 0.81 : 1).toFixed(2)}·2l/λ per plane (slide 8.31)`;
    }
    draw(); new ResizeObserver(draw).observe(box);
  };

  window.LECTURE_VIZ = W;
  // shared helpers for the extra visual files (e.g. lecture-viz-oblique.js)
  window.LECTURE_VIZ_KIT = { C, PI, D2R, card, slider, select, setup, arrow, text, animate };
})();
