// Field Theory Study Hub — 3D models under the slide figures of the lecture pages.
// SCENES: the 14 models (one file each in ./scenes/). PLACES: which slides show which model, and the settings the
// model opens with on that slide (keys = the model's slider / button keys). A model is only loaded when the student
// opens it, so a missing or broken scene can never break a lecture page.
const SCENES = {
  // 3D versions of the slide sketches themselves (same arrows / labels as the picture)
  chargesFig: { file: 'f1-26-charges-figure.js', title: 'The slide sketch in 3D — field lines / field arrows of + and − charges' },
  dielFig: { file: 'f1-30-dielectric-figure.js', title: 'The slide sketch in 3D — capacitor with a dielectric: free and bound charges' },
  fluxFig: { file: 'f1-40-flux-figure.js', title: 'The slide sketch in 3D — closed flux lines / induced voltage in a loop' },
  temFig: { file: 'f2-09-tem-figure.js', title: 'The slide sketch in 3D — TEM wave: E and H sheets' },
  normalFig: { file: 'f3-02-normal-figure.js', title: 'The slide sketch in 3D — E, H, k of incident, reflected and transmitted wave' },
  obliqueFig: { file: 'f3-14-oblique-figure.js', title: 'The slide sketch in 3D — oblique incidence: E, H, k and the angles φi, φr, φt' },
  platesFig: { file: 'f4-05-plates-figure.js', title: 'The slide sketch in 3D — parallel plates, E between them / bouncing plane wave' },
  rectFig: { file: 'f5-13-rect-figure.js', title: 'The slide sketch in 3D — rectangular guide a × b and the half-waves m, n' },
  antCoords: { file: 'f7-41-antenna-coords.js', title: 'The slide sketch in 3D — antenna geometry: r, θ, φ, dipoles' },
  groundFig: { file: 'f9-18-ground-figure.js', title: 'The slide sketch in 3D — dipole above a perfect ground, direct and reflected wave' },
  apertureFig: { file: 'f9-27-aperture-figure.js', title: 'The slide sketch in 3D — aperture a × b with I(x), I(y)' },
  // field / pattern models
  ampere: { file: 's1-53-ampere.js', title: 'Ampère’s law — the magnetic field H around a current I' },
  tem: { file: 's2-10-tem-wave.js', title: 'TEM plane wave — E, H and S in 3D' },
  pol: { file: 's2-21-polarization.js', title: 'Polarization from the Jones vector — linear, circular, elliptical' },
  lossy: { file: 's2-30-lossy-wave.js', title: 'Wave in a lossy medium — α, β and the skin depth δ' },
  normal: { file: 's3-04-normal-incidence.js', title: 'Normal incidence — r, t and the standing wave (dielectric or PEC)' },
  oblique: { file: 's3-19-oblique-incidence.js', title: 'Oblique incidence — Snell, Fresnel r/t, Brewster and critical angle (TE / TM)' },
  pp: { file: 's4-16-parallel-plate.js', title: 'Parallel-plate waveguide — TEm / TMm fields, cut-off and kz' },
  rect: { file: 's5-14-rect-waveguide.js', title: 'Rectangular waveguide — E-field of TEmn / TMmn, cut-off frequencies' },
  dipole: { file: 's7-45-hertzian-dipole.js', title: 'Hertzian dipole — 3D radiation pattern and the radiated E-field' },
  lobeFig: { file: 'f7-29-lobe-pattern.js', title: 'The slide pattern in 3D — major lobe, side lobes, minor lobes, back lobe, HPBW and FNBW' },
  array: { file: 's8-28-linear-array.js', title: 'Linear phased array — 3D array factor, beam steering, grating lobes' },
  planar: { file: 's8-31-planar-array.js', title: '2D phased array — steer the beam in θ and φ' },
  finite: { file: 's9-08-finite-dipole.js', title: 'Finite-length dipole — 3D pattern and current vs. length l' },
  image: { file: 's9-20-image-theory.js', title: 'Dipole above a perfect ground — image theory, pattern vs. height' },
  aperture: { file: 's9-35-aperture.js', title: 'Rectangular aperture — 3D pattern, uniform vs. TE10, beamwidth and D0' },
};

