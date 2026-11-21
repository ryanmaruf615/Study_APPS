/* Learning layer for the lecture pages:
   1) "In simple words" boxes (lecture-easy.js)   2) definitions with tooltips + a definitions panel (lecture-terms.js)
   3) interactive visuals (lecture-viz.js)          4) on/off toggles in the top bar.  Runs after the page content exists. */
(() => {
  const TERMS = window.LECTURE_TERMS || [], EASY = window.LECTURE_EASY || {}, VIZ = window.LECTURE_VIZ || {};
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
  // x^{…}, x^a, x_{…}, x_abc → real superscripts/subscripts (HTML tags inside the text are left alone)
  const fmt = (str) => String(str).split(/(<[^>]+>)/).map((part) => part.startsWith('<') ? part : part
    .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/\^([^\s{(<,;.)]+)/g, '<sup>$1</sup>')
    .replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/([A-Za-zα-ωΑ-Ω0-9)])_([A-Za-zα-ωΑ-Ω0-9,]+)/g, '$1<sub>$2</sub>')).join('');
  const link = (n) => `/page/lecture-${n.split('.')[0]}#s${n.replace('.', '-')}`;

  // 1) "In simple words" under each slide that has one
  document.querySelectorAll('.sl[data-s]').forEach((card) => {
    const t = EASY[card.dataset.s];
    if (!t) return;
    const d = document.createElement('div');
    d.className = 'easy';
    // an entry is either a string or { t: 'paragraphs separated by a blank line', ex: 'an everyday / number example' }
    const o = typeof t === 'string' ? { t } : t;
    const paras = (s) => s.split(/\n\n+/).map((x) => `<p>${fmt(x)}</p>`).join('');
    d.innerHTML = `<span class="lbl">In simple words</span>${paras(o.t)}` +
      (o.ex ? `<div class="easy-ex"><span class="exl">Example</span>${paras(o.ex)}</div>` : '');
    card.appendChild(d);
  });

  // 2) Definitions: first occurrence of each term per slide card becomes a dotted, explainable word
  const keys = [];
  TERMS.forEach((t, i) => t.k.forEach((k) => keys.push([k, i])));
  keys.sort((a, b) => b[0].length - a[0].length);
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp('(?<![\\p{L}\\p{N}])(' + keys.map((k) => escRe(k[0])).join('|') + ')(?![\\p{L}\\p{N}])', 'giu');
  const idx = new Map(keys.map(([k, i]) => [k.toLowerCase(), i]));
  const used = new Set();
  document.querySelectorAll('.sl[data-s]').forEach((card) => {
    const seen = new Set();
    card.querySelectorAll('p, li, td, h3').forEach((el) => {
      if (el.closest('.eq, .easy, .shot, .sl-n, .warn')) return;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) if (!n.parentElement.closest('.term, .nvec, .nhat, .nul, sub, sup, a')) nodes.push(n);
      nodes.forEach((node) => {
        const txt = node.data;
        re.lastIndex = 0;
        let m, last = 0, frag = null;
        while ((m = re.exec(txt))) {
          const i = idx.get(m[1].toLowerCase());
          if (i === undefined || seen.has(i)) continue;
          seen.add(i); used.add(i);
          frag = frag || document.createDocumentFragment();
          frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
          const sp = document.createElement('span');
          sp.className = 'term'; sp.tabIndex = 0; sp.dataset.t = i; sp.textContent = m[1];
          frag.appendChild(sp);
          last = m.index + m[1].length;
        }
        if (frag) { frag.appendChild(document.createTextNode(txt.slice(last))); node.replaceWith(frag); }
      });
    });
  });

  const tip = document.createElement('div');
  tip.id = 'termtip';
  document.body.appendChild(tip);
  let pinned = null;
  function showTip(el) {
    const t = TERMS[el.dataset.t];
    tip.innerHTML = `<b>${fmt(t.t)}</b>${fmt(t.d)}<br><a href="${link(t.s)}" target="_top">defined on slide ${t.s} →</a>`;
    tip.style.display = 'block';
    const r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    const x = Math.min(Math.max(8, r.left), innerWidth - tw - 8);
    let y = r.bottom + 8;
    if (y + th > innerHeight - 8) y = r.top - th - 8;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  document.addEventListener('mouseover', (e) => {
    const el = e.target.closest('.term');
    if (el) showTip(el); else if (!pinned && !e.target.closest('#termtip')) tip.style.display = 'none';
  });
  document.addEventListener('focusin', (e) => { const el = e.target.closest('.term'); if (el) showTip(el); });
  document.addEventListener('click', (e) => {
    const el = e.target.closest('.term');
    if (el) { pinned = el; showTip(el); } else if (!e.target.closest('#termtip')) { pinned = null; tip.style.display = 'none'; }
  });
  addEventListener('scroll', () => { if (pinned) showTip(pinned); else tip.style.display = 'none'; }, { passive: true });

  // 3) "Definitions" panel at the top with every term used in this lecture
  const nav = document.querySelector('nav.toc');
  if (nav && used.size) {
    const num = (s) => s.split('.').map(Number);
    const list = [...used].map((i) => TERMS[i]).sort((a, b) => { const [a1, a2] = num(a.s), [b1, b2] = num(b.s); return a1 - b1 || a2 - b2; });
    const p = document.createElement('details');
    p.className = 'terms-panel'; p.id = 'terms';
    p.innerHTML = `<summary>Definitions — ${list.length} key terms of this lecture, explained simply (or hover / tap any dotted word in the text)</summary>` +
      `<div class="terms-grid">${list.map((t) => `<div><b>${fmt(t.t)}</b>${fmt(t.d)} <a href="${link(t.s)}" target="_top">slide ${t.s}</a></div>`).join('')}</div>`;
    nav.after(p);
    const a = document.createElement('a');
    a.href = '#terms'; a.textContent = 'Definitions';
    a.addEventListener('click', () => { p.open = true; });
    nav.insertBefore(a, nav.querySelector('button'));
  }

  // 3b) Worked solutions for the professor's examples + an "Examples" list
  const EX = window.LECTURE_EXAMPLES || {};
  const exList = [];
  document.querySelectorAll('.sl[data-s]').forEach((card) => {
    const e = EX[card.dataset.s];
    if (!e) return;
    exList.push([card.dataset.s, fmt(e.t)]);
    const d = document.createElement('details');
    d.className = 'worked';
    d.innerHTML = `<summary><span class="lbl">Worked solution</span>${fmt(e.t)} <i>(${e.s.length} steps — click to open)</i></summary>` +
      (e.q ? `<p class="wq"><b>Task:</b> ${fmt(e.q)}</p>` : '') +
      `<ol>${e.s.map(([m, why]) => `<li><div class="wm">${fmt(m)}</div>${why ? `<div class="ww">${fmt(why)}</div>` : ''}</li>`).join('')}</ol>` +
      (e.r ? `<div class="wr"><b>Result:</b> ${fmt(e.r)}</div>` : '');
    const easy = card.querySelector('.easy');
    easy ? card.insertBefore(d, easy) : card.appendChild(d);
  });
  if (nav && exList.length) {
    const p = document.createElement('details');
    p.className = 'terms-panel'; p.id = 'examples';
    p.innerHTML = `<summary>Examples — ${exList.length} worked solutions of the professor’s examples in this lecture</summary><ol class="ex-list">` +
      exList.map(([n, t]) => `<li><a href="#s${n.replace('.', '-')}" data-n="${n}">slide ${n}</a> ${t}</li>`).join('') + '</ol>';
    (document.getElementById('terms') || nav).after(p);
    p.addEventListener('click', (ev) => { const a = ev.target.closest('a[data-n]'); if (!a) return; ev.preventDefault();
      const card = document.querySelector(`.sl[data-s="${a.dataset.n}"]`); const w = card.querySelector('.worked'); if (w) w.open = true; card.scrollIntoView({ behavior: 'smooth' }); });
    const a = document.createElement('a'); a.href = '#examples'; a.textContent = 'Examples';
    a.addEventListener('click', () => { p.open = true; });
    nav.insertBefore(a, nav.querySelector('button'));
  }

  // 3c) "Practice from the books": every book example/problem that uses this slide (lecture-books.js, built by tools/build_books.py)
  const BOOKS = window.LECTURE_BOOKS || {};
  const bkList = [];
  document.querySelectorAll('.sl[data-s]').forEach((card) => {
    const items = BOOKS[card.dataset.s];
    if (!items || !items.length) return;
    bkList.push([card.dataset.s, items.length]);
    const authors = [...new Set(items.map((i) => i.b.split(' ')[0]))].join(', ');
    const d = document.createElement('details');
    d.className = 'bookbox';
    d.innerHTML = `<summary><span class="lbl">Practice from the books</span>${items.length} ${items.length === 1 ? 'item' : 'items'} that use this slide <i>(${authors} — click to open)</i></summary>` +
      `<ul>${items.map((i) => `<li><a href="${i.u}" target="_top"><span class="bkn">${i.n}</span>${i.b}</a> <span class="bkt">${fmt(i.t)}</span>${i.x ? ' <span class="bkx" title="needs something beyond the slides — marked on the book page">&#9888;</span>' : ''}</li>`).join('')}</ul>` +
      '<p class="bkh">Opens the book page at that item — the question is restated, the solution uses the slide formulas.</p>';
    card.appendChild(d);
  });
  if (nav && bkList.length) {
    const total = bkList.reduce((a, [, c]) => a + c, 0);
    const p = document.createElement('details');
    p.className = 'terms-panel'; p.id = 'bookpractice';
    p.innerHTML = `<summary>Book practice — ${total} examples and problems from the textbooks, linked to ${bkList.length} slides of this lecture</summary><ol class="ex-list">` +
      bkList.map(([n, c]) => `<li><a href="#s${n.replace('.', '-')}" data-n="${n}">slide ${n}</a> ${c} ${c === 1 ? 'item' : 'items'}</li>`).join('') + '</ol>';
    (document.getElementById('examples') || document.getElementById('terms') || nav).after(p);
    p.addEventListener('click', (ev) => { const a = ev.target.closest('a[data-n]'); if (!a) return; ev.preventDefault();
      const card = document.querySelector(`.sl[data-s="${a.dataset.n}"]`); const b = card.querySelector('.bookbox'); if (b) b.open = true; card.scrollIntoView({ behavior: 'smooth' }); });
    const a = document.createElement('a'); a.href = '#bookpractice'; a.textContent = 'Book practice';
    a.addEventListener('click', () => { p.open = true; });
    nav.insertBefore(a, nav.querySelector('button'));
  }

  // 4) Interactive visuals under the matching slides
  Object.keys(VIZ).forEach((n) => {
    const card = document.querySelector(`.sl[data-s="${n}"]`);
    if (card) { try { VIZ[n](card); } catch (err) { console.error('viz ' + n, err); } }
  });

  // 5) on/off switches in the top bar
  if (nav) {
    const mk = (cls, label, key) => {
      const l = document.createElement('label');
      l.className = 'learn-tg';
      l.innerHTML = `<input type="checkbox"> ${label}`;
      const c = l.querySelector('input');
      c.checked = store(key) !== '0';
      document.body.classList.toggle(cls, !c.checked);
      c.addEventListener('change', () => { document.body.classList.toggle(cls, !c.checked); store(key, c.checked ? '1' : '0'); });
      nav.insertBefore(l, nav.querySelector('button'));
    };
    if (document.querySelector('.figs')) mk('no-figs', 'Figures', 'lec.figs');
    if (document.querySelector('script[src="/assets/v3d/index.js"]')) mk('no-3d', '3D models', 'lec.3d');
    mk('no-easy', 'Simple words', 'lec.easy');
    mk('no-viz', 'Visuals', 'lec.viz');
    mk('no-books', 'Book practice', 'lec.books');
  }
})();
