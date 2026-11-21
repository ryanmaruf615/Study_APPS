
// ---- shared helpers of the "New Exercises" pages
// twist cards: "Show solution" toggles the solution box below the button
document.querySelectorAll('.solbtn').forEach((b) => b.addEventListener('click', () => {
  const box = b.nextElementSibling; const on = box.classList.toggle('open');
  b.textContent = on ? 'Hide solution ▴' : 'Show solution ▾';
}));
// open a tab from the URL hash (#tab-q2) — used by the links of the Study Coach and the summary
(function () { const h = location.hash.replace('#', ''); const b = h && document.querySelector(`nav.tabs button[data-tab="${h.replace(/^tab-/, '')}"]`); if (b) b.click(); })();
document.querySelectorAll('[data-goto]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const b = document.querySelector(`nav.tabs button[data-tab="${a.dataset.goto}"]`); if (b) { b.click(); scrollTo({ top: 0, behavior: 'smooth' }); } }));
// every "slide 2.15" / "slides 3.17, 3.19" in the solution text becomes a link to that slide on its lecture page
document.querySelectorAll('.step h4, .step p, .slides, .note, .warn, .eqline .c, td, .solline, .twist .from').forEach((n) => {
  if (n.querySelector('a')) return;
  n.innerHTML = n.innerHTML.replace(/(slides?\s+)((?:[1-8]\.\d{1,2}(?:\s*(?:,|\/|–|and|&amp;)\s*)?)+)/gi, (m, pre, list) =>
    pre + list.replace(/([1-8])\.(\d{1,2})/g, (k, d, s) => `<a href="/page/lecture-${d}#s${d}-${s}" target="_top" style="color:inherit;text-decoration:underline dotted">${d}.${s}</a>`));
});
const fmtN =(v, d = 3) => { if (!isFinite(v)) return '∞'; const a = Math.abs(v); if (a !== 0 && (a < 1e-3 || a >= 1e6)) { const e = Math.floor(Math.log10(a)); return (v / 10 ** e).toFixed(d - 1) + '·10' + String(e).replace('-', '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]); } return (+v.toPrecision(d + 1)).toString(); };
const MU0 = 1.2566e-6, EPS0 = 8.8541e-12, C0 = 1 / Math.sqrt(MU0 * EPS0), Z0 = Math.sqrt(MU0 / EPS0);   // slides 1.32, 1.43, 2.15, 2.16

// 2-D vector-field plotter: arrows of F(x, y) on a grid, plus div F and (curl F)_z at a clicked point (central differences)
function fieldPlot(svg, F, opt = {}) {
  clr(svg);
  const W = 420, H = 420, R = opt.range || 2, N = opt.n || 11, s = (W - 40) / (2 * R);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const X = (x) => W / 2 + x * s, Y = (y) => H / 2 - y * s;
  svg.appendChild(el('line', { x1: 10, y1: H / 2, x2: W - 10, y2: H / 2, stroke: '#2a3240' }));
  svg.appendChild(el('line', { x1: W / 2, y1: 10, x2: W / 2, y2: H - 10, stroke: '#2a3240' }));
  txt(svg, W - 18, H / 2 - 6, 'x'); txt(svg, W / 2 + 6, 16, 'y');
  let mx = 1e-12; const pts = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = -R + (2 * R * (i + 0.5)) / N, y = -R + (2 * R * (j + 0.5)) / N, [fx, fy] = F(x, y);
    const m = Math.hypot(fx, fy); mx = Math.max(mx, m); pts.push([x, y, fx, fy, m]);
  }
  const L = (2 * R / N) * s * 0.85;
  pts.forEach(([x, y, fx, fy, m]) => { if (m < 1e-9) { svg.appendChild(el('circle', { cx: X(x), cy: Y(y), r: 1.5, fill: '#55606f' })); return; }
    const l = L * (opt.norm ? 1 : m / mx); arr(svg, X(x) - (fx / m) * l / 2, Y(y) + (fy / m) * l / 2, X(x) + (fx / m) * l / 2, Y(y) - (fy / m) * l / 2, opt.color || '#5b8cff', 1.6); });
  const mark = el('circle', { r: 6, fill: 'none', stroke: '#ffb347', 'stroke-width': 2, cx: -50, cy: -50 }); svg.appendChild(mark);
  const probe = (x, y) => {
    const h = 1e-4, d = (g, dx, dy) => (g(x + dx, y + dy) - g(x - dx, y - dy)) / (2 * h);
    const fx = (a, b) => F(a, b)[0], fy = (a, b) => F(a, b)[1];
    const div = d(fx, h, 0) + d(fy, 0, h), curl = d(fy, h, 0) - d(fx, 0, h);
    mark.setAttribute('cx', X(x)); mark.setAttribute('cy', Y(y));
    if (opt.onProbe) opt.onProbe({ x, y, F: F(x, y), div, curl });
  };
  svg.onclick = (e) => { const r = svg.getBoundingClientRect(); probe(((e.clientX - r.left) * W / r.width - W / 2) / s, -((e.clientY - r.top) * H / r.height - H / 2) / s); };
  probe(opt.px ?? 0.6, opt.py ?? 0.4);
}