// [slides, scene, settings, note shown after the title] — a slide can have several (shown in this order)
const PLACES = [
  [['1.25', '1.26', '1.28'], 'chargesFig', { view: 'lines', sign: -1, q: 1, planes: 'plane' }, 'Fig. 1.26'],
  [['1.27'], 'chargesFig', { view: 'lines', sign: -1, q: 2.5, planes: 'plane' }, 'Fig. 1.27 small vs large charge'],
  [['1.29', '1.30', '1.31', '1.32', '1.33', '1.34'], 'dielFig', { U: 0.8, er: 4 }, 'Fig. 1.30 / 1.34'],
  [['1.37', '1.39', '1.40', '1.41'], 'fluxFig', { view: 'closed' }, 'Fig. 1.40'],
  [['1.46', '1.47', '1.48'], 'fluxFig', { view: 'faraday' }, 'Fig. 1.48'],
  [['2.8', '2.9', '2.10'], 'temFig', { tilt: 0, showH: true }, 'Fig. 2.9 / 2.10'],
  [['3.1', '3.2', '3.3', '3.4'], 'normalFig', { m: 'd', er2: 4 }],
  [['3.5', '3.6'], 'normalFig', { m: 'pec' }, 'perfect conductor'],
  [['3.11'], 'obliqueFig', { pol: 'TM', ai: 40, n1: 1, n2: Math.sqrt(5), pl: true }, 'plane of incidence'],
  [['3.12', '3.18'], 'obliqueFig', { pol: 'TE', ai: 40, n1: 1, n2: Math.sqrt(5), pl: false }, 'TE'],
  [['3.13', '3.14', '3.15', '3.16', '3.17', '3.19'], 'obliqueFig', { pol: 'TM', ai: 40, n1: 1, n2: Math.sqrt(5), pl: false }, 'TM'],
  [['3.20'], 'obliqueFig', { pol: 'TE', ai: 45, n1: 1.5, n2: 1, pl: false }, 'glass → air beyond the critical angle'],
  [['3.21'], 'obliqueFig', { pol: 'TM', ai: 65.9, n1: 1, n2: Math.sqrt(5), pl: false }, 'TM at the Brewster angle'],
  [['3.22'], 'obliqueFig', { pol: 'TE', ai: 65.9, n1: 1, n2: Math.sqrt(5), pl: false }, 'TE at the same angle'],
  [['4.1', '4.5', '4.22'], 'platesFig', { view: 'tem' }, 'Fig. 4.5'],
  [['4.6', '4.8', '4.9', '4.11', '4.12', '4.13', '4.19'], 'platesFig', { view: 'zig', m: 1, ff: 1.6 }, 'Fig. 4.9 / 4.11'],
  [['5.1', '5.2', '5.3', '5.6', '5.7', '5.13'], 'rectFig', { view: 'waves', type: 'TE', m: 4, n: 2, ratio: 2 }, 'Fig. 5.6 / 5.13'],
  [['5.10', '5.11', '5.12', '5.14'], 'rectFig', { view: 'E', type: 'TE', m: 1, n: 0, ratio: 2 }, 'Fig. 5.14 · TE10'],
  [['5.19', '5.20', '5.21', '5.22', '5.23', '5.24'], 'rectFig', { view: 'H', type: 'TM', m: 1, n: 1, ratio: 2 }, 'Fig. 5.24 · TM11'],
  [['7.16', '7.17', '7.19', '7.20', '7.35'], 'antCoords', { view: 'sph', th: 50, ph: 40, dth: 12 }, 'Fig. 7.16 surface element dA'],
  [['7.41', '7.42', '7.43', '7.44'], 'antCoords', { view: 'dip', th: 60, ph: 50 }, 'Fig. 7.41 Hertzian dipole'],
  [['8.8', '8.9'], 'antCoords', { view: 'two', th: 60, ph: 50, d: 0.5 }, 'Fig. 8.8 two dipoles'],
  [['8.16', '8.17', '8.18'], 'antCoords', { view: 'array', th: 60, ph: 50, d: 0.5, N: 3 }, 'Fig. 8.17 linear array'],
  [['9.16', '9.17', '9.18', '9.20', '9.21', '9.22', '9.24'], 'groundFig', { h: 2, th: 80, img: false }, 'Fig. 9.18'],
  [['9.19'], 'groundFig', { h: 2, th: 80, img: true }, 'Fig. 9.19 image'],
  [['9.26', '9.27', '9.28', '9.33', '9.34'], 'apertureFig', { dist: 'te10' }, 'Fig. 9.27 / 9.28'],
  [['9.29', '9.30', '9.31'], 'apertureFig', { dist: 'uni' }, 'uniform'],
  [['1.49', '1.50', '1.52', '1.53'], 'ampere', {}],
  [['2.8', '2.9', '2.10', '2.11', '2.12', '2.14', '2.15'], 'tem', { er: 1 }],
  [['2.17'], 'tem', { er: 4 }, 'εr = 4: shorter λ, slower v'],
  [['2.18', '2.21'], 'pol', { A: 1, B: 0.5, d: -90 }, 'elliptical'],
  [['2.19'], 'pol', { A: 1, B: 0, d: 0 }, 'linear'],
  [['2.20'], 'pol', { A: 1, B: 1, d: -90 }, 'right-hand circular (1, −j)'],
  [['2.22', '2.27', '2.28', '2.30', '2.31'], 'lossy', { f: 1e8, er: 4, sig: 1e-2 }],
  [['2.29'], 'lossy', { f: 1e8, er: 81, sig: 4 }, 'sea water'],
  [['2.32'], 'lossy', { f: 1e8, er: 1, sig: 5.8e7 }, 'copper: skin effect'],
  [['3.1', '3.2', '3.3', '3.4'], 'normal', { m: 'd', er2: 4 }],
  [['3.5', '3.6'], 'normal', { m: 'pec' }, 'perfect conductor (PEC)'],
  [['3.11', '3.14', '3.15', '3.16', '3.17', '3.19'], 'oblique', { pol: 'TM', ai: 40, n1: 1, n2: Math.sqrt(5) }, 'TM'],
  [['3.12', '3.18'], 'oblique', { pol: 'TE', ai: 40, n1: 1, n2: Math.sqrt(5) }, 'TE'],
  [['3.13'], 'oblique', { pol: 'TM', ai: 40, n1: 1, n2: Math.sqrt(5) }, 'TM'],
  [['3.20'], 'oblique', { pol: 'TE', ai: 45, n1: 1.5, n2: 1 }, 'glass → air beyond the critical angle'],
  [['3.21'], 'oblique', { pol: 'TM', ai: 65.9, n1: 1, n2: Math.sqrt(5) }, 'TM at the Brewster angle'],
  [['3.22'], 'oblique', { pol: 'TE', ai: 65.9, n1: 1, n2: Math.sqrt(5) }, 'TE at the same angle: r ≠ 0'],
  [['4.5', '4.11', '4.12', '4.14', '4.15', '4.16', '4.17', '4.18', '4.19'], 'pp', { type: 'TE', m: 1, b: 3, f: 8 }, 'TE1'],
  [['4.20', '4.21', '4.23'], 'pp', { type: 'TM', m: 1, b: 3, f: 8 }, 'TM1'],
  [['4.22'], 'pp', { type: 'TM', m: 0, b: 3, f: 4 }, 'TM0 = TEM'],
  [['5.1', '5.2', '5.12', '5.13', '5.14', '5.15', '5.16', '5.17', '5.18'], 'rect', { type: 'TE', m: 1, n: 0, a: 6, b: 3, f: 4 }, 'TE10'],
  [['5.20', '5.22', '5.23', '5.24'], 'rect', { type: 'TM', m: 1, n: 1, a: 6, b: 3, f: 7 }, 'TM11'],
  [['7.26', '7.29', '7.30', '7.31', '7.32', '7.33'], 'lobeFig', {}, 'Fig. 7.29 / 7.30'],
  [['7.27', '7.41', '7.43', '7.44', '7.45', '7.47', '7.48'], 'dipole', {}],
  [['8.8', '8.9', '8.10', '8.13'], 'array', { N: 2, d: 0.5, a: 0, el: 'dip' }, 'two dipoles'],
  [['8.16', '8.17', '8.18', '8.22', '8.23', '8.24'], 'array', { N: 6, d: 0.5, a: 0, el: 'iso' }, 'N = 6, broadside'],
  [['8.26', '8.27', '8.28', '8.29', '8.30'], 'array', { N: 8, d: 0.5, a: -90, el: 'iso' }, 'phased: steered'],
  [['8.31', '8.32', '8.35', '8.36', '8.37'], 'planar', { N: 8, d: 0.5, t0: 30, p0: 45 }],
  [['9.1', '9.6', '9.7', '9.8', '9.10', '9.11', '9.12', '9.13'], 'finite', { l: 0.5 }, 'l = λ/2'],
  [['9.9'], 'finite', { l: 1.25 }, 'l = 1.25λ'],
  [['9.16', '9.17', '9.18', '9.19', '9.20', '9.21', '9.22', '9.24'], 'image', { h: 0.25 }],
  [['9.23'], 'image', { h: 0.05 }, 'dipole very close to the ground'],
  [['9.26', '9.27', '9.28', '9.29', '9.30', '9.31', '9.32'], 'aperture', { a: 4, b: 4, dist: 'uni' }, 'uniform'],
  [['9.33', '9.34', '9.35', '9.36'], 'aperture', { a: 2, b: 1, dist: 'te10' }, 'TE10'],
  [['9.37', '9.38', '9.39', '9.40', '9.41'], 'aperture', { a: 5, b: 4, dist: 'te10' }, 'large TE10 aperture (horn mouth)'],
];

