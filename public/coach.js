/* Study Coach — floating button + compact window on exercise pages (viewer only).
   Content comes from coach-data.js (window.COACH_DATA, keyed by the catalog number). */
(() => {
  const TABS = [
    { id: 'theory', label: 'Theories', n: 1 },
    { id: 'tips', label: 'Tips', n: 2 },
    { id: 'think', label: 'How to think', n: 3 },
    { id: 'solve', label: 'Line by line', n: 4 },
    { id: 'slides', label: 'Slide maths', n: 5 },
  ];
  // e^{…}, x_θ → real superscripts / subscripts (HTML tags are left alone)
  const fmt = (str) => String(str).split(/(<[^>]+>)/).map((part) => part.startsWith('<') ? part : part
    .replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/\^([^\s{(<,;.)]+)/g, '<sup>$1</sup>')
    .replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/([A-Za-zα-ωΑ-Ω0-9)])_([A-Za-zα-ωΑ-Ω0-9,]+)/g, '$1<sub>$2</sub>')).join('');
  const ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/></svg>';

  let win, fab, body, tabs, data, current;

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } }

  function render(tab) {
    current = tab;
    store('hub.coach.tab', tab);
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    let html = '';
    if (tab === 'theory') {
      html = data.theory.map((t, i) => `<div class="coach-card"><h4><span class="coach-n">${i + 1}</span><span>${t.h}</span></h4>` +
        (t.f ? `<div class="coach-f">${t.f}</div>` : '') + (t.b ? `<p>${t.b}</p>` : '') + '</div>').join('');
    } else if (tab === 'tips') {
      html = '<ul class="coach-tips">' + data.tips.map((t) => t.startsWith('!')
        ? `<li class="trap"><span class="coach-ic" aria-label="Exam trap">!</span><span>${t.slice(1).trim()}</span></li>`
        : `<li><span class="coach-ic" aria-hidden="true">✓</span><span>${t}</span></li>`).join('') + '</ul>';
    } else if (tab === 'solve') {
      html = '<p class="coach-intro">The exercise solved one line at a time — each calculation, then <i>why</i> that line is done.</p>' +
        data.solve.map((part) => `<div class="coach-part"><h4 class="coach-ph">${part.p}</h4><ol class="coach-lines">` +
          part.l.map(([m, e], i) => `<li><span class="coach-ln">${i + 1}</span><div><div class="coach-m">${m}</div>` +
            `<p>${e}</p></div></li>`).join('') + '</ol></div>').join('');
    } else if (tab === 'slides') {
      const EX = window.LECTURE_EXAMPLES || {};
      const groups = [];
      data.slides.forEach((m) => { const g = groups.find((x) => x.topic === m.topic); g ? g.items.push(m) : groups.push({ topic: m.topic, items: [m] }); });
      html = '<p class="coach-intro">The professor’s own example calculations from the slides that use the same maths as this exercise — question, step-by-step solution and result. Click one to open it.</p>' +
        groups.map((g) => `<div class="coach-part"><h4 class="coach-ph">${fmt(g.topic)}</h4>` + g.items.map((m) => {
          const e = EX[m.s]; if (!e) return '';
          const deck = m.s.split('.')[0];
          return `<details class="coach-ex"><summary><span class="coach-exn">slide ${m.s}</span>${fmt(e.t)}</summary>` +
            `<div class="coach-why"><b>Why it matches:</b> ${fmt(m.why)}</div>` +
            (e.q ? `<p class="coach-q"><b>Question:</b> ${fmt(e.q)}</p>` : '') +
            `<ol class="coach-lines">${e.s.map(([mm, w], i) => `<li><span class="coach-ln">${i + 1}</span><div><div class="coach-m">${fmt(mm)}</div>${w ? `<p>${fmt(w)}</p>` : ''}</div></li>`).join('')}</ol>` +
            (e.r ? `<div class="coach-res"><b>Result:</b> ${fmt(e.r)}</div>` : '') +
            `<a class="coach-go" href="/page/lecture-${deck}#s${m.s.replace('.', '-')}">Open slide ${m.s} in Lecture ${deck} →</a></details>`;
        }).join('') + '</div>').join('');
    } else {
      html = '<ol class="coach-steps">' + data.think.map((s, i) =>
        `<li><span class="coach-n">${i + 1}</span><div><h4>${s.h}</h4><p>${s.b}</p></div></li>`).join('') + '</ol>';
    }
    body.innerHTML = html;
    body.scrollTop = 0;
  }

  function open(on) {
    const show = on === undefined ? win.hidden : on;
    win.hidden = !show;
    fab.setAttribute('aria-expanded', String(show));
    fab.classList.toggle('on', show);
    if (show) win.focus();
  }

  function makeDraggable(handle) {
    let sx, sy, sl, st;
    handle.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      const r = win.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; sl = r.left; st = r.top;
      handle.setPointerCapture(e.pointerId);
      document.body.classList.add('coach-dragging');
    });
    handle.addEventListener('pointermove', (e) => {
      if (sx === undefined) return;
      const r = win.getBoundingClientRect();
      const left = Math.min(Math.max(0, sl + e.clientX - sx), innerWidth - r.width);
      const top = Math.min(Math.max(0, st + e.clientY - sy), innerHeight - 40);
      Object.assign(win.style, { left: left + 'px', top: top + 'px', right: 'auto', bottom: 'auto' });
    });
    const end = () => { sx = undefined; document.body.classList.remove('coach-dragging'); };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  function init(page) {
    const all = window.COACH_DATA || {};
    data = all[page.number] || all[String(page.number).replace(/[^0-9]/g, '')];
    if (!data) return false;
    const solve = window.COACH_SOLVE || {};
    data.solve = solve[page.number] || solve[String(page.number).replace(/[^0-9]/g, '')] || [];
    const exs = window.COACH_EXAMPLES || {};
    data.slides = exs[page.number] || exs[String(page.number).replace(/[^0-9]/g, '')] || [];
    const tabList = TABS.filter((t) => (t.id !== 'solve' || data.solve.length) && (t.id !== 'slides' || data.slides.length));

    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'coach-fab';
    fab.title = 'Study coach — theories, tips, how to think, line-by-line solution, matching slide examples (C)';
    fab.setAttribute('aria-haspopup', 'dialog');
    fab.innerHTML = ICON + '<span>Coach</span>';

    win = document.createElement('section');
    win.className = 'coach-win';
    win.hidden = true;
    win.tabIndex = -1;
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', 'Study coach');
    win.innerHTML = `<header class="coach-head" title="Drag to move">
        <div class="coach-ttl"><div class="coach-k">${/^N\d/.test(page.number) ? 'New Exercise ' + String(page.number).slice(1) : 'Exercise ' + page.number} · Study coach</div><div class="coach-t">${data.title}</div></div>
        <button type="button" class="coach-x" aria-label="Close (Esc)" title="Close (Esc)">✕</button></header>
      <nav class="coach-tabs" role="tablist">${tabList.map((t) =>
        `<button type="button" role="tab" data-tab="${t.id}"><b>${t.n}</b>${t.label}</button>`).join('')}</nav>
      <div class="coach-body"></div>`;
    document.body.append(win, fab);
    body = win.querySelector('.coach-body');
    tabs = win.querySelector('.coach-tabs');

    fab.addEventListener('click', () => open());
    win.querySelector('.coach-x').addEventListener('click', () => { open(false); fab.focus(); });
    tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) render(b.dataset.tab); });
    win.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const i = tabList.findIndex((t) => t.id === current);
        render(tabList[(i + (e.key === 'ArrowRight' ? 1 : tabList.length - 1)) % tabList.length].id);
        e.stopPropagation();
      }
    });
    makeDraggable(win.querySelector('.coach-head'));
    const saved = store('hub.coach.tab');
    render(tabList.some((t) => t.id === saved) ? saved : 'theory');
    return true;
  }

  window.Coach = {
    init,
    toggle: () => fab && open(),
    isOpen: () => !!win && !win.hidden,
    close: () => win && open(false),
    // Hide the button while a page's own full-screen window (twist solution) is open.
    setCovered: (on) => fab && fab.classList.toggle('covered', on),
  };
})();
