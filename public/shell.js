// Left sidebar menu shared by the dashboard (index.html) and the page viewer (viewer.html).
// Layout: two columns — this menu on the left, the view on the right.
// Shell.mount({ active }) draws the frame at once; Shell.setData(data) fills the menu once /api/pages has loaded.

const Shell = (() => {
  const { esc, ICONS, store } = Hub;
  const SHORT = { lectures: 'Lecture slides', newexercises: 'New exercises', cheatsheet: 'Cheat sheet', exercises: 'Exercises', books: 'Book', guides: 'Exam guides', concepts: 'Concepts', reference: 'Reference', other: 'Other' };
  const SS = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch { return null; } };
  const narrow = () => matchMedia('(max-width: 900px)').matches;
  let side, nav, data = null, active = null, filter = '';

  const ic = {
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
    exercises: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6l1 2h3v14H5V6h3z"/><path d="m9 13 2 2 4-4"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10-6.5z"/></svg>',
  };
  const catIcon = (id) => (id === 'exercises' || id === 'newexercises' ? ic.exercises : ICONS[id] || ICONS.other);

  function openMap() { return store.get('hub.side.open', {}); }
  function isOpen(id) {
    if (filter) return true;
    const m = openMap();
    if (id in m) return m[id];
    return active ? id === active.category : id === 'lectures' || id === 'newexercises' || id === 'cheatsheet' || id === 'exercises';
  }
  function setOpen(id, on) { const m = openMap(); m[id] = on; store.set('hub.side.open', m); }

  function mount(opts = {}) {
    side = document.getElementById('side');
    side.innerHTML = `
      <div class="side-brand">
        <a class="side-home" href="/" title="Overview">
          <span class="side-logo">${ICONS.logo}</span>
          <span><b>Field Theory</b><small>Study Hub</small></span>
        </a>
        <button class="icon-btn side-theme" id="side-theme" type="button" aria-label="Toggle theme"></button>
      </div>
      <nav class="side-nav" id="side-nav" aria-label="All pages"><div class="side-empty">Loading menu…</div></nav>
      <div class="side-foot" id="side-foot" hidden></div>`;
    nav = document.getElementById('side-nav');
    Hub.bindThemeButton(document.getElementById('side-theme'));
    nav.addEventListener('click', (e) => {
      const h = e.target.closest('.side-h');
      if (!h) return;
      const sec = h.parentElement;
      const on = !sec.classList.contains('open');
      sec.classList.toggle('open', on);
      h.setAttribute('aria-expanded', String(on));
      if (!filter) setOpen(sec.dataset.cat, on);
    });
    let t = null;
    nav.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => SS('hub.side.scroll', String(nav.scrollTop)), 120); }, { passive: true });
    const scrim = document.getElementById('side-scrim');
    if (scrim) scrim.addEventListener('click', () => close());
    if (store.get('hub.side.hidden', false)) document.body.classList.add('side-hidden');
    if (opts.active !== undefined) active = opts.active;
  }

  function render() {
    if (!data) return;
    const { pages, categories } = data;
    const seen = store.get('hub.seen', {});
    const match = (p) => !filter || `${p.title} ${p.number || ''} ${p.description || ''} ${(p.tags || []).join(' ')}`.toLowerCase().includes(filter);
    const secs = categories.map((c) => {
      const items = pages.filter((p) => p.category === c.id && match(p));
      if (!items.length) return '';
      const open = isOpen(c.id);
      return `<div class="side-sec cat-${esc(c.id)}${open ? ' open' : ''}" data-cat="${esc(c.id)}">
        <button class="side-h" type="button" aria-expanded="${open}" title="${esc(c.name)}">${catIcon(c.id)}<span class="l">${esc(SHORT[c.id] || c.name)}</span><span class="cnt">${items.length}</span><span class="chev">${ic.chev}</span></button>
        <div class="side-items">${items.map((p, i) => (p.group && p.group !== (items[i - 1] || {}).group ? `<div class="side-sub">${esc(p.group)}</div>` : '') + `<a class="side-link${active && p.slug === active.slug ? ' active' : ''}" href="/page/${esc(p.slug)}" title="${esc(Hub.label(p, categories).prefix + p.title)}">` +
          `<span class="n">${esc(Hub.shortNum(p))}</span><span class="t">${esc(p.title)}</span>${seen[p.slug] ? '<i class="seen"></i>' : ''}</a>`).join('')}</div>
      </div>`;
    }).join('');
    nav.innerHTML = `<a class="side-top${active ? '' : ' active'}" href="/">${ic.grid}<span>Overview</span></a>` +
      (secs || '<div class="side-empty">No page matches.</div>');
  }

  // Bottom-left "Continue" card: the last page you opened (other than the one on screen).
  function renderCard() {
    const foot = document.getElementById('side-foot');
    const recent = store.get('hub.recent', []).map((s) => data.pages.find((p) => p.slug === s)).filter(Boolean);
    const prev = recent.find((p) => !active || p.slug !== active.slug);
    const next = prev || data.pages[0];
    if (!next) { foot.hidden = true; return; }
    const label = prev ? (active ? 'Previously opened' : 'Continue reading') : 'Start here';
    foot.innerHTML = `<div class="k">${label}</div><div class="t" title="${esc(next.title)}">${esc(next.title)}</div>
      <a class="side-cta" href="/page/${esc(next.slug)}"><span>${prev ? 'Continue' : 'Open'}</span>${ic.play}</a>`;
    foot.hidden = false;
  }

  function setData(d, activeSlug) {
    data = d;
    if (activeSlug !== undefined) active = d.pages.find((p) => p.slug === activeSlug) || null;
    if (active) setOpen(active.category, true);
    render();
    renderCard();
    // Keep the menu where it was; on a page make sure its own entry is visible.
    const y = +SS('hub.side.scroll');
    if (y) nav.scrollTop = y;
    const a = nav.querySelector('.side-link.active');
    if (a) {
      const r = a.getBoundingClientRect(), n = nav.getBoundingClientRect();
      if (r.top < n.top || r.bottom > n.bottom) a.scrollIntoView({ block: 'center' });
    }
  }

  function open() { document.body.classList.add('side-open'); }
  function close() { document.body.classList.remove('side-open'); }
  function toggle() {
    if (narrow()) { document.body.classList.toggle('side-open'); return; }
    const hidden = document.body.classList.toggle('side-hidden');
    store.set('hub.side.hidden', hidden);
  }
  function refresh() { if (data) { render(); renderCard(); } }

  return { mount, setData, toggle, open, close, refresh, isNarrow: narrow };
})();