const REGISTRY = {};
for (const [slides, scene, preset, note] of PLACES) {
  for (const s of slides) {
    const base = SCENES[scene];
    (REGISTRY[s] = REGISTRY[s] || []).push({ file: base.file, title: base.title + (note ? ` · ${note}` : ''), preset });
  }
}

const css = `
.v3d{margin:12px 0 4px;border:1px solid #2b4366;border-radius:12px;background:#0f1726;overflow:hidden}
.v3d-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 12px}
.v3d-badge{font:700 11px/1 var(--mono,monospace);background:linear-gradient(135deg,#1fdccf,#4b86ff);color:#06101c;border-radius:6px;padding:5px 7px}
.v3d-title{flex:1;min-width:180px;color:var(--ink,#e6ebf3);font-weight:600;font-size:14.5px}
.v3d-open{background:linear-gradient(135deg,#1fdccf,#4b86ff);border:0;color:#06101c;border-radius:8px;padding:6px 12px;font:700 12.5px var(--mono,monospace);cursor:pointer}
.v3d-open.on{background:#263042;color:var(--ink,#e6ebf3)}
.v3d-body{border-top:1px solid #2b4366}
.v3d-body[hidden]{display:none}
.v3d-stage{position:relative;background:#0c1220;line-height:0;cursor:grab}
.v3d-stage:active{cursor:grabbing}
.v3d-hint{position:absolute;left:10px;top:8px;font:11.5px/1.3 var(--mono,monospace);color:#8796ad;pointer-events:none;line-height:1.3}
.v3d-bar{display:flex;gap:8px;padding:8px 12px 0;flex-wrap:wrap}
.v3d-bar button,.v3d-btns button{background:#1b2330;border:1px solid #263042;color:#dfe6f2;border-radius:7px;padding:4px 10px;font:12px var(--mono,monospace);cursor:pointer}
.v3d-bar button:hover,.v3d-btns button:hover{border-color:#5fd0bd}
.v3d-ctl{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:6px 18px;padding:10px 12px 4px}
.v3d-row{display:flex;align-items:center;gap:8px;font:12.5px/1.3 Inter,system-ui,sans-serif;color:#b5c0cf}
.v3d-l{flex:none;min-width:92px}
.v3d-row input[type=range]{flex:1;min-width:80px;accent-color:#1fdccf}
.v3d-v{flex:none;min-width:66px;text-align:right;font:12px var(--mono,monospace);color:#f5c451}
.v3d-seg{display:flex;flex-wrap:wrap;gap:4px}
.v3d-seg button{background:#1b2330;border:1px solid #263042;color:#b5c0cf;border-radius:6px;padding:3px 8px;font:12px var(--mono,monospace);cursor:pointer}
.v3d-seg button.on{background:#1fdccf;color:#06101c;border-color:#1fdccf;font-weight:700}
.v3d-row{min-width:0}
.v3d-chk{cursor:pointer;grid-column:1/-1}.v3d-chk input{accent-color:#1fdccf}.v3d-chk .v3d-l{min-width:0;white-space:normal}
.v3d-btns{display:flex;gap:6px;flex-wrap:wrap;grid-column:1/-1}
.v3d-out{padding:6px 12px 12px;font:13px/1.7 var(--mono,monospace);color:#dfe6f2}
.v3d-out .k{color:#8796ad}.v3d-out b{color:#f5c451;font-weight:600}.v3d-out .e{color:#ff8a8a}.v3d-out .h{color:#7cb8ff}.v3d-out .s{color:#ffd23f}
.v3d-out .w{color:#ffb4b4}
.v3d-err{padding:12px;color:#ffb4b4;font:13px var(--mono,monospace)}
body.no-3d .v3d{display:none}
@media print{.v3d{display:none}}`;

