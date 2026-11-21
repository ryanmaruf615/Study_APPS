/* Interactive versions of every oblique-incidence figure of Lecture 3 (slides 3.11 – 3.22).
   Each visual shows the professor's diagram, lets you change the incoming wave (angle, TE/TM, materials, frequency)
   and prints the slide equations with the current numbers — values that just changed light up.
   Only slide formulas are used (3.1, 3.4, 3.12–3.20); μ₁ = μ₂ = μ₀, so Z = Z₀/n. */
(() => {
  const K = window.LECTURE_VIZ_KIT, W = window.LECTURE_VIZ;
  if (!K || !W) return;
  const { PI, D2R, card, slider, select, setup, arrow, text, animate } = K;
  const Z0 = 376.73;
  const CE = '#6ea8ff', CH = '#ff6b6b', CK = '#e8eef7', MUTE = '#7c889a', GOLD = '#f5c451', OK = '#5fd0bd';

  // ---------------------------------------------------------------- complex numbers
  const cx = (re, im = 0) => ({ re, im });
  const add = (a, b) => cx(a.re + b.re, a.im + b.im);
  const sub = (a, b) => cx(a.re - b.re, a.im - b.im);
  const mul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
  const div = (a, b) => { const d = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
  const sc = (a, s) => cx(a.re * s, a.im * s);
  const abs = (a) => Math.hypot(a.re, a.im);
  const ej = (p) => cx(Math.cos(p), Math.sin(p));
  const cs = (z, d = 3) => {
    if (Math.abs(z.im) < 1e-9) return z.re.toFixed(d);
    if (Math.abs(z.re) < 1e-9) return `${z.im < 0 ? '−' : ''}j${Math.abs(z.im).toFixed(d)}`;
    return `${abs(z).toFixed(d)}∠${(Math.atan2(z.im, z.re) / D2R).toFixed(1)}°`;
  };
  const f = (x, d = 3) => (Math.abs(x) < 5e-13 ? 0 : x).toFixed(d).replace('-', '−');
  const dg = (a) => (a / D2R).toFixed(1) + '°';

  // ---------------------------------------------------------------- physics (slides 3.17 – 3.21)
  function solve(phi, n1, n2) {
    const s = (n1 / n2) * Math.sin(phi), ci = Math.cos(phi), tir = s > 1 + 1e-12;
    const ct = tir ? cx(0, -Math.sqrt(s * s - 1)) : cx(Math.sqrt(Math.max(0, 1 - s * s)));
    const Z1 = Z0 / n1, Z2 = Z0 / n2, C1 = cx(ci);
    const dTM = add(sc(ct, Z2), sc(C1, Z1)), dTE = add(sc(C1, Z2), sc(ct, Z1));
    return {
      phi, n1, n2, s, ci, ct, tir, phit: tir ? null : Math.asin(Math.min(1, s)), Z1, Z2,
      rTM: div(sub(sc(ct, Z2), sc(C1, Z1)), dTM), tTM: div(cx(2 * Z2 * ci), dTM),
      rTE: div(sub(sc(C1, Z2), sc(ct, Z1)), dTE), tTE: div(cx(2 * Z2 * ci), dTE),
      thB: Math.atan(n2 / n1), thC: n1 > n2 ? Math.asin(n2 / n1) : null,
    };
  }

  // ---------------------------------------------------------------- live equation panel + explanation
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

  function coefRows(st, mode) {
    const rows = [], ci = st.ci, Z1 = f(st.Z1, 1), Z2 = f(st.Z2, 1), ct = cs(st.ct);
    rows.push(['snell', 'Snell (3.14): n₁ sin φᵢ = n₂ sin φₜ', st.tir
      ? `${f(st.n1, 2)}·sin ${dg(st.phi)} = ${f(st.n2, 2)}·sin φₜ ⇒ sin φₜ = ${f(st.s)} &gt; 1 ⇒ <b>no real φₜ — total reflection</b>`
      : `${f(st.n1, 2)}·sin ${dg(st.phi)} = ${f(st.n2, 2)}·sin φₜ ⇒ sin φₜ = ${f(st.s)} ⇒ φₜ = <b>${dg(st.phit)}</b>`]);
    rows.push(['phr', 'Reflection (3.14): φᵣ = φᵢ', `φᵣ = <b>${dg(st.phi)}</b>`]);
    rows.push(['Z', 'Impedances: Z = Z₀/n (μ = μ₀)', `Z₁ = ${Z1} Ω, Z₂ = ${Z2} Ω · cos φᵢ = ${f(ci)}, cos φₜ = ${ct}`]);
    if (mode === 'TM') {
      rows.push(['r', 'r<sub>TM</sub> = (Z₂cos φₜ − Z₁cos φᵢ)/(Z₂cos φₜ + Z₁cos φᵢ)', `(${Z2}·${ct} − ${Z1}·${f(ci)}) / (${Z2}·${ct} + ${Z1}·${f(ci)}) = <b>${cs(st.rTM)}</b>`]);
      rows.push(['t', 't<sub>TM</sub> = 2Z₂cos φᵢ/(Z₂cos φₜ + Z₁cos φᵢ)', `2·${Z2}·${f(ci)} / (${Z2}·${ct} + ${Z1}·${f(ci)}) = <b>${cs(st.tTM)}</b>`]);
      rows.push(['chk', 'Check (3.16): 1 + r<sub>TM</sub> = (cos φₜ/cos φᵢ)·t<sub>TM</sub>', `${cs(add(cx(1), st.rTM))} = ${cs(mul(div(st.ct, cx(ci)), st.tTM))} ✓`]);
    } else {
      rows.push(['r', 'r<sub>TE</sub> = (Z₂cos φᵢ − Z₁cos φₜ)/(Z₂cos φᵢ + Z₁cos φₜ)', `(${Z2}·${f(ci)} − ${Z1}·${ct}) / (${Z2}·${f(ci)} + ${Z1}·${ct}) = <b>${cs(st.rTE)}</b>`]);
      rows.push(['t', 't<sub>TE</sub> = 2Z₂cos φᵢ/(Z₂cos φᵢ + Z₁cos φₜ)', `2·${Z2}·${f(ci)} / (${Z2}·${f(ci)} + ${Z1}·${ct}) = <b>${cs(st.tTE)}</b>`]);
      rows.push(['chk', 'Check (3.16): 1 + r<sub>TE</sub> = t<sub>TE</sub>', `${cs(add(cx(1), st.rTE))} = ${cs(st.tTE)} ✓`]);
    }
    const r = mode === 'TM' ? st.rTM : st.rTE;
    rows.push(['pow', 'Reflected power share |r|²', `${f(abs(r) ** 2)} = <b>${(100 * abs(r) ** 2).toFixed(1)} %</b> of the incident power is reflected`]);
    return rows;
  }

  function whyCoef(st, mode) {
    const r = mode === 'TM' ? st.rTM : st.rTE, deg = st.phi / D2R;
    if (Math.abs(st.n1 - st.n2) < 1e-6) return 'n₁ = n₂: there is no boundary at all — the wave goes straight through, r = 0, t = 1.';
    if (st.tir) return `φᵢ = ${deg.toFixed(1)}° is above the critical angle ${dg(st.thC)} (slide 3.20): Snell would need sin φₜ &gt; 1, so no wave can enter medium 2. |r| = 1 — <b>all power is reflected</b>; r only gets a phase shift and medium 2 contains just a field that decays away from the surface.`;
    let s = deg < 0.5 ? 'Normal incidence: TE and TM are the same case, r = (Z₂ − Z₁)/(Z₂ + Z₁) of slide 3.4 (the TM formula only differs in the sign convention). ' : '';
    s += `Bigger φᵢ → bigger φₜ (Snell); ${st.n2 > st.n1 ? 'medium 2 is denser, so the transmitted ray bends <b>towards</b> the normal (φₜ &lt; φᵢ).' : 'medium 2 is thinner, so the transmitted ray bends <b>away</b> from the normal (φₜ &gt; φᵢ).'} `;
    if (mode === 'TM') {
      const dB = deg - st.thB / D2R;
      if (Math.abs(dB) < 0.6) s += `<b>You are at the Brewster angle ${dg(st.thB)}: r<sub>TM</sub> = 0</b> — no reflected TM wave at all (slide 3.21).`;
      else s += `r<sub>TM</sub> = ${cs(r)}: ${dB < 0 ? 'below' : 'above'} the Brewster angle ${dg(st.thB)} — ${r.re < 0 ? 'negative, the reflected E arrow points the opposite way to the slide sketch' : 'positive, the reflected E arrow points as in the slide sketch'}. Crossing ${dg(st.thB)} flips its sign.`;
    } else s += `r<sub>TE</sub> = ${cs(r)} never becomes zero for two dielectrics (slide 3.22); |r<sub>TE</sub>| grows steadily with φᵢ and reaches 1 at grazing incidence.`;
    return s;
  }

  // ---------------------------------------------------------------- the professor's 2-D diagram (slides 3.14 – 3.18)
  // x up, z right, interface = x-axis at z = 0. E blue, H red, k white. φ measured from the normal (z axis).
  function scene2D(g, R, st, o) {
    const { x0, y0, w, h } = R, O = { x: x0 + w / 2, y: y0 + h / 2 }, L = Math.min(w * 0.46, h * 0.47);
    const tint = (n) => `rgba(122,162,255,${(0.035 + 0.075 * (n - 1)).toFixed(3)})`;
    g.fillStyle = tint(st.n1); g.fillRect(x0, y0, w / 2, h);
    g.fillStyle = tint(st.n2); g.fillRect(O.x, y0, w / 2, h);
    const c = Math.cos(st.phi), s = Math.sin(st.phi);
    const di = { x: c, y: s }, dr = { x: -c, y: s }, dt = st.tir ? null : { x: Math.cos(st.phit), y: Math.sin(st.phit) };
    if (st.tir) { // evanescent field in medium 2
      const a = Math.sqrt(st.s * st.s - 1) * st.n2, depth = Math.min(w / 2, 26 / Math.max(a, 0.05));
      const gr = g.createLinearGradient(O.x, 0, O.x + depth * 2.2, 0);
      gr.addColorStop(0, 'rgba(95,208,189,.35)'); gr.addColorStop(1, 'rgba(95,208,189,0)');
      g.fillStyle = gr; g.fillRect(O.x, y0, depth * 2.2, h);
      text(g, 'evanescent field (decays into medium 2)', O.x + 8, y0 + h - 10, OK, 11);
    }
    // axes
    arrow(g, x0 + 6, O.y, x0 + w - 6, O.y, MUTE, 1, 7); text(g, 'z', x0 + w - 14, O.y - 7, MUTE, 12);
    arrow(g, O.x, y0 + h - 4, O.x, y0 + 8, MUTE, 1, 7); text(g, 'x', O.x + 6, y0 + 16, MUTE, 12);
    g.strokeStyle = MUTE; g.lineWidth = 1; g.beginPath(); g.arc(O.x, O.y, 5, 0, 2 * PI); g.stroke();
    g.fillStyle = MUTE; g.beginPath(); g.arc(O.x, O.y, 1.6, 0, 2 * PI); g.fill(); text(g, 'y', O.x - 14, O.y + 17, MUTE, 12);
    text(g, `medium 1 · n₁ = ${st.n1.toFixed(2)}`, x0 + 8, y0 + 16, CK, 12);
    text(g, `medium 2 · n₂ = ${st.n2.toFixed(2)}`, x0 + w - 8, y0 + 16, CK, 12, 'right');
    // rays
    const line = (a, b, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); };
    const P = (d, k) => ({ x: O.x + d.x * k, y: O.y + d.y * k });
    const r = o.mode === 'TM' ? st.rTM : st.rTE, t = o.mode === 'TM' ? st.tTM : st.tTE;
    line(P(di, -L), O, 'rgba(232,238,247,.55)', 1.4);
    line(O, P(dr, L), `rgba(232,238,247,${(0.15 + 0.5 * Math.min(1, abs(r))).toFixed(2)})`, 1 + 2.5 * Math.min(1, abs(r)));
    if (dt) line(O, P(dt, L), `rgba(232,238,247,${(0.15 + 0.5 * Math.min(1, abs(t))).toFixed(2)})`, 1 + 2.5 * Math.min(1, abs(t)));
    // moving wave fronts: spacing = wavelength in each medium
    if (o.time != null) {
      const lam0 = Math.max(24, L / 4), sp = (o.time * 0.6) % 1;
      const ticks = (d, sign, lam, amp) => {
        g.strokeStyle = 'rgba(245,196,81,.55)'; g.lineWidth = 1.2;
        for (let m = 0; m < 30; m++) {
          const dist = (sign < 0 ? m + 1 - sp : m + sp) * lam; if (dist > L) break;
          const q = P(d, sign * dist), n = { x: -d.y, y: d.x }, half = 4 + 9 * Math.min(1.2, amp);
          g.beginPath(); g.moveTo(q.x - n.x * half, q.y - n.y * half); g.lineTo(q.x + n.x * half, q.y + n.y * half); g.stroke();
        }
      };
      ticks(di, -1, lam0 / st.n1, 1); ticks(dr, 1, lam0 / st.n1, abs(r)); if (dt) ticks(dt, 1, lam0 / st.n2, abs(t));
    }
    // angle arcs
    const arc = (a0, a1, rad, lab, col) => {
      g.strokeStyle = col; g.lineWidth = 1.4; g.beginPath(); g.arc(O.x, O.y, rad, a0, a1); g.stroke();
      const am = (a0 + a1) / 2; text(g, lab, O.x + (rad + 14) * Math.cos(am), O.y + (rad + 14) * Math.sin(am) + 4, col, 12, 'center');
    };
    const ra = L * 0.24;
    if (st.phi > 0.02) { arc(-PI, st.phi - PI, ra, 'φᵢ', GOLD); arc(PI - st.phi, PI, ra * 0.82, 'φᵣ', GOLD); }
    if (dt && st.phit > 0.02) arc(0, st.phit, ra, 'φₜ', GOLD);
    if (!o.vectors) return { O, L };
    // field vectors at an anchor point on each ray (as on the slide)
    const ph = o.time != null && o.run ? ej(o.time * 2.4) : cx(1);
    const re = (a) => mul(a, ph).re, A = L * 0.62, kl = L * 0.2, vl = L * 0.3;
    const kArrow = (p, d, lab) => { arrow(g, p.x, p.y, p.x + d.x * kl, p.y + d.y * kl, CK, 2.2, 8); text(g, lab, p.x + d.x * kl + 6, p.y + d.y * kl + 12, CK, 12); };
    const inPlane = (p, u, amp, col, lab) => {
      const v = re(amp);
      if (Math.abs(v) > 0.015) arrow(g, p.x, p.y, p.x + u.x * vl * v, p.y + u.y * vl * v, col, 2.4, 8);
      text(g, lab, p.x + u.x * vl * v + (u.x * v >= 0 ? 5 : -26), p.y + u.y * vl * v - 4, col, 12);
    };
    const outPlane = (p, amp, col, lab) => {
      const v = re(amp), rad = 4 + 5 * Math.min(1.6, Math.abs(v));
      g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); g.arc(p.x, p.y, rad, 0, 2 * PI); g.stroke();
      if (Math.abs(v) < 0.015) { text(g, '0', p.x, p.y + 4, col, 10, 'center'); }
      else if (v > 0) { g.fillStyle = col; g.beginPath(); g.arc(p.x, p.y, 2.2, 0, 2 * PI); g.fill(); }
      else { const q = rad * 0.7; line({ x: p.x - q, y: p.y - q }, { x: p.x + q, y: p.y + q }, col, 1.6); line({ x: p.x - q, y: p.y + q }, { x: p.x + q, y: p.y - q }, col, 1.6); }
      text(g, lab, p.x - rad - 22, p.y + 4, col, 12);
    };
    const Pi = P(di, -A), Pr = P(dr, A), Pt = dt ? P(dt, A) : null;
    const ui = { x: s, y: -c }, ur = { x: -s, y: -c }, ut = dt ? { x: dt.y, y: -dt.x } : null, hn = st.n2 / st.n1;
    kArrow(Pi, di, 'kᵢ'); kArrow(Pr, dr, 'kᵣ'); if (Pt) kArrow(Pt, dt, 'kₜ');
    if (o.mode === 'TM') { // E in the plane, H = H_y out of the page (slide 3.16)
      inPlane(Pi, ui, cx(1), CE, 'E₀'); outPlane(Pi, cx(1), CH, 'H₀');
      inPlane(Pr, ur, r, CE, 'Eᵣ'); outPlane(Pr, sc(r, -1), CH, 'Hᵣ');
      if (Pt) { inPlane(Pt, ut, t, CE, 'Eₜ'); outPlane(Pt, sc(t, hn), CH, 'Hₜ'); }
    } else {                // E = E_y out of the page, H in the plane (directions from E × H = k)
      outPlane(Pi, cx(1), CE, 'E₀'); inPlane(Pi, { x: -s, y: c }, cx(1), CH, 'H₀');
      outPlane(Pr, r, CE, 'Eᵣ'); inPlane(Pr, ur, r, CH, 'Hᵣ');
      if (Pt) { outPlane(Pt, t, CE, 'Eₜ'); inPlane(Pt, { x: -dt.y, y: dt.x }, sc(t, hn), CH, 'Hₜ'); }
    }
    return { O, L };
  }

  // ---------------------------------------------------------------- 3.11: TM and TE wave diagram
  W['3.14'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'TM / TE wave at the interface — change the incoming wave and watch every arrow react',
      'Slides 3.14–3.19. Arrows: E blue, H red (⊙ out of / ⊗ into the page), k white; arrow length = amplitude (r and t multiply the reflected and transmitted fields). Yellow ticks = wave fronts, their spacing is the wavelength in each medium. Try: move φᵢ slowly through the Brewster angle with TM, or set n₁ &gt; n₂ for total reflection.');
    const mode = select(ctl, 'incoming wave', ['TM (H ⊥ plane of incidence)', 'TE (E ⊥ plane of incidence)']);
    const phi = slider(ctl, 'angle of incidence φᵢ', 0, 89, 0.5, 40, (v) => v.toFixed(1) + '°');
    const n1 = slider(ctl, 'n₁', 1, 3, 0.01, 1, (v) => v.toFixed(2));
    const n2 = slider(ctl, 'n₂', 1, 3, 0.01, 1.5, (v) => v.toFixed(2));
    const run = select(ctl, 'time', ['running (fields oscillate)', 'frozen (t = 0, peak values)']);
    const eq = eqPanel(out, 'Slide equations with your numbers');
    animate(box, (time) => {
      const { g, w, h } = setup(cv, 400); const m = mode() ? 'TE' : 'TM', st = solve(phi() * D2R, n1(), n2());
      scene2D(g, { x0: 0, y0: 0, w, h }, st, { mode: m, time, run: run() === 0, vectors: true });
      const r = m === 'TM' ? st.rTM : st.rTE, t = m === 'TM' ? st.tTM : st.tTE;
      out.innerHTML = `${m} wave · φᵣ = ${dg(st.phi)} · ${st.tir ? '<b>total reflection</b>' : `φₜ = <b>${dg(st.phit)}</b>`} · r<sub>${m}</sub> = <b>${cs(r)}</b> · t<sub>${m}</sub> = <b>${cs(t)}</b>`;
      eq(coefRows(st, m), whyCoef(st, m));
    });
  };

  // ---------------------------------------------------------------- 3.14 / 3.15: coefficients with live curves
  function coefWidget(host, m) {
    const { box, ctl, cv, out } = card(host, `${m} wave: Snell’s law and r<sub>${m}</sub>, t<sub>${m}</sub> — how the coefficients follow the angle`,
      `Slide ${m === 'TM' ? '3.17' : '3.18'}. Left: the slide diagram for your angle. Right: r<sub>${m}</sub> (solid) and t<sub>${m}</sub> (dashed) for every angle — the dot is your wave. ${m === 'TM' ? 'B = Brewster angle (r = 0).' : 'TE has no angle with r = 0.'} C = critical angle (only if n₁ &gt; n₂).`);
    const phi = slider(ctl, 'angle of incidence φᵢ', 0, 89, 0.5, 35, (v) => v.toFixed(1) + '°');
    const n1 = slider(ctl, 'n₁', 1, 3, 0.01, 1, (v) => v.toFixed(2));
    const n2 = slider(ctl, 'n₂', 1, 3, 0.01, 1.5, (v) => v.toFixed(2));
    const eq = eqPanel(out, `Slide ${m === 'TM' ? '3.17' : '3.18'} with your numbers`);
    animate(box, () => {
      const { g, w, h } = setup(cv, 300); const N1 = n1(), N2 = n2(), st = solve(phi() * D2R, N1, N2);
      const wl = Math.min(w * 0.52, 470);
      scene2D(g, { x0: 0, y0: 0, w: wl, h }, st, { mode: m, time: null, vectors: true });
      const X0 = wl + 44, X1 = w - 14, Y0 = h - 30, Y1 = 16, ymin = -1, ymax = 2;
      const X = (deg) => X0 + (deg / 90) * (X1 - X0), Y = (v) => Y0 - ((v - ymin) / (ymax - ymin)) * (Y0 - Y1);
      g.strokeStyle = '#243044'; g.lineWidth = 1; g.strokeRect(X0, Y1, X1 - X0, Y0 - Y1);
      [-1, 0, 1, 2].forEach((v) => { g.beginPath(); g.moveTo(X0, Y(v)); g.lineTo(X1, Y(v)); g.stroke(); text(g, String(v), X0 - 6, Y(v) + 4, MUTE, 10, 'right'); });
      [0, 30, 60, 90].forEach((d) => text(g, d + '°', X(d), Y0 + 14, MUTE, 10, 'center'));
      const curve = (fn, col, dash) => {
        g.strokeStyle = col; g.lineWidth = 2; g.setLineDash(dash ? [6, 4] : []); g.beginPath(); let started = false;
        for (let i = 0; i <= 360; i++) {
          const d = (i / 360) * 89.8, q = solve(d * D2R, N1, N2), v = fn(q);
          if (v === null) { started = false; continue; }
          const x = X(d), y = Y(Math.max(ymin, Math.min(ymax, v)));
          started ? g.lineTo(x, y) : g.moveTo(x, y); started = true;
        }
        g.stroke(); g.setLineDash([]);
      };
      const rr = (q) => (m === 'TM' ? q.rTM : q.rTE), tt = (q) => (m === 'TM' ? q.tTM : q.tTE);
      curve((q) => (q.tir ? null : rr(q).re), CE, false);
      curve((q) => (q.tir ? null : tt(q).re), OK, true);
      curve((q) => (q.tir ? abs(rr(q)) : null), CE, false);
      text(g, `r${m === 'TM' ? 'ᵀᴹ' : 'ᵀᴱ'}`, X1 - 6, Y1 + 14, CE, 12, 'right'); text(g, 't (dashed)', X1 - 6, Y1 + 28, OK, 12, 'right');
      if (m === 'TM' && st.thB / D2R < 89.8) { const xb = X(st.thB / D2R); g.strokeStyle = 'rgba(245,196,81,.5)'; g.beginPath(); g.moveTo(xb, Y0); g.lineTo(xb, Y1); g.stroke(); text(g, 'B', xb, Y(0) - 6, GOLD, 12, 'center'); }
      if (st.thC) { const xc = X(st.thC / D2R); g.strokeStyle = 'rgba(95,208,189,.5)'; g.beginPath(); g.moveTo(xc, Y0); g.lineTo(xc, Y1); g.stroke(); text(g, 'C', xc, Y1 + 12, OK, 12, 'center'); }
      const pr = st.tir ? abs(rr(st)) : rr(st).re;
      g.fillStyle = GOLD; g.beginPath(); g.arc(X(phi()), Y(pr), 5, 0, 2 * PI); g.fill();
      if (!st.tir) { g.beginPath(); g.arc(X(phi()), Y(tt(st).re), 4, 0, 2 * PI); g.fill(); }
      out.innerHTML = `${st.tir ? '<b>total reflection</b>' : `φₜ = <b>${dg(st.phit)}</b>`} · r<sub>${m}</sub> = <b>${cs(rr(st))}</b> · t<sub>${m}</sub> = <b>${cs(tt(st))}</b>`;
      eq(coefRows(st, m), whyCoef(st, m));
    });
  }
  W['3.17'] = (host) => coefWidget(host, 'TM');
  W['3.18'] = (host) => coefWidget(host, 'TE');

  // ---------------------------------------------------------------- 3.12: wave vectors and the k_x condition
  W['3.15'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Wave vectors k = k_x + k_z — why the transmitted wave bends',
      'Slides 3.1 and 3.15. The circles have radius k₁ = n₁k₀ (left) and k₂ = n₂k₀ (right). The part along the surface, k_x (dashed line), must be the same for all three waves; the transmitted k ends where that line meets the k₂ circle. If the line misses the circle there is no real k_z,t → total reflection.');
    const phi = slider(ctl, 'angle of incidence φᵢ', 0, 89, 0.5, 40, (v) => v.toFixed(1) + '°');
    const n1 = slider(ctl, 'n₁', 1, 3, 0.01, 1, (v) => v.toFixed(2));
    const n2 = slider(ctl, 'n₂', 1, 3, 0.01, 1.5, (v) => v.toFixed(2));
    const fr = slider(ctl, 'frequency f', 1, 20, 0.1, 10, (v) => v.toFixed(1) + ' GHz');
    const eq = eqPanel(out, 'Slide 3.15 with your numbers');
    animate(box, () => {
      const { g, w, h } = setup(cv, 320); const N1 = n1(), N2 = n2(), st = solve(phi() * D2R, N1, N2);
      const k0 = (2 * PI * fr() * 1e9) / 3e8, k1 = N1 * k0, k2 = N2 * k0;
      const O = { x: w / 2, y: h / 2 }, S = Math.min(w * 0.42, h * 0.44) / Math.max(N1, N2);
      g.fillStyle = 'rgba(122,162,255,.05)'; g.fillRect(O.x, 0, w / 2, h);
      arrow(g, 8, O.y, w - 8, O.y, MUTE, 1, 7); text(g, 'z (normal)', w - 70, O.y - 8, MUTE, 11);
      arrow(g, O.x, h - 6, O.x, 8, MUTE, 1, 7); text(g, 'x (along the surface)', O.x - 8, h - 10, MUTE, 11, 'right');
      const R1 = N1 * S, R2 = N2 * S;
      g.strokeStyle = 'rgba(232,238,247,.35)'; g.setLineDash([3, 4]);
      g.beginPath(); g.arc(O.x, O.y, R1, PI / 2, 1.5 * PI); g.stroke();
      g.beginPath(); g.arc(O.x, O.y, R2, -PI / 2, PI / 2); g.stroke(); g.setLineDash([]);
      text(g, `circle |k| = k₁ = ${k1.toFixed(0)} rad/m`, 10, 18, CK, 11); text(g, `circle |k| = k₂ = ${k2.toFixed(0)} rad/m`, w - 10, 18, CK, 11, 'right');
      const c = Math.cos(st.phi), s = Math.sin(st.phi), kx = R1 * s;
      arrow(g, O.x - R1 * c, O.y - R1 * s, O.x, O.y, CK, 2.5, 9); text(g, 'kᵢ', O.x - R1 * c - 18, O.y - R1 * s, CK, 13);
      arrow(g, O.x, O.y, O.x - R1 * c, O.y + R1 * s, CK, 2, 9); text(g, 'kᵣ', O.x - R1 * c - 18, O.y + R1 * s + 6, CK, 13);
      g.strokeStyle = GOLD; g.lineWidth = 1.4; g.setLineDash([6, 4]);
      g.beginPath(); g.moveTo(O.x - R1 * c, O.y + kx); g.lineTo(Math.min(w - 8, O.x + Math.max(R2, R1) + 20), O.y + kx); g.stroke();
      g.beginPath(); g.moveTo(O.x - R1 * c, O.y - kx); g.lineTo(O.x, O.y - kx); g.stroke(); g.setLineDash([]);
      // k_x braces on the surface (x) axis
      g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.moveTo(O.x + 3, O.y); g.lineTo(O.x + 3, O.y + kx); g.stroke();
      text(g, `kₓ = ${(k1 * s).toFixed(0)}`, O.x + 8, O.y + kx / 2 + 4, GOLD, 12);
      if (!st.tir) {
        const ct = Math.cos(st.phit);
        arrow(g, O.x, O.y, O.x + R2 * ct, O.y + R2 * Math.sin(st.phit), OK, 2.5, 9); text(g, 'kₜ', O.x + R2 * ct + 6, O.y + R2 * Math.sin(st.phit) + 12, OK, 13);
        g.strokeStyle = OK; g.lineWidth = 3; g.beginPath(); g.moveTo(O.x, O.y + kx + 3); g.lineTo(O.x + R2 * ct, O.y + kx + 3); g.stroke();
        text(g, `kz,t = ${(k2 * ct).toFixed(0)}`, O.x + (R2 * ct) / 2, O.y + kx + 18, OK, 12, 'center');
      } else text(g, 'kₓ > k₂: the dashed line misses the k₂ circle → no real kₜ', O.x + 10, O.y + kx - 8, OK, 12);
      g.strokeStyle = CE; g.lineWidth = 3; g.beginPath(); g.moveTo(O.x - R1 * c, O.y - kx - 3); g.lineTo(O.x, O.y - kx - 3); g.stroke();
      text(g, `kz,i = ${(k1 * c).toFixed(0)}`, O.x - (R1 * c) / 2, O.y - kx - 9, CE, 12, 'center');
      const kzt = st.tir ? `−j${(k0 * Math.sqrt(N1 * N1 * s * s - N2 * N2)).toFixed(1)} (imaginary)` : (k2 * Math.cos(st.phit)).toFixed(1);
      out.innerHTML = `k₀ = 2πf/c = <b>${k0.toFixed(1)} rad/m</b> · kₓ = <b>${(k1 * s).toFixed(1)}</b> for all three waves · k<sub>z,t</sub> = <b>${kzt}</b>`;
      eq([
        ['k0', 'Free-space wave number k₀ = 2πf/c', `${k0.toFixed(2)} rad/m (λ₀ = ${(100 * 2 * PI / k0).toFixed(2)} cm)`],
        ['k12', 'k₁ = n₁k₀, k₂ = n₂k₀ (k = ω√(με), slide 2.14)', `k₁ = ${k1.toFixed(2)}, k₂ = ${k2.toFixed(2)} rad/m`],
        ['ki', 'kᵢ = k₁ sin φᵢ (x) + k₁ cos φᵢ (z)', `${(k1 * s).toFixed(2)} x + ${(k1 * c).toFixed(2)} z`],
        ['kr', 'kᵣ = k₁ sin φᵢ (x) − k₁ cos φᵢ (z)', `${(k1 * s).toFixed(2)} x − ${(k1 * c).toFixed(2)} z`],
        ['kt', 'kₜ = k₂ sin φₜ (x) + k₂ cos φₜ (z)', st.tir ? `${(k1 * s).toFixed(2)} x + (${kzt}) z` : `${(k2 * Math.sin(st.phit)).toFixed(2)} x + ${(k2 * Math.cos(st.phit)).toFixed(2)} z`],
        ['kx', 'Tangential k continuous (3.1): k₁ sin φᵢ = k₂ sin φₜ', st.tir ? `${(k1 * s).toFixed(2)} &gt; k₂ = ${k2.toFixed(2)} ⇒ impossible ⇒ total reflection` : `${(k1 * s).toFixed(2)} = ${(k2 * Math.sin(st.phit)).toFixed(2)} ⇒ divide by k₀: n₁ sin φᵢ = n₂ sin φₜ (Snell) ⇒ φₜ = <b>${dg(st.phit)}</b>`],
      ], `Change the <b>frequency</b>: every k grows by the same factor, so the picture only scales — <b>the angles and r, t do not depend on f</b>. Change <b>φᵢ</b>: kₓ = k₁ sin φᵢ grows, so the transmitted k must tilt more. ${N2 > N1 ? 'The k₂ circle is bigger (denser medium), so kₜ can always reach kₓ — no total reflection from this side.' : N1 > N2 ? `The k₂ circle is smaller: once k₁ sin φᵢ &gt; k₂ (φᵢ &gt; ${dg(st.thC)}) no transmitted wave fits — total reflection.` : 'Equal circles: kₜ = kᵢ, the wave goes straight on.'}`);
    });
  };

  // ---------------------------------------------------------------- 3.13: TM field components as a live field map
  W['3.16'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'TM wave: the field components of slide 3.16 as a moving field picture',
      'Slide 3.16. Colour = the chosen field component at every point (red positive, blue negative), animated in time. Medium 1 shows incident + reflected wave together (interference), medium 2 the transmitted wave with its shorter wavelength. At the Brewster angle the interference stripes vanish — only the incident wave is left.');
    const comp = select(ctl, 'show', ['H_y (out of the page)', 'E_x (along the surface)', 'E_z (across the surface)'], null, 1);
    const phi = slider(ctl, 'angle of incidence φᵢ', 0, 89, 0.5, 40, (v) => v.toFixed(1) + '°');
    const n1 = slider(ctl, 'n₁', 1, 3, 0.01, 1, (v) => v.toFixed(2));
    const n2 = slider(ctl, 'n₂', 1, 3, 0.01, 1.5, (v) => v.toFixed(2));
    const eq = eqPanel(out, 'Slide 3.16 components with your numbers (E₀ = 1)');
    let img = null;
    animate(box, (time) => {
      const { g, w, h } = setup(cv, 280); const N1 = n1(), N2 = n2(), st = solve(phi() * D2R, N1, N2), cmp = comp();
      const cell = 4, nx = Math.ceil(w / cell), ny = Math.ceil(h / cell);
      if (!img || img.width !== nx || img.height !== ny) img = g.createImageData(nx, ny);
      const Ox = nx / 2, Oy = ny / 2, k0 = (2 * PI) / (64 / cell), c = Math.cos(st.phi), s = Math.sin(st.phi);
      const k1 = N1 * k0, k2 = N2 * k0, kx = k1 * s, kzi = k1 * c, kzt = mul(cx(k2), st.ct);
      const r = st.rTM, t = st.tTM, wt = time * 2.2;
      // amplitudes per component (slide 3.16): incident, reflected, transmitted
      const A = cmp === 0 ? [cx(1), sc(r, -1), sc(t, N2 / N1)] : cmp === 1 ? [cx(c), sc(r, c), mul(t, st.ct)] : [cx(s), sc(r, -s), sc(t, st.s)];
      const d = img.data;
      for (let j = 0; j < ny; j++) {
        const xx = Oy - j;                       // x coordinate (up)
        for (let i = 0; i < nx; i++) {
          const zz = i - Ox; let v;
          if (zz < 0) {   // e^{j(ωt − k·r)}, kᵢ = (k_z = kzi, k_x = −kx), kᵣ = (−kzi, −kx)
            const pi = wt - (kzi * zz - kx * xx), pr = wt - (-kzi * zz - kx * xx);
            v = A[0].re * Math.cos(pi) - A[0].im * Math.sin(pi) + A[1].re * Math.cos(pr) - A[1].im * Math.sin(pr);
          } else {
            const decay = Math.exp(kzt.im * zz), pt = wt - (kzt.re * zz - kx * xx);
            v = decay * (A[2].re * Math.cos(pt) - A[2].im * Math.sin(pt));
          }
          const q = Math.max(-1, Math.min(1, v / 1.6)), o = (j * nx + i) * 4;
          d[o] = q > 0 ? 18 + 230 * q : 18; d[o + 1] = 22 + 40 * (1 - Math.abs(q)); d[o + 2] = q < 0 ? 30 - 200 * q : 30 + 10 * q; d[o + 3] = 255;
        }
      }
      const tmp = document.createElement('canvas'); tmp.width = nx; tmp.height = ny; tmp.getContext('2d').putImageData(img, 0, 0);
      g.imageSmoothingEnabled = true; g.drawImage(tmp, 0, 0, nx * cell, ny * cell);
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
      text(g, `medium 1 (n₁ = ${N1.toFixed(2)}): incident + reflected`, 8, 16, CK, 12); text(g, `medium 2 (n₂ = ${N2.toFixed(2)}): ${st.tir ? 'evanescent' : 'transmitted'}`, w - 8, 16, CK, 12, 'right');
      const L = 70, O = { x: w / 2, y: h / 2 };
      arrow(g, O.x - L * c, O.y - L * s, O.x, O.y, '#ffffff', 2, 8); text(g, 'kᵢ', O.x - L * c - 16, O.y - L * s, '#ffffff', 12);
      const ct = st.ct, sinT = st.s, pre = ['H_y', 'E_x', 'E_z'];
      eq([
        ['ex_i', 'E<sub>x,i</sub> = E₀ cos φᵢ e<sup>−jkᵢr</sup>', `amplitude ${f(c)}`],
        ['ez_i', 'E<sub>z,i</sub> = E₀ sin φᵢ e<sup>−jkᵢr</sup>', `amplitude ${f(s)}`],
        ['hy_i', 'H<sub>y,i</sub> = (E₀/Z₁) e<sup>−jkᵢr</sup>', `amplitude 1/${f(st.Z1, 1)} Ω = ${(1000 / st.Z1).toFixed(3)} mA/m per V/m`],
        ['ex_r', 'E<sub>x,r</sub> = r E₀ cos φᵣ e<sup>−jkᵣr</sup>', `${cs(r)}·${f(c)} = <b>${cs(sc(r, c))}</b>`],
        ['ez_r', 'E<sub>z,r</sub> = −r E₀ sin φᵣ e<sup>−jkᵣr</sup>', `−(${cs(r)})·${f(s)} = <b>${cs(sc(r, -s))}</b>`],
        ['hy_r', 'H<sub>y,r</sub> = −r (E₀/Z₁) e<sup>−jkᵣr</sup>', `−(${cs(r)})/${f(st.Z1, 1)} Ω`],
        ['ex_t', 'E<sub>x,t</sub> = t E₀ cos φₜ e<sup>−jkₜr</sup>', `${cs(t)}·${cs(ct)} = <b>${cs(mul(t, ct))}</b>`],
        ['ez_t', 'E<sub>z,t</sub> = t E₀ sin φₜ e<sup>−jkₜr</sup>', `${cs(t)}·${f(sinT)} = <b>${cs(sc(t, sinT))}</b>`],
        ['hy_t', 'H<sub>y,t</sub> = t (E₀/Z₂) e<sup>−jkₜr</sup>', `${cs(t)}/${f(st.Z2, 1)} Ω`],
        ['bcE', 'Boundary z = 0 (3.1): E<sub>x,i</sub> + E<sub>x,r</sub> = E<sub>x,t</sub>', `${f(c)} + ${cs(sc(r, c))} = ${cs(add(cx(c), sc(r, c)))} ⇔ ${cs(mul(t, ct))} ✓`],
        ['bcH', 'Boundary z = 0 (3.1): Z₁·(H<sub>y,i</sub> + H<sub>y,r</sub>) = Z₁·H<sub>y,t</sub>', `1 − (${cs(r)}) = ${cs(sub(cx(1), r))} ⇔ ${cs(sc(t, N2 / N1))} ✓`],
      ], `${st.tir ? 'Total reflection: medium 2 only holds a field that fades away from the surface, and medium 1 shows a pattern that stands still across z but runs along the surface.' : Math.abs(st.phi - st.thB) < 0.01 ? '<b>Brewster angle: r = 0</b> — the reflected wave is gone, the picture in medium 1 is a clean travelling wave.' : `r = ${cs(r)}: the reflected wave overlaps the incident one, which makes the stripes in medium 1. Smaller |r| → weaker stripes.`} The boundary rows show that the tangential E<sub>x</sub> and H<sub>y</sub> match on both sides of z = 0 — exactly the conditions r and t were calculated from. (${pre[cmp]} shown.)`);
      out.innerHTML = `r<sub>TM</sub> = <b>${cs(r)}</b> · t<sub>TM</sub> = <b>${cs(t)}</b> · λ₂/λ₁ = n₁/n₂ = <b>${(N1 / N2).toFixed(3)}</b>`;
    });
  };

  // ---------------------------------------------------------------- 3.8 / 3.9 / 3.10: the 3-D plane-of-incidence figures
  function scene3D(host, preset) {
    const titles = {
      '3.11': ['Plane of incidence — the plane spanned by kᵢ and the surface normal n', 'Slide 3.11. Turn the direction the wave comes from (azimuth) and the plane of incidence (orange) turns with it; tilt the wave (φᵢ) and it stays the same plane. Reflected and transmitted waves always stay inside this plane.'],
      '3.12': ['TE wave in 3-D — E sticks out of the plane of incidence', 'Slide 3.12. Blue E is perpendicular to the orange plane, red H lies inside it; both are perpendicular to k. Arrows oscillate in time; reflected and transmitted arrows are scaled by r and t.'],
      '3.13': ['TM wave in 3-D — H sticks out of the plane of incidence', 'Slide 3.13. Red H is perpendicular to the orange plane, blue E lies inside it; both are perpendicular to k. Arrows oscillate in time; reflected and transmitted arrows are scaled by r and t.'],
    }[preset];
    const { box, ctl, cv, out } = card(host, titles[0], titles[1]);
    const mode = preset === '3.11' ? null : select(ctl, 'incoming wave', ['TE (E ⊥ plane)', 'TM (H ⊥ plane)'], null, preset === '3.13' ? 1 : 0);
    const show = preset === '3.11' ? select(ctl, 'show', ['kᵢ and n only (as on the slide)', 'also the reflected and transmitted wave'], null, 1) : () => 1;
    const phi = slider(ctl, 'angle of incidence φᵢ', 0, 85, 0.5, 35, (v) => v.toFixed(1) + '°');
    const psi = slider(ctl, 'direction the wave comes from (azimuth)', 0, 360, 1, 0, (v) => v.toFixed(0) + '°');
    const yaw = slider(ctl, 'turn the view', -80, 80, 1, 30, (v) => v.toFixed(0) + '°');
    const n2 = slider(ctl, 'n₂ (medium 2)', 1, 3, 0.01, 1.5, (v) => v.toFixed(2));
    const eq = eqPanel(out, `Slide ${preset} with your numbers`);
    animate(box, (time) => {
      const { g, w, h } = setup(cv, 360); const ga = yaw() * D2R, be = 24 * D2R, Sc = Math.min(w, 2.1 * h) / 5.4;
      const cxp = w / 2, cyp = h * 0.6;
      const pr = ([x, y, z]) => { const x1 = x * Math.cos(ga) + z * Math.sin(ga), z1 = -x * Math.sin(ga) + z * Math.cos(ga); return { x: cxp + Sc * x1, y: cyp - Sc * (y * Math.cos(be) - z1 * Math.sin(be)) }; };
      const poly = (pts, fill, stroke) => { g.beginPath(); pts.map(pr).forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); } };
      const ar = (a, b, col, lw = 2.4) => { const p = pr(a), q = pr(b); arrow(g, p.x, p.y, q.x, q.y, col, lw, 9); };
      const lab = (pnt, s, col) => { const p = pr(pnt); text(g, s, p.x + 6, p.y - 6, col, 13); };
      const X = 1.7, Zs = 1.15, D = 0.85;
      // medium 2 block
      poly([[-X, -D, Zs], [X, -D, Zs], [X, 0, Zs], [-X, 0, Zs]], 'rgba(160,190,240,.10)', 'rgba(200,215,240,.35)');
      poly([[X, -D, -Zs], [X, -D, Zs], [X, 0, Zs], [X, 0, -Zs]], 'rgba(160,190,240,.08)', 'rgba(200,215,240,.35)');
      poly([[-X, -D, -Zs], [-X, -D, Zs], [-X, 0, Zs], [-X, 0, -Zs]], 'rgba(160,190,240,.08)', 'rgba(200,215,240,.25)');
      poly([[-X, 0, -Zs], [X, 0, -Zs], [X, 0, Zs], [-X, 0, Zs]], `rgba(150,170,205,${(0.25 + 0.08 * (n2() - 1)).toFixed(2)})`, 'rgba(220,230,245,.6)');
      lab([X, 0.05, -Zs], 'Medium 1', CK); lab([X, -D + 0.1, Zs], 'Medium 2', CK);
      const P = phi() * D2R, Ps = psi() * D2R, u = [Math.cos(Ps), 0, Math.sin(Ps)], pn = [-Math.sin(Ps), 0, Math.cos(Ps)];
      const st = solve(P, 1, n2());
      // plane of incidence
      const Lp = 1.55;
      poly([[-Lp * u[0], 1.45, -Lp * u[2]], [Lp * u[0], 1.45, Lp * u[2]], [Lp * u[0], -D, Lp * u[2]], [-Lp * u[0], -D, Lp * u[2]]], 'rgba(255,170,110,.20)', 'rgba(255,170,110,.55)');
      const ki = [Math.sin(P) * u[0], -Math.cos(P), Math.sin(P) * u[2]], kr = [ki[0], -ki[1], ki[2]];
      const kt = st.tir ? null : [Math.sin(st.phit) * u[0], -Math.cos(st.phit), Math.sin(st.phit) * u[2]];
      const sm = (v, k) => v.map((a) => a * k), ad = (a, b) => a.map((x, i) => x + b[i]);
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      ar([0, 0, 0], [0, 1.35, 0], CK, 1.6); lab([0, 1.35, 0], 'n', CK);
      const tail = sm(ki, -1.5); ar(tail, [0, 0, 0], CK, 2.6); lab(sm(ki, -0.9), 'kᵢ', CK);
      const full = show() === 1;
      if (full) { ar([0, 0, 0], sm(kr, 1.25), 'rgba(232,238,247,.75)', 2); lab(sm(kr, 1.25), 'kᵣ', CK); if (kt) { ar([0, 0, 0], sm(kt, 0.95), 'rgba(232,238,247,.75)', 2); lab(sm(kt, 0.95), 'kₜ', CK); } }
      const osc = Math.cos(time * 2.4), m = mode ? (mode() ? 'TM' : 'TE') : null;
      if (m) {
        const field = (k, at, amp, hfac) => {   // TE: E ∥ pn, H = k × E ; TM: H ∥ pn, E = H × k
          const a = amp * osc;
          if (m === 'TE') { const E = sm(pn, 0.55 * a), H = sm(cross(k, pn), 0.45 * a * hfac); ar(at, ad(at, E), CE); ar(at, ad(at, H), CH); lab(ad(at, E), 'E', CE); lab(ad(at, H), 'H', CH); }
          else { const H = sm(pn, 0.45 * a * hfac), E = sm(cross(pn, k), 0.55 * a * Math.sign(hfac)); /* E = Z·H × k̂ (slide 3.16 signs) */ ar(at, ad(at, E), CE); ar(at, ad(at, H), CH); lab(ad(at, E), 'E', CE); lab(ad(at, H), 'H', CH); }
        };
        const r = m === 'TM' ? st.rTM.re : st.rTE.re, t = m === 'TM' ? st.tTM.re : st.tTE.re;
        field(ki, sm(ki, -1.25), 1, 1);
        field(kr, sm(kr, 0.95), m === 'TM' ? r : r, m === 'TM' ? -1 : 1);
        if (kt) field(kt, sm(kt, 0.7), t, n2());
      }
      const kiS = `(${ki.map((v) => f(v, 2)).join(', ')})`;
      const rows = [
        ['ki', 'Incoming direction k̂ᵢ (x, y = normal, z)', kiS],
        ['n', 'Surface normal n̂', '(0, 1, 0)'],
        ['pl', 'Plane of incidence = span(k̂ᵢ, n̂), its normal p̂ = (k̂ᵢ × n̂)/|…|', `p̂ = (${pn.map((v) => f(v, 2)).join(', ')}) — turns with the azimuth ${psi().toFixed(0)}°`],
      ];
      if (full || m) rows.push(['snell', 'Snell (3.14): n₁ sin φᵢ = n₂ sin φₜ (n₁ = 1)', st.tir ? 'total reflection' : `sin ${dg(P)} = ${f(n2(), 2)}·sin φₜ ⇒ φₜ = <b>${dg(st.phit)}</b>`]);
      if (m === 'TE') rows.push(['f', 'TE (3.9): E ∥ p̂ (⊥ plane), H in the plane', `r<sub>TE</sub> = <b>${cs(st.rTE)}</b>, t<sub>TE</sub> = <b>${cs(st.tTE)}</b> (slide 3.18)`]);
      if (m === 'TM') rows.push(['f', 'TM (3.10): H ∥ p̂ (⊥ plane), E in the plane', `r<sub>TM</sub> = <b>${cs(st.rTM)}</b>, t<sub>TM</sub> = <b>${cs(st.tTM)}</b> (slide 3.17)`]);
      eq(rows, P < 0.01 ? 'φᵢ = 0: kᵢ points along n, so <b>every</b> plane through n is a plane of incidence — TE and TM can no longer be told apart (normal incidence, slide 3.4).'
        : `The plane of incidence is fixed by two arrows: the incoming kᵢ and the normal n. Change the azimuth and the whole plane turns around n; change φᵢ and kᵢ tilts inside the same plane. ${m ? `For ${m} the ${m === 'TE' ? 'E' : 'H'} field always points along p̂, out of the orange plane — that is all the name ${m} means.` : 'Reflected and transmitted waves never leave this plane.'}`);
      out.innerHTML = `φᵢ = <b>${dg(P)}</b> · azimuth = <b>${psi().toFixed(0)}°</b>${st.tir ? '' : ` · φₜ = <b>${dg(st.phit)}</b>`}`;
    });
  }
  W['3.11'] = (host) => scene3D(host, '3.11');
  W['3.12'] = (host) => scene3D(host, '3.12');
  W['3.13'] = (host) => scene3D(host, '3.13');

  // ---------------------------------------------------------------- 3.18: critical angle
  W['3.20'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Critical angle — from the dense into the thin medium',
      'Slide 3.20. Increase φᵢ: the transmitted ray bends further and further away from the normal until it runs along the surface at φ_C; above φ_C it is gone and everything is reflected. The green glow is the evanescent field that still reaches a short distance into medium 2.');
    const phi = slider(ctl, 'angle of incidence φᵢ', 0, 89, 0.25, 30, (v) => v.toFixed(2) + '°');
    const n1 = slider(ctl, 'n₁ (where the wave comes from)', 1, 3, 0.01, 1.5, (v) => v.toFixed(2));
    const n2 = slider(ctl, 'n₂', 1, 3, 0.01, 1, (v) => v.toFixed(2));
    const eq = eqPanel(out, 'Slide 3.20 with your numbers');
    animate(box, (time) => {
      const { g, w, h } = setup(cv, 300); const N1 = n1(), N2 = n2(), st = solve(phi() * D2R, N1, N2);
      const { O, L } = scene2D(g, { x0: 0, y0: 0, w, h }, st, { mode: 'TE', time, vectors: false });
      if (st.thC) { g.strokeStyle = 'rgba(95,208,189,.6)'; g.setLineDash([5, 5]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(O.x - L * Math.cos(st.thC), O.y - L * Math.sin(st.thC)); g.lineTo(O.x, O.y); g.lineTo(O.x + 3, O.y + L); g.stroke(); g.setLineDash([]); text(g, `φ_C = ${dg(st.thC)}`, O.x - L * Math.cos(st.thC) - 4, O.y - L * Math.sin(st.thC) - 6, OK, 12, 'right'); }
      const a = st.tir ? (2 * PI / 1) * Math.sqrt(N1 * N1 * Math.sin(st.phi) ** 2 - N2 * N2) : 0;
      eq([
        ['snell', 'Snell (3.18): n₁ sin φᵢ = n₂ sin φₜ', st.tir ? `${f(N1, 2)}·sin ${dg(st.phi)} = ${f(N1 * Math.sin(st.phi))} &gt; n₂ = ${f(N2, 2)} ⇒ no φₜ` : `${f(N1, 2)}·sin ${dg(st.phi)} = ${f(N2, 2)}·sin φₜ ⇒ φₜ = <b>${dg(st.phit)}</b>`],
        ['c', 'Critical angle: n₁ sin φ_C = n₂ sin 90° ⇒ φ_C = arcsin(n₂/n₁)', st.thC ? `arcsin(${f(N2, 2)}/${f(N1, 2)}) = <b>${dg(st.thC)}</b>` : `n₁ ≤ n₂ ⇒ <b>no critical angle</b> (slide 3.20 needs n₁ &gt; n₂)`],
        ['r', '|r<sub>TE</sub>|, |r<sub>TM</sub>| (3.14/3.15)', `${f(abs(st.rTE))}, ${f(abs(st.rTM))}${st.tir ? ' — both exactly 1' : ''}`],
        ['d', 'Evanescent decay (k_z,t imaginary)', st.tir ? `field falls to 37 % within ${(1 / a).toFixed(3)} λ₀ of the surface` : 'no evanescent field (a real transmitted wave exists)'],
      ], st.thC ? (st.tir ? `φᵢ &gt; φ_C: no transmitted wave — <b>total internal reflection</b>. The further above φ_C, the faster the leftover field dies away in medium 2. This is how optical fibres trap light.` : `φᵢ &lt; φ_C = ${dg(st.thC)}: part of the wave still leaves medium 1, bent away from the normal (φₜ &gt; φᵢ). Move φᵢ up to ${dg(st.thC)} and φₜ reaches 90°.`) : 'From the thinner into the denser medium the ray always bends towards the normal — it can always enter, so there is no critical angle. Set n₁ &gt; n₂ to see one.');
      out.innerHTML = st.thC ? `φ_C = <b>${dg(st.thC)}</b> · ${st.tir ? '<b>total reflection</b>' : `φₜ = <b>${dg(st.phit)}</b>`}` : 'n₁ ≤ n₂: no critical angle';
    });
  };

  // ---------------------------------------------------------------- 3.19: Brewster angle
  W['3.21'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'Brewster angle — the reflected TM wave disappears',
      'Slide 3.21. Left: TM wave, right: TE wave for the same angle — the reflected ray’s thickness shows |r|. At φ_B the TM reflection vanishes while TE still reflects; reflected and transmitted rays are then exactly 90° apart.');
    const phi = slider(ctl, 'angle of incidence φᵢ', 0, 89, 0.25, 45, (v) => v.toFixed(2) + '°');
    const e1 = slider(ctl, 'εᵣ₁', 1, 10, 0.05, 1, (v) => v.toFixed(2));
    const e2 = slider(ctl, 'εᵣ₂', 1, 10, 0.05, 2.25, (v) => v.toFixed(2));
    const eq = eqPanel(out, 'Slide 3.21 with your numbers');
    animate(box, (time) => {
      const { g, w, h } = setup(cv, 280); const N1 = Math.sqrt(e1()), N2 = Math.sqrt(e2()), st = solve(phi() * D2R, N1, N2);
      const half = w / 2 - 4;
      scene2D(g, { x0: 0, y0: 0, w: half, h }, st, { mode: 'TM', time, vectors: false });
      scene2D(g, { x0: w / 2 + 4, y0: 0, w: half, h }, st, { mode: 'TE', time, vectors: false });
      text(g, `TM: |r| = ${f(abs(st.rTM))}`, half / 2, h - 10, CE, 13, 'center'); text(g, `TE: |r| = ${f(abs(st.rTE))}`, w / 2 + 4 + half / 2, h - 10, CH, 13, 'center');
      const atB = Math.abs(st.phi - st.thB) < 0.006;
      if (atB && !st.tir) [0, w / 2 + 4].forEach((x0) => text(g, '90° between reflected and transmitted ray', x0 + half / 2, 34, GOLD, 12, 'center'));
      eq([
        ['b', 'φ_B = tan⁻¹ √(ε₂/ε₁)  (μ₁ = μ₂)', `tan⁻¹ √(${f(e2(), 2)}/${f(e1(), 2)}) = <b>${dg(st.thB)}</b>`],
        ['cond', 'Condition r<sub>TM</sub> = 0 ⇔ Z₂ cos φₜ = Z₁ cos φᵢ', st.tir ? 'total reflection' : `${f(st.Z2, 1)}·${f(Math.cos(st.phit))} = ${f(st.Z2 * Math.cos(st.phit), 1)}  vs  ${f(st.Z1, 1)}·${f(st.ci)} = ${f(st.Z1 * st.ci, 1)}`],
        ['snell', 'Snell: sin φₜ = (n₁/n₂) sin φᵢ', st.tir ? 'no real φₜ' : `φₜ = <b>${dg(st.phit)}</b> · φᵢ + φₜ = ${(st.phi / D2R + st.phit / D2R).toFixed(1)}°`],
        ['r', 'r<sub>TM</sub> and r<sub>TE</sub> now', `r<sub>TM</sub> = <b>${cs(st.rTM)}</b>, r<sub>TE</sub> = <b>${cs(st.rTE)}</b>`],
      ], atB ? '<b>At the Brewster angle:</b> the left (TM) reflected ray has vanished, the TE one has not. Unpolarized light reflected here is therefore purely TE — the principle of polarizing sunglasses.'
        : `Move φᵢ towards ${dg(st.thB)}: r<sub>TM</sub> shrinks to zero and then changes sign, while r<sub>TE</sub> just keeps growing. Larger ε₂/ε₁ moves the Brewster angle towards 90°.`);
      out.innerHTML = `φ_B = <b>${dg(st.thB)}</b> · r<sub>TM</sub> = <b>${cs(st.rTM)}</b> · r<sub>TE</sub> = <b>${cs(st.rTE)}</b>`;
    });
  };

  // ---------------------------------------------------------------- 3.20: |r|² over the angle (the slide's plot)
  W['3.22'] = (host) => {
    const { box, ctl, cv, out } = card(host, 'The slide 3.22 plot — |r<sub>TE</sub>|² and |r<sub>TM</sub>|² over the angle',
      'Slide 3.22 (default εᵣ₁ = 1, εᵣ₂ = 2,25 as on the slide). Swap the media to see the plot from the denser side — then the critical angle appears and both curves jump to 1. The yellow line is the angle you choose.');
    const e1 = slider(ctl, 'εᵣ₁', 1, 10, 0.05, 1, (v) => v.toFixed(2));
    const e2 = slider(ctl, 'εᵣ₂', 1, 10, 0.05, 2.25, (v) => v.toFixed(2));
    const phi = slider(ctl, 'angle φᵢ', 0, 89.5, 0.25, 30, (v) => v.toFixed(2) + '°');
    const eq = eqPanel(out, 'Values at your angle');
    animate(box, () => {
      const { g, w, h } = setup(cv, 280); const N1 = Math.sqrt(e1()), N2 = Math.sqrt(e2()), st = solve(phi() * D2R, N1, N2);
      const X0 = 52, X1 = w - 16, Y0 = h - 30, Y1 = 14, X = (d) => X0 + (d / 90) * (X1 - X0), Y = (v) => Y0 - v * (Y0 - Y1);
      g.strokeStyle = '#243044'; g.strokeRect(X0, Y1, X1 - X0, Y0 - Y1);
      [0, 0.5, 1].forEach((v) => text(g, String(v), X0 - 8, Y(v) + 4, MUTE, 11, 'right')); [0, 30, 60, 90].forEach((d) => text(g, d + '°', X(d), Y0 + 16, MUTE, 11, 'center'));
      text(g, '|r|²', 10, Y1 + 10, MUTE, 12);
      [['rTE', CH, '|rTE|² (TE)'], ['rTM', CE, '|rTM|² (TM)']].forEach(([k, col, lab], idx) => {
        g.strokeStyle = col; g.lineWidth = 2.2; g.beginPath();
        for (let i = 0; i <= 600; i++) { const d = (i / 600) * 89.9, v = abs(solve(d * D2R, N1, N2)[k]) ** 2; i ? g.lineTo(X(d), Y(v)) : g.moveTo(X(d), Y(v)); }
        g.stroke(); text(g, lab, X1 - 8, Y1 + 16 + idx * 16, col, 12, 'right');
      });
      const xa = X(phi()); g.strokeStyle = GOLD; g.lineWidth = 1.2; g.beginPath(); g.moveTo(xa, Y0); g.lineTo(xa, Y1); g.stroke();
      if (st.thB / D2R < 89.9) { const xb = X(st.thB / D2R); text(g, `Brewster ${dg(st.thB)}`, xb + 4, Y(0) - 6, CE, 11); }
      if (st.thC) { const xc = X(st.thC / D2R); g.strokeStyle = 'rgba(95,208,189,.6)'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(xc, Y0); g.lineTo(xc, Y1); g.stroke(); g.setLineDash([]); text(g, `critical ${dg(st.thC)}`, xc + 4, Y1 + 50, OK, 11); }
      eq([
        ['te', '|r<sub>TE</sub>|² at your angle', `<b>${f(abs(st.rTE) ** 2)}</b>`],
        ['tm', '|r<sub>TM</sub>|² at your angle', `<b>${f(abs(st.rTM) ** 2)}</b>`],
        ['b', 'Brewster φ_B = tan⁻¹√(ε₂/ε₁)', dg(st.thB)],
        ['c', 'Critical φ_C = arcsin(n₂/n₁)', st.thC ? dg(st.thC) : 'none (n₁ ≤ n₂)'],
      ], `TE reflection (red) only grows with the angle and never reaches zero; TM (blue) drops to zero at the Brewster angle and then rises again. Both reach 1 at grazing incidence${st.thC ? ' — or already at the critical angle, because you are coming from the denser side' : ''}.`);
      out.innerHTML = `|r<sub>TE</sub>|² = <b>${f(abs(st.rTE) ** 2)}</b> · |r<sub>TM</sub>|² = <b>${f(abs(st.rTM) ** 2)}</b>`;
    });
  };
})();
