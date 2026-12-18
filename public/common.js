// Shared helpers for the dashboard and the viewer.

const Hub = (() => {
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
    },
  };

  const ICONS = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    chevLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
    chevRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    shrink: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
    reload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
    // category glyphs
    cheatsheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 11h7M9 14.5h7M9 18h4"/><path d="m3.5 8 1 1 2-2"/></svg>',
    guides: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>',
    lectures: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>',
    concepts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V6"/><path d="M12 20 4 15"/><path d="M12 20l8-5"/><path d="m9 8 3-3 3 3"/></svg>',
    reference: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11l3 3v13H5z"/><path d="M9 10h6M9 14h6M9 18h3"/></svg>',
    other: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12h8"/></svg>',
    books: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/><path d="M9 7h6M9 10.5h4"/></svg>',
    logo: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c3-9 6-9 9 0s6 9 9 0 6-9 9 0 4 6 5 3"/><path d="M20 6v28" opacity=".35"/><path d="M6 32h28" opacity=".35"/></svg>',
  };

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function badge(page) {
    if (page.category === 'exercises' && page.number) {
      return `<span class="badge"><span class="k">Ex</span><span class="v${page.number.length > 2 ? ' sm' : ''}">${esc(page.number)}</span></span>`;
    }
    if (page.category === 'cheatsheet' && page.number) {
      return `<span class="badge"><span class="k">Cheat</span><span class="v${page.number.length > 2 ? ' sm' : ''}">${esc(page.number)}</span></span>`;
    }
    if (page.category === 'newexercises' && page.number) {
      return `<span class="badge"><span class="k">New</span><span class="v">${esc(String(page.number).replace(/^N/, ''))}</span></span>`;
    }
    if (page.category === 'lectures' && page.number) {
      return `<span class="badge"><span class="k">Lec</span><span class="v">${esc(page.number)}</span></span>`;
    }
    if (page.category === 'concepts' && page.number) {
      return `<span class="badge"><span class="k">Step</span><span class="v">${esc(page.number)}</span></span>`;
    }
    if (page.category === 'books' && page.number) {
      return `<span class="badge"><span class="k">Book</span><span class="v${page.number.length > 2 ? ' sm' : ''}">${esc(page.number)}</span></span>`;
    }
    if (page.category === 'guides' && page.number) {
      return `<span class="badge"><span class="k">Ex</span><span class="v sm">${esc(page.number)}</span></span>`;
    }
    return `<span class="badge">${ICONS[page.category] || ICONS.other}</span>`;
  }

  function label(page, categories) {
    const cat = categories.find((c) => c.id === page.category);
    const prefix = !page.number ? ''
      : page.category === 'exercises' ? `Exercise ${page.number} · `
      : page.category === 'newexercises' ? `New Exercise ${String(page.number).replace(/^N/, '')} · `
      : page.category === 'concepts' ? `Step ${page.number} · `
      : page.category === 'lectures' ? `Lecture ${page.number} · ` : '';
    return { cat: cat ? cat.name : 'Other', prefix };
  }

  // ---- theme (shell only; the study pages keep their own look)
  function applyTheme(theme) {
    if (theme === 'light' || theme === 'dark') document.documentElement.setAttribute('data-theme', theme);
    else document.documentElement.removeAttribute('data-theme');
  }
  function currentTheme() {
    const t = store.get('hub.theme', null);
    return t || 'dark';   // the hub's own look is the dark dashboard; light is optional
  }
  function bindThemeButton(btn) {
    const paint = () => { btn.innerHTML = currentTheme() === 'dark' ? ICONS.sun : ICONS.moon; btn.title = currentTheme() === 'dark' ? 'Light theme' : 'Dark theme'; };
    btn.addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      store.set('hub.theme', next);
      applyTheme(next);
      paint();
    });
    paint();
  }
  applyTheme(store.get('hub.theme', null));

  // ---- recently viewed
  function recordVisit(slug) {
    const list = store.get('hub.recent', []).filter((s) => s !== slug);
    list.unshift(slug);
    store.set('hub.recent', list.slice(0, 8));
    const seen = store.get('hub.seen', {});
    seen[slug] = Date.now();
    store.set('hub.seen', seen);
  }

  async function loadPages() {
    const res = await fetch('/api/pages', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  // Short marker used in compact lists (drawer).
  function shortNum(page) {
    if (!page.number) return '•';
    if (page.category === 'concepts') return `#${page.number}`;
    if (page.category === 'lectures') return `L${page.number}`;
    if (page.category === 'books') return page.number;
    if (page.category === 'newexercises') return `New ${String(page.number).replace(/^N/, '')}`;
    if (page.category === 'cheatsheet') return page.number === '0' ? 'Start' : `Ch ${page.number}`;
    return `Ex ${page.number}`;
  }

  return { store, ICONS, esc, badge, label, shortNum, bindThemeButton, recordVisit, loadPages };
})();