function init() {
  const cards = document.querySelectorAll('.sl[data-s]');
  if (!cards.length) return;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  let active = null; // { panel, api }

  function close(entry) {
    if (!entry) return;
    try { entry.api && entry.api.dispose(); } catch (e) { console.error(e); }
    const b = entry.panel.querySelector('.v3d-body');
    b.hidden = true;
    const btn = entry.panel.querySelector('.v3d-open');
    btn.classList.remove('on');
    btn.textContent = '▶ Open 3D model';
    if (active === entry) active = null;
  }

  for (const card of cards) {
    const list = REGISTRY[card.dataset.s];
    if (!list) continue;
    // right under the slide's figures (added by the page script), else under the slide's equations / text
    const figs = card.querySelector('.figs');
    let after = figs || [...card.querySelectorAll(':scope > .eq, :scope > p, :scope > .tw, :scope > ul, :scope > .shot')].pop();
    for (const def of list) addPanel(card, def);

    function addPanel(card, def) {
    const panel = document.createElement('div');
    panel.className = 'v3d';
    panel.innerHTML = `
      <div class="v3d-head"><span class="v3d-badge">3D</span><span class="v3d-title">${def.title}</span><button type="button" class="v3d-open">▶ Open 3D model</button></div>
      <div class="v3d-body" hidden>
        <div class="v3d-stage"><span class="v3d-hint">drag = rotate · right-drag = move · scroll = zoom</span></div>
        <div class="v3d-bar"></div><div class="v3d-ctl"></div><div class="v3d-out"></div>
      </div>`;
    if (after) after.after(panel); else card.appendChild(panel);
    after = panel;
    const entry = { panel, api: null };
    panel.querySelector('.v3d-open').addEventListener('click', async () => {
      if (active === entry) { close(entry); return; }
      close(active);
      active = entry;
      const btn = panel.querySelector('.v3d-open');
      btn.classList.add('on');
      btn.textContent = '✕ Close 3D model';
      const body = panel.querySelector('.v3d-body');
      body.hidden = false;
      try {
        const eng = await import('./engine.js');
        const mod = await import(`./scenes/${def.file}`);
        if (active !== entry) return;
        entry.api = eng.createStage(panel, mod.camera || {});
        mod.default(entry.api, eng);
        for (const [k, val] of Object.entries(def.preset || {})) entry.api.setValue(k, val);
        entry.api.refresh();
      } catch (err) {
        console.error('[3D]', err);
        body.querySelector('.v3d-out').innerHTML = `<div class="v3d-err">This 3D model could not be loaded (${String(err && err.message || err)}). The rest of the page is not affected.</div>`;
      }
    });
    }
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
