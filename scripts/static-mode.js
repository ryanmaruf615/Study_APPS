// Static-hosting shim for the Study Hub (copied to assets/static-mode.js by scripts/build-static.js).
// The hub's pages call a small server API (/api/...). On GitHub Pages there is no server, so this
// answers those calls in the browser from pre-built JSON files:
//   /api/pages        -> api/pages.json
//   /api/search       -> full-text search over api/search-index.json (same scoring as server.js)
//   /api/chat/status  -> "no AI available", so the chat opens in its free slide-search mode
//   /api/chat/search  -> chat/knowledge.js running in the browser over the slides + exercise sheets
//   other /api/chat/* -> a clear error (Claude answers need the local server and a private key)
(() => {
  if (window.__hubStaticMode) return;
  window.__hubStaticMode = true;
  const BASE = window.HUB_BASE || '';
  const realFetch = window.fetch.bind(window);

  const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  const getJson = (rel) => realFetch(`${BASE}/${rel}`).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status} for ${rel}`); return r.json(); });
  const getText = (rel) => realFetch(`${BASE}/${rel}`).then((r) => (r.ok ? r.text() : '[]'));

  let pagesPromise = null;
  let indexPromise = null;
  let knowledgePromise = null;
  const pagesJson = () => (pagesPromise = pagesPromise || getJson('api/pages.json'));
  const searchIndex = () => (indexPromise = indexPromise || getJson('api/search-index.json'));

  // Same ranking as search() in server.js.
  function search(pages, q, limit = 60) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    const results = [];
    for (const p of pages) {
      const hay = p.text.toLowerCase();
      const meta = `${p.title} ${p.description} ${(p.tags || []).join(' ')} ${p.number || ''}`.toLowerCase();
      let score = 0;
      let ok = true;
      let firstPos = -1;
      for (const t of terms) {
        const inMeta = meta.includes(t);
        let count = 0;
        let pos = hay.indexOf(t);
        if (pos !== -1 && (firstPos === -1 || pos < firstPos)) firstPos = pos;
        while (pos !== -1 && count < 200) { count++; pos = hay.indexOf(t, pos + t.length); }
        if (!inMeta && !count) { ok = false; break; }
        score += (inMeta ? 50 : 0) + Math.min(count, 40);
      }
      if (!ok) continue;
      let snippet = '';
      if (firstPos !== -1) {
        const start = Math.max(0, firstPos - 70);
        const end = Math.min(p.text.length, firstPos + 150);
        snippet = (start > 0 ? '… ' : '') + p.text.slice(start, end).trim() + (end < p.text.length ? ' …' : '');
      }
      results.push({ slug: p.slug, title: p.title, category: p.category, number: p.number, score, snippet });
    }
    return results.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error(`could not load ${src}`));
      document.head.appendChild(s);
    });
  }

  function knowledge() {
    knowledgePromise = knowledgePromise || (async () => {
      const [slides, sheets, pages] = await Promise.all([
        getText('api/knowledge/slides.json'), getText('api/knowledge/sheets.json'), searchIndex(),
      ]);
      window.__HUB_KNOWLEDGE_FILES = { 'slides.json': slides, 'sheets.json': sheets };
      await loadScript(`${BASE}/assets/knowledge.js`);
      window.HubKnowledge.init(() => ({ pages }));
      return window.HubKnowledge;
    })();
    knowledgePromise.catch(() => { knowledgePromise = null; });
    return knowledgePromise;
  }

  // knowledge.js builds links like /page/... and /files/...: give them the site's base path.
  const withBase = (u) => (u && u.startsWith('/') && !u.startsWith(`${BASE}/`) ? BASE + u : u);
  function fixLinks(res) {
    const fix = (it) => Object.assign(it, { page: withBase(it.page), pdf: withBase(it.pdf) });
    (res.focus || []).forEach(fix);
    (res.groups || []).forEach((g) => (g.items || []).forEach(fix));
    return res;
  }

  async function bodyJson(input, init) {
    try {
      if (init && init.body) return JSON.parse(init.body);
      if (input instanceof Request) return await input.clone().json();
    } catch { /* fall through */ }
    return {};
  }

  async function handle(route, url, input, init) {
    if (route === '/api/pages') return json(await pagesJson());
    if (route === '/api/search') {
      const q = url.searchParams.get('q') || '';
      return json({ q, results: search(await searchIndex(), q) });
    }
    if (route === '/api/chat/status') return json({ static: true, sdk: false, hasKey: false, paidApi: false, cc: null });
    if (route === '/api/chat/search') {
      const body = await bodyJson(input, init);
      const kn = await knowledge();
      const ctx = body.context && typeof body.context === 'object' ? body.context : {};
      return json(fixLinks(kn.searchGrouped(String(body.message || ''), ctx)));
    }
    if (route.startsWith('/api/chat')) {
      return json({ error: 'Claude answers are only available when the hub runs on your own PC (node server.js). This website offers slide search.' }, 503);
    }
    return json({ error: 'Not found' }, 404);
  }

  window.fetch = function (input, init) {
    let url;
    try { url = new URL(typeof input === 'string' ? input : input.url, location.href); } catch { return realFetch(input, init); }
    if (url.origin === location.origin && url.pathname.startsWith(`${BASE}/api/`) && !url.pathname.endsWith('.json')) {
      const route = url.pathname.slice(BASE.length).replace(/\/$/, '');
      return handle(route, url, input, init).catch((err) => json({ error: String((err && err.message) || err) }, 500));
    }
    return realFetch(input, init);
  };
})();
