/* Cause-and-effect visuals for Lectures 7 and 8 (antenna power, arrays, effective aperture, finite dipoles,
   ground planes, line sources, apertures, horns). Change an input and watch the picture AND the professor's
   slide equations update — values that just changed light up yellow, and "What happens" explains why.
   Only slide formulas are used (slide numbers in every row); the horn curve (8.39) is the one exception and is marked. */
(() => {
  const K = window.LECTURE_VIZ_KIT, W = window.LECTURE_VIZ;
  if (!K || !W) return;
  const { C, PI, D2R, card, slider, select, setup, text } = K;
  const Z0 = 376.73;

  // ------------------------------------------------------------------ number formatting
  const SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = (n) => String(n).replace('-', '⁻').replace(/\d/g, (d) => SUPD[d]);
  function sci(x, s = 3) {
    if (!isFinite(x)) return '∞';
    if (x === 0) return '0';
    const a = Math.abs(x);
    if (a >= 1e-2 && a < 1e5) { const dg = Math.max(0, s - 1 - Math.floor(Math.log10(a))); return x.toFixed(Math.min(dg, 6)).replace('-', '−'); }
    const e = Math.floor(Math.log10(a));
    return (x / 10 ** e).toFixed(s - 1).replace('-', '−') + '·10' + sup(e);
  }
  const db = (x) => 10 * Math.log10(x);
  const deg = (r) => r / D2R;
  const fd = (x, d = 1) => x.toFixed(d).replace('-', '−');
  const list = (a, max = 6) => (a.length ? a.slice(0, max).map((v) => fd(v) + '°').join(', ') + (a.length > max ? ', …' : '') : 'none');

  // ------------------------------------------------------------------ live equation panel (same look as Lecture 3)
  function eqPanel(after, title) {
    const el = document.createElement('div'); el.className = 'viz-eq';
    const why = document.createElement('div'); why.className = 'viz-why';
    after.after(el); el.after(why);
    const prev = {}, when = {}; let sig = '', wsig = '';
    return (rows, explain) => {
      const now = performance.now();
      rows.forEach(([k, , v]) => { if (prev[k] !== undefined && prev[k] !== v) when[k] = now; prev[k] = v; });
      const hot = rows.map(([k]) => (now - (when[k] || -1e9) < 1600 ? 1 : 0));
      const s = rows.map((r) => r[1] + r[2]).join('|') + hot.join('');
      if (s !== sig) {
        sig = s;
        el.innerHTML = `<div class="eqt">${title} <span>— yellow = just changed</span></div>` +
          rows.map(([, l, v], i) => `<div class="er${hot[i] ? ' chg' : ''}"><span class="el">${l}</span><span class="ev">${v}</span></div>`).join('');
      }
      if (explain !== undefined && explain !== wsig) { wsig = explain; why.innerHTML = `<b>What happens:</b> ${explain}`; }
    };
  }

  // ------------------------------------------------------------------ drawing helpers
  function chart(g, X0, Y0, X1, Y1, o) {
    const lin = (v, a, b, lg) => (lg ? (Math.log10(v) - Math.log10(a)) / (Math.log10(b) - Math.log10(a)) : (v - a) / (b - a));
    const tx = (v) => X0 + lin(v, o.xmin, o.xmax, o.xlog) * (X1 - X0);
    const ty = (v) => { const c = Math.max(o.ymin, Math.min(o.ymax, v)); return Y1 - lin(c, o.ymin, o.ymax, o.ylog) * (Y1 - Y0); };
    g.strokeStyle = C.grid; g.lineWidth = 1; g.setLineDash([]); g.strokeRect(X0, Y0, X1 - X0, Y1 - Y0);
    (o.xt || []).forEach((v) => { const x = tx(v); g.beginPath(); g.moveTo(x, Y0); g.lineTo(x, Y1); g.stroke(); text(g, (o.xf || String)(v), x, Y1 + 13, C.mute, 10, 'center'); });
    (o.yt || []).forEach((v) => { const y = ty(v); g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); text(g, (o.yf || String)(v), X0 - 4, y + 3, C.mute, 10, 'right'); });
    if (o.xl) text(g, o.xl, (X0 + X1) / 2, Y1 + 26, C.mute, 11, 'center');
    if (o.yl) text(g, o.yl, X0 + 2, Y0 - 5, C.mute, 11, 'left');
    return { tx, ty };
  }
  function curve(g, ax, pts, col, lw = 2, dash) {
    g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath();
    let on = false;
    pts.forEach(([x, y]) => { if (!isFinite(y)) { on = false; return; } const X = ax.tx(x), Y = ax.ty(y); if (on) g.lineTo(X, Y); else g.moveTo(X, Y); on = true; });
    g.stroke(); g.setLineDash([]);
  }
  function dot(g, x, y, col, r = 4.5) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fill(); }
  function vline(g, x, y0, y1, col, dash = [4, 4]) { g.strokeStyle = col; g.lineWidth = 1.2; g.setLineDash(dash); g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); g.setLineDash([]); }
  // polar plot of f(θ) ∈ [0, 1], θ measured from the vertical z-axis; half = only the upper half space
  function polar(g, cx, cy, R, f, col, half = false, label = '') {
    g.strokeStyle = C.grid; g.lineWidth = 1;
    for (const r of [0.25, 0.5, 0.75, 1]) { g.beginPath(); half ? g.arc(cx, cy, R * r, PI, 2 * PI) : g.arc(cx, cy, R * r, 0, 2 * PI); g.stroke(); }
    for (let a = 0; a < 180; a += 30) { const t = a * D2R; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * Math.sin(t), cy - R * Math.cos(t)); g.moveTo(cx, cy); g.lineTo(cx - R * Math.sin(t), cy - R * Math.cos(t)); if (!half) { g.moveTo(cx, cy); g.lineTo(cx + R * Math.sin(t), cy + R * Math.cos(t)); } g.stroke(); }
    text(g, '0°', cx, cy - R - 4, C.mute, 10, 'center'); text(g, '90°', cx + R + 3, cy + 4, C.mute, 10);
    if (!half) text(g, '180°', cx, cy + R + 13, C.mute, 10, 'center');
    g.strokeStyle = col; g.lineWidth = 2.2; g.beginPath();
    for (let i = 0; i <= 1440; i++) {
      const t = i / 1440 * 2 * PI; let r = Math.max(0, Math.min(1, f(t)));
      if (half && Math.cos(t) < -1e-9) r = 0;
      const x = cx + R * r * Math.sin(t), y = cy - R * r * Math.cos(t);
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.closePath(); g.stroke(); g.fillStyle = col.length === 7 ? col + '22' : 'rgba(255,255,255,.08)'; g.fill();
    if (label) text(g, label, cx - R, cy - R - 4, col, 11);
  }
  // half-power width around a maximum at index im of a sampled power pattern p[] (step in degrees)
  function hpbw(p, im, step) {
    const half = p[im] / 2; let a = im, b = im;
    while (a > 0 && p[a] >= half) a--;
    while (b < p.length - 1 && p[b] >= half) b++;
    return { w: (b - a) * step, open: a === 0 || b === p.length - 1 };
  }
  const watch = (box, draw) => new ResizeObserver(() => draw()).observe(box);

  // ================================================================== 7.4 short dipole efficiency
  W['7.4'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Short dipole: where does the power go? (radiation vs heat)',
      'Slides 7.3–7.5, 6.47: R_rad,s = 20π²(l/λ)², R_s = √(ωμ₀/2σ), R_L,s = ⅓·(l/2πa)·R_s, ε_rad = R_rad/(R_rad + R_L), X_A,s = −(120/(πl/λ))[ln(l/2a) − 1]. Start values = Exercise 9 (steel car antenna at 1 MHz).');
    let last = '';
    const mats = [['steel (Exercise 9)', 2e6], ['aluminium', 3.5e7], ['copper', 5.8e7]];
    const L = slider(ctl, 'length l', 0.1, 5, 0.005, 1.575, (v) => v.toFixed(3) + ' m', () => { last = 'l'; draw(); });
    const Dm = slider(ctl, 'wire diameter', 0.2, 10, 0.01, 1.59, (v) => v.toFixed(2) + ' mm', () => { last = 'a'; draw(); });
    const F = slider(ctl, 'frequency f', -1, 2.4, 0.005, 0, (v) => { const m = 10 ** v; return m < 1 ? (m * 1000).toFixed(0) + ' kHz' : m.toFixed(m < 10 ? 2 : 1) + ' MHz'; }, () => { last = 'f'; draw(); });
    const M = select(ctl, 'conductor', mats.map((m) => `${m[0]} — σ = ${sci(m[1], 2)} S/m`), () => { last = 'm'; draw(); });
    const eq = eqPanel(out, 'Slides 7.3–7.5 with your numbers');
    function calc(fMHz) {
      const f = fMHz * 1e6, lam = 3e8 / f, l = L(), a = Dm() / 2000, s = mats[M()][1], x = l / lam;
      const Rr = 20 * PI * PI * x * x, Rs = Math.sqrt(2 * PI * f * 4e-7 * PI / (2 * s)), RLi = l / (2 * PI * a) * Rs, RL = RLi / 3;
      return { f, lam, l, a, s, x, Rr, Rs, RLi, RL, eff: Rr / (Rr + RL), X: -(120 / (PI * x)) * (Math.log(l / (2 * a)) - 1) };
    }
    function draw() {
      const { g, w, h } = setup(cv, 250); const r = calc(10 ** F());
      const ax = chart(g, 54, 22, w - 14, h - 40, { xmin: 0.1, xmax: 250, xlog: true, ymin: 0, ymax: 100, xt: [0.1, 1, 10, 100], yt: [0, 25, 50, 75, 100], xf: (v) => v + ' MHz', yf: (v) => v + ' %', xl: 'frequency (log scale)', yl: 'ε_rad' });
      const f50 = 3e8 / (50 * r.l) / 1e6, f10 = 3e8 / (10 * r.l) / 1e6;
      const xa = ax.tx(Math.max(0.1, Math.min(250, f50))), xb = ax.tx(Math.max(0.1, Math.min(250, f10)));
      g.fillStyle = 'rgba(95,208,189,.09)'; g.fillRect(xa, 22, Math.max(0, xb - xa), h - 62);
      if (xb - xa > 60) text(g, 'λ/50 < l < λ/10 (slide 6.47)', xa + 4, 36, C.ok, 10);
      const pts = []; for (let i = 0; i <= 240; i++) { const fm = 10 ** (-1 + i / 240 * Math.log10(2500)); pts.push([fm, 100 * calc(fm).eff]); }
      curve(g, ax, pts, C.S, 2.2);
      vline(g, ax.tx(r.f / 1e6), 22, h - 40, C.E); dot(g, ax.tx(r.f / 1e6), ax.ty(100 * r.eff), C.E, 5.5);
      text(g, (100 * r.eff).toFixed(r.eff < 0.1 ? 2 : 1) + ' %', ax.tx(r.f / 1e6) + 8, ax.ty(100 * r.eff) - 6, C.E, 13);
      out.innerHTML = `Of every 1 W fed in, <b>${sci(r.eff)} W</b> is radiated and <b>${sci(1 - r.eff)} W</b> heats the wire.`;
      const rows = [
        ['lam', 'λ = c/f', `3·10⁸ / ${sci(r.f)} Hz = <b>${sci(r.lam)} m</b>`],
        ['x', 'electrical length l/λ (6.47: short dipole if λ/50 &lt; l &lt; λ/10)', `${sci(r.l)} / ${sci(r.lam)} = <b>${sci(r.x)}</b> ${r.x < 0.02 ? '— below λ/50; the course still uses the short-dipole model here (as Exercise 9 does)' : r.x > 0.1 ? '— longer than λ/10: the short-dipole model becomes inaccurate' : '✓ short dipole'}`],
        ['Rr', 'R<sub>rad,s</sub> = 20π²(l/λ)² (7.3)', `20π²·(${sci(r.x)})² = <b>${sci(r.Rr)} Ω</b>`],
        ['Rs', 'R<sub>s</sub> = √(ωμ₀/2σ) (7.4, skin effect)', `√(2π·${sci(r.f)}·4π·10⁻⁷ / (2·${sci(r.s, 2)})) = <b>${sci(r.Rs)} Ω</b>`],
        ['RL', 'R<sub>L,s</sub> = ⅓·(l/2πa)·R<sub>s</sub> (7.4)', `⅓·${sci(r.l)} / (2π·${sci(r.a)})·${sci(r.Rs)} = <b>${sci(r.RL)} Ω</b>`],
        ['eff', 'ε<sub>rad</sub> = R<sub>rad</sub>/(R<sub>rad</sub> + R<sub>L</sub>) (7.4)', `${sci(r.Rr)} / (${sci(r.Rr)} + ${sci(r.RL)}) = <b>${(100 * r.eff).toFixed(r.eff < 0.1 ? 2 : 1)} %</b>`],
        ['X', 'X<sub>A,s</sub> = −(120/(π l/λ))·[ln(l/2a) − 1] (7.5)', `<b>${sci(r.X)} Ω</b> (capacitive) — ${sci(Math.abs(r.X) / r.Rr)} × larger than R<sub>rad</sub>`],
      ];
      const why = {
        f: `Higher frequency makes the same wire electrically longer. R<sub>rad</sub> grows with f² (it depends on (l/λ)²), but R<sub>L</sub> grows only with √f (skin effect), so the efficiency climbs steeply — this is why Exercise 9 gives 3.6 % at 1 MHz and 76.7 % at 20 MHz.`,
        l: `A longer wire: R<sub>rad</sub> ∝ l² but R<sub>L</sub> ∝ l, so the ratio R<sub>rad</sub>/R<sub>L</sub> improves in proportion to l. The reactance shrinks too — a longer antenna is easier to match.`,
        a: `A thicker wire has more surface for the skin current: R<sub>L</sub> ∝ 1/a falls while R<sub>rad</sub> does not change → higher efficiency. |X<sub>A</sub>| also gets a little smaller (the ln(l/2a) term).`,
        m: `A better conductor lowers the surface resistance R<sub>s</sub> ∝ 1/√σ. Copper instead of steel: √(5.8·10⁷/2·10⁶) ≈ 5.4 × less loss — R<sub>rad</sub> is not affected.`,
      }[last] || 'Move a slider: the curve shows the efficiency for every frequency, the red dot is your antenna.';
      eq(rows, why + ` <br>Now: R<sub>rad</sub>/R<sub>L</sub> = ${sci(r.Rr / r.RL)} → ${r.eff < 0.5 ? 'most of the power is lost as heat' : 'most of the power is radiated'}.`);
    }
    draw(); watch(box, draw);
  };

  // ================================================================== 7.22 uniform linear array (broadside)
  function afUni(t, n, kd, al = 0) { const p = kd * Math.cos(t) + al, s = Math.sin(p / 2); return Math.abs(s) < 1e-9 ? 1 : Math.abs(Math.sin(n * p / 2) / (n * s)); }
  function sampleAF(n, kd, al = 0, step = 0.05) {
    const m = Math.round(180 / step), p = new Float64Array(m + 1); let D = 0;
    for (let i = 0; i <= m; i++) { const t = i * step * D2R; p[i] = afUni(t, n, kd, al) ** 2; if (i) D += (p[i] * Math.sin(t) + p[i - 1] * Math.sin(t - step * D2R)) / 2 * step * D2R; }
    return { p, step, D0: 2 / D };
  }
  W['7.22'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Uniform linear array: what N and d do to the beam',
      'Slides 7.18, 7.22–7.24: isotropic elements on the z-axis, equal currents, α = 0 (broadside). The slide formulas (for Nd ≫ λ) are compared with the exact pattern.');
    let last = '';
    const N = slider(ctl, 'elements N', 2, 20, 1, 5, (v) => v, () => { last = 'N'; draw(); });
    const d = slider(ctl, 'spacing d', 0.1, 2.5, 0.05, 0.5, (v) => v.toFixed(2) + ' λ', () => { last = 'd'; draw(); });
    const eq = eqPanel(out, 'Slides 7.18, 7.22–7.24 with your numbers');
    function draw() {
      const n = N(), dd = d(), kd = 2 * PI * dd, { g, w, h } = setup(cv, 260);
      const R = Math.min(w * 0.2, 105), cx = R + 24, cy = h / 2 + 4;
      polar(g, cx, cy, R, (t) => afUni(t, n, kd), C.E, false, '|AF|');
      for (let i = 0; i < n; i++) { const y = cy + (i - (n - 1) / 2) * Math.min(10, 140 / n); g.fillStyle = C.S; g.fillRect(cx - 2, y - 2, 4, 4); }
      const { p, step, D0 } = sampleAF(n, kd);
      const ax = chart(g, cx + R + 60, 18, w - 12, h - 36, { xmin: 0, xmax: 180, ymin: -40, ymax: 0, xt: [0, 30, 60, 90, 120, 150, 180], yt: [0, -10, -20, -30, -40], xf: (v) => v + '°', yf: (v) => v + ' dB', xl: 'θ from the array axis', yl: '|AF|² (dB)' });
      const pts = []; for (let i = 0; i < p.length; i += 4) pts.push([i * step, 10 * Math.log10(Math.max(1e-6, p[i]))]);
      curve(g, ax, pts, C.E, 1.8);
      // slide-formula nulls and maxima
      const nulls = [], maxs = [90], grat = [];
      for (let k = 1; k <= 60; k++) { if (k % n === 0) continue; const c = k / (n * dd); if (c > 1) break; nulls.push(deg(Math.acos(c))); }
      for (let m = 1; m <= 10; m++) { const c = m / dd; if (c > 1) break; grat.push(deg(Math.acos(c))); }
      nulls.forEach((v) => { vline(g, ax.tx(v), 18, h - 36, C.H, [2, 3]); vline(g, ax.tx(180 - v), 18, h - 36, C.H, [2, 3]); });
      grat.forEach((v) => { vline(g, ax.tx(v), 18, h - 36, C.S, [6, 3]); vline(g, ax.tx(180 - v), 18, h - 36, C.S, [6, 3]); });
      // measured values
      const i90 = Math.round(90 / step), hp = hpbw(p, i90, step);
      let i = i90; while (i < p.length - 2 && !(p[i] <= p[i - 1] && p[i] <= p[i + 1])) i++; const iNull = i;
      let j = iNull + 1; while (j < p.length - 2 && !(p[j] >= p[j - 1] && p[j] >= p[j + 1])) j++;
      const sllMeas = j < p.length - 2 ? 10 * Math.log10(p[j]) : null, fnMeas = 2 * (iNull * step - 90);
      const L = n * dd, hpF = 0.886 / L, fnF = Math.asin(Math.min(1, 1 / L)), sllF = 20 * Math.log10(1 / (n * Math.sin(3 * PI / (2 * n))));
      out.innerHTML = `Array length L = Nd = <b>${L.toFixed(2)} λ</b> · blue dotted lines = nulls θₙ, yellow dashed = grating lobes θₘ (slide 7.22)`;
      const rows = [
        ['af', '|AF| = (1/N)·|sin(N·kd cos θ/2) / sin(kd cos θ/2)| (7.18)', `N = ${n}, kd = 2π·${dd.toFixed(2)} = ${fd(deg(kd), 0)}°`],
        ['nul', 'nulls θₙ = cos⁻¹(±nλ/(Nd)), n = 1, 2, … (7.22)', `<b>${list(nulls)}</b> and 180° − θₙ`],
        ['max', 'maxima θₘ = cos⁻¹(±mλ/d), m = 0, 1, … (7.22)', `main lobe 90°${grat.length ? `; <b>grating lobes at ${list(grat)}</b> (full height!)` : ' only — no grating lobes (d &lt; λ)'}`],
        ['fn', 'FNBW = 2 sin⁻¹(λ/(Nd)) (7.22)', `2 sin⁻¹(1/${L.toFixed(2)}) = <b>${fd(2 * deg(fnF))}°</b> · from the pattern: ${fd(fnMeas)}°`],
        ['hp', 'HPBW ≈ 0.886 λ/(Nd) rad (7.22, Nd ≫ λ)', `0.886/${L.toFixed(2)} = ${hpF.toFixed(3)} rad = <b>${fd(deg(hpF))}°</b> · from the pattern: ${hp.open ? 'beam too wide to measure' : fd(hp.w) + '°'}`],
        ['sll', 'SLL = 20 log[1/(N sin(3π/2N))] (7.23)', n < 3 ? 'needs N ≥ 3 (two elements have no side lobes)' : `<b>${fd(sllF, 2)} dB</b> · from the pattern: ${sllMeas === null ? '—' : fd(sllMeas, 2) + ' dB'}`],
        ['d0', 'D₀ ≈ 2Nd/λ (7.24, Nd ≫ λ)', `2·${n}·${dd.toFixed(2)} = <b>${(2 * L).toFixed(2)}</b> (${fd(db(2 * L), 2)} dBi) · exact 4π/∫∫|AF|² dΩ = ${D0.toFixed(2)} (${fd(db(D0), 2)} dBi)`],
      ];
      let why = {
        N: `More elements at the same spacing make the array longer (L = Nd). The main lobe narrows (HPBW ∝ 1/N), more side lobes appear (N − 2 between the main lobes) and the directivity grows ∝ N. The first side lobe approaches −13.46 dB (slide 7.23) but never goes lower — equal currents always give this level.`,
        d: `A larger spacing also makes the array longer → narrower beam and more directivity. ${dd >= 1 ? `But now d ≥ λ: cos⁻¹(λ/d) is a real angle, so a second full-size beam (grating lobe) appears — power goes in unwanted directions and 2Nd/λ overestimates D (exact ${D0.toFixed(1)} vs ${(2 * L).toFixed(1)}).` : 'As long as d &lt; λ there is only one main lobe.'}`,
      }[last] || 'Change N or d: the polar plot (left) and the dB plot (right) show the same array factor; the slide formulas are checked against the exact pattern below.';
      if (L < 2) why += ' Note: Nd is only ' + L.toFixed(2) + ' λ, so the “Nd ≫ λ” formulas for HPBW and D₀ are rough here.';
      eq(rows, why);
    }
    draw(); watch(box, draw);
  };

  // ================================================================== 7.28 phased array — steer to θ0
  W['7.28'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Phased array: choose a direction θ₀ — see the phase every element needs',
      'Slides 7.27–7.28: ψ = kd cos θ + α, normalized AF = (1/N)·sin(Nψ/2)/sin(ψ/2). The main lobe is where ψ = 0 ⇒ α = −kd cos θ₀. Any ψ = ±2πm is another full maximum.');
    let last = '';
    const N = slider(ctl, 'elements N', 2, 16, 1, 8, (v) => v, () => { last = 'N'; draw(); });
    const d = slider(ctl, 'spacing d', 0.1, 1.5, 0.05, 0.5, (v) => v.toFixed(2) + ' λ', () => { last = 'd'; draw(); });
    const T = slider(ctl, 'steer to θ₀', 0, 180, 1, 60, (v) => v + '°', () => { last = 't'; draw(); });
    const eq = eqPanel(out, 'Slides 7.27–7.28 with your numbers');
    function draw() {
      const n = N(), dd = d(), kd = 2 * PI * dd, t0 = T() * D2R, al = -kd * Math.cos(t0);
      const { g, w, h } = setup(cv, 270);
      const R = Math.min(w * 0.24, 115), cx = R + 26, cy = h / 2 + 4;
      polar(g, cx, cy, R, (t) => afUni(t, n, kd, al), C.E, false, '|AF|');
      g.strokeStyle = C.S; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + R * 1.08 * Math.sin(t0), cy - R * 1.08 * Math.cos(t0)); g.stroke(); g.setLineDash([]);
      // element phasors
      const x0 = cx + R + 70, colW = Math.min(46, (w - x0 - 20) / 2);
      text(g, 'element  phase nα', x0 - 20, 22, C.ink, 11);
      const rowH = Math.min(26, (h - 50) / n);
      for (let i = 0; i < n; i++) {
        const y = 40 + i * rowH + rowH / 2, pd = ((Math.round(deg(i * al)) % 360) + 360) % 360, ph = pd * D2R;
        g.fillStyle = C.S; g.fillRect(x0 - 16, y - 3, 6, 6);
        const pc = x0 + colW / 2, rr = Math.min(rowH / 2 - 2, 11);
        g.strokeStyle = C.grid; g.beginPath(); g.arc(pc, y, rr, 0, 2 * PI); g.stroke();
        g.strokeStyle = C.ok; g.lineWidth = 2; g.beginPath(); g.moveTo(pc, y); g.lineTo(pc + rr * Math.cos(ph), y - rr * Math.sin(ph)); g.stroke();
        text(g, pd + '°', pc + rr + 6, y + 4, C.mute, 10);
      }
      const { p, step, D0 } = sampleAF(n, kd, al);
      const maxs = []; for (let m = -10; m <= 10; m++) { const c = (2 * PI * m - al) / kd; if (Math.abs(c) <= 1) maxs.push([m, deg(Math.acos(c))]); }
      const im = Math.round(T() / step), hp = hpbw(p, Math.min(p.length - 1, im), step), hpB = deg(0.886 / (n * dd));
      const grat = maxs.filter(([m]) => m !== 0);
      out.innerHTML = `α = <b>${fd(deg(al))}°</b> per element → beam at θ₀ = ${T()}°. ${grat.length ? '<b style="color:#f5c451">Grating lobe(s) at ' + grat.map(([, v]) => fd(v) + '°').join(', ') + '</b>' : 'No grating lobes.'}`;
      const rows = [
        ['kd', 'kd = 2π d/λ', `2π·${dd.toFixed(2)} = <b>${fd(deg(kd), 1)}°</b>`],
        ['al', 'main lobe where ψ = kd cos θ₀ + α = 0 ⇒ α = −kd cos θ₀ (7.27)', `−${fd(deg(kd), 1)}°·cos ${T()}° = <b>${fd(deg(al))}°</b>`],
        ['ph', 'element currents I e<sup>jnα</sup> (7.27)', Array.from({ length: Math.min(n, 5) }, (_, i) => `${((Math.round(deg(i * al)) % 360) + 360) % 360}°`).join(', ') + (n > 5 ? ', …' : '')],
        ['mx', 'all maxima: ψ = 2πm ⇒ cos θ = (2πm − α)/kd', maxs.map(([m, v]) => `m = ${m}: <b>${fd(v)}°</b>`).join(' · ')],
        ['hp', 'HPBW (from the pattern) vs broadside 0.886λ/(Nd) (7.22)', hp.open ? `beam reaches the axis — end-fire beam, broadside value ${fd(hpB)}°` : `<b>${fd(hp.w)}°</b> vs ${fd(hpB)}° at broadside (${(hp.w / hpB).toFixed(2)} × wider)`],
        ['d0', 'D₀ = 4π/∫∫|AF|² sin θ dθ dφ (7.24)', `<b>${D0.toFixed(2)}</b> (${fd(db(D0), 2)} dBi)`],
      ];
      const why = {
        t: `Only the phase changes — the antenna does not move. Steering away from broadside makes the beam wider (the array looks shorter from the side, by ≈ sin θ₀), until near θ₀ = 0° or 180° it becomes an end-fire beam with α = ∓kd.`,
        d: `Spacing sets kd. ${grat.length ? 'Here ψ reaches ±2π inside the visible range, so a second full beam (grating lobe) appears — keep d small enough when you steer far.' : 'With d ≤ λ/2 no grating lobe can appear for any steering angle.'}`,
        N: `More elements narrow the beam (HPBW ∝ 1/N) and raise D₀ — the steering angle is set by α alone and does not depend on N.`,
      }[last] || 'Drag “steer to θ₀”: the dial for each element shows its phase nα, the dashed line the requested direction.';
      eq(rows, why);
    }
    draw(); watch(box, draw);
  };

  // ================================================================== 7.40 effective aperture and polarization
  W['7.40'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Effective aperture: how much power an antenna catches',
      'Slide 7.40: a_e = (λ²/4π)·G and P_R = S_av·a_e·cos²ψ_P. Start values = the satellite link of slide 7.43 (earth station 36 dBi at 12 GHz).');
    let last = '';
    const G = slider(ctl, 'gain G', 0, 50, 0.5, 36, (v) => v + ' dBi', () => { last = 'G'; draw(); });
    const F = slider(ctl, 'frequency f', 0, 2, 0.0001, Math.log10(12), (v) => (10 ** v).toFixed(2) + ' GHz', () => { last = 'f'; draw(); });
    const S = slider(ctl, 'incident S_av', -14, -2, 0.0001, Math.log10(1.54e-11), (v) => sci(10 ** v) + ' W/m²', () => { last = 'S'; draw(); });
    const P = slider(ctl, 'polarization angle ψ_P', 0, 90, 1, 0, (v) => v + '°', () => { last = 'p'; draw(); });
    const eq = eqPanel(out, 'Slide 7.40 with your numbers');
    function draw() {
      const { g, w, h } = setup(cv, 220); const lam = 0.3 / 10 ** F(), Gl = 10 ** (G() / 10), ae = lam * lam * Gl / (4 * PI), plf = Math.cos(P() * D2R) ** 2, s = 10 ** S(), pr = s * ae * plf;
      const ax = chart(g, 46, 20, w * 0.55, h - 36, { xmin: 0, xmax: 90, ymin: 0, ymax: 1, xt: [0, 30, 45, 60, 90], yt: [0, 0.5, 1], xf: (v) => v + '°', xl: 'ψ_P', yl: 'cos²ψ_P' });
      const pts = []; for (let a = 0; a <= 90; a++) pts.push([a, Math.cos(a * D2R) ** 2]);
      curve(g, ax, pts, C.H, 2); dot(g, ax.tx(P()), ax.ty(plf), C.E, 5.5);
      // drawing: incident E (vertical) and the receiving wire at ψ
      const cx = w * 0.79, cy = h / 2, L = Math.min(70, h / 2 - 20);
      g.strokeStyle = C.E; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy - L); g.lineTo(cx, cy + L); g.stroke(); text(g, 'incident E', cx + 6, cy - L + 4, C.E, 11);
      const a = P() * D2R; g.strokeStyle = C.S; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - L * 0.8 * Math.sin(a), cy - L * 0.8 * Math.cos(a)); g.lineTo(cx + L * 0.8 * Math.sin(a), cy + L * 0.8 * Math.cos(a)); g.stroke();
      text(g, 'antenna', cx + L * 0.8 * Math.sin(a) + 6, cy + L * 0.8 * Math.cos(a), C.S, 11);
      out.innerHTML = `The antenna behaves like a collecting area of <b>${sci(ae)} m²</b>${ae < 1 ? ' (' + sci(ae * 1e4) + ' cm²)' : ''}; it delivers <b>${sci(pr)} W = ${fd(10 * Math.log10(pr * 1e3), 1)} dBm</b>.`;
      const rows = [
        ['lam', 'λ = c/f', `3·10⁸ / ${(10 ** F()).toFixed(2)}·10⁹ = <b>${sci(lam)} m</b>`],
        ['G', 'G (linear)', `10<sup>${(G() / 10).toFixed(2)}</sup> = <b>${sci(Gl)}</b>`],
        ['ae', 'a<sub>e</sub> = (λ²/4π)·G (7.40)', `${sci(lam)}²/(4π)·${sci(Gl)} = <b>${sci(ae)} m²</b>`],
        ['plf', 'polarization factor cos²ψ<sub>P</sub> (7.40)', `cos²${P()}° = <b>${plf.toFixed(3)}</b> (${plf > 1e-9 ? fd(10 * Math.log10(plf), 2) + ' dB' : '−∞ dB'})`],
        ['pr', 'P<sub>R</sub> = S<sub>av</sub>·a<sub>e</sub>·cos²ψ<sub>P</sub> (7.40)', `${sci(s)}·${sci(ae)}·${plf.toFixed(3)} = <b>${sci(pr)} W</b> = ${fd(10 * Math.log10(Math.max(pr, 1e-30) * 1e3), 1)} dBm`],
      ];
      const why = {
        G: 'More gain = a larger effective area: a<sub>e</sub> ∝ G. +3 dB gain doubles the collected power.',
        f: 'At a higher frequency the same gain corresponds to a smaller area (a<sub>e</sub> ∝ λ²). That is why, for fixed antenna gains, the received power falls with f² — the free-space loss 20 log(4πr/λ) of slide 7.42.',
        S: 'The received power is simply proportional to the incident power density — the antenna does not change, so a<sub>e</sub> stays the same.',
        p: `Only the field component along the antenna is received: ${P() >= 89.5 ? 'at 90° the antenna is perpendicular to E and receives nothing.' : P() > 44 && P() < 46 ? 'at 45° exactly half (−3 dB).' : 'cos²ψ falls slowly at first and fast near 90°.'}`,
      }[last] || 'With the start values you get the −85 dBm of the professor’s satellite example (slide 7.43).';
      eq(rows, why);
    }
    draw(); watch(box, draw);
  };

  // ================================================================== 8.12 finite dipole: power, resistance, directivity
  function dipole(L) {
    const kl2 = PI * L, ckl = Math.cos(kl2), n = 2000; let J = 0, Fm = 0, tm = PI / 2;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n * PI, s = Math.sin(t), b = Math.cos(kl2 * Math.cos(t)) - ckl;
      J += b * b / s * PI / n;
      const F = Math.abs(b / s); if (F > Fm + 1e-12) { Fm = F; tm = t; }
    }
    const Rm = Z0 * J / (2 * PI), sf = Math.sin(kl2) ** 2;
    return { J, Fm, tm, Rm, Rf: sf < 1e-9 ? Infinity : Rm / sf, D0: 2 * Fm * Fm / J };
  }
  const dipCache = []; for (let L = 0.02; L <= 2.5001; L += 0.01) dipCache.push([L, dipole(L)]);
  W['8.12'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Finite dipole: radiated power, radiation resistance and directivity vs length',
      'Slides 8.6, 8.10–8.13 and 7.3: P_rad = (Z₀I₀²/4π)·∫₀^π [cos(k(l/2)cos θ) − cos(kl/2)]²/sin θ dθ, R_rad = 2P_rad/|I_A|², D₀ = 4πr²S₀/P_rad. The integral is evaluated numerically, as on slide 8.12.');
    let last = '';
    const L = slider(ctl, 'length l', 0.02, 2.5, 0.01, 0.5, (v) => v.toFixed(2) + ' λ', () => { last = 'l'; draw(); });
    const I = slider(ctl, 'current amplitude I₀', 0.1, 10, 0.1, 1, (v) => v.toFixed(1) + ' A', () => { last = 'I'; draw(); });
    const eq = eqPanel(out, 'Slides 8.6, 8.10–8.13 with your numbers');
    const TAB = [[0.25, 87, 1.53], [0.5, 78, 1.64], [0.75, 64, 1.88], [1, 47.8, 2.41], [1.25, 32, 3.28]];
    function draw() {
      const l = L(), i0 = I(), r = dipole(l), P = Z0 * i0 * i0 * r.J / (4 * PI), Ifeed = i0 * Math.abs(Math.sin(PI * l));
      const { g, w, h } = setup(cv, 300), mid = h / 2 + 6;
      const ax1 = chart(g, 54, 22, w - 14, mid - 26, { xmin: 0, xmax: 2.5, ymin: 0.1, ymax: 1e4, ylog: true, xt: [0, 0.5, 1, 1.5, 2, 2.5], yt: [0.1, 1, 10, 100, 1000, 10000], xf: (v) => v + 'λ', yf: (v) => v >= 1000 ? v / 1000 + 'k' : String(v), yl: 'R_rad (Ω): yellow = at the feed (slide 8.13), blue = referred to I₀' });
      curve(g, ax1, dipCache.map(([x, d]) => [x, d.Rm]), C.H, 1.6);
      curve(g, ax1, dipCache.map(([x, d]) => [x, d.Rf]), C.S, 2);
      vline(g, ax1.tx(l), 22, mid - 26, C.E); dot(g, ax1.tx(l), ax1.ty(Math.min(1e4, r.Rf)), C.E);
      const ax2 = chart(g, 54, mid + 4, w - 14, h - 34, { xmin: 0, xmax: 2.5, ymin: 0, ymax: 4, xt: [0, 0.5, 1, 1.5, 2, 2.5], yt: [0, 1, 2, 3, 4], xf: (v) => v + 'λ', xl: 'dipole length l', yl: 'D₀' });
      curve(g, ax2, dipCache.map(([x, d]) => [x, d.D0]), C.ok, 2);
      TAB.forEach(([x, , dd]) => dot(g, ax2.tx(x), ax2.ty(dd), C.vio, 3.5));
      vline(g, ax2.tx(l), mid + 4, h - 34, C.E); dot(g, ax2.tx(l), ax2.ty(r.D0), C.E);
      text(g, '● slide 8.10 table', w - 18, mid + 18, C.vio, 10, 'right');
      // pattern HPBW
      const step = 0.1, m = 1800, p = new Float64Array(m + 1);
      for (let k = 0; k <= m; k++) { const t = Math.max(1e-6, Math.min(PI - 1e-6, k * step * D2R)); const b = (Math.cos(PI * l * Math.cos(t)) - Math.cos(PI * l)) / Math.sin(t); p[k] = b * b; }
      let imx = 0; for (let k = 0; k <= 900; k++) if (p[k] > p[imx] + 1e-12) imx = k;
      const hp = hpbw(p, imx, step), tab = TAB.find(([x]) => Math.abs(x - l) < 0.015);
      const zmax = l >= 0.5 ? (l / 2) * (1 - 1 / (2 * l)) : null;
      out.innerHTML = `P<sub>rad</sub> = <b>${sci(P)} W</b> for I₀ = ${i0.toFixed(1)} A · input (feed) resistance <b>${isFinite(r.Rf) && r.Rf < 1e5 ? sci(r.Rf) + ' Ω' : '→ ∞'}</b> · D₀ = <b>${r.D0.toFixed(2)}</b>`;
      const rows = [
        ['I', 'I(z) = I₀ sin[k(l/2 − |z|)] (8.6)', `feed current I(0) = I₀·sin(kl/2) = ${i0.toFixed(1)}·${Math.abs(Math.sin(PI * l)).toFixed(3)} = <b>${sci(Ifeed)} A</b>${zmax !== null ? ` · current maximum at |z| = (l/2)(1 − λ/2l) = <b>${sci(zmax)} λ</b>` : ' · l &lt; λ/2: the largest current is at the feed and is smaller than I₀'}`],
        ['P', 'P<sub>rad</sub> = (Z₀I₀²/4π)·∫₀^π […]²/sin θ dθ (8.12)', `integral = ${r.J.toFixed(4)} ⇒ P<sub>rad</sub> = 376.7·${(i0 * i0).toFixed(2)}/(4π)·${r.J.toFixed(4)} = <b>${sci(P)} W</b>`],
        ['Rm', 'R<sub>rad</sub> referred to I₀: 2P<sub>rad</sub>/I₀² (7.3)', `<b>${sci(r.Rm)} Ω</b>`],
        ['Rf', 'R<sub>rad</sub> at the feed: 2P<sub>rad</sub>/|I(0)|² (7.3) = Re{Z<sub>A</sub>} of slide 8.13', isFinite(r.Rf) && r.Rf < 1e5 ? `<b>${sci(r.Rf)} Ω</b>` : '<b>→ ∞</b> (the feed sits at a current null)'],
        ['sd', 'short-dipole check 20π²(l/λ)² (7.3, l ≪ λ)', `${sci(20 * PI * PI * l * l)} Ω ${l <= 0.1 ? '✓ close to the exact value' : '— not valid for this length'}`],
        ['D', 'D₀ = 4πr²S₀/P<sub>rad</sub> (8.12) = 2F²<sub>max</sub>/integral', `<b>${r.D0.toFixed(3)}</b> = ${fd(db(r.D0), 2)} dBi${tab ? ` · table 8.10: ${tab[2]}` : ''}`],
        ['hp', 'HPBW from the pattern (8.10)', `${hp.open ? 'main lobe too wide to measure' : `<b>${fd(hp.w)}°</b>`}${tab ? ` · table 8.10: ${tab[1]}°` : ''} · main lobe at θ = ${fd(deg(r.tm))}°`],
      ];
      let why;
      if (last === 'I') why = 'The radiated power grows with I₀² — but R<sub>rad</sub>, D₀ and the pattern do not change: they are properties of the antenna shape (its length), not of the current.';
      else if (l <= 0.1) why = 'Electrically short: the sinusoidal current is almost triangular (slide 6.47), R<sub>rad</sub> ≈ 20π²(l/λ)² is tiny and D₀ ≈ 1.5 like the ideal dipole.';
      else if (l < 0.45) why = 'Between short and half-wave: R<sub>rad</sub> rises quickly with length (about ∝ l² … l<sup>2.5</sup>), D₀ barely changes (1.5 → 1.6).';
      else if (l <= 0.55) why = 'Half-wave dipole: R<sub>rad</sub> ≈ 73 Ω — easy to match to 50/75 Ω lines (slide 8.13); D₀ = 1.64 (2.15 dBi).';
      else if (l < 0.95) why = 'Longer than λ/2: the pattern narrows and D₀ rises. The feed is no longer at the current maximum, so the feed resistance grows faster than R<sub>rad</sub> referred to I₀.';
      else if (l <= 1.05) why = 'Full-wave dipole: the feed sits at a current null → the input resistance goes to ∞ (the huge peak of slide 8.13). D₀ = 2.41 — still one main lobe.';
      else if (l <= 1.3) why = 'Between λ and 1.25λ the currents on the arms reverse (slide 8.6) but the main lobe still grows narrower: D₀ reaches its maximum ≈ 3.3 at l ≈ 1.25λ.';
      else why = 'Beyond 1.25λ the reversed current parts radiate in other directions: the broadside lobe shrinks, new lobes appear (slide 8.9) and D₀ drops before rising again.';
      eq(rows, why);
    }
    draw(); watch(box, draw);
  };

  // ================================================================== 8.24 ground plane: height, element, monopole
  W['8.24'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Antenna over a perfect ground: height, image and directivity (monopole at d = 0)',
      'Slides 8.18–8.24: antenna + image = 2-element array, AF = 2cos(kd cos θ); only the upper half space radiates. λ/2 dipole at d = 0 = λ/4 monopole on the ground plane (slide 8.21) → D₀ = 3.28 = 5.16 dB (8.24).');
    let last = '';
    const E = select(ctl, 'element', ['λ/2 dipole (vertical)', 'ideal dipole (vertical)'], () => { last = 'e'; draw(); });
    const H = slider(ctl, 'height d of the centre', 0, 2, 0.01, 0, (v) => v.toFixed(2) + ' λ', () => { last = 'd'; draw(); });
    const eq = eqPanel(out, 'Slides 8.20–8.24 with your numbers');
    function draw() {
      const half = E() === 0, dd = H(), kd = 2 * PI * dd;
      const el = (t) => { const s = Math.sin(t); if (Math.abs(s) < 1e-9) return 0; return half ? Math.abs(Math.cos(PI / 2 * Math.cos(t)) / s) : Math.abs(s); };
      const f = (t) => el(t) * Math.abs(Math.cos(kd * Math.cos(t)));
      let fm = 0, tm = 0, I = 0; const n = 3000;
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * PI / 2, v = f(t); if (v > fm) { fm = v; tm = t; } I += v * v * Math.sin(t) * (PI / 2) / n; }
      const D0 = 2 * fm * fm / I, Dfree = half ? 1.643 : 1.5;
      const { g, w, h } = setup(cv, 250), cx = w * 0.42, cy = h - 34, R = Math.min(w * 0.36, h - 60);
      g.fillStyle = '#5a6272'; g.fillRect(cx - R - 20, cy + 6, 2 * R + 40, 5); text(g, 'σ = ∞ ground', cx + R + 18, cy + 24, C.mute, 11, 'right');
      polar(g, cx, cy, R, (t) => f(t) / fm, C.E, true);
      const sc = Math.min(50, (dd + (half ? 0.25 : 0.05)) * 60), len = half ? 18 : 8;
      g.fillStyle = C.S; g.fillRect(cx - 2, cy - sc - len, 4, 2 * len);
      g.fillStyle = 'rgba(245,196,81,.3)'; g.fillRect(cx - 2, cy + sc - len + 5, 4, 2 * len);
      text(g, 'image', cx + 8, cy + Math.min(sc + 14, 30), C.S, 10);
      text(g, 'D₀', w - 80, 50, C.ink); text(g, D0.toFixed(2), w - 80, 80, C.S, 24); text(g, fd(db(D0), 2) + ' dBi', w - 80, 102, C.ink, 12);
      const nul = [], mx = [];
      for (let k = 0; k < 20 && dd > 0; k++) { const c = (2 * k + 1) / (4 * dd); if (c > 1) break; nul.push(deg(Math.acos(c))); }
      for (let m = 0; m < 20; m++) { const c = dd > 0 ? m / (2 * dd) : (m ? 2 : 0); if (c > 1) break; mx.push(deg(Math.acos(c))); }
      const touch = half && dd > 0 && dd < 0.25;
      out.innerHTML = touch ? '<b style="color:#ff7b86">A λ/2 dipole whose centre is lower than λ/4 would touch the ground — only d = 0 (monopole) or d ≥ λ/4 is physical.</b>' :
        `main lobe at θ = <b>${fd(deg(tm))}°</b> from the vertical · D₀ = ${D0.toFixed(2)} vs ${Dfree} in free space (${fd(db(D0 / Dfree), 2)} dB)`;
      const rows = [
        ['af', 'AF = 2cos(kd cos θ) (8.20)', `kd = 2π·${dd.toFixed(2)} = ${fd(deg(kd), 0)}°`],
        ['el', `element factor (${half ? 'λ/2 dipole, 8.8' : 'ideal dipole, 6.45'})`, half ? 'cos((π/2)cos θ)/sin θ' : 'sin θ'],
        ['nul', 'AF nulls: kd cos θ = (2n+1)π/2 ⇒ θ = cos⁻¹((2n+1)λ/(4d))', `<b>${list(nul)}</b> (+ the element null at 0°)`],
        ['mx', 'AF maxima: kd cos θ = mπ ⇒ θ = cos⁻¹(mλ/(2d))', `<b>${list(mx)}</b>`],
        ['D', 'D₀ = 4π/∫∫|F|² sin θ dθ dφ over the upper half (8.24)', `<b>${D0.toFixed(3)}</b> = ${fd(db(D0), 2)} dBi · free-space element: ${Dfree} (${fd(db(Dfree), 2)} dBi)`],
      ];
      if (half && dd === 0) rows.push(['mono', 'λ/4 monopole (8.21–8.24)', '<b>D₀ = 3.28 = 5.16 dB</b> — the λ/2 dipole’s field above the ground, but no power below it ✓']);
      const why = dd === 0
        ? 'At d = 0 the image sits on top of the antenna: the field above the ground is the same as for the free antenna (the monopole + image form a whole dipole), but no power goes below the ground → the same peak with half the power: D₀ doubles (+3.01 dB).'
        : last === 'e' ? 'The element factor multiplies the array factor: the λ/2 dipole has a slightly narrower lobe than the ideal dipole, so all directivities are a bit higher.'
          : `Antenna and image are 2d = ${(2 * dd).toFixed(2)} λ apart. As d grows, the two waves meet with different path differences in different directions: more lobes appear (one new null each time d grows by λ/2) and the main lobe ${tm < 80 * D2R ? 'tilts up away from the ground' : 'stays along the ground'}.`;
      eq(rows, why);
    }
    draw(); watch(box, draw);
  };

  // ================================================================== 8.14 line source tapers
  const TAPER = [
    { n: 'uniform', I: () => 1, SF: (u) => (Math.abs(u) < 1e-9 ? 1 : Math.sin(u) / u), hp: 50.8, fn: 114.6, sll: -13.2, c: 1 },
    { n: 'triangular', I: (z) => 1 - 2 * Math.abs(z), SF: (u) => (Math.abs(u) < 1e-9 ? 1 : (Math.sin(u / 2) / (u / 2)) ** 2), hp: 73.2, fn: 229.2, sll: -26.4, c: 0.75 },
    { n: 'cosine', I: (z) => Math.cos(PI * z), SF: (u) => { const q = 1 - (2 * u / PI) ** 2; return Math.abs(q) < 1e-9 ? PI / 4 : Math.cos(u) / q; }, hp: 68.1, fn: 171.9, sll: -23.2, c: 0.81 },
    { n: 'cosine²', I: (z) => Math.cos(PI * z) ** 2, SF: (u) => { if (Math.abs(u) < 1e-9) return 1; const q = PI * PI - u * u; return Math.abs(q) < 1e-9 ? 0.5 : (Math.sin(u) / u) * PI * PI / q; }, hp: 83.2, fn: 229.2, sll: -31.5, c: 0.667 },
  ];
  W['8.14'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Line source: what the current taper does to beam, side lobes and directivity',
      'Slide 8.14: u = (πl/λ)cos Θ; uniform SF ∝ sin u/u, triangular [sin(u/2)/(u/2)]², cosine cos u/[(π/2)² − u²], cosine² (sin u/u)·π²/(π² − u²); table values for l ≫ λ; D = c·2l/λ.');
    let last = '';
    const L = slider(ctl, 'length l', 1, 20, 0.5, 4, (v) => v.toFixed(1) + ' λ', () => { last = 'l'; draw(); });
    const T = select(ctl, 'current distribution', TAPER.map((t) => t.n), () => { last = 't'; draw(); });
    const eq = eqPanel(out, 'Slide 8.14 with your numbers');
    function draw() {
      const l = L(), tp = TAPER[T()], { g, w, h } = setup(cv, 240);
      // current sketch
      const bx = 18, bw = Math.min(150, w * 0.24), by = 40, bh = h - 90;
      text(g, 'current I(z)', bx, by - 14, C.S, 11);
      g.strokeStyle = C.grid; g.strokeRect(bx, by, bw, bh);
      g.strokeStyle = C.S; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i <= 100; i++) { const z = i / 100 - 0.5, x = bx + i / 100 * bw, y = by + bh - tp.I(z) * (bh - 6); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      text(g, '−l/2', bx, by + bh + 13, C.mute, 10); text(g, '+l/2', bx + bw, by + bh + 13, C.mute, 10, 'right');
      // pattern
      const ax = chart(g, bx + bw + 52, 18, w - 12, h - 36, { xmin: 0, xmax: 180, ymin: -50, ymax: 0, xt: [0, 30, 60, 90, 120, 150, 180], yt: [0, -10, -20, -30, -40, -50], xf: (v) => v + '°', yf: (v) => v + ' dB', xl: 'Θ from the source axis (broadside = 90°)', yl: '|SF|² (dB)' });
      const step = 0.05, m = 3600, p = new Float64Array(m + 1); let I = 0;
      for (let i = 0; i <= m; i++) { const t = i * step * D2R; p[i] = tp.SF(PI * l * Math.cos(t)) ** 2; if (i) I += (p[i] * Math.sin(t) + p[i - 1] * Math.sin(t - step * D2R)) / 2 * step * D2R; }
      const pts = []; for (let i = 0; i <= m; i += 3) pts.push([i * step, 10 * Math.log10(Math.max(1e-7, p[i]))]);
      curve(g, ax, pts, C.E, 1.8);
      [-3, tp.sll].forEach((v) => { g.strokeStyle = v === -3 ? C.ok : C.S; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(ax.tx(0), ax.ty(v)); g.lineTo(ax.tx(180), ax.ty(v)); g.stroke(); g.setLineDash([]); });
      const i90 = 1800, hp = hpbw(p, i90, step);
      let k = i90; while (k < m - 1 && !(p[k] <= p[k - 1] && p[k] <= p[k + 1])) k++;
      let j = k + 1; while (j < m - 1 && !(p[j] >= p[j - 1] && p[j] >= p[j + 1])) j++;
      const fnM = 2 * (k * step - 90), sllM = j < m - 1 ? 10 * Math.log10(p[j]) : null, D = 2 / I, Dt = tp.c * 2 * l;
      out.innerHTML = `green dashed = −3 dB, yellow dashed = the table side-lobe level ${tp.sll} dB`;
      const rows = [
        ['sf', `space factor (${tp.n}, 8.14)`, `u = (π·${l.toFixed(1)})·cos Θ = ${(PI * l).toFixed(2)}·cos Θ`],
        ['hp', `HPBW ≈ ${tp.hp}°·λ/l (8.14)`, `${tp.hp}/${l.toFixed(1)} = <b>${fd(tp.hp / l)}°</b> · from the pattern: ${fd(hp.w)}°`],
        ['fn', `FNBW ≈ ${tp.fn}°·λ/l (8.14)`, `<b>${fd(tp.fn / l)}°</b> · from the pattern: ${fd(fnM)}°`],
        ['sll', 'first side lobe (8.14)', `<b>${tp.sll} dB</b> · from the pattern: ${sllM === null ? '—' : fd(sllM, 1) + ' dB'}`],
        ['d', `D = c·2l/λ with c = ${tp.c} (8.14)`, `${tp.c}·2·${l.toFixed(1)} = <b>${Dt.toFixed(2)}</b> (${fd(db(Dt), 2)} dBi) · exact: ${D.toFixed(2)} (${fd(db(D), 2)} dBi)`],
      ];
      const why = {
        t: `A current that falls off towards the ends (taper) has no sharp edges, so its Fourier transform — the pattern (slide 8.4) — has much smaller side lobes (${tp.sll} dB). The price: the source is effectively shorter, so the main beam is wider (${tp.hp} instead of 50.8°·λ/l) and the directivity is lower by the factor c = ${tp.c}.`,
        l: 'A longer source makes every beamwidth smaller (∝ λ/l) and the directivity larger (∝ l). The side-lobe level does not change with length — it depends only on the shape of the current.',
      }[last] || 'Pick a distribution and a length: the left box shows the current, the right plot the pattern in dB; the table values of slide 8.14 are compared with the exact pattern.';
      eq(rows, why + (l < 3 ? ' (For l this small the l ≫ λ table values are only approximate.)' : ''));
    }
    draw(); watch(box, draw);
  };

  // ================================================================== 8.31 rectangular aperture directivity
  W['8.31'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Rectangular aperture: size and taper → beamwidths and directivity',
      'Slides 8.28–8.31 (+ 8.14): separable aperture ⇒ SF = SF_x·SF_y; D₀ ≈ πD_xD_y with D_x = c_x·2l_x/λ, D_y = c_y·2l_y/λ; measured-pattern rule D₀ ≈ 38571/(HPBW_x·HPBW_y). Start values = Exercise 15; cosine × uniform = the open TE10 waveguide (8.33–8.36).');
    let last = '';
    const LX = slider(ctl, 'size l_x', 0.5, 20, 0.25, 4, (v) => v.toFixed(2) + ' λ', () => { last = 'x'; draw(); });
    const LY = slider(ctl, 'size l_y', 0.5, 20, 0.25, 4, (v) => v.toFixed(2) + ' λ', () => { last = 'y'; draw(); });
    const TX = select(ctl, 'taper along x', TAPER.map((t) => t.n), () => { last = 't'; draw(); });
    const TY = select(ctl, 'taper along y', TAPER.map((t) => t.n), () => { last = 't'; draw(); });
    const eq = eqPanel(out, 'Slides 8.14 and 8.31 with your numbers');
    function draw() {
      const lx = LX(), ly = LY(), tx = TAPER[TX()], ty = TAPER[TY()], { g, w, h } = setup(cv, 240);
      // aperture sketch
      const s = Math.min(110, h - 70) / Math.max(lx, ly, 1), ax0 = 20, ay0 = 40;
      g.fillStyle = 'rgba(122,162,255,.18)'; g.fillRect(ax0, ay0, lx * s, ly * s); g.strokeStyle = C.H; g.strokeRect(ax0, ay0, lx * s, ly * s);
      text(g, 'l_x', ax0 + lx * s / 2, ay0 - 6, C.H, 11, 'center'); text(g, 'l_y', ax0 + lx * s + 5, ay0 + ly * s / 2, C.H, 11);
      const X0 = ax0 + Math.min(110, Math.max(lx, ly) * s) + 58;
      const ax = chart(g, X0, 18, w - 12, h - 36, { xmin: -90, xmax: 90, ymin: -40, ymax: 0, xt: [-90, -60, -30, 0, 30, 60, 90], yt: [0, -10, -20, -30, -40], xf: (v) => v + '°', yf: (v) => v + ' dB', xl: 'θ (red: x–z plane, blue: y–z plane)', yl: 'pattern (dB)' });
      const cut = (tp, l) => { const pts = []; for (let i = 0; i <= 1800; i++) { const t = -90 + i * 0.1, v = tp.SF(PI * l * Math.sin(t * D2R)) ** 2; pts.push([t, 10 * Math.log10(Math.max(1e-7, v))]); } return pts; };
      curve(g, ax, cut(tx, lx), C.E, 1.8); curve(g, ax, cut(ty, ly), C.H, 1.8, [6, 3]);
      const Dx = tx.c * 2 * lx, Dy = ty.c * 2 * ly, D0 = PI * Dx * Dy, hx = tx.hp / lx, hy = ty.hp / ly, Dm = 38571 / (hx * hy);
      const te10 = TX() === 2 && TY() === 0;
      out.innerHTML = `D₀ ≈ <b>${sci(D0)}</b> = <b>${fd(db(D0), 2)} dBi</b>${te10 ? ' · cosine × uniform = TE10 waveguide aperture (8.33–8.36)' : ''}`;
      const rows = [
        ['dx', 'D<sub>x</sub> = c<sub>x</sub>·2l<sub>x</sub>/λ (8.31)', `${tx.c}·2·${lx.toFixed(2)} = <b>${Dx.toFixed(2)}</b>`],
        ['dy', 'D<sub>y</sub> = c<sub>y</sub>·2l<sub>y</sub>/λ (8.31)', `${ty.c}·2·${ly.toFixed(2)} = <b>${Dy.toFixed(2)}</b>`],
        ['d0', 'D₀ ≈ π·D<sub>x</sub>·D<sub>y</sub> (8.31)', `π·${Dx.toFixed(2)}·${Dy.toFixed(2)} = <b>${sci(D0)}</b> (${fd(db(D0), 2)} dBi)`],
        ['hp', 'HPBW per plane (8.14 table, l ≫ λ)', `x–z: ${tx.hp}/${lx.toFixed(2)} = <b>${fd(hx)}°</b> · y–z: ${ty.hp}/${ly.toFixed(2)} = <b>${fd(hy)}°</b>`],
        ['fn', 'FNBW per plane (8.14)', `x–z: ${fd(tx.fn / lx)}° · y–z: ${fd(ty.fn / ly)}°`],
        ['m', 'check: D₀ ≈ 38571/(HPBW<sub>x</sub>·HPBW<sub>y</sub>) (8.31)', `38571/(${fd(hx)}·${fd(hy)}) = <b>${sci(Dm)}</b> (${fd(db(Dm), 2)} dBi) — ${Math.abs(db(Dm / D0)) < 0.5 ? 'agrees within 0.5 dB' : 'differs by ' + fd(db(Dm / D0), 2) + ' dB'}`],
      ];
      const why = {
        x: 'A wider aperture along x narrows the beam only in the x–z plane (red) and raises D₀ in proportion to l<sub>x</sub>. The y–z cut (blue) does not change.',
        y: 'A taller aperture along y narrows the y–z cut (blue) and raises D₀ in proportion to l<sub>y</sub>.',
        t: `A taper on one side lowers that plane’s side lobes but widens its beam and multiplies D₀ by c (${tx.c} × ${ty.c} = ${(tx.c * ty.c).toFixed(3)} — the aperture efficiency).${te10 ? ' The TE10 waveguide field is exactly this: cosine across the broad wall, uniform across the narrow wall.' : ''}`,
      }[last] || 'Directivity is set by the area (in λ²) and the taper factors. Exercise 15 (4λ × 4λ uniform) gives D₀ = 64π = 201 = 23.0 dB.';
      eq(rows, why + (Math.min(lx, ly) < 2 ? ' (For sides below ≈ 2λ the slide formulas are only rough estimates.)' : ''));
    }
    draw(); watch(box, draw);
  };

  // ================================================================== 8.39 H-plane horn directivity curves (formula beyond the slides)
  function fres(x) {
    const n = Math.max(200, Math.ceil(Math.abs(x) * 120)) * 2, hh = x / n; let c = 0, s = 0;
    for (let i = 0; i <= n; i++) { const t = i * hh, wt = i === 0 || i === n ? 1 : i % 2 ? 4 : 2, a = PI * t * t / 2; c += wt * Math.cos(a); s += wt * Math.sin(a); }
    return [c * hh / 3, s * hh / 3];
  }
  function DHn(a1, r2) { const sr = Math.sqrt(r2), u = (sr / a1 + a1 / sr) / Math.SQRT2, v = (sr / a1 - a1 / sr) / Math.SQRT2; const [cu, su] = fres(u), [cv, sv] = fres(v); return 4 * PI * r2 / a1 * ((cu - cv) ** 2 + (su - sv) ** 2); }
  const HORN_R = [6, 10, 20, 50, 100], hornCache = {};
  const hornCurve = (r2) => { const k = r2.toFixed(2); if (!hornCache[k]) { const pts = []; for (let a = 1; a <= 30.001; a += 0.1) pts.push([a, DHn(a, r2)]); hornCache[k] = pts; } return hornCache[k]; };
  W['8.39'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'H-plane horn: why a bigger aperture is not always better',
      'Slide 8.39 shows (λ/b)·D_H versus the aperture A = a₁ for horn lengths R₀ = 6λ … 100λ. ⚠ The curves are computed with Balanis’ formula (13-41) — the formula itself is not on the slides; the slide only shows the curves.');
    let last = '';
    const R = slider(ctl, 'horn length R₀ (= ρ₂)', Math.log10(6), 2, 0.005, Math.log10(6), (v) => (10 ** v).toFixed(1) + ' λ', () => { last = 'r'; draw(); });
    const A = slider(ctl, 'aperture A (= a₁)', 1, 30, 0.05, 5.5, (v) => v.toFixed(2) + ' λ', () => { last = 'a'; draw(); });
    const eq = eqPanel(out, 'Horn numbers (slide 8.39 curve)');
    function draw() {
      const r2 = 10 ** R(), a1 = A(), val = DHn(a1, r2), { g, w, h } = setup(cv, 260);
      const ax = chart(g, 50, 18, w - 14, h - 36, { xmin: 1, xmax: 30, xlog: true, ymin: 0, ymax: 160, xt: [1, 2, 5, 10, 20, 30], yt: [0, 40, 80, 120, 160], xf: (v) => v + 'λ', xl: 'aperture width A = a₁ (log scale)', yl: '(λ/b)·D_H' });
      HORN_R.forEach((rr) => { const pts = hornCurve(rr); curve(g, ax, pts, 'rgba(160,175,200,.45)', 1.2); const pk = pts.reduce((m, q) => (q[1] > m[1] ? q : m)); text(g, 'R₀=' + rr + 'λ', ax.tx(pk[0]), ax.ty(pk[1]) - 6, C.mute, 10, 'center'); });
      const cur = hornCurve(r2); curve(g, ax, cur, C.S, 2.4);
      const pk = cur.reduce((m, q) => (q[1] > m[1] ? q : m));
      vline(g, ax.tx(pk[0]), 18, h - 36, C.ok); dot(g, ax.tx(a1), ax.ty(val), C.E, 5.5);
      const delta = a1 * a1 / (8 * r2), opt = Math.sqrt(3 * r2);
      out.innerHTML = `(λ/b)·D<sub>H</sub> = <b>${val.toFixed(1)}</b> — ${(100 * val / pk[1]).toFixed(0)} % of the best value for this length (green line at A = ${pk[0].toFixed(1)} λ).`;
      const rows = [
        ['r', 'horn length R₀ (slide 8.39)', `<b>${r2.toFixed(1)} λ</b>`],
        ['pe', 'extra path to the aperture edge δ = (A/2)²/(2R₀) — the quadratic phase error', `(${(a1 / 2).toFixed(2)})²/(2·${r2.toFixed(1)}) = <b>${delta.toFixed(3)} λ</b> → phase error <b>${fd(360 * delta, 0)}°</b>`],
        ['opt', 'best aperture for this length ≈ √(3λR₀) (Balanis 13-41c)', `√(3·${r2.toFixed(1)}) = <b>${opt.toFixed(2)} λ</b> (exact curve maximum ${pk[0].toFixed(2)} λ)`],
        ['dh', '(λ/b)·D<sub>H</sub> (Balanis 13-41) ⚠', `<b>${val.toFixed(2)}</b> → with b = 0.25λ: D<sub>H</sub> = ${(val * 0.25).toFixed(2)} (${fd(db(val * 0.25), 2)} dBi)`],
      ];
      const why = a1 < pk[0] * 0.95
        ? `The aperture is still small for this horn: the wave reaches the edge only ${fd(360 * delta, 0)}° late, so a wider mouth adds area almost “in phase” — directivity rises.`
        : a1 > pk[0] * 1.05
          ? `Too wide for this length: the wave reaches the aperture edge ${fd(360 * delta, 0)}° later than the centre. The edge parts start to cancel the centre (the same phase-error idea as the Fresnel region, slide 6.23) — directivity falls although the area grows.`
          : `Near the optimum: the edge phase error is ≈ ${fd(360 * delta, 0)}° (about 3/8 λ path). This is the design point of a standard-gain horn.`;
      eq(rows, why + (last === 'r' ? ' A longer horn makes the spherical wave flatter, so the best aperture moves to larger A and the peak gets higher (curves of slide 8.39).' : ''));
    }
    draw(); watch(box, draw);
  };
})();
